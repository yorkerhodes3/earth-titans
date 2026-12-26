"use strict";
// Metres in the same model space as the port mesh. The board ledger has no kWh-to-lot conversion.
const MeridianDistrict = (() => {
  const columns=[-30,-15,0,15,30], rows=[-21,-7,7,21];
  const quay={west:-39.5,east:39.5,back:-34.1,south:28},margin=.4;
  const north={west:quay.west,east:quay.east,back:quay.back,front:rows[0]+1.95,
    houses:Array.from({length:8},(_,i)=>-32+i*9),houseZ:-27,width:5.8,depth:4.2};
  const canal={west:34.7,east:37.3,head:-8,rim:.27,bridges:[7,21],halfDeck:.8,deckY:.25};
  // The pier is a floating pontoon near boat-deck height; the gangway hinges at the quay and rests on it.
  const pier={x:-22.4,z:31,w:14,d:3.5,y:-1.1},gangway={x:-27,z:29.2,w:2.2,d:3.6,top:quay.south,topY:.23};
  const gangwayY=z=>gangway.topY+(pier.y-gangway.topY)*Math.min(1,Math.max(0,(z-gangway.top)/(gangway.z+gangway.d/2-gangway.top)));
  const cargoLanding={x:26.5,z:26.65,w:1.72,d:.86};
  const freight=Array.from({length:16},(_,i)=>({x:-12+(i%8)*3.1,z:24.2+Math.floor(i/8)*1.25,jar:i%4===0})).filter((p,i)=>p.jar||i%3);
  const bollards=Array.from({length:12},(_,i)=>({x:-36+6*i,z:26.55}));
  const quayTrees=[[-34,16],[34,-17],[34,1],[-33,-9]],quayPalms=[[-31,24,1.1],[32,24,1.2]];
  const inBox=(x,z,cx,cz,w,d,pad=0)=>Math.abs(x-cx)<=w/2+pad&&Math.abs(z-cz)<=d/2+pad;
  const onDeck=(x,z,p,pad=0)=>inBox(x,z,p.x,p.z,p.w,p.d,pad);
  const onBridge=(z,pad=0)=>canal.bridges.some(b=>Math.abs(z-b)<=canal.halfDeck-pad);
  const nodes=rows.flatMap(z=>columns.map(x=>({x,z})));
  const neighbors=nodes.map((_,i)=>[i-5,i+5,...(i%5?[i-1]:[]),...(i%5<4?[i+1]:[])].filter(j=>nodes[j]));
  const lanes=[];
  function alley(x,z,connections){
    const n=nodes.length;nodes.push({x,z});neighbors.push([]);
    for(const j of connections){neighbors[n].push(j);neighbors[j].push(n);lanes.push([nodes[n],nodes[j]]);}
  }
  // Market cut-throughs, the forum apron and a diagonal waterfront promenade.
  alley(-2,-4.8,[6,7,12]);alley(12.6,4.7,[8,12,13]);
  alley(-20,23.1,[15,16]);alley(1,23.1,[16,17,18]);alley(23,23.6,[18,19]);
  alley(0,-9,[7]);alley(17,24.4,[18,24]);alley(31.3,11.3,[14,19]);
  // Narrow passages between the north houses connect to their landward facades.
  alley(-27.5,-22.4,[0,1]);alley(-27.5,-31.6,[28]);
  alley(26.5,-22.4,[3,4]);alley(26.5,-31.6,[30,29]);
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function segment2(x,z,a,b){
    const dx=b.x-a.x,dz=b.z-a.z,den=dx*dx+dz*dz;
    const t=den?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/den)):0;
    return (x-a.x-t*dx)**2+(z-a.z-t*dz)**2;
  }
  const inForum=(x,z)=>Math.abs(x)<10 && z>=-15.95 && z<=-5.6;
  function street(x,z){
    if(z<=north.front){
      // The whole paved block is open except the foundations and a body's clearance at the quay edge.
      const plinth=.3;
      if(x<quay.west+margin||x>quay.east-margin||z<quay.back+margin)return false;
      return Math.abs(z-north.houseZ)>=north.depth/2+plinth+margin||
        north.houses.every(h=>Math.abs(x-h)>=north.width/2+plinth+margin);
    }
    if(inForum(x,z))return true;
    if(x>=-11&&x<=12&&z>=5.65&&z<=10.35)return true;
    if(x>=11&&x<=28&&z>=20&&z<=24.8)return true;
    if(x < -32 || x>32.8 || z < -32.7 || z>25.4)return false;
    if((z>=-22.8&&z<=22.8&&columns.some(c=>Math.abs(x-c)<1.76))||rows.some(r=>Math.abs(z-r)<1.76))return true;
    return lanes.some(([a,b])=>segment2(x,z,a,b)<1.05**2);
  }
  function arcade(x,z){
    if(z<=north.front)return "North arcade";
    if(z>=rows[3])return "South arcade";
    if(x<=columns[0])return "West arcade";
    if(x>=columns[4])return "East arcade";
    return "";
  }
  // Visitors can explore the quay beyond the NPC street network. Do not cut across the millrace.
  function walkable(x,z,event="none"){
    if(z<=north.front||!arcade(x,z))return street(x,z);
    if(x<quay.west+margin||x>quay.east-margin)return false;
    if(z>quay.south-margin){
      // The shore and gangway meet without an inset across the shared edge.
      const dx=Math.abs(x-gangway.x),end=gangway.z+gangway.d/2;
      if(!(dx<=gangway.w/2-margin&&z<=end-margin)&&!onDeck(x,z,pier,-margin))return false;
      // Keep a body's clearance around the end posts as well as along the rails.
      if(Math.hypot(dx-gangway.w/2,Math.max(0,gangway.top-z,z-end))<margin)return false;
    }
    if(z>canal.head-margin&&x>canal.west-canal.rim/2-margin&&x<canal.east+canal.rim/2+margin&&!onBridge(z,margin))return false;
    if(quayTrees.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<.23+margin)||
      quayPalms.some(([cx,cz,s])=>Math.hypot(x-cx,z-cz)<.32*s+margin)||inBox(x,z,-31,-2,2.7,1.28,margin))return false;
    if(z>=rows[3]){
      if(freight.some(p=>inBox(x,z,p.x,p.z,p.jar?.9:1.07,p.jar?.9:.97,margin))||
        bollards.some(p=>Math.hypot(x-p.x,z-p.z)<.32+margin)||Math.hypot(x+34,z-30)<2.9+margin)return false;
      if(event==="shipment"&&(inBox(x,z,17.8,25.9,4.4,.86,margin)||onDeck(x,z,cargoLanding,margin)))return false;
      if(event==="bout"&&inBox(x,z,-21,25.55,3.8,1.9,margin))return false;
    }
    return true;
  }
  function terrain(x,z){
    if(x>=canal.west-.6&&x<=canal.east+.6&&onBridge(z))return canal.deckY;
    if(z>25){
      if(inBox(x,z,-1,26.8,71.8,1.3))return .23;
      if(onDeck(x,z,gangway))return gangwayY(z);
      if(onDeck(x,z,pier))return pier.y;
    }
    const a=Math.abs(x);
    if(a>11.8||z< -18.5||z> -7.5)return .05;
    if(a>=3.77&&a<=7.74&&z>=-15.35&&z<=-9.90)return 1.29+.34*Math.min(2,Math.floor((a-3.77)/1.35));
    if(Math.hypot(x,z+12.3)<2.78)return .93;
    return z> -7.9?.23:z> -8.34?.46:.69;
  }
  const vendors=[[-5,3.7],[4.4,3.65],[-7,17.7],[8,17.7]];
  function stationary(){
    return [...vendors.map(([x,z])=>({x,z,r:.4})),{x:0,z:-12.3,r:.4},...Array.from({length:8},(_,i)=>({
      x:(i%2?1:-1)*(4.35+Math.floor(i/4)*1.36),z:-13+(Math.floor(i/2)%2?1.8:-.7),r:.4
    }))];
  }
  function rng(seed){
    let s=seed>>>0;
    return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  }
  function path(from,to,traffic,jitter=()=>0){
    const cost=nodes.map(()=>Infinity),prev=[],open=new Set(nodes.keys());cost[from]=0;
    while(open.size){
      let n;for(const i of open)if(n===undefined||cost[i]<cost[n])n=i;
      if(n===to)break;open.delete(n);
      for(const j of neighbors[n]){
        const c=cost[n]+distance(nodes[n],nodes[j])*(1+jitter(n,j))+.9*(traffic?.[j]||0);
        if(c<cost[j]){cost[j]=c;prev[j]=n;}
      }
    }
    const out=[];for(let i=to;i!==from;i=prev[i])out.unshift(i);return out;
  }
  // A move is admitted only if its entire swept disc clears the other bodies.
  // Keeping last positions for unprocessed walkers also prevents head-on swaps.
  function clear(a,x,z,bodies){
    const end={x,z};
    for(const b of bodies){
      if(b===a||Math.abs(b.x-x)>1.65||Math.abs(b.z-z)>1.65)continue;
      if(segment2(b.x,b.z,a,end)<(a.r+b.r)**2-1e-8)return false;
    }
    return true;
  }
  function spawn(a,p,bodies,allowed=street){
    for(let i=0;i<900;i++){
      const t=i*2.399963, radius=.18*Math.sqrt(i), x=p.x+Math.sin(t)*radius,z=p.z+Math.cos(t)*radius;
      if(allowed(x,z)&&terrain(x,z)<1.05&&clear({...a,x,z},x,z,bodies)){a.x=x;a.z=z;return;}
    }
    throw Error("No free pedestrian space near this entrance.");
  }
  function directWalk(a,p,bodies){
    if(bodies.some(b=>b!==a&&segment2(b.x,b.z,a,p)<(a.r+b.r+.025)**2))return false;
    const steps=Math.max(1,Math.ceil(distance(a,p)/.35));
    for(let i=1;i<=steps;i++){const x=a.x+(p.x-a.x)*i/steps,z=a.z+(p.z-a.z)*i/steps;
      if(!street(x,z)||terrain(x,z)>1.05)return false;}
    return true;
  }
  // Parking is a short final walk, not another indefinitely replanned journey.
  // Reserve a directly reachable place beside an occupied destination.
  function restPlace(a,preferred,bodies){
    for(let i=0;i<48;i++){
      const t=i*2.399963, r=.25*Math.sqrt(i),slot={x:preferred.x+r*Math.cos(t),z:preferred.z+r*Math.sin(t)};
      if(!bodies.some(b=>b!==a&&b.rest&&distance(b.rest,slot)<a.r+b.r+.08)&&directWalk(a,slot,bodies))return slot;
    }
    return {x:a.x,z:a.z};
  }
  function settle(a,preferred,travel,bodies){
    if(!a.rest)a.rest=restPlace(a,preferred,bodies);
    const dx=a.rest.x-a.x,dz=a.rest.z-a.z,d=Math.hypot(dx,dz);
    if(d<.08)return false;
    const k=Math.min(d,travel)/d,x=a.x+dx*k,z=a.z+dz*k;
    if(!clear(a,x,z,bodies)){a.rest={x:a.x,z:a.z};return false;}
    a.heading=Math.atan2(dx,dz);a.phase+=d*k*3.1;a.x=x;a.z=z;return true;
  }
  const pavement=new Map(),landings=[],cell=(x,z)=>(x+40)*128+z+34;
  for(let x=Math.ceil(quay.west);x<=Math.floor(quay.east);x++)for(let z=Math.ceil(quay.back);z<=pier.z+pier.d/2;z++){
    if(terrain(x,z)>=1.05)continue;
    if(street(x,z))pavement.set(cell(x,z),{x,z,links:[]});
    if(walkable(x,z))landings.push({x,z});
  }
  for(const p of pavement.values())for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
    const q=pavement.get(cell(p.x+dx,p.z+dz));
    if(q&&street(p.x+dx/2,p.z+dz/2)&&terrain(p.x+dx/2,p.z+dz/2)<1.05)p.links.push(q);
  }
  function detour(a,target,bodies,companion){
    const radius=companion?Math.max(3.2,distance(a,companion)):Infinity;
    const blocked=new Set();
    for(const b of bodies)if(b!==a){
      for(let x=Math.floor(b.x-.9);x<=Math.ceil(b.x+.9);x++)for(let z=Math.floor(b.z-.9);z<=Math.ceil(b.z+.9);z++){
        if((x-b.x)**2+(z-b.z)**2<(a.r+b.r+.08)**2)blocked.add(cell(x,z));
      }
    }
    // The nearest lattice vertex can be on the far side of the person we are
    // avoiding. Enter the detour through a vertex reachable from the actual feet.
    let start=null,nearest=Infinity;
    for(let x=Math.floor(a.x)-3;x<=Math.ceil(a.x)+3;x++)for(let z=Math.floor(a.z)-3;z<=Math.ceil(a.z)+3;z++){
      const key=cell(x,z),p=pavement.get(key);
      if(!p||blocked.has(key)||(companion&&distance(p,companion)>radius))continue;
      const d=distance(a,p);
      if(d<nearest&&street((a.x+x)/2,(a.z+z)/2)&&bodies.every(b=>b===a||segment2(b.x,b.z,a,p)>=(a.r+b.r)**2-1e-8)){start=p;nearest=d;}
    }
    if(!start)return [];
    const queue=[start],prev=new Map([[start,null]]);
    let best=start,bestD=distance(start,target);
    for(let i=0;i<queue.length&&bestD>.78;i++){
      const p=queue[i];
      for(const q of p.links){
        if(prev.has(q)||blocked.has(cell(q.x,q.z))||(companion&&distance(q,companion)>radius))continue;
        queue.push(q);prev.set(q,p);
        const d=distance(q,target);if(d<bestD){best=q;bestD=d;}
      }
    }
    const route=[best];for(let p=best;p!==start;){p=prev.get(p);route.unshift(p);}
    return route;
  }
  function steer(a,p,travel,bodies,companion){
    const remaining=distance(a,p);
    if(!a.target||distance(a.target,p)>.72){
      // Do not discard the way around a corner every time a companion takes a step.
      if(!a.detour?.length||distance(a.target,p)>3){a.best=remaining;a.slow=0;a.detour=[];}
      a.target={x:p.x,z:p.z};
    }
    while(a.detour.length&&distance(a,a.detour[0])<.49){a.detour.shift();a.best=Infinity;a.slow=0;}
    const leg=distance(a,a.detour[0]||p);
    if(leg<a.best-.23){a.slow=0;a.best=leg;}else a.slow+=travel;
    if(a.slow>2.6){
      a.detour=detour(a,p,bodies,companion);
      if(a.detour.length<2){
        // A packed junction can have no clear grid exit. Commit to one
        // reachable step into less crowded space, not alternating pivots.
        const near=bodies.filter(b=>a!==b&&distance(a,b)<3);
        const pressure=q=>near.reduce((v,b)=>v+Math.max(0,2-distance(q,b)),0);
        let best=pressure(a)-.3;
        if(near.length>1)for(let i=0;i<8;i++){
          const ang=a.heading+i*Math.PI/4,q={x:a.x+.9*Math.sin(ang),z:a.z+.9*Math.cos(ang)},cost=pressure(q);
          if(cost<best&&(!companion||distance(q,companion)<3.2)&&directWalk(a,q,bodies)){best=cost;a.detour=[q];}
        }
      }
      a.slow=0;a.best=Infinity;
    }
    const next=a.detour[0]||p, dx=next.x-a.x,dz=next.z-a.z,d=Math.hypot(dx,dz);
    if(d<.05)return 0;
    const sway=(a.variation||0)*.105*Math.sin(a.phase*.27+(a.id||0))*Math.min(1,d/2);
    const h=Math.atan2(dx,dz)+sway,k=Math.min(travel,d),turn=a.turn||1;
    for(const off of [0,.45,-.45,.94,-.94,1.43,-1.43]){
      const yaw=h+off*turn,x=a.x+k*Math.sin(yaw),z=a.z+k*Math.cos(yaw);
      if(companion&&Math.hypot(x-companion.x,z-companion.z)>Math.max(3.2,distance(a,companion)))continue;
      if(!street(x,z)||terrain(x,z)>1.05||!clear(a,x,z,bodies))continue;
      a.x=x;a.z=z;a.heading=yaw;a.phase+=k*3.1;return k;
    }
    return 0;
  }
  function walker(p,bodies,event){const a={r:.36,angle:0,y:0,vy:0,grounded:true};spawn(a,p,bodies,(x,z)=>walkable(x,z,event));a.y=terrain(a.x,a.z);return a;}
  function landAt(x,z,bodies,event){
    if(arcade(x,z)&&walkable(x,z,event)&&clear({x,z,r:.36},x,z,bodies))return walker({x,z},bodies,event);
    let best=null,dist=Infinity;
    for(const p of landings){
      const d=(p.x-x)**2+(p.z-z)**2;
      if(d<dist&&walkable(p.x,p.z,event)&&clear({...p,r:.36},p.x,p.z,bodies)){best=p;dist=d;}
    }
    if(!best)throw Error("No open street landing in this district.");
    return walker(best,bodies,event);
  }
  function jump(a){
    if(!a.grounded)return;
    a.vy=6.1;a.grounded=false;
    const ahead=terrain(a.x+Math.sin(a.angle)*1.35,a.z-Math.cos(a.angle)*1.35);
    a.mount=ahead>1&&ahead>a.y+.26?.55:0;
  }
  function walk(a,forward,side,turn,dt,bodies,event){
    // Buttons may request a long step. Subdivide to respect both people and risers.
    const n=Math.max(1,Math.ceil(dt/.025)),h=dt/n;
    for(let i=0;i<n;i++){
      a.angle+=turn*h*1.6;
      const stride=forward||(a.mount>0?.58:0);
      if(a.mount>0)a.mount-=h;
      const k=h*4.8/Math.max(1,Math.hypot(stride,side)),s=Math.sin(a.angle),c=Math.cos(a.angle);
      const tryMove=(x,z)=>{
        const g=terrain(x,z);
        if(!walkable(x,z,event)||g>a.y+(a.grounded?.27:.08)||!clear(a,x,z,bodies))return;
        a.x=x;a.z=z;
        if(a.grounded&&g<a.y-.28)a.grounded=false;
        if(a.grounded)a.y=g;
      };
      tryMove(a.x+k*(stride*s+side*c),a.z);tryMove(a.x,a.z+k*(-stride*c+side*s));
      if(!a.grounded){a.y+=a.vy*h;a.vy-=12*h;const g=terrain(a.x,a.z);if(a.vy<=0&&a.y<=g){a.y=g;a.vy=0;a.grounded=true;}}
    }
  }
  function generation(wind,flow){
    // Two 1.8 m radius rotors, Cp=.34, electrical efficiency .85; 1.4 m head, efficiency .60.
    const windKW=wind<3?0:2*.5*1.225*Math.PI*1.8**2*wind**3*.34*.85/1000;
    const hydroKW=9.81*flow*1.4*.60;
    return {windKW,hydroKW,windRate:windKW?wind*.45:0,wheelRate:flow*1.7};
  }
  return {north,quay,canal,pier,gangway,cargoLanding,quayTrees,quayPalms,freight,bollards,arcade,nodes,neighbors,columns,rows,lanes,distance,path,street,walkable,terrain,stationary,vendors,rng,clear,spawn,steer,settle,walker,landAt,jump,walk,generation};
})();
if(typeof module!=="undefined")module.exports=MeridianDistrict;
