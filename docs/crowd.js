"use strict";
// Presentation only: a reaction is a staging choice, never an input to routes, votes or receipts.
const MeridianCrowd=(()=>{
  const town=typeof module==="undefined"?MeridianTown:require("./town.js");
  const palettes={
    debate:["silence","clapping","heckling","groans","silence"],
    argument:["anger","heckling","silence","taunting","groans"],
    shipment:["joy","clapping","silence","groans"],
    bout:["clapping","taunting","joy","silence"]
  };
  function observe(w,choice,time){
    const poses=new Map(),sources=new Map(),talkers=[],idle=[];
    if(w.closed)return {poses,sources,talkers};
    for(const a of [...w.people,...w.town]){
      if(a.kind==="dog"||a.moving)continue;
      const g=w.groups[a.group];
      if(w.event!=="none"&&g?.gathered&&Math.hypot(a.x-g.guide.x,a.z-g.guide.z)<3.3){
        const options=palettes[w.event],key=choice==="auto"?options[(a.id+Math.floor((time+a.id%5)/5))%options.length]:choice;
        const site=town.events[w.event],z=w.event==="debate"?-12.3:site.z;
        poses.set(a.id,{kind:key,heading:Math.atan2(site.x-a.x,z-a.z)});
        const source=sources.get(key)||{kind:key,x:0,z:0,count:0};
        source.x+=a.x;source.z+=a.z;source.count++;sources.set(key,source);
      }else idle.push(a);
    }
    for(const s of sources.values()){s.x/=s.count;s.z/=s.count;}
    // Mutual nearest neighbors take turns, rather than a whole cluster speaking in unison.
    const nearest=new Map();
    for(const a of idle){
      let best=2.15**2;
      for(const b of idle){const d=(a.x-b.x)**2+(a.z-b.z)**2;if(a!==b&&d<best){best=d;nearest.set(a,b);}}
    }
    for(const [a,b] of nearest){
      if(a.id>b.id||nearest.get(b)!==a)continue;
      const first=Math.floor((time+(a.id+b.id)%5)/3.2)%2===0;
      const yaw=Math.atan2(b.x-a.x,b.z-a.z);
      poses.set(a.id,{kind:first?"talk":"listen",heading:yaw,partner:b.name,partnerId:b.id});
      poses.set(b.id,{kind:first?"listen":"talk",heading:yaw+Math.PI,partner:a.name,partnerId:a.id});
      talkers.push(first?a:b);
    }
    return {poses,sources,talkers};
  }
  function posture(kind,id,t){
    const h=t*(2.15+(id%5)*.11)+id*1.73,beat=Math.sin(h),slow=Math.sin(.49*h),pulse=(1+beat)/2;
    const p={sway:.018*slow,lean:.012*beat,lift:.012*pulse,nod:.028*beat,turn:.08*slow,mouth:0,
      elbows:[[-.25,1.06,.04],[.25,1.06,.04]],hands:[[-.24,.84,.09],[.24,.84,.09]]};
    const arm=(side,elbow,hand)=>{const i=side===1?1:0;p.elbows[i]=[side*elbow[0],...elbow.slice(1)];p.hands[i]=[side*hand[0],...hand.slice(1)];};
    switch(kind){
      case "talk":case "orate":{
        const big=kind==="orate"?1:.7;p.lean=.04*pulse;p.nod=.063*beat;p.mouth=.035*Math.abs(Math.sin(2.9*h));
        arm(id%2?1:-1,[.28,1.08+big*.08*pulse,.12],[.27+big*.14*pulse,1.17+big*.26*pulse,.27+.09*slow]);break;
      }
      case "listen":p.nod=.092*Math.max(0,beat);p.lean=.035;break;
      case "silence":p.turn=0;p.nod=.009*slow;p.sway=0;break;
      case "clapping":{
        const opening=(1+Math.cos(h*4.4))*.5;
        for(const s of [-1,1])arm(s,[.24+.06*opening,1.13,.14],[.045+.25*opening,1.29,.34]);
        p.lift=.02*pulse;break;
      }
      case "anger":
        p.lean=.10;p.nod=-.09;p.turn=.07*beat;
        arm(1,[.29,1.23,.09],[.20,1.46-.23*pulse,.23+.08*pulse]);break;
      case "groans":
        p.lift=-.065*pulse;p.nod=.19*pulse;p.lean=-.055;p.mouth=.03*pulse;
        arm(-1,[.28,1.17,.12],[.09,1.59-.05*pulse,.20]);break;
      case "taunting":
        p.sway=.07*slow;p.turn=.15*beat;p.lift=.045*pulse;
        for(const s of [-1,1])arm(s,[.30,1.17,.06],[.44+.035*slow,1.34+.1*pulse,.19]);break;
      case "heckling":
        p.lean=.105;p.mouth=.04*pulse;
        arm(-1,[.31,1.28,.05],[.13,1.52,.23]);arm(1,[.32,1.39,.06],[.35,1.65+.13*pulse,.19]);break;
      case "joy":
        p.lift=.055*pulse;p.turn=.15*slow;
        for(const s of [-1,1])arm(s,[.33,1.51+.035*beat,.05],[.40+.09*slow,1.79+.085*pulse,.10]);break;
    }
    return p;
  }
  return {observe,posture};
})();
if(typeof module!=="undefined")module.exports=MeridianCrowd;
