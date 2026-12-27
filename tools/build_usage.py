"""Render the signed-off release window from publishable aggregates, not chat history."""
import argparse
from collections import Counter, defaultdict
from contextlib import ExitStack
from datetime import datetime, timedelta, timezone
from html import escape
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PIN = "0bba3cb28e3e581cc8467443a47ac40515c111c0"
NAMES = {"input": "Fresh input", "cache_read": "Cache reads", "cache_write": "Cache writes", "output": "Output"}
EASTERN = timezone(timedelta(hours=-5))  # The entire receipt falls in standard time.


def require(condition, message):
    if not condition:
        raise ValueError(message)


def total(rows, key):
    return sum(r[key] for r in rows)


def eastern(timestamp):
    return datetime.fromisoformat(timestamp.replace("Z", "+00:00")).astimezone(EASTERN)


def verify_ledger(d, db):
    """Optional stronger audit on a machine authorized to read the private source."""
    from usagecalc.store import load_events, open_snapshot
    from usagecalc.intervals import busy_union, sitting_intervals, span
    events, turns = [], []
    coverage, totals = d["coverage"], d["totals"]
    sessions = missing = 0
    with ExitStack() as cleanup:
        con, tmp = open_snapshot(str(db))
        cleanup.callback(shutil.rmtree, tmp)
        cleanup.callback(con.close)
        con.execute("CREATE TEMP TABLE window (lo TEXT, hi TEXT)")
        con.execute("INSERT INTO window VALUES (?,?)", (d["from_utc"], d["until_utc_exclusive"]))
        # Scope before strict loading: later report-writing calls can share the build session.
        con.execute("""CREATE TEMP VIEW assistant_usage_events AS SELECT e.*
            FROM main.assistant_usage_events e, window WHERE e.created_at >= lo AND e.created_at < hi""")
        for row in con.execute("""SELECT id FROM sessions WHERE lower(repository)=?
                    OR lower(rtrim(replace(cwd,char(92),'/'),'/'))=?""",
                               (d["repository"], ROOT.as_posix().lower())):
            if not con.execute("SELECT 1 FROM assistant_usage_events WHERE session_id=? LIMIT 1", (row[0],)).fetchone():
                continue
            sessions += 1
            missing += con.execute("""SELECT count(*) FROM turns t, window
                WHERE t.session_id=? AND t.timestamp>=lo AND t.timestamp<hi AND NOT EXISTS
                (SELECT 1 FROM assistant_usage_events e WHERE e.session_id=t.session_id AND e.turn_index=t.turn_index)""",
                                   (row[0],)).fetchone()[0]
            # Turn indices restart in each session. Only the public chronological ordinal is exported.
            by_turn = defaultdict(list)
            for event in load_events(con, row[0], strict=True):
                events.append(event)
                by_turn[event["turn"]].append(event)
            for batch in by_turn.values():
                days = {eastern(e["at"]).date().isoformat() for e in batch}
                require(len(days) == 1, "A turn crosses midnight; split the daily accounting.")
                turns.append((batch[0]["at"], days.pop(), len(batch), total(batch, "nano")))
    require(sessions == coverage["matched_sessions"] and missing == coverage["turns_without_usage"],
            "Session or turn coverage differs.")
    require(len({e["id"] for e in events}) == len(events) == totals["requests"], "Request coverage differs.")
    require(min(e["at"] for e in events) == d["first_completion_utc"]
            and max(e["at"] for e in events) == d["last_completion_utc"], "Completion window differs.")
    require([t[1:] for t in sorted(turns)] == [(t["day"], t["requests"], t["nano_aiu"]) for t in d["turns"]],
            "Turn or local-day totals differ.")
    require(total(events, "nano") == totals["total_nano_aiu"], "Recorded price differs.")
    require(sum(e["agent_id"] is not None for e in events) == coverage["requests_with_agent_id"],
            "Agent coverage differs.")
    for model in d["models"]:
        batch = [e for e in events if e["model"] == model["id"]]
        require(Counter(e["effort"] or "unreported" for e in batch) == model["efforts"]
                and total(batch, "duration_ms") == model["model_work_ms"], "Model effort or duration differs.")
    for row in d["initiators"]:
        batch = [e for e in events if e["initiator"] == row["label"]]
        require(len(batch) == row["requests"] and total(batch, "nano") == row["nano_aiu"]
                and (row["reasoning_tokens"] is None or total(batch, "reasoning") == row["reasoning_tokens"]),
                "Initiator breakdown differs.")
    rates = defaultdict(list)
    for e in events:
        rates[e["model"], tuple(e["chans"][k]["price_nano_per_token"] for k in NAMES)].append(e)
    for group in d["rate_groups"]:
        batch = rates.pop((group["model"], tuple(group[k][1] for k in NAMES)), [])
        require(len(batch) == group["requests"] and all(
            sum(e["chans"][k]["tokens"] for e in batch) == group[k][0] for k in NAMES),
            "Priced channel counts differ.")
    require(not rates, "Unexpected model or price group.")
    previous = d["previous_receipt"]
    require(sum(ch["tokens"] for e in events if eastern(e["at"]).date().isoformat() <= previous["through_day"]
                for ch in e["chans"].values()) == previous["priced_tokens"], "Prior receipt token count differs.")
    wall, _ = busy_union(events)
    require(round(wall, 3) == coverage["model_wall_s"], "Interval union differs.")
    print(f"Strict rows reconciled: {len(events)}; interval union: {wall:.1f} seconds.")
    for cutoff in [120, 300, 600, 1800]:
        windows = sitting_intervals(events, cutoff)
        print(f"{cutoff // 60} min cutoff: {len(windows)} sittings, {span(windows):.1f} engaged seconds, "
              f"{span(windows) - wall:.1f} residual seconds (not observed labor).")


def resource_report(d):
    from usagecalc.energy import resource_consumption
    require((d["provider"], d["record_unit"]) == ("copilot", "model_request"), "Expected Copilot model requests.")
    resources = resource_consumption([{"model": m["id"], "requests": m["requests"]} for m in d["models"]])
    require(resources["requests"] == d["totals"]["requests"], "Resource coverage differs.")
    return {
        "repository": d["repository"], "release": d["release"], "usage_calc_revision": PIN,
        "provider": d["provider"], "record_unit": d["record_unit"],
        "resource_coverage": {"eligible_records": resources["requests"], "excluded_records": 0},
        "resources": resources,
    }


def render(d, resources):
    from usagecalc.store import NANO_PER_AIU, usd
    from usagecalc.energy import energy
    m, groups, turns = d["totals"], d["rate_groups"], d["turns"]
    models, coverage, previous = d["models"], d["coverage"], d["previous_receipt"]
    n, nano = m["requests"], m["total_nano_aiu"]
    counts = {k: sum(g[k][0] for g in groups) for k in NAMES}
    costs = {k: sum(g[k][0] * g[k][1] for g in groups) for k in NAMES}
    tokens = sum(counts.values())
    require(sum(costs.values()) == nano, "Channel costs do not match the recorded nano-AIU.")
    for rows in [turns, d["initiators"]]:
        require(total(rows, "requests") == n and total(rows, "nano_aiu") == nano, "Independent totals disagree.")
    require([t["index"] for t in turns] == list(range(coverage["recorded_turns"])), "Missing or duplicate turn.")
    require(len({row["id"] for row in models}) == len(models) == coverage["models"], "Model coverage differs.")
    require(all(total(models, key) == m[key] for key in ("requests", "total_nano_aiu", "model_work_ms")),
            "Model totals disagree.")
    require(all(coverage[k] == n for k in ("rows_with_token_details", "rows_with_recorded_charge",
                                         "rows_with_positive_duration")), "Incomplete request coverage.")
    require(counts["input"] + counts["cache_read"] + counts["cache_write"] == m["flat_input_including_cache"]
            and all(counts[k] == m["flat_" + k] for k in ("output", "cache_read", "cache_write")),
            "Flat token cross-check failed.")
    diagnostics = [row for row in d["initiators"] if row["reasoning_tokens"] is not None]
    require(total(diagnostics, "reasoning_tokens") == m["reasoning_tokens"]
            and total(diagnostics, "requests") == coverage["rows_with_reasoning_tokens"], "Reasoning check failed.")
    prior_turns = [t for t in turns if t["day"] <= previous["through_day"]]
    require(total(prior_turns, "requests") == previous["requests"]
            and total(prior_turns, "nano_aiu") == previous["total_nano_aiu"], "Previous receipt differs.")

    def money(value, places=2):
        return f"${usd(value):,.{places}f}"

    def pct(a, b):
        return "&lt;0.1%" if 0 < a / b < .001 else f"{100 * a / b:.1f}%"

    def group_cost(group):
        return sum(group[k][0] * group[k][1] for k in NAMES)

    def tr(*cells):
        return "<tr><th scope=\"row\">" + cells[0] + "</th>" + "".join(f"<td>{c}</td>" for c in cells[1:]) + "</tr>"

    def sum_by(key):
        out = {}
        for row in turns:
            bucket = out.setdefault(row[key], {"requests": 0, "nano_aiu": 0, "commit": row["commit"]})
            bucket["requests"] += row["requests"]
            bucket["nano_aiu"] += row["nano_aiu"]
        return out

    cache = counts["cache_read"] + counts["cache_write"]
    # Keep default- and long-context rates separate rather than applying the
    # last input price seen for this model to every cache read in its history.
    uncached = sum(sum(g[k][0] * (g[k][1] if k == "output" else g["input"][1]) for k in NAMES) for g in groups)
    long_cost = sum(group_cost(g) for g in groups if g["tier"] == "Long context")
    model_rows = []
    for row in models:
        entries = [g for g in groups if g["model"] == row["id"]]
        require(total(entries, "requests") == row["requests"] == sum(row["efforts"].values())
                and sum(map(group_cost, entries)) == row["total_nano_aiu"], "Model price groups disagree.")
        volume = sum(g[k][0] for g in entries for k in NAMES)
        efforts = ", ".join(f"{count} {escape(effort)}" for effort, count in row["efforts"].items())
        model_rows.append(tr(escape(row["id"]), str(row["requests"]), f"{volume:,}", money(row["total_nano_aiu"], 4),
                             f'{row["model_work_ms"] / 60000:.2f}', efforts))
    phase_rows = []
    phases = sum_by("phase")
    for label, p in phases.items():
        link = escape(label)
        if p["commit"]:
            link = f'<a href="https://github.com/{d["repository"]}/commit/{p["commit"]}">{link}</a>'
        phase_rows.append(tr(link, str(p["requests"]), money(p["nano_aiu"]), pct(p["nano_aiu"], nano)))
    peak = max(phases, key=lambda k: phases[k]["nano_aiu"])
    days = sum_by("day")
    first_day, last_day = min(days), max(days)
    start, cutoff = eastern(d["from_utc"]), eastern(d["until_utc_exclusive"])
    # A midnight cutoff excludes that calendar day.
    calendar_days = ((cutoff - timedelta(microseconds=1)).date() - start.date()).days + 1
    busiest = max(days, key=lambda day: days[day]["requests"])
    highest = max(days, key=lambda day: days[day]["nano_aiu"])
    require(eastern(d["first_completion_utc"]).date().isoformat() == first_day
            and eastern(d["last_completion_utc"]).date().isoformat() == last_day, "Completion days differ.")
    day_rows = [tr(datetime.fromisoformat(day).strftime("%d %b %Y").lstrip("0"), str(s["requests"]),
                   money(s["nano_aiu"]), money(s["nano_aiu"] / s["requests"])) for day, s in days.items()]
    channel_rows, chart = [], []
    for k, name in NAMES.items():
        channel_rows.append(tr(name, f"{counts[k]:,}", money(costs[k], 4), pct(costs[k], nano)))
    for label, values, denom in [("Token volume", counts, tokens), ("List-price value", costs, nano)]:
        stripes = "".join(f'<i class="c-{k}" style="width:{100 * values[k] / denom:.6f}%"></i>' for k in NAMES)
        chart.append(f'<div class="bar-label">{label}</div><div class="stack" aria-hidden="true">{stripes}</div>')
    rates = [tr(escape(g["model"]), escape(g["tier"]), str(g["requests"]),
                *(f'{g[k][0]:,}<small>{money(g[k][1] * 1_000_000, 4)} / M</small>' for k in NAMES),
                money(group_cost(g), 4)) for g in groups]
    initiated = [tr(escape(i["label"].title()), str(i["requests"]), money(i["nano_aiu"]), money(i["nano_aiu"] / i["requests"]))
                 for i in d["initiators"]]
    scenarios = energy(n)["scenarios"]
    energy_rows = [tr(escape(r["scenario"]), f'{r["wh_per_request"]:.2f}', f'{r["kwh"]:.3f}') for r in scenarios]
    study = resources["source"]
    resource_rows = [
        tr(escape(row["label"]),
           f'{row["electricity_kwh"]:g}<small>{row["electricity_wh_per_query"]:g} Wh/query</small>',
           f'{row["data_center_water_l"]:g}<small>{row["data_center_water_ml_per_query"]:g} mL/query</small>',
           f'{row["electricity_water_l_us"]:g}<small>{row["electricity_water_ml_per_query_us"]:g} mL/query</small>')
        for row in resources["scenarios"]
    ]
    interval = eastern(d["last_completion_utc"]) - eastern(d["first_completion_utc"])
    def day_label(day):
        return datetime.fromisoformat(day).strftime("%d %B").lstrip("0")

    fields = {
        "cost": money(nano), "credits": f"{nano / NANO_PER_AIU:,.2f}", "nano": f"{nano:,}",
        "requests": str(n), "tokens": f"{tokens:,}", "millions": f"{tokens / 1e6:.2f}M",
        "previous_day": day_label(previous["through_day"]), "previous_requests": str(previous["requests"]),
        "previous_cost": money(previous["total_nano_aiu"]), "previous_release": previous["release"][:7],
        "new_requests": str(n - previous["requests"]), "new_cost": money(nano - previous["total_nano_aiu"]),
        "new_tokens": f'{tokens - previous["priced_tokens"]:,}', "new_turns": str(len(turns) - len(prior_turns)),
        "start": start.strftime("%d %B %Y %H:%M").lstrip("0"),
        "cutoff": cutoff.strftime("%d %B %Y %H:%M").lstrip("0"),
        "sessions": str(coverage["matched_sessions"]), "release": d["release"][:7],
        "missing_turns": str(coverage["turns_without_usage"]), "agent_ids": str(coverage["requests_with_agent_id"]),
        "first_day": first_day, "first_day_label": datetime.fromisoformat(first_day).strftime("%d %b").lstrip("0"),
        "last_day": last_day, "last_day_label": datetime.fromisoformat(last_day).strftime("%d %b").lstrip("0"),
        "first_requests": str(days[first_day]["requests"]), "last_requests": str(days[last_day]["requests"]),
        "active_days": str(len(days)), "calendar_days": str(calendar_days),
        "model_count": str(len(models)), "model_rows": "".join(model_rows),
        "busiest": day_label(busiest), "busiest_requests": str(days[busiest]["requests"]),
        "busiest_cost": money(days[busiest]["nano_aiu"]), "highest": day_label(highest),
        "highest_requests": str(days[highest]["requests"]), "highest_cost": money(days[highest]["nano_aiu"]),
        "work_hours": f'{m["model_work_ms"] / 3_600_000:.2f}',
        "wall_hours": f'{coverage["model_wall_s"] / 3600:.2f}', "rate_count": str(len(groups)),
        "reasoning": f'{m["reasoning_tokens"]:,}', "diagnostic_rows": str(coverage["rows_with_reasoning_tokens"]),
        "work_minutes": f'{m["model_work_ms"] / 60000:.2f}', "mean_s": f'{m["model_work_ms"] / n / 1000:.1f}',
        "span_hours": f"{interval.total_seconds() / 3600:.2f}", "chart": "".join(chart), "channels": "".join(channel_rows),
        "read_share": pct(counts["cache_read"], tokens), "read_cost_share": pct(costs["cache_read"], nano),
        "priced_input": f'{counts["input"]:,}', "cache_tokens": f"{cache:,}", "pooled_input": f'{m["flat_input_including_cache"]:,}',
        "rates": "".join(rates), "long_cost": money(long_cost), "long_share": pct(long_cost, nano),
        "phases": "".join(phase_rows), "peak": escape(peak), "peak_cost": money(phases[peak]["nano_aiu"]),
        "days": "".join(day_rows), "initiators": "".join(initiated),
        "counterfactual": money(uncached), "ratio": f"{uncached / nano:.2f}",
        "energy": "".join(energy_rows), "wh_low": f'{n * scenarios[0]["wh_per_request"]:.2f}',
        "resource_rows": "".join(resource_rows), "resource_requests": str(resources["requests"]),
        "study_title": escape(study["title"]), "study_url": escape(study["url"]),
        "study_pdf": escape(study["report_url"]), "study_date": escape(study["published"]),
        "families": " · ".join(f'{escape(p["provider"])}: {p["requests"]}' for p in resources["providers"]), "pin": PIN,
        "wh_high": f'{n * scenarios[-1]["wh_per_request"]:.2f}', "turn_count": str(len(turns)),
        "commits": str(d["output_at_release"]["commits"]), "files": str(d["output_at_release"]["tracked_files"]),
    }
    template = (ROOT / "tools" / "usage-case.html").read_text(encoding="utf-8")
    return re.sub(r"\{\{(\w+)\}\}", lambda slot: fields[slot[1]], template)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--usage-calc", type=Path, required=True, help=f"Upstream checkout at {PIN}")
    parser.add_argument("--verify-ledger", type=Path, metavar="DB", help="Optional owner-run strict audit; never publishes raw data")
    parser.add_argument("--check", action="store_true", help="Fail if the published pages or resource estimates are stale")
    args = parser.parse_args()
    root = args.usage_calc.resolve()
    sha = subprocess.check_output(["git", "-C", str(root), "rev-parse", "HEAD"], text=True).strip()
    receipt = json.loads((ROOT / "docs" / "usage-data.json").read_text(encoding="utf-8"))
    require(sha == PIN == receipt["usage_calc_revision"], "Use the pinned Usage Calc revision.")
    sys.path.insert(0, str(root))
    if args.verify_ledger:
        verify_ledger(receipt, args.verify_ledger)
    report = resource_report(receipt)
    page = render(receipt, report["resources"])
    # Keep old receipt URLs and fragments readable on Pages and file:// without a script or redirect.
    for filename, content in (("methods.html", page), ("ai-usage.html", page),
                              ("usage-resources.json", json.dumps(report, indent=2, ensure_ascii=False) + "\n")):
        target = ROOT / "docs" / filename
        if args.check:
            require(target.read_text(encoding="utf-8") == content, f"{filename} is stale.")
        else:
            with target.open("w", encoding="utf-8", newline="\n") as out:
                out.write(content)
    print(f"Verified aggregates for {receipt['totals']['requests']} ledger requests; applied the OpenAI resource proxy to "
          f"{report['resource_coverage']['eligible_records']} of them.")
