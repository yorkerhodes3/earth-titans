"""Render the signed-off release window from publishable aggregates, not chat history."""
import argparse
from collections import defaultdict
from contextlib import ExitStack
from datetime import datetime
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


def require(condition, message):
    if not condition:
        raise ValueError(message)


def total(rows, key):
    return sum(r[key] for r in rows)


def verify_ledger(d, db):
    """Optional stronger audit on a machine authorized to read the private source."""
    from usagecalc.store import load_events, open_snapshot
    from usagecalc.intervals import busy_union, sitting_intervals, span
    events = []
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
            if con.execute("SELECT 1 FROM assistant_usage_events WHERE session_id=? LIMIT 1", (row[0],)).fetchone():
                events.extend(load_events(con, row[0], strict=True))
    require(len(events) == d["model"]["requests"], "Coverage differs from the published receipt.")
    require(sum(e["nano"] for e in events) == d["model"]["total_nano_aiu"], "Recorded price differs.")
    require({e["model"] for e in events} == {d["model"]["id"]}, "Model coverage differs.")
    channels = defaultdict(int)
    for e in events:
        for name, ch in e["chans"].items():
            channels[name, ch["price_nano_per_token"]] += ch["tokens"]
    expected = {(k, g[k][1]): g[k][0] for g in d["rate_groups"] for k in NAMES}
    require(dict(channels) == expected, "Priced channel counts differ.")
    require(sum(e["duration_ms"] for e in events) == d["model"]["model_work_ms"], "Duration sum differs.")
    wall, _ = busy_union(events)
    print(f"Strict rows reconciled: {len(events)}; interval union: {wall:.1f} seconds.")
    for cutoff in [120, 300, 600, 1800]:
        windows = sitting_intervals(events, cutoff)
        print(f"{cutoff // 60} min cutoff: {len(windows)} sittings, {span(windows):.1f} engaged seconds, "
              f"{span(windows) - wall:.1f} residual seconds (not observed labor).")


def resource_report(d):
    from usagecalc.energy import resource_consumption
    require((d["provider"], d["record_unit"]) == ("copilot", "model_request")
            and d["coverage"]["models"] == 1, "Expected the single-model Copilot request receipt.")
    m = d["model"]
    resources = resource_consumption([{"model": m["id"], "requests": m["requests"]}])
    return {
        "repository": d["repository"], "release": d["release"], "usage_calc_revision": PIN,
        "provider": d["provider"], "record_unit": d["record_unit"],
        "resource_coverage": {"eligible_records": resources["requests"], "excluded_records": 0},
        "resources": resources,
    }


def render(d, resources):
    from usagecalc.store import NANO_PER_AIU, usd
    from usagecalc.energy import energy
    m, groups, turns = d["model"], d["rate_groups"], d["turns"]
    n, nano = m["requests"], m["total_nano_aiu"]
    counts = {k: sum(g[k][0] for g in groups) for k in NAMES}
    costs = {k: sum(g[k][0] * g[k][1] for g in groups) for k in NAMES}
    tokens = sum(counts.values())
    require(sum(costs.values()) == nano, "Channel costs do not match the recorded nano-AIU.")
    for rows in [turns, d["initiators"]]:
        require(total(rows, "requests") == n and total(rows, "nano_aiu") == nano, "Independent totals disagree.")
    require(len({t["index"] for t in turns}) == len(turns) == d["coverage"]["recorded_turns"], "Turn overlap.")
    require(counts["input"] + counts["cache_read"] + counts["cache_write"] == m["flat_input_including_cache"]
            and counts["output"] == m["flat_output"], "Flat token cross-check failed.")
    require(sum(x["reasoning_tokens"] for x in d["initiators"]) == m["reasoning_tokens"], "Reasoning check failed.")

    def money(value, places=2):
        return f"${usd(value):,.{places}f}"

    def pct(a, b):
        return f"{100 * a / b:.1f}%"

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
    tiers = {g["tier"]: sum(g[k][0] * g[k][1] for k in NAMES) for g in groups}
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
    day_rows = [tr(datetime.fromisoformat(day).strftime("%d %b %Y").lstrip("0"), str(s["requests"]),
                   money(s["nano_aiu"]), money(s["nano_aiu"] / s["requests"])) for day, s in days.items()]
    channel_rows, chart = [], []
    for k, name in NAMES.items():
        channel_rows.append(tr(name, f"{counts[k]:,}", money(costs[k], 4), pct(costs[k], nano)))
    for label, values, denom in [("Token volume", counts, tokens), ("List-price value", costs, nano)]:
        stripes = "".join(f'<i class="c-{k}" style="width:{100 * values[k] / denom:.6f}%"></i>' for k in NAMES)
        chart.append(f'<div class="bar-label">{label}</div><div class="stack" aria-hidden="true">{stripes}</div>')
    rates = [tr(escape(g["tier"]), *(f'{g[k][0]:,}<small>{money(g[k][1] * 1_000_000)} / M</small>' for k in NAMES),
                money(tiers[g["tier"]], 4)) for g in groups]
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
    interval = (datetime.fromisoformat(d["last_completion_utc"].replace("Z", "+00:00"))
                - datetime.fromisoformat(d["first_completion_utc"].replace("Z", "+00:00")))
    fields = {
        "cost": money(nano), "credits": f"{nano / NANO_PER_AIU:,.2f}", "nano": f"{nano:,}",
        "requests": str(n), "tokens": f"{tokens:,}", "millions": f"{tokens / 1e6:.2f}M",
        "first_day": first_day, "first_day_label": datetime.fromisoformat(first_day).strftime("%d %b").lstrip("0"),
        "last_day": last_day, "last_day_label": datetime.fromisoformat(last_day).strftime("%d %b").lstrip("0"),
        "active_days": str(len(days)), "model_count": str(d["coverage"]["models"]),
        "work_hours": f'{m["model_work_ms"] / 3_600_000:.2f}',
        "model": escape(m["id"]), "effort": escape(m["reasoning_effort"]), "reasoning": f'{m["reasoning_tokens"]:,}',
        "work_minutes": f'{m["model_work_ms"] / 60000:.2f}', "mean_s": f'{m["model_work_ms"] / n / 1000:.1f}',
        "span_hours": f"{interval.total_seconds() / 3600:.2f}", "chart": "".join(chart), "channels": "".join(channel_rows),
        "read_share": pct(counts["cache_read"], tokens), "read_cost_share": pct(costs["cache_read"], nano),
        "priced_input": f'{counts["input"]:,}', "cache_tokens": f"{cache:,}", "pooled_input": f'{m["flat_input_including_cache"]:,}',
        "rates": "".join(rates), "long_cost": money(tiers["Long context"]), "long_share": pct(tiers["Long context"], nano),
        "phases": "".join(phase_rows), "peak": escape(peak), "peak_cost": money(phases[peak]["nano_aiu"]),
        "days": "".join(day_rows), "initiators": "".join(initiated),
        "counterfactual": money(uncached), "ratio": f"{uncached / nano:.2f}",
        "energy": "".join(energy_rows), "wh_low": f'{n * scenarios[0]["wh_per_request"]:.2f}',
        "resource_rows": "".join(resource_rows), "resource_requests": str(resources["requests"]),
        "study_title": escape(study["title"]), "study_url": escape(study["url"]),
        "study_pdf": escape(study["report_url"]), "study_date": escape(study["published"]),
        "family": escape(resources["providers"][0]["provider"]), "pin": PIN,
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
    print(f"Verified {receipt['model']['requests']} ledger requests; applied the OpenAI resource proxy to "
          f"{report['resource_coverage']['eligible_records']} of them.")
