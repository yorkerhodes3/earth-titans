"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const E = require("../docs/engine.js");
const {roles} = require("../docs/data.js");
const pass = () => ({...E.blank(), orders:roles.map(()=>({action:"pass",lane:0}))});

test("the same eight orders change access and a grain compact when priority changes",()=>{
  const before=E.fresh(), example=E.sample(), open=E.resolve(before,example), exec=E.resolve(before,{...example,rule:"executive"});
  assert.deepEqual(open.landed,[1,2,2,0]);
  assert.deepEqual(exec.landed,[1,1,1,0]);
  assert.equal(open.output,exec.output);
  assert.equal(open.compacts[0].kept,true);
  assert.equal(exec.compacts[0].kept,false);
  assert.deepEqual(open.receipts.slice(5,7).map(r=>[r.mandate,r.points]),[[true,4],[true,4]]);
  assert.equal(exec.receipts[6].note,"Queue shortfall");
  assert.deepEqual(before,E.fresh());
});
test("prior reserve releases do not use a new slot or get counted twice as output; restoration lasts one round",()=>{
  const s=E.resolve(E.fresh(),{...E.sample(),rule:"executive"}).next, sheet=pass();
  sheet.orders[0]={action:"dispatch",lane:1};
  sheet.orders[1]={action:"dispatch",lane:1};
  const r=E.resolve(s,sheet);
  assert.deepEqual(r.available,[3,1,2,2]);
  assert.equal(r.landed[1],2);
  assert.equal(r.routed[1],1);
  assert.equal(r.left[1],0);
  assert.equal(r.output,1);
  assert.equal(r.next.stocks[0][1],0);
  assert.equal(s.stocks[0][1],1);
  assert.deepEqual(r.next.carry,[0,0,0,0]);
});
test("ties rotate between rounds independently of the clerk, and excess demand creates no inventory",()=>{
  const sheet=pass(); sheet.orders[0]=sheet.orders[1]={action:"dispatch",lane:0};
  const r1=E.resolve(E.fresh(),sheet);
  assert.deepEqual(r1.receipts.slice(0,2).map(r=>r.landed),[1,0]);
  sheet.orders[0]=sheet.orders[1]={action:"dispatch",lane:1};
  const r2=E.resolve(r1.next,sheet);
  assert.deepEqual(r2.receipts.slice(0,2).map(r=>r.landed),[0,1]);
});
test("exact redline precedes restoration, scoring, new supply and contract settlement",()=>{
  const f=pass(); f.orders.forEach((o,i)=>o.action=i<4?"draw":"restore");
  const r=E.resolve(E.fresh(),f);
  assert.equal(r.next.earth,6);
  assert.equal(r.next.end,"redline");
  assert.equal(r.output,0);
  assert.equal(r.next.treasury,8);
  assert.deepEqual(r.next.carry,[0,0,0,0]);
  assert.deepEqual(r.next.scores,Array(8).fill(0));
  assert.deepEqual(E.winners(r.next),[]);
  assert.throws(()=>E.resolve(r.next,pass()),/adjourned/);
});
test("below the draw limit, emergency lots bypass ordinary capacity and repairs follow gross draw",()=>{
  const f=pass(); f.orders[1]={action:"draw",lane:0}; f.orders[2]={action:"restore",lane:0};
  const r=E.resolve(E.fresh(),f);
  assert.equal(r.next.earth,16); assert.equal(r.landed[0],2); assert.equal(r.left[0],1); assert.equal(r.output,2); assert.equal(r.next.treasury,6);
});
test("only two genuine named dispatches fulfill a compact, not emergency delivery or an unfilled pledge",()=>{
  const f=pass(); f.orders[0]={action:"draw",lane:0}; f.orders[1]={action:"dispatch",lane:0};
  f.pacts=[{a:0,b:1,lane:0}]; const r=E.resolve(E.fresh(),f);
  assert.equal(r.landed[0],3); assert.equal(r.compacts[0].kept,false);
  assert.equal(r.receipts[0].kept,false);
  assert.throws(()=>E.check({...f,pacts:[...f.pacts,{a:1,b:2,lane:0}]}),/only one/);
  assert.throws(()=>E.check({...f,pacts:[{a:0,b:0,lane:2}]}),/different/);
  assert.throws(()=>E.resolve(E.fresh(),E.blank()),/every seat/);
});
test("all four authored cases end the game, tied leaders share the result, earlier scores cannot survive collapse",()=>{
  const f=pass(); f.orders[0]=f.orders[1]={action:"restore",lane:2};
  let s=E.fresh(); for(let i=0;i<4;i++){ assert.deepEqual(E.winners(s),[]); s=E.resolve(s,f).next; }
  assert.equal(s.end,"survived"); assert.deepEqual(E.winners(s),[0,1]); assert.throws(()=>E.resolve(s,f),/adjourned/);
  const lead=E.resolve(E.fresh(),E.sample()).next, crash=pass();
  crash.orders.slice(0,4).forEach(o=>o.action="draw");
  const lost=E.resolve(lead,crash).next;
  assert.ok(Math.max(...lost.scores)>0); assert.deepEqual(E.winners(lost),[]);
});
