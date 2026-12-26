"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {rehearsal}=require("../tools/witness-packet.js");
const {familyCast,breakdown}=require("../tools/family-cast.js");
const {candidate,histories}=require("../tools/corpus-rehearsal.js");
const {replay}=require("../tools/seminar-replay.js");
const {roles,edition}=require("../concepts/live-witness/roles.json");
const examples=require("../concepts/offline-dialogue/seed-cards.json");
const data=require("../docs/data.js"),streets=require("../docs/residents.js"),{sellers}=require("../docs/street-lines.js");

test("the casting book covers the seats, stalls, lead errands and original households without importing real biographies",()=>{
  const index=new Map(roles.map(r=>[r.id,r]));
  assert.equal(index.size,roles.length);
  for(const [i,seat] of data.roles.entries()){
    const card=index.get(`seat-${i+1}`);
    assert.equal(card.role,seat.name);assert.equal(card.access,"vacant-seat");
    assert.ok(!JSON.stringify(roles).includes(seat.person));
  }
  for(const role of [...streets.jobs,...sellers.map(v=>v.name),"Granary clerk","Noticeboard clerk","Quay steward","School buyer","Repair apprentice"]){
    assert.equal(roles.filter(a=>a.role===role).length,1,role);
  }
  const city=streets.create(data.cases[0].demand,[1,2,2,0]);
  for(const a of city.town.filter(a=>a.kind!=="dog"&&!/\d/.test(a.name))){
    const card=roles.find(r=>r.name.split(" ")[0]===a.name);
    assert.ok(card,a.name);
    if(a.kind==="child")assert.equal(card.access,"authored-only");
  }
  for(const card of roles){
    assert.ok(Number.isInteger(card.age)&&card.age>0);
    for(const text of [card.family,card.history,card.politicalLeaning,card.goals.personal,card.goals.governance,card.goals.forum,
      card.tension,card.revisesWhen,card.delivery,card.example,card.limit])assert.ok(text.trim(),card.id);
    for(const relative of Object.keys(card.kin))assert.ok(index.get(relative)?.kin[card.id],`${card.id} / ${relative}`);
  }
});

test("only authorized facts survive projection and family links never grant another role's records",()=>{
  for(const actor of roles){
    if(actor.access==="authored-only"){
      assert.throws(()=>rehearsal(actor.id,"open"),/adult interview role/);continue;
    }
    const p=rehearsal(actor.id,"open");
    assert.deepEqual(Object.keys(p.facts).sort(),actor.reads.slice().sort(),actor.id);
    assert.deepEqual(p.writeActions,[]);assert.deepEqual(p.unknown,[]);
    assert.throws(()=>{p.persona.goals.forum="altered";},TypeError);
    assert.throws(()=>{p.facts.newFact=true;},TypeError);
    assert.doesNotMatch(JSON.stringify(p),/"(?:private|stocks|orders|minutes|agent_id|credentials|proxy|person)":/);
  }
  assert.deepEqual(rehearsal("grain-seller","open"),rehearsal("grain-seller","executive"));
  const clerk=rehearsal("granary-clerk","executive"),food=rehearsal("seat-7","executive");
  assert.deepEqual(clerk.facts["grain.compacts"],{registered:1,kept:0});
  assert.equal(clerk.facts["grain.landed"],1);assert.equal(clerk.facts["grain.held"],1);
  assert.equal(clerk.facts["own.delivery"],undefined);assert.equal(food.facts["grain.compacts"],undefined);
  assert.deepEqual(food.facts["own.delivery"],{lane:"grain",lots:0});
  assert.equal(rehearsal("seat-6","executive").facts["own.delivery"].lots,1);
  assert.equal(rehearsal("granary-clerk","open").facts["grain.landed"],2);
});

test("a journey is time-bound; a halted settlement is neither a missed errand nor a zero-lot receipt",()=>{
  const early=rehearsal("kitchen-runner","open",0),later=rehearsal("kitchen-runner","open",8);
  assert.equal(early.facts["self.errand"].state,"outbound");
  assert.equal(later.facts["self.errand"].state,"returning");
  assert.equal(later.facts["self.errand"].received,true);
  assert.equal(rehearsal("ada","open",0).facts["self.visit"].outing,"hear petitions");
  const stopped=rehearsal("granary-clerk","redline");
  assert.equal(stopped.status,"halted");assert.ok(!stopped.facts&&!stopped.persona);
  assert.throws(()=>rehearsal("unknown","open"),/adult interview role/);
  assert.throws(()=>rehearsal("seat-1","filed"),/open, executive or redline/);
  assert.throws(()=>rehearsal("ada","open",-1),/observation time/);
});

test("candidate responses cite only their speaker's fields and cannot confuse an absent, failed or kept compact",()=>{
  assert.equal(examples.edition,edition);assert.equal(examples.release,false);
  const ids=new Set();
  for(const c of examples.cards){
    assert.ok(!ids.has(c.id));ids.add(c.id);
    const actor=roles.find(r=>r.id===c.role);
    assert.ok(actor.reads&&c.requires.every(k=>actor.reads.includes(k)),c.id);
    for(const key of Object.keys(c.when))assert.ok(c.requires.includes(key));
    for(const slot of c.statement.matchAll(/\{([^}]+)\}/g))assert.ok(c.requires.includes(slot[1]));
    if(c.followUp)assert.ok(examples.cards.some(other=>other.role===c.role&&other.intent===c.followUp));
  }
  const base=rehearsal("granary-clerk","open");
  const match=facts=>examples.cards.filter(c=>c.intent==="grain-compact"&&candidate(c,{...base,facts})).map(c=>c.id);
  assert.deepEqual(match(rehearsal("granary-clerk","open").facts),["compact-kept"]);
  assert.deepEqual(match(rehearsal("granary-clerk","executive").facts),["compact-unfilled"]);
  assert.deepEqual(match({"grain.compacts":{registered:0,kept:0}}),["compact-absent"]);
  assert.deepEqual(match({"grain.compacts":{registered:2,kept:1}}),[]);
  assert.deepEqual(match({}),[]);
});

test("the seminar replay never promotes one-sided offers or carries the consent exercise into the heat round",()=>{
  const {filed,readBack,otherQueue,repeatInHeat}=replay();
  assert.deepEqual(filed.compacts,[]);
  assert.deepEqual(otherQueue.landed,filed.landed);
  assert.deepEqual(readBack.landed,filed.landed);
  assert.deepEqual(readBack.compacts.map(p=>[p.a+1,p.b+1,p.kept]),[[1,8,true],[4,7,true],[2,6,true]]);
  assert.deepEqual(repeatInHeat.compacts,[]);
  assert.deepEqual(repeatInHeat.next.scores,repeatInHeat.receipts.map((r,i)=>filed.next.scores[i]+r.points));
  assert.equal(repeatInHeat.receipts[7].landed,1);
  assert.equal(repeatInHeat.receipts[0].landed,0);
});

test("the original surname audit is separate from generated kin, and household links stay reciprocal",()=>{
  const original=breakdown(roles);
  assert.equal(original.ties,20);assert.equal(original.surnamePairs,21);
  assert.equal(original.related,31);assert.equal(original.relatedSeats,7);
  assert.equal(Object.keys(original.surnames).length,16);
  for(let ties=5;ties<=12;ties++)for(const seed of [1,16,3181,999999]){
    const cast=familyCast(ties,seed),index=new Map(cast.roles.map(a=>[a.id,a]));
    assert.equal(cast.summary.ties,ties);assert.ok(cast.summary.relatedSeats<=2);
    assert.equal(index.get("nia").kin.ada,"mother");assert.equal(index.get("nia").kin.piero,"father");
    assert.equal(index.get("ada").kin.piero,"husband");assert.equal(index.get("teo").kin.ivo,"father");
    assert.equal(index.get("oren").kin.sela,"wife");
    for(const source of roles){
      const current=index.get(source.id);
      assert.deepEqual(current.reads,source.reads);assert.equal(current.access,source.access);
      for(const id of Object.keys(source.kin)){
        const other=index.get(id);
        if(current.kin[id]){
          assert.equal(other.kin[current.id],roles.find(a=>a.id===id).kin[current.id]);
          assert.equal(current.name.split(" ").at(-1),other.name.split(" ").at(-1));
        }else{
          assert.notEqual(current.name.split(" ").at(-1),other.name.split(" ").at(-1));
          assert.doesNotMatch(JSON.stringify(current),new RegExp(`\\b${other.name.split(" ")[0]}\\b`));
        }
      }
    }
  }
  assert.deepEqual(breakdown(roles),original);
  for(const n of [4,13,5.5,NaN])assert.throws(()=>familyCast(n),/direct family ties/);
  for(const seed of [0,-1,1.5,1000000])assert.throws(()=>familyCast(8,seed),/seed/);
});

test("changing only the Orri connection changes language, never the clerk's evidence or authority",()=>{
  const apart=rehearsal("granary-clerk","open",25,5,16),together=rehearsal("granary-clerk","open",25,6,16);
  assert.deepEqual(apart.facts,together.facts);assert.deepEqual(apart.writeActions,together.writeActions);
  const c=examples.cards.find(c=>c.id==="intake-not-meals");
  assert.doesNotMatch(candidate(c,apart).perspective,/sister/);
  assert.match(candidate(c,together).perspective,/sister/);
  assert.equal(candidate(c,rehearsal("grain-seller","open")),null);
  assert.equal(candidate(c,rehearsal("granary-clerk","redline")),null);
});

test("corpus trials balance all eight counts, pair branches and isolate family randomness from settlement",()=>{
  const runs=histories(),other=histories(3181,9001);
  assert.deepEqual(runs,histories());assert.equal(runs.length,24);
  assert.equal(runs.filter(h=>h.split==="holdout").length,6);
  for(let n=5;n<=12;n++)assert.equal(runs.filter(h=>h.cast.ties===n).length,3);
  assert.notDeepEqual(runs.map(r=>r.cast),other.map(r=>r.cast));
  const outcomes=h=>h.rounds.map(r=>[r.sheet,r.primary.status,r.primary.candidates?.map(c=>c.statement),r.alternate.candidates?.map(c=>c.statement)]);
  assert.deepEqual(runs.map(outcomes),other.map(outcomes));
  for(const h of runs){
    const cast=familyCast(h.cast.ties,h.familySeed);assert.deepEqual(cast.summary,h.cast);
    for(const row of h.rounds){
      if(row.primary.status==="halted"){
        assert.equal(row,h.rounds.at(-1));assert.equal(row.localPrompts,undefined);
        assert.equal(row.alternate.status,"halted");continue;
      }
      assert.deepEqual(row.localPrompts.map(q=>q.role),["nia","teo","forum-chair"]);
      for(const branch of [row.primary,row.alternate])for(const c of branch.candidates){
        const role=cast.roles.find(r=>r.id===c.role),variant=examples.cards.find(a=>a.id===c.card).kinVariant;
        assert.notEqual(role.access,"authored-only");
        assert.equal(c.wording==="family",!!variant&&role.kin[variant.role]===variant.relation);
        assert.doesNotMatch(c.statement,/\{.*\}/);
      }
    }
  }
});
