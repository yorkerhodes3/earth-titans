"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const street=require("../docs/street-lines.js"),crowd=require("../docs/crowd.js"),town=require("../docs/town.js");
const addresses=require("../docs/addresses.js"),data=require("../docs/data.js"),sheet=require("../docs/recording-sheet.js");
const docs=path.resolve(__dirname,"..","docs");
const human=(id,kind,x,z,more={})=>({id,kind,x,z,name:`Actor ${id}`,moving:false,...more});
const world=()=>({people:[],town:[],groups:[],event:"none",closed:false});
const choices=(w,eye,reaction="auto")=>street.encounters(w,crowd.observe(w,reaction,0),eye);

test("merchant, family and playmate lines require the right people and navigation stop",()=>{
  const w=world(),a=human(100,"man",-5,6.1,{group:0}),b=human(101,"child",-4.1,6.1,{group:0}),c=human(105,"child",-3.5,6.1,{group:1}),dog=human(106,"dog",-4.5,6.1,{group:1});
  w.town=[a,b,c,dog];w.groups=[{guide:a,members:[a,b],gathered:true,goal:12},{guide:c,members:[c,dog],gathered:true,goal:12}];
  const list=()=>choices(w,[-5,2,7]);
  assert.deepEqual(list().find(e=>e.id==="counter").actors,[a,street.sellers[0]]);
  assert.deepEqual(list().find(e=>e.id==="play").actors,[b,a]);assert.deepEqual(list().find(e=>e.id==="playmates").actors,[b,c]);
  assert.ok(list().some(e=>e.id==="giggle"));assert.ok(list().every(e=>!e.actors.includes(dog)));
  assert.equal(town.browsingStall(w,c),null);w.groups[0].goal=31;assert.equal(town.browsingStall(w,a),null);assert.ok(!list().some(e=>e.id==="playmates"));
  a.moving=true;assert.ok(!list().some(e=>["play","giggle","counter"].includes(e.id)));
  w.event="argument";assert.ok(!list().some(e=>["playmates","grain","jars"].includes(e.id)));
});
test("a local seeded exchange answers the original speaker, rests, varies, and cancels when a partner leaves",()=>{
  const w=world(),a=human(0,"woman",-29,-20,{state:"home"}),b=human(1,"man",-28,-20,{state:"home"});
  w.people=[a,b];const eye=[-29,2,-20],before=structuredClone(w),sample=seed=>{
    const d=street.director(seed),out=[],seen=new Set();for(let i=0;i<800;i++){
      const t=i*.1,scene=crowd.observe(w,"auto",t),turn=d.step(w,scene,eye,t);street.stage(turn,scene.poses);
      if(turn&&!seen.has(turn.token)){seen.add(turn.token);out.push([turn.line.id,turn.actor.id,t]);}
    }return out;
  };
  const run=sample(3181);assert.deepEqual(run,sample(3181));assert.deepEqual(w,before);
  assert.ok(run.length>=6);assert.equal(run[0][0].slice(0,-1),run[1][0].slice(0,-1));assert.deepEqual([run[0][1],run[1][1]],[0,1]);
  assert.ok(run[2][2]-run[0][2]>=14);assert.notEqual(run[0][0],run[2][0]);
  assert.ok([1,2,3,4,5].some(seed=>JSON.stringify(sample(seed))!==JSON.stringify(run)));
  const d=street.director(9);assert.ok(d.step(w,crowd.observe(w,"auto",0),eye,0));b.moving=true;
  assert.equal(d.step(w,crowd.observe(w,"auto",1),eye,1),null);b.moving=false;
  assert.deepEqual(choices(w,[0,80,0]),[]);w.closed=true;assert.deepEqual(choices(w,eye),[]);
});
test("unfilled claims and crowd interjections are tied to the actual receipt, place and reaction",()=>{
  const w=world(),a=human(5,"man",0,-7,{state:"unmet"}),b=human(6,"woman",1,-7,{state:"home"});
  w.people=[a,b];assert.deepEqual(choices(w,[0,2,-7]).find(e=>e.id==="notice").actors,[a,b]);
  a.state="home";assert.ok(!choices(w,[0,2,-7]).some(e=>e.id==="notice"));
  w.people=[];a.group=0;w.town=[a];w.groups=[{guide:a,gathered:true}];
  for(const [event,response] of [["debate","heckling"],["argument","anger"],["shipment","joy"],["bout","taunting"]]){
    w.event=event;Object.assign(a,{x:town.events[event].x,z:town.events[event].z});const eye=[a.x,2,a.z];
    assert.ok(choices(w,eye,response).some(e=>e.id===event));assert.ok(!choices(w,eye,"silence").some(e=>e.id===event));
    a.kind="child";assert.ok(!choices(w,eye,response).some(e=>e.id===event));a.kind="man";
    w.groups[0].gathered=false;assert.ok(!choices(w,eye,response).some(e=>e.id===event));w.groups[0].gathered=true;
  }
});
test("recording checklist covers every playable cast, original text and cue; stock street banks match exactly",()=>{
  const rows=sheet.build(addresses,data,street),context=vm.createContext({});
  for(const voice of ["woman","man","child"])vm.runInContext(fs.readFileSync(path.join(docs,"voices",`street-${voice}.js`),"utf8"),context);
  const expected=[];
  for(const line of street.lines){
    const row=rows.find(r=>r.id===line.id);assert.equal(row.text,line.text);assert.ok(row.direction&&row.takes.length===line.voices.length);
    for(const kind of line.voices)if(!line.cue)expected.push(`${kind}-${line.id}`);
  }
  assert.deepEqual(Object.keys(context.MeridianStreetTakes).sort(),expected.sort());
  for(const [id,p] of Object.entries(addresses.passages)){
    assert.equal(rows.find(r=>r.id===id).text,p.text);assert.equal(rows.find(r=>r.id===`legacy-${id}`).text,p.original);
  }
  for(const [id] of street.ambience)assert.ok(rows.some(r=>r.id===`cue-${id}`));
  assert.deepEqual(rows.find(r=>r.id==="cue-silence").takes,[]);
  assert.deepEqual(rows.flatMap(r=>r.takes).filter(t=>t.shipped).map(t=>t.key),["archel-case-1"]);
  const master=sheet.markdown(rows);assert.equal(fs.readFileSync(path.join(docs,"voice-recording-checklist.md"),"utf8").replace(/\r\n/g,"\n"),master);
  const checked=sheet.markdown(rows,new Set(["street-child-play-1-1"]));assert.match(checked,/- \[x\].*child-play-1-1\.mp3/);
});
