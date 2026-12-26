"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs"), {runInNewContext}=require("node:vm");
const Cloth=require("../docs/meridian-cloth.js");
const D=require("../docs/district.js"), S=require("../docs/residents.js"), T=require("../docs/town.js"), Setup=require("../docs/setup.js");
const Crowd=require("../docs/crowd.js"), StreetLines=require("../docs/street-lines.js");
const world=(options={},halted=false)=>S.create([2,2,2,1],[1,2,2,0],halted,"partial",{...Setup.defaults,...options});
const seconds=(w,n)=>{for(let i=0;i<Math.round(n*20);i++)S.step(w,.05);};
const art=runInNewContext(readFileSync(require.resolve("../docs/meridian-art.js"),"utf8")+"\nMeridianArt",
  {MeridianDistrict:D,MeridianCloth:Cloth,MeridianCrowd:Crowd,MeridianStreetLines:StreetLines,MeridianStreets:S});
const points=v=>Array.from({length:v.length/6},(_,i)=>v.slice(i*6,i*6+3));
const span=(vertices,axis)=>Math.max(...vertices.map(p=>p[axis]))-Math.min(...vertices.map(p=>p[axis]));
function harborFrame(w,t){
  w.time=t;
  return points(art.dynamicWorld(w,0,[],t,{poses:new Map()}).v).filter(([, ,z])=>z>25);
}
const sailboatFrame=(w,t)=>harborFrame(w,t).filter(([x,,z])=>z>D.quay.south&&x>D.pier.x+D.pier.w/2&&x<D.cargoLanding.x-2);

test("the merchant rig clears the canal and the sailing loop stays between the bowsprit and pontoon",()=>{
  const scene=art.staticWorld();
  const tableFront=Math.max(...points(scene.v.slice(scene.environmentEnd,scene.tableEnd)).map(p=>p[2]));
  const ship=points(scene.v.slice(scene.tableEnd,scene.rigidLength)).filter(([x,,z])=>x>0&&z>D.quay.south);
  const bow=Math.min(...ship.map(p=>p[0]));
  assert.ok(ship.every(([x,,z])=>x<D.canal.west&&z<tableFront));
  for(const s of [-1,1]){
    const rig=ship.filter(([x,y])=>s*(x-D.cargoLanding.x)>1&&y>4);
    assert.ok(span(rig,0)>3,"a broad sail on each side of the crane");
  }
  const dock=D.pier.z+D.pier.d/2;
  const w=world({visitors:0});
  w.people=[];
  const travel=[];
  for(let t=0;t<=144;t+=4){
    const harbor=harborFrame(w,t).filter(p=>p[2]>D.quay.south);
    const moored=harbor.filter(p=>p[0]<D.pier.x+D.pier.w/2);
    const sailing=harbor.filter(p=>p[0]>=D.pier.x+D.pier.w/2&&p[0]<D.cargoLanding.x-2);
    assert.ok(moored.some(([x,y,z])=>y<-.8&&z>dock&&Math.abs(x-D.pier.x)<1));
    assert.ok(moored.every(([,y,z])=>y>=D.pier.y-.1||z>dock));
    assert.ok(sailing.some(([,y])=>y>1));
    assert.ok(sailing.every(([x,,z])=>x<bow&&z>D.quay.south+2&&z<tableFront));
    travel.push(sailing.reduce((x,p)=>x+p[0],0)/sailing.length);
  }
  assert.ok(Math.max(...travel)-Math.min(...travel)>18,"the sailing boat must travel across the basin");
});

test("a becalmed sailboat can bob but does not sail away or trail a wake",()=>{
  const w=world({visitors:0,wind:0});
  const footprint=t=>{
    const boat=sailboatFrame(w,t);
    return [Math.min(...boat.map(p=>p[0])),Math.max(...boat.map(p=>p[0]))];
  };
  const [stern,bow]=footprint(0);
  assert.ok(bow-stern>5&&bow-stern<6,"only the hull and rudder, without a wake");
  assert.deepEqual(footprint(36),[stern,bow]);
});

test("both sailboat benches have open footwells with boots below seat height",()=>{
  const boat=sailboatFrame(world({visitors:0,wind:0}),0);
  // The calm boat starts level, pointing east. Probe the horizontal surfaces from above.
  function surface(x,z){
    let top=-Infinity;
    for(let i=0;i<boat.length;i+=3){
      const tri=boat.slice(i,i+3);
      if(!tri.every(p=>p[1]===tri[0][1]))continue;
      const edges=tri.map(([a,,b],j)=>{
        const [c,,d]=tri[(j+1)%3];
        return (c-a)*(z-b)-(d-b)*(x-a);
      });
      if(edges.every(n=>n>=0)||edges.every(n=>n<=0))top=Math.max(top,tri[0][1]);
    }
    return top;
  }
  for(const x of [-.26,1.76]){
    const seat=surface(x,33.27),floor=surface(x+.51,33.27);
    assert.ok(floor> -1.85&&seat-floor>.3&&seat-floor<.55);
    for(const z of [33.45,33.65]){
      const boot=surface(x+.51,z);
      assert.ok(boot>floor&&boot<floor+.18);
    }
  }
});

test("the blade follows both bends of the sailing loop and the tiller swings opposite it",()=>{
  const w=world({visitors:0});
  const straight=sailboatFrame(w,0).filter(([x,y])=>x< -1.35&&y> -1.75);
  assert.ok(straight.length&&straight.every(([, ,z])=>Math.abs(z-33.35)<.1));
  // The boat heads south at the east bend and north at the west bend.
  for(const [t,cx,heading] of [[35.7,13.9,1],[107.1,-10.9,-1]]){
    const boat=sailboatFrame(w,t);
    const blade=boat.filter(([,y,z])=>heading*(35.7-z)>2.85&&y> -1.75);
    assert.ok(blade.length&&blade.every(([x])=>heading*(cx-x)>.13),"blade trails inside the turn");
    assert.ok(boat.some(([x,y,z])=>heading*(35.7-z)>1.5&&y> -1.02&&heading*(x-cx)>.5),"grip moves outboard");
  }
});

test("a late shipment call lifts small crates from the hold and leaves two tiers on the quay",()=>{
  const w=world({visitors:0}),landing=D.cargoLanding,start=37;
  w.time=start;T.setEvent(w,"shipment");
  const load=fraction=>harborFrame(w,start+fraction*(w.eventEnd-start)).filter(([x])=>Math.abs(x-landing.x)<1);
  const hold=load(0).filter(([,y,z])=>y<0&&z>D.quay.south);
  const crossing=load(.1).filter(([,y,z])=>y>2&&y<4&&z>D.quay.south&&z<D.quay.south+2);
  const ashore=fraction=>load(fraction).filter(([,y,z])=>y<2&&Math.abs(z-landing.z)<=landing.d/2+.001);
  const first=ashore(.2),last=ashore(.95);
  assert.ok(span(hold,0)>0&&span(hold,0)<1&&span(hold,2)<1);
  assert.ok(Math.abs(span(crossing,0)-span(hold,0))<.001);
  assert.ok(Math.abs(span(first,0)-span(hold,0))<.001);
  assert.equal(Math.min(...first.map(p=>p[1])),D.terrain(landing.x,landing.z));
  assert.ok(span(last,0)>span(first,0)&&Math.abs(span(last,1)-2*span(first,1))<.001);
  assert.ok(!D.walkable(landing.x,landing.z,w.event));
  T.setEvent(w,"none");assert.ok(D.walkable(landing.x,landing.z,w.event));
});

test("head-on moves do not tunnel, and the same footprint protects the walking observer",()=>{
  const player=D.walker({x:0,z:0},[]),npc={x:0,z:-1.6,r:.36,phase:0};
  D.walk(player,1,0,0,.8,[npc,player]);
  assert.ok(player.z>npc.z&&D.distance(player,npc)>=.72);
  for(let i=0;i<26;i++){
    D.steer(npc,{x:0,z:1},.12,[player,npc]);
    assert.ok(D.distance(npc,player)>=.72-1e-7);
  }
});
test("the first bleacher riser blocks walking but supports an assisted jump and a grounded landing",()=>{
  const fixtures=D.stationary(),a=D.walker({x:2.9,z:-12.25},fixtures);a.angle=Math.PI/2;
  D.walk(a,1,0,0,.4,fixtures);assert.ok(a.x<3.77);
  D.jump(a);D.walk(a,0,0,0,0,fixtures);assert.equal(a.grounded,false);
  D.walk(a,0,0,0,.15,fixtures);const vy=a.vy;D.jump(a);assert.equal(a.vy,vy);
  D.walk(a,0,0,0,1.3,fixtures);assert.equal(a.grounded,true);assert.ok(a.y>=1.29);assert.equal(a.y,D.terrain(a.x,a.z));
});
test("all seven north alleys pass a walking observer in both directions without opening the house foundations",()=>{
  const {houses,houseZ}=D.north;
  for(let i=1;i<houses.length;i++){
    const middle=(houses[i-1]+houses[i])/2;
    for(const offset of [-.7,0,.7]){
      const a=D.walker({x:middle+offset,z:-21},[]);
      D.walk(a,1,0,0,2.4,[]);assert.ok(a.z<-32,`blocked alley ${i} at offset ${offset}`);
      D.walk(a,-1,0,0,2.4,[]);assert.ok(Math.abs(a.z+21)<.01);
    }
  }
  for(const x of houses){
    const a=D.walker({x,z:-21},[]);D.walk(a,1,0,0,3,[]);
    assert.ok(a.z>houseZ+D.north.depth/2+a.r);assert.ok(!D.walkable(x,houseZ));
  }
});
test("the observer can round the waterside end houses, walk the rear quay, and stop short of water",()=>{
  const a=D.walker({x:30,z:-21},[]),n=D.north;
  const advance=(angle,metres)=>{a.angle=angle;D.walk(a,1,0,0,metres/4.8,[]);};
  advance(Math.PI/2,16);assert.ok(a.x>n.east-.55&&a.x+a.r<=n.east);
  advance(0,20);assert.ok(a.z<n.back+.55&&a.z-a.r>=n.back);
  const edge=D.landAt(a.x,a.z,[]);assert.ok(D.distance(a,edge)<1);
  advance(-Math.PI/2,82);assert.ok(a.x<n.west+.55&&a.x-a.r>=n.west);
  advance(Math.PI,12.5);assert.ok(a.z>-21.3&&a.z<-20.9);
  advance(Math.PI/2,9);assert.ok(a.x>-30.5);
});
test("the four arcades form a continuous waterfront walk in either direction",()=>{
  const bodies=D.stationary();
  // Skirt the lighthouse base and return along the canal to the southern footbridge.
  const loop=[[-39,-21],[-39,27.5],[-37.5,27.5],[-37.5,25.4],[-31.5,25.4],[-31.5,27.5],
    [33.5,27.5],[33.5,21],[39,21],[39,27.5],[39,-33.5],[-39,-33.5],[-39,-21]];
  for(const path of [loop,loop.slice().reverse()]){
    const a=D.walker({x:path[0][0],z:path[0][1]},bodies);
    for(const [x,z] of path.slice(1)){
      a.angle=Math.atan2(x-a.x,a.z-z);
      D.walk(a,1,0,0,Math.hypot(a.x-x,a.z-z)/4.8,bodies);
      assert.ok(Math.hypot(a.x-x,a.z-z)<.02,`could not reach ${x}, ${z}`);
    }
  }
});
test("the observer can approach each waterline from town, but not step off the island or across the millrace",()=>{
  const bodies=D.stationary();
  for(const [x,z,yaw,edge] of [[-30,-7,-Math.PI/2,[-39.5,-7]],[30,7,Math.PI/2,[39.5,7]],
    [15,21,Math.PI,[15,28]],[-27,26,Math.PI,[-27,32.75]]]){
    const a=D.walker({x,z},bodies);a.angle=yaw;D.walk(a,1,0,0,5,bodies);
    const inset=Math.hypot(a.x-edge[0],a.z-edge[1]);
    assert.ok(inset>=a.r&&inset<.55,`stopped ${inset} m from waterline at ${edge}`);
    const landing=D.landAt(a.x,a.z,bodies);assert.ok(D.distance(a,landing)<.01);
    assert.equal(D.walkable(...edge),false);
  }
  // The gangway slopes from the quay down to the floating pier, which rides near boat-deck height.
  const down=D.walker({x:-27,z:26},bodies);down.angle=Math.PI;D.walk(down,1,0,0,5,bodies);
  assert.ok(down.grounded&&down.y===D.pier.y&&D.pier.y< -.9&&D.pier.y> -1.4);
  assert.ok(D.terrain(-27,28.5)<.23&&D.terrain(-27,28.5)>D.pier.y);
  D.walk(down,-1,0,0,1,bodies);assert.ok(down.z<28&&Math.abs(down.y-.23)<1e-9);
  assert.equal(D.walkable(-25.9,29.5),false);
  assert.equal(D.walkable(-25.9,31.1),false);
  assert.equal(D.walkable(-25.9,31.5),true);
  for(const z of [-6,0,10.8,26]){
    const a=D.walker({x:33,z},[]);a.angle=Math.PI/2;D.walk(a,1,0,0,3,[]);
    assert.ok(a.x>33.9&&a.x+a.r<34.7);assert.equal(D.walkable(36,z),false);
    const landing=D.landAt(36,z,[]);assert.ok(landing.x<34.7||landing.x>37.3||D.canal.bridges.some(b=>Math.abs(landing.z-b)<.8));
  }
  for(const z of [7,21]){
    const a=D.walker({x:32,z},[]);a.angle=Math.PI/2;D.walk(a,1,0,0,4/4.8,[]);
    assert.ok(Math.abs(a.x-36)<.01&&a.grounded);assert.equal(a.y,D.canal.deckY);
    D.walk(a,1,0,0,2.7/4.8,[]);assert.ok(a.x>38.6&&a.grounded);
  }
  for(const [x,z] of [[-12,24.2],[-30,26.55],[-31,-2],[-34,27.4],[32,24],[-20,28.8],[-27,33]])assert.equal(D.walkable(x,z),false);
  assert.ok(D.walkable(16.9,25.9));assert.equal(D.walkable(16.9,25.9,"shipment"),false);
  const besideCargo=D.landAt(16.9,25.9,[],"shipment");
  assert.ok(Math.abs(besideCargo.z-25.9)>.8||Math.abs(besideCargo.x-17.8)>2.6);
  assert.ok(D.walkable(-21,25.55));assert.equal(D.walkable(-21,25.55,"bout"),false);
});
test("crowds have physical space; households gather and disperse without consuming public lots",()=>{
  const w=world(),start=w.groups[0].members;
  assert.deepEqual(start.map(a=>a.job),["wife","husband","their child"]);
  assert.equal(w.town.filter(a=>a.kind==="dog").length,3);
  T.setEvent(w,"debate");let gathered=0;
  for(let i=0;i<2000;i++){
    S.step(w,.05);
    if(i===1599)gathered=w.groups.filter(g=>g.gathered).length;
    if(i%20===0)for(let k=0;k<w.bodies.length;k++)for(const b of w.bodies.slice(k+1)){
      const a=w.bodies[k];assert.ok(D.distance(a,b)>=a.r+b.r-1e-6,`Overlap at ${i}: ${a.name} / ${b.name}`);
    }
  }
  assert.ok(gathered>=Math.floor(w.groups.length/2));assert.equal(w.event,"none");
  assert.ok(w.groups.every(g=>g.trip>0));
  assert.ok(D.distance(start[0],start[2])<4);
  assert.equal(w.people.filter(a=>a.received).length,20);
});
test("route seeds reproduce movement and change itineraries; crowd scale leaves the demand cohort alone",()=>{
  const sample=seed=>{const w=world({seed,visitors:9});seconds(w,3);return w.town.map(a=>[a.x,a.z,w.groups[a.group].goal]);};
  assert.deepEqual(sample(41),sample(41));assert.notDeepEqual(sample(41),sample(42));
  const empty=world({visitors:0}),full=world({visitors:48});
  assert.equal(empty.town.length,0);assert.equal(full.town.filter(a=>a.kind!=="dog").length,48);
  assert.deepEqual(full.initial,empty.initial);assert.equal(full.people.length,empty.people.length);
  const angled=D.path(29,0);assert.ok(angled.includes(28));assert.ok(D.walkable(-27.5,-27));assert.equal(D.walkable(-23,-27),false);
});
test("arrived neighbors park without marching around an occupied spot, and companions do not get left at a corner",()=>{
  const w=world();seconds(w,95);
  assert.ok(w.finished);
  const parked=w.people.map(a=>[a.x,a.z,a.phase]);
  let maxGap=0;
  for(let i=0;i<1000;i++){
    S.step(w,.05);
    for(const g of w.groups)for(const a of g.members)maxGap=Math.max(maxGap,D.distance(a,g.guide));
  }
  assert.deepEqual(w.people.map(a=>[a.x,a.z,a.phase]),parked);
  assert.ok(w.people.every(a=>!a.moving));assert.ok(maxGap<4);
});
test("walking dogs usually lead or walk abreast of their handler, within leash reach",()=>{
  const w=world(),pairs=w.groups.map(g=>[g.members[0],g.members.find(a=>a.kind==="dog")]).filter(([,dog])=>dog);
  let samples=0,forward=0,close=0;
  for(let i=0;i<650;i++){
    S.step(w,.05);
    if(i<40||i%4)continue;
    for(const [owner,dog] of pairs)if(owner.moving){
      const dx=dog.x-owner.x,dz=dog.z-owner.z;
      samples++;if(dx*Math.sin(owner.heading)+dz*Math.cos(owner.heading)>=-.15)forward++;
      if(Math.hypot(dx,dz)<=2.5)close++;
    }
  }
  assert.ok(samples>100);assert.ok(forward/samples>.85);assert.ok(close/samples>.95);
});
test("a child keeps a continuous walking gait with the family rather than stuttering to catch up",()=>{
  const w=world(),g=w.groups[0],child=g.members.find(a=>a.kind==="child");
  let samples=0,isolatedStops=0,wasMoving=false,wasWalking=false;
  for(let i=0;i<2400;i++){
    const moving=child.moving,facing=child.heading,phase=child.phase;
    S.step(w,.05);
    const delta=child.heading-facing;
    assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.26);
    if(!child.moving)assert.equal(child.phase,phase);
    assert.ok(D.distance(child,g.guide)<3.2);
    const walking=g.guide.moving&&!g.gathered;
    if(walking&&wasWalking){samples++;if(wasMoving&&!moving&&child.moving)isolatedStops++;}
    wasMoving=moving;wasWalking=walking;
  }
  assert.ok(g.trip>=3&&samples>1000);
  assert.ok(isolatedStops/samples<.03,`${isolatedStops} one-tick stops in ${samples} walking ticks`);
});
test("wind bends free cloth without detaching flags, pennants or awnings from their mounts",()=>{
  const pieces=[
    {type:"banner",x:0,y:4,z:0,dx:1.6,dz:.3,height:2,color:"#345678",motif:"grain"},
    {type:"pennant",x:0,y:4,z:0,rise:0,color:"#345678"},
    {type:"awning",x:0,y:4,z:0,width:4,depth:1.4,drop:.5,stripes:8,color:"#345678",hem:.25,tied:false}
  ];
  for(const piece of pieces){
    const sample=(t,wind)=>{const v=[];Cloth.draw({face(points){v.push(...points);}},[piece],t,wind);return v;};
    assert.deepEqual(sample(0,0),sample(1,0));
    const start=sample(0,7),later=sample(1,7);
    const displacement=start.map(([x,y,z],i)=>Math.hypot(x-later[i][0],y-later[i][1],z-later[i][2]));
    assert.ok(start.some((p,i)=>p[1]===4&&displacement[i]===0));
    assert.ok(start.every((p,i)=>p[1]!==4||displacement[i]===0));
    assert.ok(Math.max(...displacement)>.015&&Math.max(...displacement)<.35);
  }
});
test("meters integrate electrical kW over model seconds, including after errands finish, but not after redline",()=>{
  const w=world({visitors:0});seconds(w,150);
  const wind=2*.5*1.225*Math.PI*1.8**2*7**3*.34*.85/1000,hydro=1000*9.81*.45*1.4*.60/1000;
  assert.equal(w.finished,true);
  assert.ok(Math.abs(w.power.windKWh-wind*150/3600)<1e-9);assert.ok(Math.abs(w.power.hydroKWh-hydro*150/3600)<1e-9);
  const dry=world({wind:2,flow:0});seconds(dry,1);assert.equal(dry.power.windRate+dry.power.wheelRate+dry.power.windKWh+dry.power.hydroKWh,0);
  const halted=world({},true);seconds(halted,1);assert.equal(halted.time+halted.power.windKW+halted.power.hydroKW,0);
});
test("shareable setups validate physical limits and reproduce all public inputs without proxy credentials",()=>{
  const config={...Setup.defaults,visitors:0,seed:42,flow:.15,camera:"arcade",event:"shipment",earth:12};
  assert.deepEqual(Setup.parse(new URL(Setup.link("index.html",config),"https://example.test/").searchParams),config);
  for(const s of ["visitors=-1","flow=0.07","seed=Infinity","camera=unknown","earth=6"])assert.throws(()=>Setup.parse(new URLSearchParams(s)),/Invalid/);
  assert.throws(()=>Setup.proxyOrigin("https://secret@example.test"),/credentials/);
});
