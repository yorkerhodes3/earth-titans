"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const S=require("../docs/residents.js"), F=require("../docs/floor.js"), E=require("../docs/engine.js");
const {cases}=require("../docs/data.js");

test("the hearing closes only after eight different seats speak or yield; forecasts are committed before settlement",()=>{
  const eight=F.example(0), seven=eight.slice(0,7);
  assert.equal(F.sealed(seven),false);
  assert.throws(()=>F.file(seven,eight[0]),/one intervention/);
  for(const entry of [{...eight[7],basis:" "},{...eight[7],forecast:NaN},{...eight[7],forecast:.5}])
    assert.throws(()=>F.file(seven,entry),/forecast/);
  assert.equal(F.sealed(F.file(seven,{seat:7,kind:"yield"})),true);
  assert.equal(seven.length,7);
});

test("changing only the bulletin saves empty visits, not service shares; replay is reproducible",()=>{
  const report=E.resolve(E.fresh(),E.sample()), demand=cases[0].demand;
  const counter=S.trial(demand,report.landed,false,"counter"), posted=S.trial(demand,report.landed,false,"universal");
  assert.deepEqual([counter.served,counter.unfilled,counter.emptyVisits],[20,8,8]);
  assert.deepEqual([posted.served,posted.unfilled,posted.emptyVisits],[20,8,4]);
  assert.ok(posted.streetMetres<counter.streetMetres);
  assert.deepEqual(posted,S.trial(demand,report.landed,false,"universal"));
  const other=E.resolve(E.fresh(),{...E.sample(),rule:"executive"});
  assert.equal(S.trial(demand,other.landed,false,"universal").served,12);
});

test("real walk, bounded queues, read-only receipts and per-resource conservation through the final return",()=>{
  const demand=[1,3,1,1],lots=[0,2,4,0],w=S.create(demand,lots),start=w.people.map(a=>[a.x,a.z]);
  for(let i=0;i<100;i++)S.step(w,.05);
  assert.ok(w.people.some((a,i)=>Math.hypot(a.x-start[i][0],a.z-start[i][1])>2));
  assert.ok(w.people.every(a=>a.route.every((n,i)=>i===0||S.neighbors[a.route[i-1]].includes(n))));
  for(let i=0;i<6000&&!w.finished;i++)S.step(w,.05);
  assert.equal(w.finished,true);
  for(let l=0;l<4;l++){
    const filled=w.people.filter(a=>a.lane===l&&a.received);
    assert.equal(filled.length,Math.min(lots[l],demand[l])*S.perLot);
    assert.equal(w.left[l]+filled.length,w.initial[l]);
    assert.ok(filled.every(a=>a.state==="home"));
  }
  assert.deepEqual(lots,[0,2,4,0]);
});

test("the redline stops the street experiment without claiming anyone was served or made a failed visit",()=>{
  const t=S.trial(cases[0].demand,[0,0,0,0],true,"universal");
  assert.deepEqual(t,{bulletin:"universal",served:0,unfilled:0,emptyVisits:0,streetMetres:0,halted:true});
});
