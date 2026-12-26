"use strict";
const MeridianTown=(()=>{
  const D=typeof module==="undefined"?MeridianDistrict:require("./district.js");
  const events={
    debate:{label:"Debate in the square",node:25,x:0,z:-8.5},
    argument:{label:"Argument at the market",node:12,x:0,z:7},
    shipment:{label:"Food unloading on the quay",node:26,x:17,z:24.4},
    bout:{label:"Staged exhibition bout at the ferry steps",node:22,x:-21,z:25.5}
  };
  const stops=[[25,"hear petitions"],[22,"visit the ferry landing"],[12,"browse the market"],[27,"inspect the millrace"],[17,"walk the waterfront"],[31,"visit the north arcade"]];
  const households=[
    [["Ada","wife","woman"],["Piero","husband","man"],["Nia","their child","child"]],
    [["Liv","dog walker","woman"],["Fig","Liv's dog","dog"]],
    [["Oren","husband","man"],["Sela","wife","woman"]],
    [["Mara","dog walker","woman"],["Pip","Mara's dog","dog"]],
    [["Ivo","parent","man"],["Teo","child","child"]],
    [["Eni","courier","woman"]],[["Jules","dog walker","man"],["Moss","Jules' dog","dog"]],
    [["Tali","apprentice","woman"]]
  ];
  function browsingStall(w,a){
    const g=w.groups[a.group];
    if(w.closed||w.event!=="none"||a.moving||!g?.gathered||!["woman","man"].includes(a.kind)||![12,17].includes(g.goal))return null;
    let best=null,reach=4.5;
    D.vendors.forEach(([x,z],i)=>{const d=Math.hypot(a.x-x,a.z-z);if(d<=reach){reach=d;best=i;}});
    return best;
  }
  function populate(w,count){
    w.groups=[];w.town=[];let humans=0;
    for(let i=0;humans<count;i++){
      const base=households[i%households.length],start=[12,17,13,16,6,9,15,2][i%8];
      const g={members:[],route:[],node:start,goal:start,stop:-1,wait:0,label:"",trip:0};w.groups.push(g);
      for(const [name,relation,kind] of base){
        if(kind!=="dog"&&humans>=count)break;
        if(kind==="dog"&&w.town.filter(a=>a.kind==="dog").length>=3)continue;
        const id=100+w.town.length, a={id,name:i>=8?`${name} ${1+Math.floor(i/8)}`:name,job:relation,kind,
          r:kind==="child"?.29:kind==="dog"?.32:.38,group:i,index:g.members.length,variation:+w.config.variance,heading:0,turn:id%2?1:-1,phase:id,moving:false};
        const p=D.nodes[start];D.spawn(a,{x:p.x+(w.random()-.5)*1.5,z:p.z+(w.random()-.5)*1.5},w.bodies);
        g.members.push(a);w.town.push(a);w.bodies.push(a);if(kind!=="dog")humans++;
      }
      g.guide=g.members.find(a=>a.kind==="dog")||g.members[0];
    }
    setEvent(w,w.config.event);
  }
  function itinerary(w,g){
    const old=g.stop;g.stop=(old+1+Math.floor(w.random()*(stops.length-1)))%stops.length;
    const [goal,label]=stops[g.stop];g.label=label;g.goal=goal;g.trip++;
    const n=D.nodes[goal],j=g.members[0].group;
    const place={x:n.x+((j*7)%13-6)*.66,z:n.z+(j%3-1)*.84};g.spot=D.street(place.x,place.z)?place:n;
    g.route=D.path(g.node,goal,null,()=>w.random()*.42*Number(w.config.variance));g.wait=0;g.gathered=false;
  }
  function setEvent(w,event){
    if(event!=="none"&&!Object.hasOwn(events,event))throw Error("Unknown convening event.");
    w.event=event;w.eventStart=w.time;w.eventEnd=event==="none"?0:w.time+90;
    w.groups.forEach((g,i)=>{
      // Rejoin a nearby street junction before turning toward a new destination.
      if(g.route.length&&D.distance(g.guide,D.nodes[g.route[0]])<D.distance(g.guide,D.nodes[g.node]))g.node=g.route[0];
      if(event==="none"){itinerary(w,g);return;}
      const e=events[event], row=Math.floor(i/8),col=i%8;
      g.goal=e.node;g.route=[g.node,...D.path(g.node,e.node)];g.wait=0;g.label=e.label;g.gathered=false;
      // Public events have frontage rather than one point every walker tries to occupy.
      if(event==="shipment")g.spot={x:12+col*2,z:20.8+row*1.02};
      else if(event==="bout")g.spot={x:-29+col*1.8,z:20.15+row*.7};
      else g.spot={x:e.x+(col-3.5)*2.3,z:(event==="debate"?-9.4:5.7)+row*.92};
    });
  }
  function step(w,dt){
    if(w.event!=="none"&&w.time>=w.eventEnd)setEvent(w,"none");
    for(const g of w.groups){
      const leader=g.guide,dogWalk=leader.kind==="dog";
      if(D.distance(leader,g.spot)<(w.event==="none"?4:8)){g.route=[];g.node=g.goal;}
      const n=g.route[0], p=n===undefined?g.spot:D.nodes[n];
      const dispersed=g.members.some(a=>D.distance(a,leader)>2.35);
      const pace=(g.members.some(a=>a.kind==="child")?1.52:1.95)*(dispersed?.30:1);
      leader.moving=false;
      if(n!==undefined || !g.gathered){
        if(D.distance(leader,p)<(n!==undefined?1.6:1.1)){
          if(n!==undefined){g.node=n;g.route.shift();}
          else{g.gathered=true;g.wait=2.5+w.random()*4;leader.heading=w.event==="none"?leader.heading:Math.atan2(events[w.event].x-leader.x,events[w.event].z-leader.z);}
        }else if(!g.members.some(a=>D.distance(a,leader)>(dogWalk?1.85:2.9)))leader.moving=!!D.steer(leader,p,dt*pace,w.bodies);
      }else if(w.event==="none"&&(g.wait-=dt)<=0)itinerary(w,g);
      for(const a of g.members){
        if(a===leader)continue;
        const facing=a.heading,phase=a.phase;
        const s=Math.sin(leader.heading),c=Math.cos(leader.heading),side=dogWalk?.63:(a.index%2?.88:-.88),trail=dogWalk?.85:.56;
        let target={x:leader.x+side*c-trail*s,z:leader.z-side*s-trail*c};
        const near=D.distance(a,leader);
        if(!D.street(target.x,target.z)||D.terrain(target.x,target.z)>1.05||near>2.5||
          (near<1.8&&!D.clear(a,target.x,target.z,w.bodies)))target=leader;
        if(g.gathered&&near<2.35)a.moving=D.settle(a,target,dt*2.7,w.bodies);
        else {
          a.rest=null;
          const reach=target===leader?a.r+leader.r+.30:.48;
          const gap=D.distance(a,target)-reach;
          // A child has a slower walking guide: step only the gap, not a full catch-up stride.
          const travel=a.kind==="child"?Math.min(dt*2.7,gap):dt*2.7;
          a.moving=gap>0&&travel>.001&&!!D.steer(a,target,travel,w.bodies,leader);
        }
        if(a.kind==="child"){
          const desired=a.moving?a.heading:g.gathered?leader.heading:facing;
          const turn=Math.atan2(Math.sin(desired-facing),Math.cos(desired-facing));
          a.heading=facing+Math.max(-5*dt,Math.min(5*dt,turn));
          const gait=a.gait??0,speed=dt>0?(a.phase-phase)/(3.1*dt):0;
          a.gait=gait+(Math.min(1,speed/1.52)-gait)*Math.min(1,8*dt);
        }else if(!a.moving)a.heading=leader.heading;
      }
    }
  }
  return {events,populate,setEvent,step,browsingStall};
})();
if(typeof module!=="undefined")module.exports=MeridianTown;
