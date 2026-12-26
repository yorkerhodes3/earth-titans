"use strict";
// Authoring rehearsal only. No classroom exports, prompts, credentials or live connections.
const {familyCast}=require("./family-cast.js");
const data=require("../docs/data.js"),engine=require("../docs/engine.js");
const streets=require("../docs/residents.js"),{sellers}=require("../docs/street-lines.js");
const lanes=["water","power","grain","metal"];

function freeze(value){
  if(value&&typeof value==="object"){
    for(const v of Object.values(value))freeze(v);
    Object.freeze(value);
  }
  return value;
}

function rehearsal(id,variant,seconds=25,ties,seed){
  if(!["open","executive","redline"].includes(variant))throw Error("Choose open, executive or redline.");
  const sheet=engine.sample();
  if(variant==="executive")sheet.rule="executive";
  if(variant==="redline")for(const order of sheet.orders.slice(0,4))order.action="draw";
  return project(familyCast(ties,seed),id,sheet,engine.resolve(engine.fresh(),sheet),seconds);
}

function project({edition,roles},id,sheet,report,seconds=25){
  const actor=roles.find(r=>r.id===id);
  if(!actor||actor.age<18||!["pilot","witness","resident","vacant-seat"].includes(actor.access))
    throw Error("Choose an adult interview role, not a scripted-only character.");
  if(!Number.isInteger(seconds)||seconds<0||seconds>300)throw Error("Use an observation time of 0 to 300 whole model seconds.");
  // Keep the scenario key out of the speaker view: its name would disclose queue priority.
  const context={edition,fictional:true,mode:"rehearsal",round:report.index+1,phase:"review",writeActions:[]};
  if(report.next.end==="redline")return freeze({...context,status:"halted",speaker:id,
    message:"Settlement halted before distribution."});

  const seat=data.roles.findIndex((r,i)=>id===`seat-${i+1}`&&r.name===actor.role);
  if(actor.access==="vacant-seat"&&seat<0)throw Error(`Unbound seat: ${id}`);
  const facts={},observations=[];
  for(const key of actor.reads){
    const [subject,field]=key.split("."),lane=lanes.indexOf(subject);
    if(lane>=0){
      if(field==="target")facts[key]=data.cases[report.index].demand[lane];
      else if(field==="carry")facts[key]=report.next.carry[lane];
      else if(field==="compacts"){
        const pacts=report.compacts.filter(p=>p.lane===lane);
        facts[key]={registered:pacts.length,kept:pacts.filter(p=>p.kept).length};
      }else if(["landed","routed","held","available"].includes(field))facts[key]=report[field][lane];
      else throw Error(`Unknown lane field: ${key}`);
    }else if(key==="queue")facts[key]=sheet.rule;
    else if(key==="treasury.close"||key==="earth.close")facts[key]=report.next[subject];
    else if(subject==="own"&&seat>=0){
      if(field==="mandate")facts[key]=data.roles[seat].public;
      else if(field==="compact"){
        const pact=report.compacts.find(p=>p.a===seat||p.b===seat);
        facts[key]=pact?{lane:lanes[pact.lane],kept:pact.kept}:null;
      }else if(field==="delivery"||field==="stored"){
        facts[key]={lane:lanes[sheet.orders[seat].lane],lots:report.receipts[seat][field==="delivery"?"landed":"stored"]};
      }else throw Error(`Unknown seat field: ${key}`);
    }else if(key==="self.stall"){
      const stall=sellers.find(s=>s.name===actor.role);
      if(!stall)throw Error(`Unbound merchant: ${id}`);
      facts[key]={stall:stall.name,x:stall.x,z:stall.z};
    }else if(["scene.event","scene.bulletin","self.errand","self.visit"].includes(key)){
      observations.push(key);
    }else throw Error(`Unknown permission: ${key}`);
  }
  // Do not substitute the aggregate bulletin trial for one person's observed journey.
  if(observations.length){
    const w=streets.create(data.cases[report.index].demand,report.landed);
    for(let i=0;i<seconds*20;i++)streets.step(w,.05);
    context.observedAtSeconds=seconds;
    if(observations.includes("scene.event"))facts["scene.event"]=w.event;
    if(observations.includes("scene.bulletin"))facts["scene.bulletin"]=w.config.bulletin;
    const firstName=actor.name.split(" ")[0];
    if(observations.includes("self.errand")){
      const worker=w.people.find(a=>a.name===firstName&&a.job===actor.role);
      if(worker)facts["self.errand"]={lane:lanes[worker.lane],state:worker.state,received:worker.received,emptyVisit:worker.emptyVisit};
    }
    if(observations.includes("self.visit")){
      const resident=w.town.find(a=>a.name.toLowerCase()===id&&a.kind!=="dog"&&a.kind!=="child");
      if(resident){
        const g=w.groups[resident.group];
        facts["self.visit"]={outing:g.label,guideAtStop:g.gathered,moving:resident.moving};
      }
    }
  }
  return freeze({...context,status:"settled",persona:structuredClone(actor),facts,
    unknown:observations.filter(k=>!Object.hasOwn(facts,k))});
}

module.exports={rehearsal,project};
if(require.main===module){
  const [role,variant,...args]=process.argv.slice(2);
  console.log(JSON.stringify(rehearsal(role,variant,...args.map(Number)),null,2));
}
