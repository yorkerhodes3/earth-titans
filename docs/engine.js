"use strict";
const AtlasEngine = (() => {
  const { roles, cases, actions } = typeof module === "undefined" ? AtlasData : require("./data.js");
  const MAX_EARTH = 18, FLOOR = 6;
  const zeros = () => [0, 0, 0, 0];
  const fresh = () => ({ round: 0, earth: MAX_EARTH, treasury: 8, carry: zeros(), stocks: roles.map(zeros), scores: roles.map(() => 0), end: "" });
  const blank = () => ({ rule: "open", orders: roles.map(r => ({ action: "", lane: r.focus })), pacts: [] });
  const sample = () => ({
    rule: "open", orders: [["reserve",1],["dispatch",1],["dispatch",0],["reserve",2],["restore",0],["dispatch",2],["dispatch",2],["dispatch",1]].map(([action,lane]) => ({action,lane})),
    pacts: [{a:5,b:6,lane:2}]
  });
  const inRange = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  function check(sheet, allowBlanks = false) {
    if (!sheet || !["open","executive"].includes(sheet.rule) || !Array.isArray(sheet.orders) || sheet.orders.length !== roles.length || !Array.isArray(sheet.pacts)) throw Error("A sheet needs a queue rule and eight orders.");
    for (const o of sheet.orders) {
      if (!o || !inRange(o.lane,4) || !(Object.hasOwn(actions,o.action) || (allowBlanks && o.action === ""))) throw Error("Enter an order for every seat, or explicitly mark it Pass.");
    }
    const signed = new Set();
    for (const p of sheet.pacts) {
      if (!p || !inRange(p.a,8) || !inRange(p.b,8) || p.a === p.b || !inRange(p.lane,4)) throw Error("A compact needs two different seats and one cargo.");
      if (signed.has(p.a) || signed.has(p.b)) throw Error("Each seat can sign only one compact per round.");
      signed.add(p.a); signed.add(p.b);
    }
  }
  function resolve(before, sheet) {
    if (before.end || !inRange(before.round, cases.length)) throw Error("The assembly has adjourned.");
    check(sheet);
    const index = before.round, event = cases[index];
    const available = event.supply.map((n,l) => n + before.carry[l]);
    const next = {round:index+1, earth:before.earth, treasury:before.treasury, stocks:before.stocks.map(row => [...row]), scores:[...before.scores], carry:zeros(), end:""};
    const landed = zeros(), left = [...available], held = zeros(), receipts = roles.map(() => ({ landed:0, stored:0, points:0, mandate:false, kept:false, note:"" }));
    const report = {index, available, landed, routed:zeros(), held, left, receipts, compacts:[], output:0, next};
    const draws = sheet.orders.filter(o => o.action === "draw").length;
    next.earth = Math.max(0, next.earth - 3 * draws);
    if (next.earth <= FLOOR) {
      next.end = "redline";
      receipts.forEach(r => r.note = "Settlement halted");
      return report;
    }
    // Resources from a seat's own reserve do not compete for a new route slot.
    const queue = [];
    sheet.orders.forEach(({action,lane},i) => {
      const r = receipts[i];
      if (action === "pass") r.note = "Passed";
      if (action === "restore") {
        next.carry[lane]++; next.treasury--; next.earth = Math.min(MAX_EARTH,next.earth+1);
        r.points = 1; r.note = "Capacity restored";
      }
      if (action === "draw") {
        next.treasury--; r.landed = 2; r.note = "Emergency supply";
      }
      if (action === "dispatch" && next.stocks[i][lane] > 0) {
        next.stocks[i][lane]--; r.landed = 1; r.note = "Released own reserve";
      } else if (action === "dispatch" || action === "reserve") queue.push(i);
    });
    const first = sheet.rule === "open" ? "dispatch" : "reserve";
    const rank = i => (i - index + roles.length) % roles.length;
    queue.sort((a,b) => Number(sheet.orders[b].action === first) - Number(sheet.orders[a].action === first) || rank(a)-rank(b));
    for (const i of queue) {
      const {action,lane} = sheet.orders[i], r = receipts[i];
      if (!left[lane]) { r.note = "Queue shortfall"; continue; }
      left[lane]--;
      if (action === "dispatch") { r.landed = 1; report.routed[lane]++; r.note = "Public delivery"; }
      else { next.stocks[i][lane]++; next.treasury++; held[lane]++; r.stored = 1; r.points = 2; r.note = "Private reserve"; }
    }
    for (const [i,r] of receipts.entries()) {
      landed[sheet.orders[i].lane] += r.landed;
      if (r.landed) r.points = r.landed;
    }
    for (const p of sheet.pacts) {
      const kept = [p.a,p.b].every(i => sheet.orders[i].lane === p.lane && sheet.orders[i].action === "dispatch" && receipts[i].landed === 1);
      report.compacts.push({...p,kept});
      if (kept) for (const i of [p.a,p.b]) { receipts[i].kept = true; receipts[i].points++; }
    }
    const served = l => landed[l] >= event.demand[l];
    const delivered = (i,l) => receipts[i].landed > 0 && sheet.orders[i].lane === l;
    const mandates = [
      delivered(0,1) && served(1),
      receipts[1].landed > 0 && landed.every(n => n > 0),
      sheet.orders[2].action !== "pass" && served(0) && sheet.rule === "open",
      (receipts[3].stored > 0 && sheet.orders[3].lane === 2) || (delivered(3,2) && served(2)),
      next.treasury >= 0 && (sheet.orders[4].action === "restore" || receipts[4].kept),
      receipts[5].kept && sheet.rule === "open",
      delivered(6,2) && served(2),
      (delivered(7,0) || delivered(7,1)) && landed[0] > 0 && landed[1] > 0
    ];
    receipts.forEach((r,i) => { r.mandate = mandates[i]; if (r.mandate) r.points += 2; next.scores[i] += r.points; });
    // A re-released reserve is access today but not newly produced output.
    report.output = available.reduce((n,slots,l) => n + slots - left[l], 2 * draws);
    if (next.round === cases.length) next.end = "survived";
    return report;
  }
  function winners(state) {
    if (state.end !== "survived") return [];
    const best = Math.max(...state.scores);
    return roles.map((_,i) => i).filter(i => state.scores[i] === best);
  }
  return {MAX_EARTH, FLOOR, fresh, blank, sample, check, resolve, winners};
})();
if (typeof module !== "undefined") module.exports = AtlasEngine;
