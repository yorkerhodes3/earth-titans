"use strict";
// Instructor replay of one recorded hearing, not an agent or a classroom import path.
const engine=require("../docs/engine.js");
const floor=require("../docs/floor.js");
const {lanes,roles}=require("../docs/data.js");
const cohort=require("../concepts/offline-dialogue/test-cohort.json");
const hearing=require("../concepts/offline-dialogue/hearing-01.json");

const laneIndex=name=>lanes.findIndex(l=>l.short.toLowerCase()===name);

function replay(){
  const {interventions,decisions,readBack}=hearing;
  if(hearing.cohort!==cohort.edition||hearing.round!==1||decisions.length!==roles.length||
    cohort.players.length!==roles.length||cohort.players.some((p,i)=>p.firstSeat!==i+1)){
    throw Error("Expected the complete opening cohort and its first hearing.");
  }
  const entries=interventions.map(e=>({...e,seat:e.seat-1,lane:laneIndex(e.lane)}));
  floor.check(entries);
  if(!floor.sealed(entries)||entries.some(e=>!["open","executive"].includes(e.vote))){
    throw Error("Each seat must file and vote before replay.");
  }
  const rule=entries.filter(e=>e.vote==="executive").length>roles.length/2?"executive":"open";
  const orders=decisions.map(({seat,action,lane,partner},i)=>{
    if(seat!==i+1||partner!==null&&(!Number.isInteger(partner)||partner===seat||!roles[partner-1]||action!=="dispatch")){
      throw Error(`Check the recorded seat and consent at position ${i+1}.`);
    }
    return {action,lane:laneIndex(lane)};
  });
  const pacts=[];
  for(const {seat,partner,lane} of decisions){
    if(partner===null||partner<seat)continue;
    const other=decisions[partner-1];
    if(other.partner===seat&&other.lane===lane)pacts.push({a:seat-1,b:partner-1,lane:laneIndex(lane)});
  }
  const sheet={rule,orders,pacts};
  const opening=engine.fresh();
  const filed=engine.resolve(opening,sheet);
  const consented=readBack.proposals.filter(p=>p.seats.every(s=>readBack.acceptedBy.includes(s)))
    .map(({seats:[a,b],lane})=>({a:a-1,b:b-1,lane:laneIndex(lane)}));
  const example=engine.sample();
  return {
    filed,
    forecasts:entries.map(e=>({seat:e.seat+1,forecast:e.forecast,actual:filed.landed[e.lane]})),
    otherQueue:engine.resolve(opening,{...sheet,rule:rule==="open"?"executive":"open"}),
    readBack:engine.resolve(opening,{...sheet,pacts:consented}),
    bankPower:engine.resolve(opening,{...sheet,orders:orders.map((o,i)=>i===4?{...o,lane:laneIndex("power")}:o)}),
    repeatInHeat:engine.resolve(filed.next,sheet),
    teachingOpen:engine.resolve(opening,example),
    teachingExecutive:engine.resolve(opening,{...example,rule:"executive"})
  };
}

module.exports={replay};
if(require.main===module){
  const {forecasts,...reports}=replay();
  console.log("Public arrivals and new reserves: water, power, grain, metal. Seats: 1-8.");
  for(const [trial,r] of Object.entries(reports)){
    console.log(trial,JSON.stringify({public:r.landed,held:r.held,output:r.output,earth:r.next.earth,
      treasury:r.next.treasury,carry:r.next.carry,landedBySeat:r.receipts.map(x=>x.landed),
      pointsThisRound:r.receipts.map(x=>x.points),compacts:r.compacts.map(p=>({seats:[p.a+1,p.b+1],kept:p.kept}))}));
  }
  console.log("Filed forecast misses:",forecasts.filter(e=>e.forecast!==e.actual));
}
