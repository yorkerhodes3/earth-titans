"use strict";
// Instructor-only dry run: never pass a history, sibling card or holdout to a live speaker.
const {isDeepStrictEqual}=require("node:util");
const {familyCast,range}=require("./family-cast.js");
const {project}=require("./witness-packet.js");
const {rng}=require("../docs/district.js");
const engine=require("../docs/engine.js"),data=require("../docs/data.js"),floor=require("../docs/floor.js");
const library=require("../concepts/offline-dialogue/seed-cards.json");

const policies=["dispatch","reserve","restore","mixed"];
const actions=Object.keys(data.actions);
const pick=(items,random)=>items[Math.floor(random()*items.length)];

function sampleSheet(policy,random){
  const sheet=engine.blank();
  sheet.rule=random()<.5?"open":"executive";
  for(const order of sheet.orders){
    order.action=policy!=="mixed"&&random()<.5?policy:pick(actions,random);
    order.lane=Math.floor(random()*data.lanes.length);
  }
  // A simulated pair can agree to try a joint dispatch, not guarantee its arrival.
  if(random()<.5){
    const seats=sheet.orders.map((_,i)=>i),a=pick(seats,random),b=pick(seats.filter(i=>i!==a),random),lane=2;
    sheet.pacts.push({a,b,lane});
    for(const seat of [a,b])sheet.orders[seat]={action:"dispatch",lane};
  }
  return sheet;
}

function candidate(card,packet){
  const {persona,facts}=packet;
  if(!persona||packet.status!==library.status||packet.phase!==library.phase||packet.mode!==library.mode||
    packet.edition!==library.edition||card.role!==persona.id)return null;
  if(!card.requires.every(key=>Object.hasOwn(facts,key))||
    !Object.entries(card.when).every(([key,value])=>isDeepStrictEqual(facts[key],value)))return null;
  const variant=card.kinVariant;
  const related=variant&&persona.kin[variant.role]===variant.relation;
  const statement=card.statement.replace(/\{([^}]+)\}/g,(_,key)=>{
    if(!card.requires.includes(key)||!Number.isInteger(facts[key]))throw Error(`Unbound count for ${card.id}: ${key}`);
    return facts[key];
  });
  return {card:card.id,role:persona.id,wording:related?"family":"neutral",statement,
    perspective:related?variant.perspective:card.perspective,unknown:card.unknown};
}

function review(cast,sheet,report){
  if(report.next.end==="redline")return {status:"halted",message:"Settlement halted before distribution."};
  const candidates=[];
  for(const id of new Set(library.cards.map(c=>c.role))){
    const packet=project(cast,id,sheet,report);
    for(const card of library.cards){
      const entry=candidate(card,packet);
      if(entry)candidates.push(entry);
    }
  }
  return {status:"settled",candidates};
}

function histories(orderSeed=3181,familySeed=3181){
  for(const seed of [orderSeed,familySeed])if(!Number.isInteger(seed)||seed<1||seed>999999)throw Error("Seeds must be integers from 1 to 999999.");
  const orders=rng(orderSeed),families=rng(Math.imul(familySeed,2654435761));
  const nextSeed=random=>1+Math.floor(random()*999999);
  const result=[];
  for(let block=0;block<6;block++)for(const [i,policy] of policies.entries()){
    // Six histories per policy; three at each density. A paired replay never redraws the cast.
    const ties=range.low+(block+2*i)%(range.high-range.low+1);
    const cast=familyCast(ties,nextSeed(families)),seed=nextSeed(orders),random=rng(seed);
    const split=i===block%policies.length?"holdout":"development";
    const rounds=[];
    let state=engine.fresh();
    while(!state.end){
      const sheet=sampleSheet(policy,random),other={...sheet,rule:sheet.rule==="open"?"executive":"open"};
      const primary=engine.resolve(state,sheet),alternate=engine.resolve(state,other);
      const row={round:state.round+1,sheet,primary:review(cast,sheet,primary),alternate:review(cast,other,alternate)};
      if(primary.next.end!=="redline"){
        row.motion=floor.motions[state.round].motion;
        row.localPrompts=cast.roles.filter(r=>r.access==="authored-only").map(r=>({
          role:r.id,question:r.reviewPrompts[(block+i+state.round)%r.reviewPrompts.length]
        }));
      }
      rounds.push(row);state=primary.next;
    }
    result.push({edition:cast.edition,review:library.review,release:false,split,policy,orderSeed:seed,
      familySeed:cast.seed,cast:cast.summary,rounds});
  }
  return result;
}

module.exports={histories,candidate};
if(require.main===module){
  const runs=histories(...process.argv.slice(2).map(Number));
  for(const run of runs)console.log(JSON.stringify(run));
}
