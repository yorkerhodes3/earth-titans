"use strict";
// The street model reads receipts; it cannot file orders or spend another public lot.
const MeridianStreets = (() => {
  const columns = [-30,-15,0,15,30], rows = [-21,-7,7,21];
  const nodes = rows.flatMap(z => columns.map(x => ({x,z})));
  const neighbors = nodes.map((_,i) => [i-5, i+5, ...(i%5 ? [i-1] : []), ...(i%5<4 ? [i+1] : [])].filter(j => nodes[j]));
  const counters = [11,8,12,14], hall = 7, perLot = 4;
  const jobs = ["Standpipe steward","Clinic technician","Kitchen runner","Pump mechanic"];
  const names = ["Rin","Bo","Ida","Sol","Mara","Eni","Jo","Teo","Noor","Ari","Cleo","Rio","Em","Tao","Ren","Liv","Ash","Miro","Kai","Paz","Anya","Ivo","Luz","Leo","Uma","Kit","Fia","Sam","Mae","Zev","Pia","Ayo"];
  const homes = [15,9,16,5,4,0,18,3,19,10,1,6,2,17];
  const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
  const offset = (id,node) => ({
    x:nodes[node].x + ((id*7%11)-5)*0.20,
    z:nodes[node].z + ((id*5%13)-6)*0.17
  });
  function path(from,to,traffic) {
    const cost=nodes.map(()=>Infinity), prev=[], open=new Set(nodes.keys());
    cost[from]=0;
    while(open.size) {
      let n; for(const i of open) if(n===undefined || cost[i]<cost[n]) n=i;
      if(n===to) break;
      open.delete(n);
      for(const j of neighbors[n]) {
        const c=cost[n]+distance(nodes[n],nodes[j])+1.8*traffic[j];
        if(c<cost[j]) { cost[j]=c; prev[j]=n; }
      }
    }
    const result=[];
    for(let i=to;i!==from;i=prev[i]) result.unshift(i);
    return result;
  }
  function plan(w,a,to,state,reason) {
    const traffic=nodes.map(()=>0);
    for(const other of w.people) if(other!==a && other.route.length) traffic[other.route[0]]++;
    a.route=path(a.node,to,traffic); a.state=state; a.reason=reason;
  }
  function create(demand,landed,halted=false,bulletin="partial") {
    if(!["partial","counter","universal"].includes(bulletin))throw Error("Unknown receipt bulletin policy.");
    const w={people:[], initial:landed.map(n=>n*perLot), left:landed.map(n=>n*perLot),
      elapsed:0, closed:halted, finished:halted, clock:[0,0,0,0], serial:0};
    // Interleave errands so the first four witnesses represent different public needs.
    for(let k=0;k<Math.max(...demand)*perLot;k++) for(let lane=0;lane<4;lane++) {
      if(k>=demand[lane]*perLot) continue;
      const id=w.people.length, home=homes[(id*3+lane)%homes.length];
      // Some errands are already in the market street when the opening bulletin arrives.
      const streetStarts=[[.65,4.2,12],[-.65,1.8,7],[1.0,7.9,12],[-3.4,6.6,12]];
      const origin=streetStarts[id], node=origin?origin[2]:home, start=origin?{x:origin[0],z:origin[1]}:offset(id,home);
      w.people.push({id,lane,name:names[id] || `Resident ${id+1}`,job:jobs[lane],home,node,
        ...start, heading:0, speed:2.1+(id*17%11)*0.13, informed:bulletin==="universal"||(bulletin==="partial"&&id%3===0),
        state:"outbound",reason:"",route:[],phase:id*1.7,ticket:0,received:false,metres:0,emptyVisit:false});
    }
    for(const a of w.people) {
      if(halted) { a.state="stopped"; a.reason="The Earth redline halted the settlement before distribution."; }
      else if(a.informed && !w.left[a.lane]) plan(w,a,hall,"diverting","The posted receipt lists no public lots. Going directly to the assembly noticeboard.");
      else plan(w,a,counters[a.lane],"outbound",a.informed?"The posted receipt shows public stock. Taking the least crowded street route.":"No confirmed stock report. Going to check the counter in person.");
      if(!halted&&distance(a,offset(a.id,a.node))>.01)a.route.unshift(a.node);
    }
    return w;
  }
  function step(w,dt) {
    if(w.finished) return;
    w.elapsed+=dt;
    for(const a of w.people) {
      if(a.route.length) {
        const j=a.route[0], p=offset(a.id,j), dx=p.x-a.x,dz=p.z-a.z, d=Math.hypot(dx,dz);
        const nearby=w.people.filter(b=>b!==a && Math.abs(b.x-a.x)<1.5 && Math.abs(b.z-a.z)<1.5).length;
        const travel=Math.min(d,a.speed*dt/(1+.08*nearby));
        if(d>0) { a.heading=Math.atan2(dx,dz); a.x+=travel*dx/d; a.z+=travel*dz/d; a.phase+=travel*3.1; a.metres+=travel; }
        if(travel>=d) { a.node=j; a.route.shift(); }
        if(a.route.length) continue;
      }
      if(a.state==="outbound") { a.state="queue"; a.ticket=++w.serial; a.reason="Waiting at the counter for the next available share."; }
      if(a.state==="returning") { a.state="home"; a.reason="Returned with a share of the public delivery."; }
      if(a.state==="diverting") { a.state="unmet"; a.reason="Unfilled request recorded at the noticeboard. Stock in another bay is not a substitute."; }
    }
    for(let l=0;l<4;l++) {
      const line=w.people.filter(a=>a.lane===l && a.state==="queue").sort((a,b)=>a.ticket-b.ticket);
      w.clock[l]=Math.max(0,w.clock[l]-dt);
      line.forEach((a,i)=>{
        const p=nodes[counters[l]], rate=Math.min(1,dt*3);
        a.x+=(p.x+(i%2)*.7-.35-a.x)*rate; a.z+=(p.z+i*.65-a.z)*rate;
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
  function walkable(x,z) {
    return x>=-31.7 && x<=31.7 && z>=-22.7 && z<=22.7 &&
      (columns.some(c=>Math.abs(x-c)<1.7)||rows.some(r=>Math.abs(z-r)<1.7));
  }
  function trial(demand,landed,halted,bulletin){
    const w=create(demand,landed,halted,bulletin);
    for(let i=0;i<6000&&!w.finished;i++)step(w,.05);
    if(!w.finished)throw Error("Street trial exceeded five model minutes.");
    return {bulletin,served:w.people.filter(a=>a.received).length,unfilled:w.people.filter(a=>a.state==="unmet").length,
      emptyVisits:w.people.filter(a=>a.emptyVisit).length,streetMetres:Math.round(w.people.reduce((sum,a)=>sum+a.metres,0)),halted:w.closed};
  }
  return {nodes,neighbors,columns,rows,counters,hall,jobs,perLot,create,step,trial,walkable};
})();
if(typeof module!=="undefined") module.exports=MeridianStreets;
