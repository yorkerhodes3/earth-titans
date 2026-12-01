"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const N=require("../docs/explore.js"),camera=require("../docs/meridian-camera.js"),D=require("../docs/district.js");
const setup=require("../docs/setup.js"),speech=require("../docs/addresses.js");

test("the dollhouse fits portrait and landscape viewports; picking a landmark round-trips to its world point",()=>{
  for(const [w,h] of [[390,720],[1360,850],[844,200]]){
    const r=N.homeRange(w,h),a=.4,b=.82;
    const cam=camera.basis([r*Math.sin(a)*Math.cos(b),1+r*Math.sin(b),r*Math.cos(a)*Math.cos(b)],[0,1,0]);
    for(const x of [-42.5,42.5])for(const z of [-39.5,41.5])for(const y of [-4.2,11]){
      const p=camera.project([x,y,z],cam,w,h);
      assert.ok(p.x>w*.05&&p.x<w*.95&&p.y>h*.05&&p.y<h*.95);
    }
    const picked=N.ground(cam,camera.project([22,1,-14],cam,w,h),w,h);
    assert.ok(Math.hypot(picked[0]-22,picked[2]+14)<1e-8);
  }
});
test("landing above a roof or an occupied street chooses nearby open pavement, not the starting promenade",()=>{
  const bodies=D.stationary(),roof=[-23,-14],w=D.landAt(...roof,bodies);
  assert.ok(D.walkable(w.x,w.z));assert.ok(Math.hypot(w.x-roof[0],w.z-roof[1])<8);
  bodies.push(w);const next=D.landAt(w.x,w.z,bodies);
  assert.ok(D.distance(next,w)>=next.r+w.r);assert.ok(D.distance(next,w)<2);
});
test("two-finger gestures do not select a resident on lift, and one remaining finger rebases cleanly",t=>{
  const oldRaf=global.requestAnimationFrame,oldCancel=global.cancelAnimationFrame;
  global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
  t.after(()=>{if(oldRaf)global.requestAnimationFrame=oldRaf;else delete global.requestAnimationFrame;
    if(oldCancel)global.cancelAnimationFrame=oldCancel;else delete global.cancelAnimationFrame;});
  const canvas=Object.assign(new EventTarget(),{focus(){},setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0})});
  const singles=[],pairs=[],taps=[];
  const cancel=N.touchSurface(canvas,{one:(x,y)=>singles.push([x,y]),two:(a,b,factor)=>pairs.push([b.x-a.x,factor]),tap:p=>taps.push(p),double:p=>taps.push(p)});
  function finger(type,id,x){canvas.dispatchEvent(Object.assign(new Event(type),{pointerType:"touch",pointerId:id,clientX:x,clientY:45}));}
  finger("pointerdown",1,100);finger("pointerdown",2,140);finger("pointermove",1,90);finger("pointermove",2,170);
  finger("pointerup",2,170);finger("lostpointercapture",2,170);finger("pointermove",1,92);finger("pointerup",1,92);
  assert.deepEqual(pairs,[[10,2]]);assert.deepEqual(singles,[[2,0]]);assert.deepEqual(taps,[]);cancel();
  const cfg=setup.parse(new URLSearchParams("camera=dollhouse&touchDrag=pan&streetDrag=steer&doubleTap=off&sensitivity=1.5"));
  assert.deepEqual(setup.parse(new URL(setup.link("index.html",cfg),"https://example.test/").searchParams),cfg);
});
test("demo narration follows both the inspected case and the seat holding the floor, never a closed seat",()=>{
  const compute=speech.address(0,0),food=speech.address(0,6),harvest=speech.address(2,6);
  assert.match(compute[0].text,/canal/);assert.match(compute[1].text,/compute/);
  assert.deepEqual(food[0],compute[0]);assert.match(food[1].text,/kitchen/);
  assert.match(harvest[0].text,/harvest/);assert.deepEqual(harvest[1],food[1]);assert.equal(speech.address(0,-1),null);
});
