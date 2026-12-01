"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const C=require("../docs/crowd.js"),sound=require("../docs/street-audio.js"),setup=require("../docs/setup.js");

test("nearby idle neighbors face one another and trade speaking turns without altering their feet or route",()=>{
  const people=[{id:2,x:0,z:0,name:"A"},{id:4,x:1,z:0,name:"B"},{id:5,x:.1,z:0,moving:true}];
  const w={people,town:[],groups:[],event:"none"},before=structuredClone(people);
  const first=C.observe(w,"auto",1),next=C.observe(w,"auto",4.2);
  assert.equal(first.talkers.length,1);assert.notEqual(first.talkers[0].id,next.talkers[0].id);
  assert.equal(first.poses.get(2).partner,"B");assert.equal(first.poses.get(4).partner,"A");
  assert.equal(first.poses.get(2).heading,Math.PI/2);assert.ok(!first.poses.has(5));
  assert.deepEqual(people,before);
});
test("only gathered, stationary human attendees react, and dispersal or a redline removes the cue sources",()=>{
  const town=[{id:100,x:0,z:-8,group:0},{id:101,x:1,z:-8,group:0},{id:102,x:-1,z:-8,group:0,kind:"dog"},
    {id:103,x:0,z:0,group:1},{id:104,x:0,z:-7,group:0,moving:true}];
  const w={people:[],town,groups:[{gathered:true,guide:town[0]},{gathered:false,guide:town[3]}],event:"debate"};
  const armShapes=new Set();
  for(const k of Object.keys(setup.fields.reaction.options).filter(k=>k!=="auto")){
    const scene=C.observe(w,k,2);
    assert.deepEqual([...scene.sources.values()],[{kind:k,x:.5,z:-8,count:2}]);assert.equal(scene.poses.get(100).kind,k);
    assert.equal(scene.poses.has(102)||scene.poses.has(103)||scene.poses.has(104),false);
    armShapes.add(JSON.stringify(C.posture(k,100,2).hands));
  }
  assert.equal(armShapes.size,7);
  assert.deepEqual(C.observe(w,"auto",2),C.observe(w,"auto",2));
  w.closed=true;assert.equal(C.observe(w,"joy",2).poses.size,0);
  w.closed=false;w.event="none";assert.equal(C.observe(w,"clapping",2).sources.size,0);
});
test("spatial levels are bounded nearby, fall with distance and pan relative to the camera's right",()=>{
  const cam={eye:[0,1.5,0],r:[1,0,0]},near=sound.spatial(cam,[2,1.5,0]),far=sound.spatial(cam,[22,1.5,0]);
  assert.deepEqual(sound.spatial(cam,cam.eye),{gain:1,pan:0});assert.ok(near.gain>far.gain*4);
  assert.equal(near.pan,1);assert.equal(sound.spatial({...cam,r:[-1,0,0]},[2,1.5,0]).pan,-1);
  assert.equal(sound.spatial(cam,[0,1.5,56]).gain,0);
});
