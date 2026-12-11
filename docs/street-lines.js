"use strict";
const MeridianStreetLines=(()=>{
  const D=typeof module==="undefined"?MeridianDistrict:require("./district.js");
  const town=typeof module==="undefined"?MeridianTown:require("./town.js");
  const adult=["woman","man"],child=["child"];
  const sellers=["Grain seller","Jar maker","Olive seller","Bread seller"].map((name,i)=>({
    name,id:-10-i,kind:i%2?"man":"woman",x:D.vendors[i][0],z:D.vendors[i][1]
  }));
  const specs=[
    ["grain","Grain seller's call","West market awning","Project to the next awning; emphasize the measure, not a promise of supply.",[["woman"]],
      [["Barley by the scoop! See the measure."],["Come see the grain. Judge the measure for yourself."]]],
    ["jars","Jar maker's call","East market awning","An artisan demonstrating the rim of a vessel. Warm, not booming.",[["man"]],
      [["Water jars! Feel how smooth the rim is."],["A narrow neck for pouring. Come take a look!"]]],
    ["olives","Olive seller's call","West waterfront stall","Call across the quay, then draw the listener closer for the second clause.",[["woman"]],
      [["Olives at the quay! Choose the dark or the green."],["Try an olive before you choose a jar."]]],
    ["bread","Bread seller's call","East waterfront stall","One buoyant call across the street; let it end rather than chanting.",[["man"]],
      [["Flatbread here! Come see what is on the board."],["Bread at the awning! Mind the hot tray."]]],
    ["counter","Customer and merchant","A household adult stopped within talking distance of a stall on a market or waterfront visit.","Customer: curious, not demanding. Merchant: answer the actual question; do not imply a sale.",[adult,adult],
      [["Where do you mark the price?","Here on the board, beside the measure."],["May I see that one more closely?","Of course. Here, in the light."]]],
    ["neighbor","Neighbors in conversation","Two stationary adult neighbors, each the other's nearest idle human.","A greeting for one person, not a speech. Answer as though you heard the question.",[adult,adult],
      [["Are you going to the square later?","After my errand. Will you save me a place?"],["Did you hear the bell from here?","Only the last note. The wind took the rest."]]],
    ["notice","A claim at the noticeboard","A worker who actually registered an unfilled claim, with an adult neighbor at the board.","The claimant is measured, not defeated. The neighbor offers to check a record, not conjure a delivery.",[adult,adult],
      [["My claim is on the board. It is not a receipt.","Let us read the entry together."]]],
    ["play","A child's game","A stopped child beside a stationary adult in their own household on an ordinary visit.","Child: invite a playmate in a light indoor voice. Adult: play along, without baby talk.",[child,adult],
      [["Which hand hides the pebble?","The left? Open your hand and show me."],["Step over my shadow!","It moved! Now you try mine."]]],
    ["playmates","Two children playing","Two children have stopped within 2.35 m at the same ordinary tour destination.","First child sets the challenge; the second answers brightly. Keep the two turns separate.",[child,child],
      [["Hop twice, then freeze!","I am still as a statue!"],["Can you clap my rhythm?","One, two. Now copy mine!"]]],
    ["giggle","A child's giggle","Same family play stop; never a crowd jeer.","One brief, delighted giggle, then a breath. Do not speak the bracketed cue.",[child],
      [["[A soft two-beat giggle.]"]]],
    ["debate","A question from the benches","A settled adult heckler at a forum debate.","One clear challenge to the argument, not an insult.",[adult],
      [["Who waits under that rule?"],["Read the motion once more!"]]],
    ["argument","A market interjection","A settled adult showing anger or heckling at the staged market argument.","Firmly ask for a fair hearing. Address the dispute, not a person's identity.",[adult],
      [["Let the other witness speak!"],["Show us the measure!"]]],
    ["shipment","A welcome at the quay","A settled, joyful adult watching a shipment unload.","Brief relief at seeing the cargo, not a claim that a kitchen has received it.",[adult],
      [["Look, the cargo is coming ashore!"],["Steady now! There is the landing."]]],
    ["bout","An exhibition spectator","A settled adult showing joy or playful taunting at the staged ferry exhibition.","Camera-side sporting encouragement. Friendly, no threats.",[adult],
      [["Fine footwork!"],["Did you see that turn?"]]]
  ];
  const situations={},lines=[];
  const parts={counter:["Customer","Merchant"],neighbor:["Neighbor","Other neighbor"],notice:["Claimant","Witness"],play:["Child","Household adult"],playmates:["First child","Second child"]};
  for(const [id,title,where,direction,roles,variants] of specs){
    situations[id]=variants.map((turns,i)=>turns.map((text,j)=>{
      const line={id:`${id}-${i+1}-${j+1}`,title:`${title} · ${i+1}.${j+1}${parts[id]?" / "+parts[id][j]:""}`,where,direction,text,voices:roles[j],cue:id==="giggle"?"giggle":null};
      lines.push(line);return line;
    }));
  }
  const ambience=[
    ["talk","Neighbor murmur","Two stationary neighbors between featured lines","A low alternating pair of indistinct syllables. No recognizable words."],
    ["anger","Anger","Gathered, angry audience","A short frustrated exhale rising into a low grumble."],
    ["groans","Groans","Gathered, disappointed audience","Two overlapping falling groans; no words."],
    ["clapping","Applause","Gathered, clapping audience","A few irregular handclaps. No voices or cheering."],
    ["silence","Silence","Gathered, silent audience","Intentional quiet. No recording."],
    ["taunting","Taunting","Gathered audience, staged reaction","A playful wordless singsong challenge. No personal abuse."],
    ["heckling","Heckling","Gathered audience, staged reaction","A short, questioning interruption without intelligible words."],
    ["joy","Joy","Gathered, joyful audience","A brief rising cheer, then let the space go quiet."]
  ];
  function encounters(w,social,eye){
    if(w.closed)return [];
    const list=[],near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
    function add(id,actors,weight=1){
      const distance=Math.max(...actors.map(a=>Math.hypot(a.x-eye[0],1.4-eye[1],a.z-eye[2])));
      if(distance<=15)list.push({id,key:`${id}:${actors.map(a=>a.id).join(":")}`,actors,weight:weight/(3+distance)});
    }
    const humans=[...w.people,...w.town].filter(a=>!a.moving&&a.kind!=="dog"),byId=new Map(humans.map(a=>[a.id,a]));
    const resting=a=>a.group===undefined?["queue","home","unmet"].includes(a.state):w.groups[a.group].gathered&&w.event==="none";
    if(w.event==="none"){
      sellers.forEach((v,i)=>add(["grain","jars","olives","bread"][i],[v],.45));
      for(const a of humans){
        const g=w.groups[a.group];if(!g?.gathered)continue;
        if(a.kind==="child"){
          const parent=g.members.find(b=>adult.includes(b.kind)&&!b.moving&&near(a,b)<=2.35);
          if(parent){add("play",[a,parent],3);add("giggle",[a,parent],.8);}
          for(const b of humans)if(b.kind==="child"&&b.id>a.id&&w.groups[b.group]?.gathered&&w.groups[b.group].goal===g.goal&&near(a,b)<=2.35)add("playmates",[a,b],3);
        }else{
          const stall=town.browsingStall(w,a);if(stall!==null)add("counter",[a,sellers[stall]],3);
        }
      }
    }
    for(const a of humans){
      const pose=social.poses.get(a.id);
      if(!pose||!adult.includes(a.kind))continue;
      if((w.event==="debate"&&pose.kind==="heckling")||(w.event==="argument"&&["anger","heckling"].includes(pose.kind))||
        (w.event==="shipment"&&pose.kind==="joy")||(w.event==="bout"&&["joy","taunting"].includes(pose.kind)))add(w.event,[a],2);
      const b=byId.get(pose.partnerId);
      if(!b||a.id>=b.id||!adult.includes(b.kind)||!resting(a)||!resting(b))continue;
      const claimant=[a,b].find(p=>p.state==="unmet"&&near(p,D.nodes[7])<=4.5);
      if(claimant)add("notice",[claimant,claimant===a?b:a],2);
      else add("neighbor",[a,b],1.5);
    }
    return list;
  }
  const hold=line=>line.cue?1.4:Math.max(2.5,1.5+line.text.split(/\s+/).length*.5);
  function director(seed){
    const random=D.rng(seed^0x57a1ce),lastVariant=new Map(),rest=new Map();
    let active=null,next=0,serial=0;
    function cancel(){active=null;}
    function step(w,social,eye,time){
      if(w.closed){cancel();return null;}
      if(!active&&time<next)return null;
      const choices=encounters(w,social,eye);
      if(active){
        let elapsed=time-active.start,turn=0;
        while(turn<active.lines.length&&elapsed>=hold(active.lines[turn])+.35){elapsed-=hold(active.lines[turn])+.35;turn++;}
        if(turn>=active.lines.length||!choices.some(c=>c.key===active.enc.key)){cancel();next=time+1;return null;}
        if(elapsed>=hold(active.lines[turn]))return null;
        return {token:`${serial}:${turn}`,line:active.lines[turn],actor:active.enc.actors[turn],partner:active.enc.actors[1-turn]};
      }
      const ready=choices.filter(c=>(rest.get(c.key)||0)<=time);
      if(!ready.length){next=time+.65;return null;}
      let draw=random()*ready.reduce((sum,c)=>sum+c.weight,0);
      const enc=ready.find(c=>(draw-=c.weight)<0)||ready[ready.length-1],variants=situations[enc.id],last=lastVariant.get(enc.id);
      const index=last===undefined?Math.floor(random()*variants.length):(last+1+Math.floor(random()*Math.max(1,variants.length-1)))%variants.length;
      lastVariant.set(enc.id,index);rest.set(enc.key,time+14+random()*7);active={enc,lines:variants[index],start:time};serial++;
      return {token:`${serial}:0`,line:active.lines[0],actor:enc.actors[0],partner:enc.actors[1]};
    }
    return {step,cancel};
  }
  function stage(turn,poses){
    if(!turn)return;
    const {actor:a,partner:b}=turn;
    if(!b)return;
    const yaw=Math.atan2(b.x-a.x,b.z-a.z);
    for(const person of [a,b]){
      const old=poses.get(person.id)?.partnerId;
      if(old!==undefined&&old!==a.id&&old!==b.id)poses.delete(old);
    }
    poses.set(a.id,{kind:turn.line.cue?"joy":"talk",heading:yaw,partner:b.name});
    poses.set(b.id,{kind:"listen",heading:yaw+Math.PI,partner:a.name});
  }
  return {lines,ambience,sellers,encounters,director,stage,hold};
})();
if(typeof module!=="undefined")module.exports=MeridianStreetLines;
