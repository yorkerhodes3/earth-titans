"use strict";
const MeridianSetup=(()=>{
  const fields={
    visitors:{label:"Additional townspeople",min:0,max:48,step:1,value:16},seed:{label:"Route seed",min:1,max:999999,step:1,value:3181},
    variance:{label:"Route variation",options:{"0":"Direct", "1":"Mixed", "2":"Meandering"},value:"1"},
    event:{label:"Convening magnet",options:{none:"Independent itineraries",debate:"Debate at the forum",argument:"Public argument at the market",shipment:"Food unloading at the quay",bout:"Staged exhibition bout"},value:"none"},
    reaction:{label:"Gathered crowd reaction",options:{auto:"Mixed · by occasion",anger:"Anger",groans:"Groans",clapping:"Clapping",silence:"Silence",taunting:"Taunting",heckling:"Heckling",joy:"Joy"},value:"auto"},
    wind:{label:"Wind speed (m/s)",min:0,max:12,step:.5,value:7},flow:{label:"Canal flow (m³/s)",min:0,max:1.5,step:.05,value:.45},
    bulletin:{label:"Opening stock bulletin",options:{partial:"One in three",counter:"Only at counter",universal:"Everyone"},value:"partial"},
    rule:{label:"Default allocation rule",options:{open:"Public dispatch first",executive:"Private reserves first"},value:"open"},
    voice:{label:"Forum delivery",options:{cast:"Forum cast · Archel opens, Zira and Mark debate",zira:"Zira · female advocate",mark:"Mark · male advocate",legacy:"Original neutral recording · cost control"},value:"cast"},
    earth:{label:"Starting Earth integrity",min:7,max:18,step:1,value:18},treasury:{label:"Starting treasury (credits)",min:0,max:24,step:1,value:8},
    camera:{label:"Opening camera",options:{promenade:"Market promenade",dollhouse:"Sky · dollhouse explorer",overlook:"Harbour overlook",forum:"Meridian floor",crowd:"Watch the gathering",square:"Square entrance · walk",walk:"Walk the streets",arcade:"North arcade · walk",south:"South arcade · walk",east:"East arcade · walk",west:"West arcade · walk",mills:"Wind and canal works",wind:"Wind turbine close-up",wheel:"Waterwheel close-up",bay:"Receiving bay",follow:"Follow resident"},value:"promenade"},
    touchDrag:{label:"Above the city",options:{orbit:"1 finger orbits · 2 pan",pan:"1 finger pans · 2 orbit"},value:"orbit"},
    streetDrag:{label:"At street level",options:{hold:"Hold to walk · swipe to look",look:"1 finger looks · 2 walk",steer:"1 finger walks & steers · 2 look"},value:"hold"},
    cruise:{label:"Hands-free walking",options:{off:"Off",on:"Show a separate Cruise / Stop button"},value:"off"},
    doubleTap:{label:"Double-tap landmark",options:{land:"Land on nearest street",zoom:"Zoom closer",off:"No double-tap action"},value:"land"},
    sensitivity:{label:"Gesture sensitivity (×)",min:.5,max:2,step:.25,value:1},
    speed:{label:"Street clock speed",options:{"1":"1×","3":"3×","8":"8×"},value:"1"},
    lens:{label:"Opening reading lens",options:{"0":"Economic / GDP","1":"Financial","2":"Human rights","3":"Civic freedom","4":"Political authority","5":"Planetary"},value:"2"}
  };
  const defaults=Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f.value]));
  function parse(params){
    const cfg={...defaults};
    for(const [k,f] of Object.entries(fields)){
      if(!params.has(k))continue;
      const raw=params.get(k),v=f.options?raw:Number(raw);
      if(raw.trim()===""||(f.options?!Object.hasOwn(f.options,v):!Number.isFinite(v)||v<f.min||v>f.max||Math.abs((v-f.min)/f.step-Math.round((v-f.min)/f.step))>1e-6))
        throw Error(`Invalid ${f.label}: ${raw}`);
      cfg[k]=v;
    }
    return cfg;
  }
  function link(page,cfg){
    const params=new URLSearchParams();
    for(const k of Object.keys(fields))if(cfg[k]!==defaults[k])params.set(k,cfg[k]);
    return page+(params.size?"?"+params:"");
  }
  function read(){
    try{return parse(new URLSearchParams(location.search));}
    catch(e){const note=document.getElementById("setup-error");note.hidden=false;note.textContent=`Setup link rejected: ${e.message}. Using the standard teaching setup.`;return {...defaults};}
  }
  function proxyOrigin(input){
    const url=new URL(input);
    if((url.protocol!=="https:"&&!(url.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(url.hostname)))||url.username||url.password||url.search||url.hash||url.pathname!=="/")
      throw Error("Use a trusted HTTPS origin only (HTTP permitted on loopback), without credentials, path or query.");
    return url.origin;
  }
  const proxyKey="earth-titans:proxy-origin";
  return {fields,defaults,parse,link,read,proxyOrigin,proxyKey};
})();
if(typeof module!=="undefined")module.exports=MeridianSetup;
