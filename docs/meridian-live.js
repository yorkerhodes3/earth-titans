"use strict";
function openMeridian(config) {
  const $=id=>document.getElementById(id), canvas=$("city-canvas");
  const streets=MeridianStreets, art=MeridianArt, cameras=MeridianCamera;
  const states={outbound:"Walking to counter",queue:"In the queue",returning:"Carrying a share",home:"Back at work",diverting:"Walking to noticeboard",unmet:"Claim unfilled",stopped:"Settlement halted"};
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let renderer, w, source="", profile=0, speaker=0, angle=.27, pitch=.48, range=65, target=[0,1.1,0];
  const D=MeridianDistrict,T=MeridianTown;
  const N=MeridianExplore;
  const entrances={walk:[0,7,0],square:[2.9,-12.25,Math.PI/2],arcade:[(D.north.houses[1]+D.north.houses[2])/2,-31.6,Math.PI],
    south:[15,23.5,Math.PI],east:[32,D.canal.bridges[0],Math.PI/2],west:[-36,-7,-Math.PI/2]};
  const isFoot=m=>Object.hasOwn(entrances,m);
  let mode=isFoot(config.camera)?"walk":config.camera, walker=null, paused=motion.matches, speed=+config.speed, active=false, visible=false;
  let streetTilt=-.06,cancelTouches=()=>{},atHome=false,arrival=null;
  let frame=0,last=null,remainder=0,painted=-1,lastText=-1,dirty=true,cam,drag=null,bay=0;
  let settings=null, streetReport, peopleOnScreen=[], cast=[], keys=new Set(), advancing=false;
  let touchTurn=null,cruising=false;
  const ring=$("walk-ring"),cruiseButton=$("walk-cruise");
  let stageTime=0,gallery,galleryVisible=false,galleryPainted=-1,social,reaction=config.reaction,lastMix=-1;
  const sound=MeridianSound.sceneSound();
  const chamberCamera=cameras.basis([3.5,2.95,-3.9],[0,2.0,-13.1]);
  let autoAddress=false,lastAddress="",speechError="",caption="",soundBusy=false;
  let streetDirector,streetTurn=null,streetAt=-1;
  function clearStreet(){streetDirector?.cancel();streetTurn=null;streetAt=-1;$("street-caption").hidden=true;}
  function stageStreet(cityOn,live){
    const tag=$("street-caption");
    if(!cityOn||!live||sound.speaking||caption){clearStreet();return;}
    if(stageTime-streetAt>=.15||streetAt<0){streetTurn=streetDirector.step(w,social,pose().eye,stageTime);streetAt=stageTime;}
    social.utterance=streetTurn;MeridianStreetLines.stage(streetTurn,social.poses);
    tag.hidden=!streetTurn;
    if(streetTurn){const text=`${streetTurn.actor.name}: ${streetTurn.line.text}`;if(tag.textContent!==text)tag.textContent=text;}
  }
  const fixed=1/20;
  function updateReadout(){
    if(!w)return;
    const a=cast[profile], moving=cast.filter(a=>a.moving).length, shares=w.people.filter(a=>a.received).length;
    $("street-clock").textContent=`${String(Math.floor(w.time/60)).padStart(2,"0")}:${String(Math.floor(w.time%60)).padStart(2,"0")}`;
    $("city-stats").textContent=`${w.people.length} errands · ${config.visitors} townspeople · ${w.town.length-config.visitors} dogs · ${moving} walking · ${shares} served · ${w.people.filter(a=>a.state==="unmet").length} unfilled`;
    const g=w.groups[a.group];
    $("resident-read").textContent=g?`${a.name}, ${a.job} · ${g.members.map(m=>m.name).join(" + ")} · ${w.closed?"Settlement halted":`${g.gathered?"Stopped":"Heading out"}: ${g.label}`}.`:`${a.name}, ${a.job.toLowerCase()} · ${states[a.state]}. ${a.reason}`;
    const acting=social.poses.get(a.id);
    if(acting)$("resident-read").textContent+=acting.partner?` ${acting.kind==="joy"?"Laughing with":acting.kind==="talk"?"Speaking to":"Listening to"} ${acting.partner}.`:` Audience: ${acting.kind}.`;
    $("event-read").textContent=w.event==="none"?"No call active · households are on their own itineraries.":`${T.events[w.event].label} · ${w.groups.filter(g=>g.gathered).length}/${w.groups.length} households gathered · ${Math.max(0,Math.ceil(w.eventEnd-w.time))} s to dispersal.`;
    $("watch-event").disabled=w.closed||w.event==="none";
    $("reaction-read").textContent=w.closed?"The assembly is halted.":social.sources.size?`On site: ${[...social.sources.values()].map(s=>`${s.kind} (${s.count})`).join(" · ")}.`:
      w.event==="none"?"Call a gathering to stage a reaction.":"Waiting for an audience to arrive.";
    if(sound.enabled)soundNote(speechError||(w.closed?"Sound enabled · assembly halted.":sound.speaking?"Demo address · captions available.":paused?"Sound enabled · press Play for ambience or Hear speaker for testimony.":"Sound enabled · distance and direction follow the visible camera."));
    $("wind-read").textContent=`${w.power.windKW.toFixed(2)} kW · ${w.power.windKWh.toFixed(4)} kWh`;
    $("hydro-read").textContent=`${w.power.hydroKW.toFixed(2)} kW · ${w.power.hydroKWh.toFixed(4)} kWh`;
    $("site-inputs").textContent=`${config.wind} m/s wind · ${config.flow} m³/s canal flow · seed ${config.seed}`;
    $("city-pause").textContent=paused?"Play":"Pause";$("city-pause").setAttribute("aria-pressed",paused);
    $("city-status").textContent=w.closed?"REDLINE":paused?"PAUSED":w.finished?"CITY LIVE · ERRANDS COMPLETE":"LIVE";
    const side=mode==="walk"&&D.arcade(walker.x,walker.z);
    $("city-location").textContent=mode==="forum"?"The Meridian · debate floor":mode==="follow"?`Following ${a.name}`:mode==="walk"?(side?`On foot · ${side}`:D.terrain(walker.x,walker.z)>1?"On the bleachers":D.terrain(walker.x,walker.z)>.1?"On the forum floor":"On foot · Meridian streets"):mode==="bay"?AtlasData.lanes[bay].destination:mode==="mills"?"East quay · generating works":mode==="wind"?"Sunbelt turbines":mode==="wheel"?"East quay · millrace":mode==="promenade"?"Via Meridiana · market promenade":"Meridian Basin · South Quay";
    if(mode==="crowd")$("city-location").textContent=T.events[w.event]?.label||"Square · no active gathering";
    if(mode==="dollhouse")$("city-location").textContent=range>=45?"Sky · Meridian dollhouse":"District explorer · spread to enter the street";
  }
  // Leave the same horizontal room for the ship and zoom controls on narrow screens.
  const harborRange=distance=>distance*Math.max(1,1.6*canvas.clientHeight/Math.max(1,canvas.clientWidth));
  function pose(){
    if(mode==="walk"){
      const {x,z,angle:yaw}=walker;
      return cameras.basis([x,walker.y+1.63,z],[x+Math.sin(yaw),walker.y+1.63+Math.tan(streetTilt),z-Math.cos(yaw)]);
    }
    const a=cast[profile];
    if(mode==="crowd"){
      const e=T.events[w.event]||T.events.debate, inland=w.event==="debate"||w.event==="argument"||w.event==="none";
      if(w.event==="shipment"){
        const x=(e.x+D.cargoLanding.x)/2,z=D.cargoLanding.z,yaw=angle-.4;
        const compact=canvas.clientHeight<350,d=harborRange(compact?32:23);
        return cameras.basis([x+Math.sin(yaw)*d,8,z+Math.cos(yaw)*d],[x,compact?7.5:3.2,z]);
      }
      const z=inland?e.z+1:e.z-3.1, yaw=angle+(inland?Math.PI:0);
      return cameras.basis([e.x+Math.sin(yaw)*6.8,2.85,z+Math.cos(yaw)*6.8],[e.x,1.17,z]);
    }
    if(mode==="mills")return cameras.basis([30+Math.sin(angle+.34)*25,10,4+Math.cos(angle+.34)*25],[28,2.4,3.8]);
    if(mode==="wind")return cameras.basis([24+Math.sin(angle)*13,7.3,-4+Math.cos(angle)*13],[23.8,4.7,-4]);
    if(mode==="wheel")return cameras.basis([36+Math.cos(angle)*8,3.2,10.8+Math.sin(angle)*8],[36,.9,10.8]);
    if(mode==="bay"){
      const [x,z]=[[-22,1],[23,-2],[-7,14],[23,14]][bay];
      return cameras.basis([x+Math.sin(angle)*13,7.3,z+Math.cos(angle)*13],[x,1.4,z]);
    }
    if(mode==="follow"){
      const bearing=a.heading+Math.PI+angle;let d=4.8;
      while(d>1.3&&!streets.walkable(a.x+d*Math.sin(bearing),a.z+d*Math.cos(bearing)))d-=.4;
      return cameras.basis([a.x+d*Math.sin(bearing),2.65,a.z+d*Math.cos(bearing)],[a.x,1.16,a.z]);
    }
    if(mode==="forum"){
      const x=14*Math.sin(angle),front=Math.cos(angle);
      // Only the central aisle clears the shop roofs south of the colonnade.
      const reach=front<0?11.2:14.2-5.8*Math.min(1,Math.max(0,Math.abs(x)-2));
      return cameras.basis([x,4.65,art.forum.z+front*reach],[0,2.4,art.forum.z]);
    }
    if(mode==="promenade")return cameras.basis([Math.sin(angle-.27)*16.4,2.65,-6+Math.cos(angle-.27)*16.4],[0,1.55,-6]);
    const distance=mode==="overlook"?harborRange(range):range;
    const eye=[target[0]+Math.sin(angle)*Math.cos(pitch)*distance,target[1]+Math.sin(pitch)*distance,target[2]+Math.cos(angle)*Math.cos(pitch)*distance];
    if(mode==="dollhouse"&&arrival&&range<12){
      // The final metres blend to pedestrian eye height and a forward gaze, not into a roof.
      const k=N.clamp((12-range)/9,0,1),blend=k*k*(3-2*k),landing=[arrival.x,arrival.y+1.63,arrival.z];
      const e=eye.map((n,i)=>n+(landing[i]-n)*blend),tilt=pitch*(1-blend)+.06*blend;
      return cameras.basis(e,[e[0]-Math.sin(angle),e[1]-Math.tan(tilt),e[2]-Math.cos(angle)]);
    }
    return cameras.basis(eye,target);
  }
  function paint() {
    if(!renderer||!w||!canvas.clientWidth)return;
    const ratio=Math.min(devicePixelRatio,renderer.backend==="WebGL"?1.5:1), width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const diorama=mode==="dollhouse"&&range>=45;
    canvas.parentElement.classList.toggle("diorama",diorama);
    cam=pose();renderer.draw(cam,art.dynamicWorld(w,speaker,scenery.cloth,stageTime,social),w.time,width,height,diorama);
    const cw=canvas.clientWidth,ch=canvas.clientHeight;
    peopleOnScreen=cast.map(a=>cameras.project([a.x,D.terrain(a.x,a.z)+(a.kind==="dog"?.4:a.kind==="child"?.85:1.1),a.z],cam,cw,ch));
    const a=cast[profile], p=peopleOnScreen[profile], tag=$("city-tag");
    tag.hidden=!(mode==="follow"&&p&&p.x>0&&p.x<cw&&p.y>30&&p.y<ch);
    if(!tag.hidden){tag.style.left=`${p.x}px`;tag.style.top=`${p.y-24}px`;tag.textContent=`${a.name} / ${states[a.state]||a.job}`;}
    dirty=false;
  }
  function move(forward,side,turn,dt) {
    if(mode!=="walk")return;
    D.walk(walker,forward,side,turn,dt,w.bodies,w.event);
    dirty=true;
  }
  function tick(now) {
    frame=0;const cityOn=active&&visible&&renderer;
    if(!w||document.hidden||(!cityOn&&!galleryVisible))return;
    const dt=last===null?0:Math.min(.2,(now-last)/1000);last=now;
    const live=!paused&&!w.closed;
    if(live)stageTime+=dt;
    const pointerWalk=advancing&&now-drag.started>130;
    const travelling=touchTurn!==null||cruising;
    const navigating=keys.size||advancing||travelling||(walker&&!walker.grounded);
    if(cityOn&&navigating){
      const forward=pointerWalk||keys.has("w")||keys.has("arrowup")?1:(travelling ? .42 : 0);
      move(forward-Number(keys.has("s")||keys.has("arrowdown")),Number(keys.has("d"))-Number(keys.has("a")),
        (touchTurn??0)+Number(keys.has("arrowright"))-Number(keys.has("arrowleft")),dt);
    }
    if(cityOn&&!paused&&!w.closed){
      remainder+=dt*speed;
      while(remainder>=fixed){streets.step(w,fixed);remainder-=fixed;}
      dirty=true;
    }
    social=MeridianCrowd.observe(w,reaction,stageTime);
    stageStreet(cityOn,live);
    if(cityOn&&dirty&&(now-painted>=(renderer.backend==="WebGL"?32:85)||paused)){paint();painted=now;}
    if(galleryVisible&&gallery&&live&&now-galleryPainted>=100){drawChamber();galleryPainted=now;}
    if(sound.enabled&&now-lastMix>=75){
      const ear=cityOn?pose():chamberCamera;sound.positionAddress(ear);
      if(live){
        sound.update(ear,social,message=>{speechError=message;soundNote(message);});
        if(autoAddress&&speaker>=0&&lastAddress!==addressKey()&&MeridianSound.spatial(ear,[0,2.52,-12.3]).gain>.075)playAddress();
      }
      lastMix=now;
    }
    if(cityOn&&now-lastText>240){updateReadout();lastText=now;}
    if((cityOn&&(live||dirty||navigating))||(galleryVisible&&gallery&&live))frame=requestAnimationFrame(tick);
    else updateReadout();
  }
  function wake() {
    dirty=true;
    if(w&&!document.hidden&&((active&&visible&&renderer)||galleryVisible)&&!frame){last=null;frame=requestAnimationFrame(tick);}
  }
  function setCruise(on){
    cruising=on;cruiseButton.setAttribute("aria-pressed",on);cruiseButton.textContent=on?"Stop cruise":"Start cruise";
  }
  function holdWalk(origin,dx){
    if(!origin){touchTurn=null;ring.hidden=true;return;}
    touchTurn=N.holdTurn(dx,config.sensitivity);
    ring.style.left=`${origin.x}px`;ring.style.top=`${origin.y}px`;
    ring.style.setProperty("--steer",`${touchTurn*15}px`);ring.hidden=false;wake();
  }
  function releaseContact(){advancing=false;drag=null;keys.clear();cancelTouches();}
  function release(){releaseContact();if(cruising)setCruise(false);}
  function stop(){cancelAnimationFrame(frame);frame=0;last=null;release();clearStreet();sound.quiet();silenceAddress(true);}
  function visibilityChanged(){
    if(!active||!visible)release();
    if(document.hidden||(!(active&&visible)&&!galleryVisible))stop();else wake();
  }
  function putWalker(entrance){
    if(walker)w.bodies=w.bodies.filter(b=>b!==walker);
    const [x,z,yaw]=entrances[entrance];
    walker=D.walker({x,z},w.bodies,w.event);walker.angle=yaw;
    streetTilt=-.06;
    w.bodies.push(walker);
  }
  function presetOrbit(m){
    if(m==="forum")angle=.10;
    if(m==="promenade")angle=.27;
    if(m==="overlook"){angle=.20;pitch=.57;range=76;target=[0,1.1,10];}
    if(m==="dollhouse")homeSky();
  }
  function selectMode(m){
    if(walker){w.bodies=w.bodies.filter(b=>b!==walker);walker=null;}
    mode=isFoot(m)?"walk":m;release();$("city-camera").value=m;$("walk-keys").hidden=mode!=="walk";
    if(mode==="walk")putWalker(m);
    presetOrbit(m);
    updateReadout();wake();
  }
  function homeSky(){
    arrival=null;atHome=true;angle=.40;pitch=.82;range=N.homeRange(canvas.clientWidth||800,canvas.clientHeight||400);target=[0,1,0];
  }
  const center=()=>({x:canvas.clientWidth/2,y:canvas.clientHeight/2});
  const ground=p=>N.ground(pose(),p,canvas.clientWidth,canvas.clientHeight);
  function freeOrbit(){
    atHome=false;
    if(mode==="dollhouse")return;
    const camera=pose(),foot=mode==="walk",eye=camera.eye,f=camera.f;
    angle=Math.atan2(-f[0],-f[2]);pitch=N.clamp(Math.asin(-f[1]),.14,1.43);
    range=foot?3.5:N.clamp((eye[1]-1)/Math.max(.055,-f[1]),4,260);
    target=N.fitTarget(foot?[walker.x,1,walker.z]:eye.map((v,i)=>v+range*f[i]));
    arrival=foot?{x:walker.x,y:walker.y,z:walker.z}:null;
    if(walker){if(touchTurn!==null)cancelTouches();if(cruising)setCruise(false);w.bodies=w.bodies.filter(b=>b!==walker);walker=null;}
    mode="dollhouse";$("city-camera").value=mode;$("walk-keys").hidden=true;
  }
  function land(p,location){
    const camera=pose(),spot=N.fitTarget(location||ground(p)||target);
    if(walker)w.bodies=w.bodies.filter(b=>b!==walker);
    walker=D.landAt(spot[0],spot[2],w.bodies,w.event);w.bodies.push(walker);
    walker.angle=Math.atan2(camera.f[0],-camera.f[2]);streetTilt=-.06;
    mode="walk";$("city-camera").value=mode;$("walk-keys").hidden=false;updateReadout();wake();
  }
  function anchorAt(world,p){
    const now=world&&ground(p);
    if(now)target=N.fitTarget([target[0]+world[0]-now[0],1,target[2]+world[2]-now[2]]);
  }
  function zoom(factor,p=center()){
    if(mode==="walk"&&factor>=1){move(1,0,0,Math.min(.4,Math.log(factor)));wake();return;}
    const spot=ground(p);freeOrbit();
    const next=N.clamp(range/factor,2,Math.max(275,1.5*N.homeRange(canvas.clientWidth,canvas.clientHeight)));
    if(next<12&&!arrival){const aim=N.fitTarget(spot||target);arrival=D.landAt(aim[0],aim[2],w.bodies,w.event);}
    if(next<=3&&factor>1){land(p,[arrival.x,1,arrival.z]);return;}
    pitch=N.clamp(pitch+Math.log(next/range)*.15,.12,1.46);range=next;
    if(range>=12){arrival=null;anchorAt(spot,p);}updateReadout();wake();
  }
  function pan(dx,dy,p=center()){
    freeOrbit();
    const before=target,from={x:p.x-dx,y:p.y-dy},prior=ground(from);
    if(prior&&ground(p))anchorAt(prior,p);
    else{
      const k=range/(.96*canvas.clientHeight);
      target=N.fitTarget([target[0]-k*(Math.cos(angle)*dx+Math.sin(angle)*dy),1,target[2]+k*(Math.sin(angle)*dx-Math.cos(angle)*dy)]);
    }
    if(arrival)arrival=D.landAt(arrival.x+target[0]-before[0],arrival.z+target[2]-before[2],w.bodies,w.event);
    wake();
  }
  function orbit(dx,dy){freeOrbit();angle-=dx*.007;pitch=N.clamp(pitch+dy*.005,.12,1.46);wake();}
  function touchDrag(dx,dy,p,two){
    const k=config.sensitivity;
    if(mode==="walk"){
      const walking=!cruising&&((config.streetDrag==="steer")!==two);
      if(walking){
        if(two){const len=Math.hypot(dx,dy);if(len)move(-dy/len,-dx/len,0,Math.min(.5,len*k*.0055));}
        else{walker.angle+=dx*.007*k;if(dy)move(-Math.sign(dy),0,0,Math.min(.5,Math.abs(dy)*k*.0055));}
      }else{walker.angle+=dx*.007*k;streetTilt=N.clamp(streetTilt+dy*.005*k,-.9,.9);}
      wake();return;
    }
    if((config.touchDrag==="pan")!==two)pan(dx*k,dy*k,p);else orbit(dx*k,dy*k);
  }
  function reset(){
    if(!settings)return;
    release();
    const {index,actual,alternate,exampleOpen,exampleReserve}=settings, choice=$("city-input").value;
    const r=choice==="actual"?actual:choice==="alternate"?alternate:choice==="example-reserve"?exampleReserve:exampleOpen;
    streetReport=r;
    w=streets.create(AtlasData.cases[index].demand,r.landed,r.next.end==="redline",$("city-bulletin").value,config);
    streetDirector=MeridianStreetLines.director(config.seed);clearStreet();
    walker=null;if(mode==="walk")putWalker($("city-camera").value);
    cast=[...w.people,...w.town];$("crowd-call").value=config.event;
    $("trial-output").textContent="";
    profile=Math.min(profile,cast.length-1);remainder=0;last=null;stageTime=0;sound.quiet();silenceAddress();lastAddress="";speechError="";
    reaction=$("crowd-reaction").value;social=MeridianCrowd.observe(w,reaction,stageTime);
    $("city-subtitle").textContent=(actual?(choice==="actual"?"Filed settlement":"Counterfactual · not filed"):"Rehearsal · not filed")+` / R0${index+1}`;
    $("resident").innerHTML=cast.map((a,i)=>`<option value="${i}">${a.name} · ${a.job}</option>`).join("");$("resident").value=profile;
    $("city-receipt").textContent=AtlasData.lanes.map((l,i)=>`${l.short} ${r.landed[i]}/${AtlasData.cases[index].demand[i]}`).join(" · ")+" (landed/target). One lot serves four illustrative errands.";
    updateReadout();wake();
  }
  function set(data){
    settings=data;const k=`${data.index}:${data.actual?"filed":"preview"}:${data.session}`;
    if(source===k)return;
    source=k;
    $("city-input").innerHTML=data.actual?'<option value="actual">Filed choices</option><option value="alternate">Same choices · other queue</option>':'<option value="example-open">Rehearsal · public first</option><option value="example-reserve">Rehearsal · reserves first</option>';
    reset();
  }
  function error(e){stop();renderer=null;$("city-error").hidden=false;$("city-error").textContent=`City rendering unavailable: ${e.message} Use Earth or the ledger below.`;}
  const scenery=art.staticWorld(), chamber=$("chamber-canvas");
  function drawChamber(){
    $("chamber-speaker").textContent=speaker<0?"The Meridian · floor closed":`Holding the floor · ${AtlasData.roles[speaker].name}`;
    if(!galleryVisible||!w||!chamber.clientWidth)return;
    try {
      if(!gallery)gallery=cameras.create(chamber,scenery);
      const ratio=Math.min(devicePixelRatio,1.5),width=Math.round(chamber.clientWidth*ratio),height=Math.round(chamber.clientHeight*ratio);
      if(chamber.width!==width||chamber.height!==height){chamber.width=width;chamber.height=height;}
      gallery.draw(chamberCamera,art.dynamicWorld(w,speaker,scenery.cloth,stageTime,social),w.time,chamber.width,chamber.height);
    }catch(e){$("chamber-speaker").textContent+=` · Scene unavailable: ${e.message}`;}
  }
  new IntersectionObserver(([entry])=>{galleryVisible=entry.isIntersecting;if(galleryVisible)drawChamber();visibilityChanged();}).observe(chamber);
  new ResizeObserver(drawChamber).observe(chamber);
  function setup(){try{renderer=cameras.create(canvas,scenery);canvas.dataset.renderer=renderer.backend;wake();}catch(e){error(e);}}
  canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();error(Error("Graphics context interrupted."));});
  canvas.addEventListener("webglcontextrestored",()=>{$("city-error").hidden=true;setup();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibilityChanged();}).observe(canvas);
  new ResizeObserver(()=>{if(mode==="dollhouse"&&atHome&&canvas.clientWidth)homeSky();wake();}).observe(canvas);
  document.addEventListener("visibilitychange",visibilityChanged);
  window.addEventListener("blur",release);
  window.addEventListener("pagehide",stop);window.addEventListener("pageshow",visibilityChanged);
  motion.addEventListener("change",()=>{if(motion.matches){paused=true;sound.quiet();silenceAddress();updateReadout();wake();}});
  for(const [id,key] of [["city-camera","camera"],["crowd-call","event"],["crowd-reaction","reaction"]])for(const [v,label] of Object.entries(MeridianSetup.fields[key].options))$(id).add(new Option(label,v));
  $("crowd-reaction").value=reaction;
  const soundButtons=[$("street-sound"),$("chamber-sound")];
  const addressButtons=[$("street-address"),$("chamber-address")];
  function addressKey(){return `${settings?.session}:${settings?.index}:${speaker}`;}
  function syncSpeech(){
    const parts=MeridianAddresses.address(settings?.index,speaker,config.voice),available=!!parts&&!w?.closed;
    for(const b of addressButtons){b.disabled=!available||soundBusy;b.textContent=sound.speaking?"Stop speech":"Hear speaker";}
    $("floor-transcript").textContent=available?(parts[0].narrator?`${parts[0].narrator}: ${parts[0].text} ${AtlasData.roles[speaker].name}: ${parts[1].text}`:`${AtlasData.roles[speaker].name}: ${parts.map(p=>p.text).join(" ")}`):"The floor is closed. Select an open hearing to hear demo testimony.";
    for(const id of ["spoken-caption","chamber-caption"]){$(id).hidden=!caption;$(id).textContent=caption;}
  }
  function silenceAddress(interrupted=false){
    if(interrupted&&sound.speaking&&autoAddress)lastAddress="";
    sound.stopAddress();caption="";syncSpeech();
  }
  async function playAddress(){
    const parts=MeridianAddresses.address(settings?.index,speaker,config.voice);if(!parts||w.closed)return;
    clearStreet();lastAddress=addressKey();speechError="";caption="Loading demo testimony…";
    try {
      const playing=sound.address(parts,part=>{caption=`${part.narrator||AtlasData.roles[speaker].name}: ${part.text}`;syncSpeech();},()=>{caption="";syncSpeech();});
      syncSpeech();await playing;
    }catch(e){speechError=`Speech unavailable: ${e.message} Read the speaker transcript on the floor.`;caption=speechError;soundNote(speechError);syncSpeech();}
  }
  function audioControls(){
    for(const b of soundButtons){b.disabled=soundBusy;b.textContent=sound.enabled?"Mute spatial sound":"Enable spatial sound";b.setAttribute("aria-pressed",sound.enabled);}
    syncSpeech();
  }
  function soundNote(message){for(const id of ["street-audio-note","chamber-audio-note"])if($(id).textContent!==message)$(id).textContent=message;}
  for(const button of soundButtons)button.onclick=async()=>{
    soundBusy=true;audioControls();
    let message;
    try {
      if(sound.enabled){autoAddress=false;silenceAddress();await sound.disable();}
      else {await sound.enable();autoAddress=true;lastAddress="";speechError="";}
      message=sound.enabled?(paused?"Sound enabled · press Play or Hear speaker.":"Sound enabled · listener follows the visible camera."):"Spatial sound is off.";
    }catch(e){await sound.disable();message=`Sound unavailable: ${e.message} Gestures remain available.`;}
    finally{
      soundBusy=false;audioControls();soundNote(message);
    }
    wake();
  };
  for(const button of addressButtons)button.onclick=async()=>{
    if(sound.speaking){silenceAddress();return;}
    const key=addressKey();soundBusy=true;audioControls();
    try{
      if(!sound.enabled)await sound.enable();
      if(key!==addressKey()||document.hidden||!(active&&visible||galleryVisible))return;
      if(button===$("street-address"))selectMode("forum");
      sound.positionAddress(button===$("street-address")?pose():chamberCamera);playAddress();
    }catch(e){await sound.disable();speechError=`Speech unavailable: ${e.message} Read the transcript on the floor.`;caption=speechError;soundNote(speechError);}
    finally{soundBusy=false;audioControls();wake();}
  };
  $("city-camera").onchange=e=>selectMode(e.target.value);
  for(const [id,m] of [["enter-walk","walk"],["enter-benches","square"],["sky-view","dollhouse"]])$(id).onclick=()=>{
    if(m==="walk"&&mode==="dollhouse")land(center(),arrival?[arrival.x,1,arrival.z]:target);else selectMode(m);canvas.focus({preventScroll:true});
  };
  $("zoom-in").onclick=()=>zoom(1.7);$("zoom-out").onclick=()=>zoom(1/1.7);
  presetOrbit(mode);
  const streetHint=config.streetDrag==="hold"?"Swipe to look. Hold for the ring to walk; slide left or right to steer. Center to go straight; lift to stop.":
    config.streetDrag==="look"?"Drag to look; slide two fingers to walk.":"Drag up to walk and sideways to steer; two fingers look.";
  $("gesture-guide").textContent=`Sky: ${config.touchDrag==="orbit"?"drag to orbit, two fingers to pan":"drag to pan, two fingers to orbit"}. Pinch for scale; twist to turn.${config.doubleTap==="off"?"":config.doubleTap==="land"?" Double-tap to land.":" Double-tap to zoom."} Street: ${streetHint}`;
  $("walk-instructions").textContent="Walk controls · face a riser and tap Jump to climb.";
  cruiseButton.hidden=config.cruise!=="on";
  cruiseButton.onclick=()=>{if(mode==="walk"&&config.cruise==="on"){releaseContact();setCruise(!cruising);wake();}};
  $("scene-view").addEventListener("focusout",e=>{if(cruising&&e.relatedTarget!==canvas&&e.relatedTarget!==cruiseButton)release();});
  N.fullView($("scene-view"),$("scene-full"),$("scene-dialog"),$("fullscreen-note"),()=>{release();wake();});
  $("city-camera").value=config.camera;$("walk-keys").hidden=mode!=="walk";
  $("city-speed").value=config.speed;$("city-bulletin").value=config.bulletin;
  function changedAudience(){
    if(walker&&!D.walkable(walker.x,walker.z,w.event))land(center(),[walker.x,walker.y,walker.z]);
    clearStreet();social=MeridianCrowd.observe(w,reaction,stageTime);sound.quiet();updateReadout();drawChamber();wake();
  }
  $("call-event").onclick=()=>{T.setEvent(w,$("crowd-call").value);changedAudience();};
  $("crowd-reaction").onchange=e=>{reaction=e.target.value;changedAudience();};
  $("watch-event").onclick=()=>{selectMode("crowd");canvas.scrollIntoView({block:"center"});};
  for(const [id,m] of [["view-mills","mills"],["view-wind","wind"],["view-wheel","wheel"]])$(id).onclick=()=>{selectMode(m);canvas.scrollIntoView({block:"center"});};
  $("resident").onchange=e=>{profile=+e.target.value;selectMode("follow");};
  $("city-pause").onclick=()=>{paused=!paused;if(paused){sound.quiet();silenceAddress(true);}updateReadout();wake();};
  $("city-speed").onchange=e=>{speed=+e.target.value;wake();};
  $("city-input").onchange=reset;$("city-replay").onclick=reset;
  $("city-bulletin").onchange=reset;
  $("run-trial").onclick=()=>{
    const r=streetReport, run=policy=>streets.trial(AtlasData.cases[settings.index].demand,r.landed,w.closed,policy,config);
    const a=run("counter"),b=run("universal");
    $("trial-output").textContent=w.closed?"Both trials halted at the ecological floor. No distribution took place.":
      `Counter-only → universal opening bulletin: empty visits ${a.emptyVisits} → ${b.emptyVisits}; total street metres ${a.streetMetres} → ${b.streetMetres}; served errands ${a.served} → ${b.served}. ${a.pendingAt300s||b.pendingAt300s?`At the 300 s cutoff, ${a.pendingAt300s||0} → ${b.pendingAt300s||0} errands were still in progress. `:""}Same setup, initial crowd call, starting positions and receipts; no walking observer. Posting stock does not reserve a place.`;
  };
  $("city-step").onclick=()=>{paused=true;sound.quiet();silenceAddress();for(let i=0;i<20;i++)streets.step(w,fixed);if(!w.closed)stageTime++;social=MeridianCrowd.observe(w,reaction,stageTime);updateReadout();drawChamber();wake();};
  $("walk-keys").onclick=e=>{const b=e.target.closest("[data-move]");if(b){const k=b.dataset.move;if(k==="jump")D.jump(walker);else move(k==="ahead"?1:k==="back"?-1:0,0,k==="left"?-1:k==="right"?1:0,.38);wake();}};
  canvas.onkeydown=e=>{const k=e.key.toLowerCase();
    if(["+","=","-","home"].includes(k)){e.preventDefault();if(k==="home")selectMode("dollhouse");else zoom(k==="-"?1/1.35:1.35);return;}
    if(mode!=="walk"&&k.startsWith("arrow")){e.preventDefault();pan(({arrowleft:40,arrowright:-40})[k]||0,({arrowup:40,arrowdown:-40})[k]||0);return;}
    if(mode==="walk"&&[" ","w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){e.preventDefault();if(k===" "){if(!e.repeat)D.jump(walker);}else keys.add(k);wake();}};
  canvas.onkeyup=e=>keys.delete(e.key.toLowerCase());
  canvas.onblur=e=>{if(e.relatedTarget===cruiseButton)releaseContact();else release();};
  const local=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
  function tap(p){
    if(mode==="walk"){move(1,0,0,.18);wake();return;}
    let closest=-1,d=15;peopleOnScreen.forEach((v,i)=>{if(v&&Math.hypot(p.x-v.x,p.y-v.y)<d){d=Math.hypot(p.x-v.x,p.y-v.y);closest=i;}});
    if(closest>=0){profile=closest;$("resident").value=profile;selectMode("follow");}
  }
  cancelTouches=N.touchSurface(canvas,{canHold:()=>mode==="walk"&&config.streetDrag==="hold"&&!cruising,hold:holdWalk,
    one:(dx,dy,p)=>touchDrag(dx,dy,p,false),two:(a,b,factor,twist)=>{
    if(Math.abs(b.x-a.x)+Math.abs(b.y-a.y)>.1)touchDrag(b.x-a.x,b.y-a.y,b,true);
    if(Math.abs(factor-1)>.0001)zoom(factor**config.sensitivity,b);
    if(twist){if(mode==="walk")walker.angle-=twist;else{freeOrbit();angle-=twist;}wake();}
  },tap:p=>{if(mode!=="walk"||(!cruising&&config.streetDrag!=="hold"))tap(p);},
    double:p=>{if(config.doubleTap==="land"&&mode!=="walk")land(p);else if(config.doubleTap==="zoom")zoom(2,p);}});
  canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-N.clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1),-360,360)*.0028),local(e));},{passive:false});
  canvas.onpointerdown=e=>{if(e.pointerType==="touch"||e.button!==0)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,started:performance.now()};advancing=mode==="walk"&&!e.shiftKey;wake();};
  canvas.onpointermove=e=>{if(e.pointerType==="touch"||!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    if(e.shiftKey){advancing=false;pan(dx,dy,local(e));}else if(mode==="walk")walker.angle+=dx*.008;else if(mode==="dollhouse")orbit(dx,dy);else{angle-=dx*.008;pitch=Math.max(.2,Math.min(1.05,pitch+dy*.005));}wake();};
  canvas.onpointercancel=release;
  canvas.onlostpointercapture=e=>{if(e.pointerType!=="touch")release();};
  canvas.onpointerup=e=>{
    if(e.pointerType==="touch")return;
    if(drag&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5){
      if(mode==="walk"){if(performance.now()-drag.started<=130)move(1,0,0,.18);release();wake();return;}
      tap(local(e));
    }
    release();
  };
  setup();
  return {set,observation:()=>({run:$("city-input").value,seconds:w.time,bulletin:$("city-bulletin").value,
    currentEvent:w.event,reactionTreatment:reaction,stagedReactions:Object.fromEntries([...social.sources].map(([key,v])=>[key,v.count])),extraResidents:config.visitors,dogs:w.town.length-config.visitors,
    windKW:w.power.windKW,hydroKW:w.power.hydroKW,windKWh:w.power.windKWh,hydroKWh:w.power.hydroKWh}),
    show(on){active=on;visibilityChanged();},bay(i){bay=i;selectMode("bay");},floor(seat,visit){if(seat!==speaker){speaker=seat;silenceAddress();lastAddress="";speechError="";}syncSpeech();drawChamber();if(visit)selectMode("forum");else wake();}};
}
