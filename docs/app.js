"use strict";
(() => {
  const {lanes,roles,cases,actions} = AtlasData, E = AtlasEngine;
  const $ = id => document.getElementById(id);
  const option = (v,text) => `<option value="${v}">${text}</option>`;
  const countOf = (n,unit) => `${n} ${unit}${n===1?"":"s"}`;
  const seatOptions = roles.map((r,i) => option(i,`${i+1}. ${r.name}`)).join("");
  const cargoOptions = lanes.map((r,i) => option(i,r.short)).join("");
  const actionOptions = option("","Choose…") + Object.entries(actions).map(([k,v]) => option(k,v)).join("");
  const lenses = ["Economic / GDP proxy","Financial / treasury","Human rights / access","Civic freedom","Democracy ↔ autocracy","Planetary boundary"];
  const key = "earth-titans:assembly:v1";
  const config=MeridianSetup.read(),city=openMeridian(config),F=MeridianFloor;
  $("admin-link").href=MeridianSetup.link("admin.html",config);
  const newDraft=()=>({...E.blank(),rule:config.rule});
  let opening={earth:config.earth,treasury:config.treasury};
  const openingState=()=>({...E.fresh(),...opening});
  let log = [], history = [], sittings = [], draft = newDraft(), inspected = 0, lane = 0, view = "district", comparing = false, saveAllowed = true, session = 0;
  let lastSuggestion = -1, adviceGeneration = 0;
  const state = () => history.length ? history.at(-1).next : openingState();
  const atStart = () => inspected ? history[inspected-1].next : openingState();
  const report = () => history[inspected];
  const sheet = () => log[inspected] || draft;
  function notice(id,message) { $(id).textContent = message; $(id).hidden = !message; }
  function persist() {
    if (!saveAllowed) return;
    try { sessionStorage.setItem(key,JSON.stringify({log,draft,inspected,sittings,opening})); }
    catch (e) { notice("storage-note",`Tab recovery unavailable (${e.name}). Keep this page open or keep a paper record.`); }
  }
  function restore() {
    let raw;
    try { raw = sessionStorage.getItem(key); }
    catch (e) { notice("storage-note",`Storage unavailable (${e.name}). This assembly works in memory only.`); saveAllowed=false; return; }
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved.log) || saved.log.length>cases.length) throw Error("invalid round log");
      const start=saved.opening??{earth:18,treasury:8};
      const verified=MeridianSetup.parse(new URLSearchParams({earth:start.earth,treasury:start.treasury}));
      let s = {...E.fresh(),earth:verified.earth,treasury:verified.treasury};
      const replay = saved.log.map(entry => { const r = E.resolve(s,entry); s = r.next; return r; });
      E.check(saved.draft,true);
      const max = replay.length - (s.end ? 1 : 0);
      if (!Number.isInteger(saved.inspected) || saved.inspected<0 || saved.inspected>max) throw Error("invalid round selection");
      const minutes=saved.sittings??[];
      if(!Array.isArray(minutes)||minutes.length>cases.length)throw Error("invalid debate archive");
      for(const entries of minutes)if(entries!==null)F.check(entries);
      opening={earth:verified.earth,treasury:verified.treasury};
      log=saved.log; history=replay; draft=saved.draft; inspected=saved.inspected; sittings=minutes;
    } catch (e) {
      saveAllowed=false;
      notice("storage-note",`Could not restore this tab (${e.message}). Original recovery data is untouched. Use New assembly to replace it.`);
    }
  }
  function showGuide() {
    $("rulebook").innerHTML = `<p><b>Class clock:</b> 12 minutes for setup; four rounds of 20 minutes (2 brief, 3 caucus, 8 floor and queue decision, 3 choose and reveal, 4 review); 20 for debrief and 8 buffer. Give each seat 45 seconds for a prepared précis. At the bell, record missing orders as Pass. No fifth round.</p>
      <p><b>Round:</b> Read the dispatch. Negotiate on paper. By table vote choose open floor (dispatch first, objections heard) or delegate an executive queue (reserve first, no appeals); ties stay open. Record consenting pairs. Reveal eight paper orders together. Inside each priority group the queue starts at seat 1, 2, 3 or 4 respectively by round, then wraps.</p>
      <ul><li><b>Dispatch:</b> release 1 own reserve if held in this lane, else compete for 1 available lot. Earn 1 point per delivery.</li><li><b>Reserve:</b> store 1 available lot; +2 points and +1 treasury only if filled. Stocks carry over.</li><li><b>Restore:</b> no delivery. +1 point, +1 capacity in this lane next round only, +1 Earth (max 18), −1 treasury.</li><li><b>Overdraw:</b> 2 emergency deliveries outside the queue, +2 points, −1 treasury, −3 Earth. Test all draw costs <em>before</em> any restoration: Earth ≤6 ends play; no one wins and nothing settles.</li><li><b>Pass:</b> no supply or points. Unused ordinary slots expire. Debt is permitted, not spendable cargo.</li></ul>
      <p><b>Contracts and mandates:</b> If both signers Dispatch and land their named lot, each earns +1; if not, neither does. Meeting your seat's printed mandate earns +2 each round. Only if the planet survives four rounds does the highest total win; ties are shared. Public targets are not a victory override: question a winner who left people unserved.</p>
      <p><b>Debrief:</b> Trace a lot from the Earth view to a receiving bay. Compare output to access. Try the other queue on a settled round. Whose objection was missing? Was scarcity physical, procedural or chosen?</p>`;
    const fields = [["Public mandate","public"],["Leverage","leverage"],["Private pressure","private"],["Opening offer","offer"],["Tradeable concession","concession"],["Walk-away line","floor"],["No-deal alternative","batna"],["+2 point mandate","mandate"]];
    $("dossiers").innerHTML = roles.map((r,i) => `<article class="dossier"><p class="kicker">Seat 0${i+1} / ${r.sector} / fictional negotiating brief</p><h3>${r.name}</h3><p><b>Public research anchor:</b> <a href="${r.url}">${r.person}</a>. ${r.basis}</p><dl>${fields.map(([title,k])=>`<dt>${title}</dt><dd>${r[k]}</dd>`).join("")}</dl><p>All play instructions are invented, not the named person's views. Use role names. A player may swap roles or act as a critical observer.</p></article>`).join("");
    $("envelopes").innerHTML = `<p class="kicker">Instructor / fictional composite scenarios</p>`+cases.map((c,i) => `<article class="case-sheet"><h3>0${i+1} / ${c.title}</h3><p>${c.lead} ${c.fork}</p><p><b>Capacity → public target:</b> ${lanes.map((l,j)=>`${l.short} ${c.supply[j]} → ${c.demand[j]}`).join(" · ")}. Prior restoration adds capacity.</p><p><b>Witness:</b> ${c.witness} <b>Debrief:</b> ${c.question}</p></article>`).join("");
  }
  function drawMap() {
    const r = report(), available = r?.available || cases[inspected].supply.map((n,l) => n+atStart().carry[l]);
    $("map").hidden=view!=="earth";$("city").hidden=view==="earth";city.show(view!=="earth");
    if(view==="earth")$("map").innerHTML=AtlasBoard.render(lane,r);
    const example=E.sample(), other={...(r?sheet():example),rule:(r?sheet().rule:example.rule)==="open"?"executive":"open"};
    city.set({index:inspected,session,actual:r,alternate:r&&E.resolve(atStart(),other),
      exampleOpen:!r&&E.resolve(atStart(),example),exampleReserve:!r&&E.resolve(atStart(),other)});
    $("earth-view").setAttribute("aria-pressed",view==="earth"); $("district-view").setAttribute("aria-pressed",view==="district");
    $("plate-id").textContent = `Meridian / ${view==="earth"?"orbital scale":"intake scale"} / R0${inspected+1}`;
    $("board-title").textContent = view==="earth"?"Earth supply atlas":"The living port";
    Array.from($("lanes").children).forEach((el,i) => el.setAttribute("aria-pressed",lane===i));
    $("route-name").textContent = `${lanes[lane].origin} → ${lanes[lane].destination}`;
    $("route-read").textContent = `${countOf(available[lane],"slot")} · ${r?`${r.landed[lane]} landed (${r.routed[lane]} via route)`:"awaiting orders"}`;
    $("route-detail").textContent = `${lanes[lane].name} · ${lanes[lane].need}. ${lanes[lane].signal}`;
  }
  function drawLens() {
    const c=cases[inspected], s=atStart(), r=report(), f=sheet(), axis=Number($("lens").value);
    const pending = !r, halted = r?.next.end==="redline", open=f.rule==="open";
    const [label,body] = [
      [pending?"Awaiting settlement":halted?"Production halted":countOf(r.output,"new lot"), "Output counts new public lots AND private reserves. A release from storage improves access without producing the lot again. Not monetary GDP."],
      [`${s.treasury} ${pending?"opening credits":`→ ${r.next.treasury} credits`}`, "One fee per new reserve; restoration and emergency supply each cost one credit. Credit can go negative, but cannot fill a receiving bay."],
      [pending?"Public service targets":`${countOf(r.landed.reduce((n,x,i)=>n+Math.max(0,c.demand[i]-x),0),"lot")} unmet`, "Read each bay separately. Surplus metal cannot cancel missing grain. A landed lot is an access proxy, not a finding of rights compliance."],
      [open?"Objection window open":"No appeal this round", "The freedom lens asks whether a resident could challenge the queue. Permission to object does not tell us who was heard."],
      [open?"Member deliberation":"Authority delegated to executive", "The spectrum here describes a single allocation procedure, not a score for a country. Who set the order of claims? Who can reverse it next round?"],
      [`${s.earth} ${pending?"opening integrity":`→ ${r.next.earth} integrity`}`, `Each emergency order costs 3 before repairs. A gross balance at or below 6 is irreversible.${pending?"":` Gross draw cost: ${3*f.orders.filter(o=>o.action==="draw").length}.`} This is not a scientific tipping-point estimate.`]
    ][axis];
    $("lens-note").innerHTML = `<strong>${label}.</strong> ${body}`;
  }
  function drawCouncil() {
    const r=report(), f=sheet(), next=state();
    const closed=drawFloor(r);
    $("editing").hidden=!!r||!closed; $("settled").hidden=!r;
    $("sheet-state").textContent = `R0${inspected+1} / ${r?"archived":"open sheet"}`;
    if (!r) {
      $("rule").value=draft.rule;
      $("orders").innerHTML=roles.map((p,i)=>`<div class="order-line"><span class="kicker">Seat 0${i+1}</span><h3>${p.name}</h3><label>Order <select aria-label="${p.name} order" data-seat="${i}" data-field="action">${actionOptions}</select></label><label>Cargo <select aria-label="${p.name} cargo" data-seat="${i}" data-field="lane">${cargoOptions}</select></label><small>Own stock: ${lanes.map((l,j)=>next.stocks[i][j]?`${l.short} ${next.stocks[i][j]}`:"").filter(Boolean).join(", ")||"none"}</small></div>`).join("");
      $("orders").querySelectorAll("select").forEach(el => {el.value=draft.orders[el.dataset.seat][el.dataset.field];});
      drawPacts(); readiness();
      return;
    }
    const halted=r.next.end==="redline", done=r.next.end==="survived";
    const title=halted?"Earth redline. No individual winner.":done?"The planet survived four settlements.":"Round settled.";
    const body=halted?"Gross extraction reached the shared floor before restoration. All deliveries, contracts and points are halted.":done?`Top influence: ${E.winners(r.next).map(i=>roles[i].name).join(" and ")} (${Math.max(...r.next.scores)}). Survival does not erase the district's unmet needs.`:cases[inspected].question;
    $("verdict").className=`result${halted?" error":""}`;
    $("verdict").innerHTML=`<span class="kicker">Decision record / R0${inspected+1}</span><h3>${title}</h3><p>${body}</p>`;
    $("receipts").innerHTML=r.receipts.map((x,i)=>`<tr><td>${roles[i].name}</td><td>${actions[f.orders[i].action]}${f.orders[i].action==="pass"?"":" · "+lanes[f.orders[i].lane].short}</td><td>${x.note}${x.landed?" · "+x.landed+" in":""}</td><td>${x.mandate?"Met (+2)":"—"}</td><td>${x.points} / ${r.next.scores[i]}</td></tr>`).join("");
    $("contracts-read").textContent=halted?"Compacts not settled.":r.compacts.length?r.compacts.map(p=>`${roles[p.a].name} + ${roles[p.b].name} · ${lanes[p.lane].short}: ${p.kept?"kept (+1 each)":"unfilled (no bonus)"}.`).join(" "):"No registered compacts.";
    $("advance").hidden=inspected===3 || halted; $("advance").textContent=inspected+1<history.length?"Inspect next settlement →":"Open next briefing →";
    $("compare").setAttribute("aria-pressed",comparing); $("comparison").hidden=!comparing;
    if (comparing) {
      const other=E.resolve(atStart(),{...f,rule:f.rule==="open"?"executive":"open"});
      $("comparison").textContent=`Other queue, same eight orders (not saved): ${lanes.map((l,i)=>`${l.short} ${r.landed[i]} → ${other.landed[i]} landed`).join("; ")}. Kept compacts ${r.compacts.filter(p=>p.kept).length} → ${other.compacts.filter(p=>p.kept).length}.`;
    }
  }
  function drawFloor(r) {
    const entries=sittings[inspected]||[], closed=F.sealed(entries), m=F.motions[inspected];
    $("case-motion").textContent=m.motion;$("motion").textContent=m.motion;
    $("rebuttal").textContent=`Objection: ${m.against}`;$("falsifier").textContent=`Evidentiary test: ${m.test}`;
    $("minutes").replaceChildren();
    for(const e of entries){
      const li=document.createElement("li"), note=document.createElement("small");
      li.textContent=`${roles[e.seat].name} · ${e.kind==="yield"?"Yielded the floor":`${e.kind==="challenge"?"Challenge":"Argument"}: ${e.claim}`}`;
      if(e.kind!=="yield"){
        note.textContent=`Basis: ${e.basis} | Forecast ${e.forecast} public ${lanes[e.lane].short.toLowerCase()} lots${r?` · observed ${r.landed[e.lane]}${r.next.end==="redline"?" (settlement halted)":""}`:""}.`;
        li.append(note);
      }
      $("minutes").append(li);
    }
    $("floor-state").textContent=r&&!entries.length?"Earlier edition: no floor minutes recorded.":closed?"Floor closed · 8/8 delegations heard or yielded.":`${entries.length}/8 delegations heard or yielded.`;
    $("floor-input").hidden=!!r||closed;$("sample").hidden=!!r;
    const eligible=roles.map((p,i)=>entries.some(e=>e.seat===i)?"":option(i,p.name)).join("");
    const old=$("speaker").value;
    $("speaker").innerHTML=eligible;
    if(old && Array.from($("speaker").options).some(o=>o.value===old))$("speaker").value=old;
    city.floor(r||closed?-1:+$("speaker").value,false);
    return closed;
  }
  function filedChoiceEvidence(){
    const r=report(),f=sheet(), alternate=E.resolve(atStart(),{...f,rule:f.rule==="open"?"executive":"open"});
    const doc={edition:"Meridian seminar 03",setup:{...config,...opening},round:inspected+1,motion:F.motions[inspected].motion,
      opening:atStart(),case:cases[inspected],minutes:sittings[inspected]||[],filed:f,observed:r,streetObservation:city.observation(),
      otherQueue:{rule:f.rule==="open"?"executive":"open",report:alternate},
      openingBulletinTrials:["counter","universal"].map(b=>MeridianStreets.trial(cases[inspected].demand,r.landed,r.next.end==="redline",b,config)),
      interpretation:"Same opening stocks and orders; only priority changes. Invented teaching units, not evidence about real populations."};
    const url=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download=`meridian-round-${inspected+1}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function drawPacts() {
    $("pact-count").textContent=`${draft.pacts.length} / 4`;
    $("pacts").innerHTML=draft.pacts.map((p,i)=>`<li>${roles[p.a].name} + ${roles[p.b].name} · ${lanes[p.lane].short} <button type="button" class="secondary" data-remove="${i}" aria-label="Remove compact ${i+1}">Remove</button></li>`).join("");
  }
  function readiness() {
    const n=draft.orders.filter(o=>o.action).length;
    $("ready").textContent=`${n} of 8 orders filed`; $("resolve").disabled=n!==8;
  }
  function render() {
    const r=report(), c=cases[inspected], s=atStart();
    const count=history.length+(state().end?0:1);
    $("history").innerHTML=Array.from({length:count},(_,i)=>option(i,`R0${i+1} · ${history[i]?"Settled":"Open"}`)).join(""); $("history").value=inspected;
    $("case-number").textContent=`0${inspected+1} / 04`; $("case-tag").textContent=c.tag; $("case-title").textContent=c.title; $("case-lead").textContent=c.lead; $("witness").textContent=c.witness;
    const earth=r?r.next.earth:s.earth;
    $("integrity-value").textContent=`${earth} / ${E.MAX_EARTH}`; $("earth-fill").style.width=`${100*earth/E.MAX_EARTH}%`;
    const available=r?.available||c.supply.map((n,l)=>n+s.carry[l]);
    $("manifest").innerHTML=lanes.map((l,i)=>`<tr><td><i class="dot" style="--cargo:${l.color}"></i>${l.destination}</td><td>${available[i]}</td><td>${c.demand[i]}</td><td>${r?r.landed[i]:"Pending"}</td><td>${r?r.held[i]:"—"}</td><td>${r?Math.max(0,c.demand[i]-r.landed[i]):"—"}</td></tr>`).join("");
    drawMap();drawLens();drawCouncil();
  }
  function invalidateAdvice() {
    adviceGeneration++; $("ai-answer").textContent=""; $("ask").disabled=false; $("suggestion").textContent=""; lastSuggestion=-1;
  }
  function clearSpeech(){for(const id of ["claim","basis","forecast"])$(id).value="";$("speech-kind").value="argue";speechFields();notice("floor-error","");}
  function speechFields(){for(const id of ["claim","basis","forecast-lane","forecast"])$(id).disabled=$("speech-kind").value==="yield";}
  function inspect(i) { inspected=i; comparing=false; clearSpeech(); invalidateAdvice(); notice("action-note",""); persist(); render(); }
  function confirmAction(title,message,act) {
    const dialog=$("confirm"); dialog.returnValue=""; $("confirm-title").textContent=title; $("confirm-text").textContent=message;
    dialog.addEventListener("close",()=>{if(dialog.returnValue==="yes") act();},{once:true}); dialog.showModal();
  }
  function shuffle() {
    const r=roles[Number($("advisor-seat").value)], c=cases[inspected];
    const choices=[r.offer,`Try a conditional concession: ${r.concession}`,`Name your alternative before asking for a signature: ${r.batna}`,`Test the offer against this round: ${c.fork}`,`Ask the receiving district to test the claim: ${lanes[r.focus].signal}`];
    lastSuggestion=(lastSuggestion+1+Math.floor(Math.random()*(choices.length-(lastSuggestion<0?0:1))))%choices.length;
    $("suggestion").textContent=`Offline card · ${choices[lastSuggestion]}`;
  }
  async function ask() {
    const generation=++adviceGeneration; $("ask").disabled=true;
    try {
      const origin=MeridianSetup.proxyOrigin($("proxy").value);
      const prompt=`For a fictional classroom resource-allocation game: seat "${roles[Number($("advisor-seat").value)].name}", case "${cases[inspected].title}". Suggest one nonviolent opening offer and one question about fair access in two sentences. Do not speak as a real person or invent facts.`;
      $("ai-answer").textContent="Waiting for advisory text…";
      const res=await fetch(origin+"/api/claude",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({max_tokens:160,messages:[{role:"user",content:prompt}]}),credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:AbortSignal.timeout(15000)});
      if(!res.ok) throw Error(`Proxy returned HTTP ${res.status}.`);
      const reply=await res.json(), text=reply.content?.find(x=>x.type==="text" && typeof x.text==="string" && x.text.trim())?.text;
      if(!text) throw Error("Proxy returned no advisory text.");
      if(generation===adviceGeneration) $("ai-answer").textContent=`AI suggestion · unverified: ${text}`;
    } catch(e) { if(generation===adviceGeneration) $("ai-answer").textContent=`Advisor unavailable: ${e.message} Offline cards and play are unaffected.`; }
    finally { if(generation===adviceGeneration) $("ask").disabled=false; }
  }
  $("lanes").innerHTML=lanes.map((l,i)=>`<button style="--cargo:${l.color}" data-lane="${i}"><i class="dot"></i>${l.short}</button>`).join("");
  $("lens").innerHTML=lenses.map((v,i)=>option(i,v)).join(""); $("lens").value=config.lens;
  for(const id of ["sign-a","sign-b","advisor-seat"]) $(id).innerHTML=seatOptions;
  $("sign-b").value=1; $("sign-lane").innerHTML=cargoOptions;
  $("forecast-lane").innerHTML=cargoOptions;
  $("speech-kind").onchange=speechFields;
  $("speaker").onchange=()=>{clearSpeech();city.floor(+$("speaker").value,false);};
  $("file-speech").onclick=()=>{
    const seat=+$("speaker").value, kind=$("speech-kind").value;
    const e=kind==="yield"?{seat,kind}:{seat,kind,claim:$("claim").value.trim(),basis:$("basis").value.trim(),
      lane:+$("forecast-lane").value,forecast:$("forecast").valueAsNumber};
    try{sittings[inspected]=F.file(sittings[inspected]||[],e);}
    catch(err){notice("floor-error",err.message);return;}
    clearSpeech();persist();drawCouncil();
  };
  const seeFloor=()=>{view="district";drawMap();city.floor(F.sealed(sittings[inspected]||[])||report()?-1:+$("speaker").value,true);};
  $("enter-floor").onclick=seeFloor;
  $("view-speaker").onclick=()=>{seeFloor();$("board").scrollIntoView();};
  $("export-round").onclick=filedChoiceEvidence;
  $("observe-settled").onclick=()=>{view="district";drawMap();$("city-camera").value="follow";$("city-camera").dispatchEvent(new Event("change"));};
  $("earth-view").onclick=()=>{view="earth";drawMap();}; $("district-view").onclick=()=>{view="district";drawMap();};
  $("lanes").onclick=e=>{const el=e.target.closest("[data-lane]");if(el){lane=Number(el.dataset.lane);drawMap();if(view==="district")city.bay(lane);}};
  $("history").onchange=e=>inspect(Number(e.target.value)); $("lens").onchange=drawLens;
  $("rule").onchange=e=>{draft.rule=e.target.value; persist();drawLens();};
  $("orders").onchange=e=>{const {seat,field}=e.target.dataset; draft.orders[seat][field]=field==="lane"?Number(e.target.value):e.target.value; persist();readiness();};
  $("sample").onclick=()=>{
    const load=()=>{draft=E.sample();sittings[inspected]=F.example(inspected);clearSpeech();persist();render();notice("action-note","Example minutes and choices loaded. Change any order or queue rule before settling.");};
    confirmAction("Load the teaching example?","Replace this round's public interventions, draft orders and compacts with an illustrative hearing. Earlier settlements won't change.",load);
  };
  $("sign").onclick=()=>{
    const pact={a:Number($("sign-a").value),b:Number($("sign-b").value),lane:Number($("sign-lane").value)};
    try {E.check({...draft,pacts:[...draft.pacts,pact]},true);}
    catch(e){notice("action-note",e.message);return;}
    draft.pacts.push(pact);persist();drawPacts();notice("action-note","Compact recorded for this settlement.");
  };
  $("pacts").onclick=e=>{const el=e.target.closest("[data-remove]");if(el){draft.pacts.splice(Number(el.dataset.remove),1);persist();drawPacts();notice("action-note","Compact removed.");}};
  $("resolve").onclick=()=>{
    confirmAction("Settle all eight orders?","This files the simultaneous reveal. Gross overdraw is checked against Earth's redline before any repairs or points.",()=>{
      const r=E.resolve(state(),draft); log.push(draft);history.push(r);draft=newDraft();inspect(inspected);
      $("verdict").scrollIntoView({block:"center"}); $("verdict").focus({preventScroll:true});
    });
  };
  $("advance").onclick=()=>{inspect(inspected+1);$("board").scrollIntoView();};
  $("compare").onclick=()=>{comparing=!comparing; drawCouncil();};
  $("reset").onclick=()=>confirmAction("Start a new assembly?","Replace this tab's drafts, scores and settlement history. Other tabs and devices are not changed.",()=>{
    log=[];history=[];sittings=[];session++;opening={earth:config.earth,treasury:config.treasury};draft=newDraft();saveAllowed=true;notice("storage-note","");inspect(0);$("board").scrollIntoView();
  });
  $("shuffle").onclick=shuffle; $("advisor-seat").onchange=()=>{invalidateAdvice();shuffle();}; $("ask").onclick=ask;
  const printFolds=[$("dossier-fold"),$("case-fold")]; let printState=[];
  window.addEventListener("beforeprint",()=>{printState=printFolds.map(el=>el.open);printFolds.forEach(el=>el.open=true);});
  window.addEventListener("afterprint",()=>printFolds.forEach((el,i)=>el.open=printState[i]));
  $("print").onclick=()=>window.print();
  restore();showGuide();render();
  if(saveAllowed)try{$("proxy").value=sessionStorage.getItem(MeridianSetup.proxyKey)||"";}catch(e){notice("storage-note",`Could not load optional proxy origin (${e.name}). Enter it manually if needed.`);}
  if(location.hash==="#new-assembly"){location.hash="board";$("reset").click();}
})();
