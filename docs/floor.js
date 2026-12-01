"use strict";
const MeridianFloor = (() => {
  const {roles,lanes,cases} = typeof module==="undefined"?AtlasData:require("./data.js");
  const motions=[
    {motion:"Should a drought turn access to the port into a public entitlement before it is a property claim?",against:"A protected buffer may insure tomorrow's users. Who bears the cost of releasing it today?",test:"Hold orders fixed. Does public priority deliver more grain without producing another lot?"},
    {motion:"Should an emergency power interval go to essential services before holders of existing reservations?",against:"If the assembly changes priority after investment, who will finance reliable capacity next season?",test:"Separate power from a reserve release, a new slot and an emergency draw. Only one bypasses the route without ecological debt."},
    {motion:"Should inventory holders receive priority when the harvest exists but working capital does not?",against:"A higher public balance does not prove a school received food. Could a timed release satisfy both objectives?",test:"Compare public grain, private stock and closing credit. Which observations would distinguish a physical constraint from a contractual one?"},
    {motion:"Can the last council legitimately spend ecological headroom on repairs whose benefits arrive after its term?",against:"Future residents cannot vote here. Refusing repairs also passes a cost forward. Which liability does the ledger omit?",test:"State a discounting or rights assumption. Is the recommended order still defensible if the final round is not the final year?"}
  ];
  function check(entries) {
    if(!Array.isArray(entries)||entries.length>roles.length)throw Error("Invalid floor record.");
    const seen=new Set();
    for(const e of entries) {
      if(!e||!Number.isInteger(e.seat)||!roles[e.seat]||seen.has(e.seat))throw Error("Each delegation has one intervention per round.");
      seen.add(e.seat);
      if(e.kind==="yield") continue;
      if(!["argue","challenge"].includes(e.kind)||typeof e.claim!=="string"||!e.claim.trim()||e.claim.length>360||
        typeof e.basis!=="string"||!e.basis.trim()||e.basis.length>240||!Number.isInteger(e.lane)||!lanes[e.lane]||
        !Number.isInteger(e.forecast)||e.forecast<0||e.forecast>16)throw Error("File a claim, evidence or explicit assumption, and a 0–16 lot forecast.");
    }
  }
  function file(entries,entry) {const next=[...entries,entry];check(next);return next;}
  function sealed(entries){return entries.length===roles.length;}
  function example(round) {
    const casesForFloor=[
      ["A reservation insures against an interruption only if a holder can release it when needed. A private entitlement is not current clinic service.","Assumption: one power interval is transferable across rounds; the toy model omits grid losses."],
      ["A common intake receipt makes a claim verifiable, but silent bays may reflect missing orders rather than a transport bottleneck.","Case docket: distinguish the manifest's available slots from the eight filed orders."],
      ["Prioritize household water and preserve a route to appeal. A larger total shipment cannot compensate a district denied water.","Normative premise: a minimum essential service is not fungible with aggregate output."],
      ["A grain buffer may smooth a later shock. It imposes a cost on today's kitchen; the case for it fails if the holder never releases it.","Model assumption: stored grain carries forward without spoilage. Real storage incurs losses."],
      ["Condition recovery credit on an additional future slot. Reject a claim of immediate relief if no new public lot lands today.","Fiscal rule: restoration costs one credit now; added capacity lasts only the following round."],
      ["Disclose the queue before signatures. A valid compact without priority can fail even when both signers comply.","CoLab case assumption: the receipt certifies delivery, not intent or liability."],
      ["Compare grain at the counter, not aggregate production, before calling the scarcity physical. Hold all eight choices fixed.","Identification: the same-orders replay isolates priority inside this model, not in an actual economy."],
      ["Water alone is an inadequate proxy for clinical access if refrigeration needs power. Check both receipts before declaring the clinic served.","Assumption: water and power are complements. The simulation has no actual patient outcomes."]
    ];
    return roles.map((r,i)=>({seat:i,kind:i%2?"challenge":"argue",claim:casesForFloor[i][0],basis:casesForFloor[i][1],lane:r.focus,forecast:cases[round].demand[r.focus]}));
  }
  return {motions,check,file,sealed,example};
})();
if(typeof module!=="undefined") module.exports=MeridianFloor;
