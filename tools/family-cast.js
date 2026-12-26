"use strict";
const {edition,roles}=require("../concepts/live-witness/roles.json");
const variants=require("../concepts/live-witness/family-variants.json");
const {rng}=require("../docs/district.js");

const range={low:5,typical:8,high:12};
const surname=actor=>actor.name.split(" ").at(-1);

function breakdown(cast){
  const groups=new Map();
  for(const actor of cast){
    const family=surname(actor);
    if(!groups.has(family))groups.set(family,[]);
    groups.get(family).push(actor.id);
  }
  const related=cast.filter(r=>Object.keys(r.kin).length);
  return {
    people:cast.length,related:related.length,relatedSeats:related.filter(r=>r.id.startsWith("seat-")).length,
    ties:related.reduce((n,r)=>n+Object.keys(r.kin).length,0)/2,
    surnamePairs:[...groups.values()].reduce((n,g)=>n+g.length*(g.length-1)/2,0),
    surnames:Object.fromEntries(groups)
  };
}

function familyCast(ties=range.typical,seed=3181){
  if(!Number.isInteger(ties)||ties<range.low||ties>range.high)throw Error("Choose 5–12 direct family ties.");
  if(!Number.isInteger(seed)||seed<1||seed>999999)throw Error("Choose a family seed from 1 to 999999.");
  const random=rng(Math.imul(seed,2654435761));
  const cast=structuredClone(roles),index=new Map(cast.map(r=>[r.id,r]));
  // Five links belong to the walking households. An elder/uncle joins two relatives together.
  const choices=[];
  for(let seat=0;seat<=2;seat++)for(let extended=0;extended<=1;extended++){
    const civil=ties-range.low-seat-2*extended;
    if(civil>=0&&civil<=3)choices.push({seat,civil,extended});
  }
  const counts=choices[Math.floor(random()*choices.length)];
  for(const [type,groups] of Object.entries(variants)){
    const remaining=groups.slice();
    for(let i=0;i<counts[type];i++)remaining.splice(Math.floor(random()*remaining.length),1);
    for(const group of remaining){
      // Only the actor taking a new surname leaves this family. Never separate the household.
      const [leaving]=Object.keys(group).filter(id=>group[id].surname);
      for(const [id,alt] of Object.entries(group)){
        const actor=index.get(id);
        if(id===leaving){
          actor.name=`${actor.name.split(" ")[0]} ${alt.surname}`;
          actor.kin={};
        }else delete actor.kin[leaving];
        actor.family=alt.family;
        if(alt.personal)actor.goals.personal=alt.personal;
        if(alt.limit)actor.limit=alt.limit;
        if(alt.tension)actor.tension=alt.tension;
      }
    }
  }
  const summary=breakdown(cast);
  if(summary.ties!==ties||summary.relatedSeats!==counts.seat)throw Error("Family variants no longer match the casting book.");
  return {edition,fictional:true,seed,summary,roles:cast};
}

module.exports={familyCast,breakdown,range};
if(require.main===module){
  const [count,seed]=process.argv.slice(2);
  const result=count==="authored"?{edition,fictional:true,summary:breakdown(roles),roles}:
    familyCast(count===undefined?undefined:Number(count),seed===undefined?undefined:Number(seed));
  console.log(JSON.stringify(result,null,2));
}
