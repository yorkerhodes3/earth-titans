"use strict";
// The street model reads receipts; it cannot file orders or spend another public lot.
const MeridianStreets = (() => {
  const D=typeof module==="undefined"?MeridianDistrict:require("./district.js");
  const T=typeof module==="undefined"?MeridianTown:require("./town.js");
  const setup=typeof module==="undefined"?MeridianSetup:require("./setup.js");
  const {columns,rows,nodes,neighbors,distance,walkable}=D;
  const counters = [11,8,12,14], hall = 7, perLot = 4;
  const jobs = ["Standpipe steward","Clinic technician","Kitchen runner","Pump mechanic"];
  const names = ["Rin","Bo","Ida","Sol","Mara","Eni","Jo","Teo","Noor","Ari","Cleo","Rio","Em","Tao","Ren","Liv","Ash","Miro","Kai","Paz","Anya","Ivo","Luz","Leo","Uma","Kit","Fia","Sam","Mae","Zev","Pia","Ayo"];
  const homes = [15,9,16,5,4,0,18,3,19,10,1,6,2,17];
  const offset = (id,node) => ({
    x:nodes[node].x + ((id*7%11)-5)*0.20,
    z:nodes[node].z + ((id*5%13)-6)*0.17
  });
  function plan(w,a,to,state,reason) {
    const traffic=nodes.map(()=>0);
    for(const other of w.people) if(other!==a && other.route.length) traffic[other.route[0]]++;
    a.route=D.path(a.node,to,traffic,()=>w.random()*Number(w.config.variance)*.35); a.state=state; a.reason=reason;
    a.goal=to;
    const p=nodes[to],i=w.parking[to]++;
    a.spot={x:p.x+(i%9-4)*.85,z:p.z+(Math.floor(i/9)%3-1)*.84};
    if(!walkable(a.spot.x,a.spot.z))a.spot=offset(a.id,to);
  }
  function create(demand,landed,halted=false,bulletin="partial",config=setup.defaults) {
    if(!["partial","counter","universal"].includes(bulletin))throw Error("Unknown receipt bulletin policy.");
    const w={people:[], initial:landed.map(n=>n*perLot), left:landed.map(n=>n*perLot),
      elapsed:0,time:0, closed:halted, finished:halted, clock:[0,0,0,0], serial:0,
      config,random:D.rng(config.seed),parking:nodes.map(()=>0),bodies:D.stationary(),
      power:{...D.generation(halted?0:config.wind,halted?0:config.flow),windKWh:0,hydroKWh:0}};
    // Interleave errands so the first four witnesses represent different public needs.
    for(let k=0;k<Math.max(...demand)*perLot;k++) for(let lane=0;lane<4;lane++) {
      if(k>=demand[lane]*perLot) continue;
      const id=w.people.length, home=homes[(id*3+lane)%homes.length];
      // Some errands are already in the market street when the opening bulletin arrives.
      const streetStarts=[[.65,4.2,12],[-.65,1.8,7],[1.0,7.9,12],[-3.4,6.6,12]];
      const origin=streetStarts[id], node=origin?origin[2]:home, start=origin?{x:origin[0],z:origin[1]}:offset(id,home);
      const a={id,lane,name:names[id] || `Resident ${id+1}`,job:jobs[lane],home,node,
        kind:id%4===0||id%4===2?"woman":"man",r:.36,turn:id%2?1:-1,variation:+config.variance,heading:0, speed:2.1+(id*17%11)*0.13, informed:bulletin==="universal"||(bulletin==="partial"&&id%3===0),
        state:"outbound",reason:"",route:[],phase:id*1.7,ticket:0,received:false,metres:0,emptyVisit:false,moving:false};
      D.spawn(a,start,w.bodies);w.people.push(a);w.bodies.push(a);
    }
    for(const a of w.people) {
      if(halted) { a.state="stopped"; a.reason="The Earth redline halted the settlement before distribution."; }
      else if(a.informed && !w.left[a.lane]) plan(w,a,hall,"diverting","The posted receipt lists no public lots. Going directly to the assembly noticeboard.");
      else plan(w,a,counters[a.lane],"outbound",a.informed?"The posted receipt shows public stock. Taking the least crowded street route.":"No confirmed stock report. Going to check the counter in person.");
      if(!halted&&distance(a,offset(a.id,a.node))>.01)a.route.unshift(a.node);
    }
    T.populate(w,config.visitors);
    return w;
  }
  function step(w,dt) {
    if(w.closed)return;
    w.time+=dt;
    w.power.windKWh+=w.power.windKW*dt/3600;w.power.hydroKWh+=w.power.hydroKW*dt/3600;
    T.step(w,dt);
    if(!w.finished)w.elapsed+=dt;
    for(const a of w.people) {
      a.moving=false;
      if((a.state==="home"||a.state==="unmet")&&distance(a,a.spot)>.38){
        a.moving=!!D.steer(a,a.spot,a.speed*dt,w.bodies);continue;
      }
      if(!["outbound","diverting","returning"].includes(a.state))continue;
      const j=a.route[0],last=a.route.length<=1,p=last?a.spot:offset(a.id,j);
      if(distance(a,p)>(last?1.05:1.55)){
        const meters=D.steer(a,p,a.speed*dt,w.bodies);a.moving=meters>0;a.metres+=meters;
        // All places at this counter may be occupied; joining its physical queue
        // does not require reaching the same centimetre of pavement as the last resident.
        if(last?distance(a,nodes[a.goal])>3.7:distance(a,p)>1.55+(meters===0?.85:0))continue;
      }
      if(j!==undefined){a.node=j;a.route.shift();}
      if(a.route.length)continue;
      a.node=a.goal;
      if(a.state==="outbound") { a.state="queue"; a.ticket=++w.serial; a.reason="Waiting at the counter for the next available share."; }
      if(a.state==="returning") { a.state="home"; a.reason="Returned with a share of the public delivery."; }
      if(a.state==="diverting") { a.state="unmet"; a.reason="Unfilled request recorded at the noticeboard. Stock in another bay is not a substitute."; }
    }
    for(let l=0;l<4;l++) {
      const line=w.people.filter(a=>a.lane===l && a.state==="queue").sort((a,b)=>a.ticket-b.ticket);
      w.clock[l]=Math.max(0,w.clock[l]-dt);
      line.forEach((a,i)=>{
        a.heading=Math.PI;
        if(w.left[l]===0) {a.emptyVisit=true;plan(w,a,hall,"diverting","The public stock is exhausted. Taking the unfilled claim to the noticeboard.");}
        else if(i===0 && w.clock[l]===0) {
          w.left[l]--; w.clock[l]=1.1; a.received=true;
          plan(w,a,a.home,"returning","A share was issued. Carrying the receipt back to the workplace.");
        }
      });
    }
    w.finished=w.people.every(a=>a.state==="home"||a.state==="unmet");
  }
  function trial(demand,landed,halted,bulletin,config=setup.defaults){
    const w=create(demand,landed,halted,bulletin,config);
    for(let i=0;i<6000&&!w.finished;i++)step(w,.05);
    return {bulletin,served:w.people.filter(a=>a.received).length,unfilled:w.people.filter(a=>a.state==="unmet").length,
      emptyVisits:w.people.filter(a=>a.emptyVisit).length,streetMetres:Math.round(w.people.reduce((sum,a)=>sum+a.metres,0)),halted:w.closed,
      ...(!w.finished?{pendingAt300s:w.people.filter(a=>!["home","unmet"].includes(a.state)).length}:{})};
  }
  return {nodes,neighbors,columns,rows,counters,hall,jobs,perLot,create,step,trial,walkable};
})();
if(typeof module!=="undefined") module.exports=MeridianStreets;
