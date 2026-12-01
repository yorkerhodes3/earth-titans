"use strict";
function openMeridian() {
  const $=id=>document.getElementById(id), canvas=$("city-canvas");
  const streets=MeridianStreets, art=MeridianArt, cameras=MeridianCamera;
  const states={outbound:"Walking to counter",queue:"In the queue",returning:"Carrying a share",home:"Back at work",diverting:"Walking to noticeboard",unmet:"Claim unfilled",stopped:"Settlement halted"};
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let renderer, w, source="", profile=0, speaker=0, angle=.27, pitch=.48, range=65, target=[0,1.1,0];
  let mode="promenade", walker={x:0,z:7,angle:0}, paused=motion.matches, speed=1, active=false, visible=false;
  let frame=0,last=null,remainder=0,painted=-1,lastText=-1,dirty=true,cam,drag=null,bay=0;
  let settings=null, streetReport, peopleOnScreen=[], keys=new Set();
  const fixed=1/20;
  function updateReadout(){
    if(!w)return;
    const a=w.people[profile], moving=w.people.filter(a=>a.route.length).length, shares=w.people.filter(a=>a.received).length;
    $("street-clock").textContent=`${String(Math.floor(w.elapsed/60)).padStart(2,"0")}:${String(Math.floor(w.elapsed%60)).padStart(2,"0")}`;
    $("city-stats").textContent=`${w.people.length} residents · ${moving} walking · ${shares} served · ${w.people.filter(a=>a.state==="unmet").length} unfilled`;
    $("resident-read").textContent=`${a.name}, ${a.job.toLowerCase()} · ${states[a.state]}. ${a.reason}`;
    $("city-pause").textContent=paused?"Play":"Pause";$("city-pause").setAttribute("aria-pressed",paused);
    $("city-status").textContent=w.closed?"REDLINE":w.finished?"COMPLETE":paused?"PAUSED":"LIVE";
    $("city-location").textContent=mode==="forum"?"The Meridian · debate floor":mode==="follow"?`Following ${a.name}`:mode==="walk"?"On foot · Meridian streets":mode==="bay"?AtlasData.lanes[bay].destination:mode==="promenade"?"Via Meridiana · market promenade":"Meridian Basin · South Quay";
  }
  function pose(){
    if(mode==="walk"){
      const {x,z,angle:yaw}=walker;
      return cameras.basis([x,1.68,z],[x+Math.sin(yaw),1.62,z-Math.cos(yaw)]);
    }
    const a=w.people[profile];
    if(mode==="bay"){
      const [x,z]=[[-22,1],[23,-2],[-7,14],[23,14]][bay];
      return cameras.basis([x+Math.sin(angle)*13,7.3,z+Math.cos(angle)*13],[x,1.4,z]);
    }
    if(mode==="follow"){
      const bearing=a.heading+Math.PI+angle;let d=4.8;
      while(d>1.3&&!streets.walkable(a.x+d*Math.sin(bearing),a.z+d*Math.cos(bearing)))d-=.4;
      return cameras.basis([a.x+d*Math.sin(bearing),2.65,a.z+d*Math.cos(bearing)],[a.x,1.16,a.z]);
    }
    const t=mode==="forum"?[0,1.85,art.forum.z]:mode==="promenade"?[0,1.55,-6]:target;
    const dist=mode==="forum"?18:mode==="promenade"?16.4:range, tilt=mode==="forum"?.18:pitch;
    if(mode==="promenade")return cameras.basis([Math.sin(angle-.27)*dist,2.65,-6+Math.cos(angle-.27)*dist],t);
    return cameras.basis([t[0]+Math.sin(angle)*Math.cos(tilt)*dist,t[1]+Math.sin(tilt)*dist,t[2]+Math.cos(angle)*Math.cos(tilt)*dist],t);
  }
  function paint() {
    if(!renderer||!w||!canvas.clientWidth)return;
    const ratio=Math.min(devicePixelRatio,renderer.backend==="WebGL"?1.5:1), width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    cam=pose();renderer.draw(cam,art.dynamicWorld(w,speaker),w.elapsed,width,height);
    const cw=canvas.clientWidth,ch=canvas.clientHeight;
    peopleOnScreen=w.people.map(a=>cameras.project([a.x,1.1,a.z],cam,cw,ch));
    const a=w.people[profile], p=peopleOnScreen[profile], tag=$("city-tag");
    tag.hidden=!(mode==="follow"&&p&&p.x>0&&p.x<cw&&p.y>30&&p.y<ch);
    if(!tag.hidden){tag.style.left=`${p.x}px`;tag.style.top=`${p.y-24}px`;tag.textContent=`${a.name} / ${states[a.state]}`;}
    dirty=false;
  }
  function move(forward,side,turn,dt) {
    if(mode!=="walk")return;
    walker.angle+=turn*dt*1.6;
    const s=Math.sin(walker.angle),c=Math.cos(walker.angle), k=dt*6, x=walker.x+k*(forward*s+side*c),z=walker.z+k*(-forward*c+side*s);
    if(streets.walkable(x,walker.z))walker.x=x;
    if(streets.walkable(walker.x,z))walker.z=z;
    dirty=true;
  }
  function tick(now) {
    frame=0;if(!active||!visible||document.hidden||!renderer)return;
    const dt=last===null?0:Math.min(.2,(now-last)/1000);last=now;
    if(keys.size)move(Number(keys.has("w")||keys.has("arrowup"))-Number(keys.has("s")||keys.has("arrowdown")),Number(keys.has("d"))-Number(keys.has("a")),Number(keys.has("arrowright"))-Number(keys.has("arrowleft")),dt);
    if(!paused&&!w.finished){
      remainder+=dt*speed;
      while(remainder>=fixed&&!w.finished){streets.step(w,fixed);remainder-=fixed;}
      dirty=true;
    }
    if(dirty&&(now-painted>=(renderer.backend==="WebGL"?32:85)||paused)){paint();painted=now;}
    if(now-lastText>240){updateReadout();lastText=now;}
    if((!paused&&!w.finished)||dirty||keys.size)frame=requestAnimationFrame(tick);
    else updateReadout();
  }
  function wake() {
    dirty=true;
    if(active && visible && !document.hidden && renderer && !frame){last=null;frame=requestAnimationFrame(tick);}
  }
  function stop(){cancelAnimationFrame(frame);frame=0;last=null;keys.clear();}
  function selectMode(m){
    mode=m;keys.clear();$("city-camera").value=m;$("walk-keys").hidden=m!=="walk";
    if(m==="forum")angle=.10;
    if(m==="promenade")angle=.27;
    if(m==="walk"){walker={x:0,z:7,angle:0};}
    if(m==="overlook"){angle=.27;pitch=.48;range=65;}
    updateReadout();wake();
  }
  function reset(){
    if(!settings)return;
    const {index,actual,alternate,exampleOpen,exampleReserve}=settings, choice=$("city-input").value;
    const r=choice==="actual"?actual:choice==="alternate"?alternate:choice==="example-reserve"?exampleReserve:exampleOpen;
    streetReport=r;
    w=streets.create(AtlasData.cases[index].demand,r.landed,r.next.end==="redline",$("city-bulletin").value);
    $("trial-output").textContent="";
    profile=Math.min(profile,w.people.length-1);remainder=0;last=null;
    $("city-subtitle").textContent=(actual?(choice==="actual"?"Filed settlement":"Counterfactual · not filed"):"Rehearsal · not filed")+` / R0${index+1}`;
    $("resident").innerHTML=w.people.map(a=>`<option value="${a.id}">${a.name} · ${a.job}</option>`).join("");$("resident").value=profile;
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
  let gallery, galleryVisible=false;
  function drawChamber(){
    $("chamber-speaker").textContent=speaker<0?"The Meridian · floor closed":`Holding the floor · ${AtlasData.roles[speaker].name}`;
    if(!galleryVisible||!w||!chamber.clientWidth)return;
    try {
      if(!gallery)gallery=cameras.create(chamber,scenery);
      chamber.width=Math.round(chamber.clientWidth*Math.min(devicePixelRatio,1.5));chamber.height=Math.round(chamber.clientHeight*Math.min(devicePixelRatio,1.5));
      gallery.draw(cameras.basis([3.5,2.95,-3.9],[0,2.0,-13.1]),art.dynamicWorld(w,speaker),w.elapsed,chamber.width,chamber.height);
    }catch(e){$("chamber-speaker").textContent+=` · Scene unavailable: ${e.message}`;}
  }
  new IntersectionObserver(([entry])=>{galleryVisible=entry.isIntersecting;if(galleryVisible)drawChamber();}).observe(chamber);
  new ResizeObserver(drawChamber).observe(chamber);
  function setup(){try{renderer=cameras.create(canvas,scenery);canvas.dataset.renderer=renderer.backend;wake();}catch(e){error(e);}}
  canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();error(Error("Graphics context interrupted."));});
  canvas.addEventListener("webglcontextrestored",()=>{$("city-error").hidden=true;setup();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake();else stop();}).observe(canvas);
  new ResizeObserver(()=>wake()).observe(canvas);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else wake();});
  motion.addEventListener("change",()=>{if(motion.matches){paused=true;updateReadout();wake();}});
  $("city-camera").onchange=e=>selectMode(e.target.value);
  $("resident").onchange=e=>{profile=+e.target.value;selectMode("follow");};
  $("city-pause").onclick=()=>{paused=!paused;updateReadout();wake();};
  $("city-speed").onchange=e=>{speed=+e.target.value;wake();};
  $("city-input").onchange=reset;$("city-replay").onclick=reset;
  $("city-bulletin").onchange=reset;
  $("run-trial").onclick=()=>{
    const r=streetReport, run=policy=>streets.trial(AtlasData.cases[settings.index].demand,r.landed,w.closed,policy);
    const a=run("counter"),b=run("universal");
    $("trial-output").textContent=w.closed?"Both trials halted at the ecological floor. No distribution took place.":
      `Counter-only → universal opening bulletin: empty visits ${a.emptyVisits} → ${b.emptyVisits}; total street metres ${a.streetMetres} → ${b.streetMetres}; served errands ${a.served} → ${b.served}. Same residents, starting positions and receipts. The bulletin reports opening stock; it does not reserve a place in line.`;
  };
  $("city-step").onclick=()=>{paused=true;for(let i=0;i<20;i++)streets.step(w,fixed);updateReadout();wake();};
  $("walk-keys").onclick=e=>{const b=e.target.closest("[data-move]");if(b){const k=b.dataset.move;move(k==="ahead"?1:k==="back"?-1:0,0,k==="left"?-1:k==="right"?1:0,.38);wake();}};
  canvas.onkeydown=e=>{const k=e.key.toLowerCase();if(mode==="walk"&&["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){e.preventDefault();keys.add(k);wake();}};
  canvas.onkeyup=e=>keys.delete(e.key.toLowerCase());canvas.onblur=()=>keys.clear();
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};};
  canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
    if(mode==="walk")walker.angle+=dx*.008;else{angle-=dx*.008;pitch=Math.max(.2,Math.min(1.05,pitch+dy*.005));}wake();};
  canvas.onpointercancel=()=>{drag=null;};
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5){
      const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
      let closest=-1,d=15;peopleOnScreen.forEach((p,i)=>{if(p&&Math.hypot(x-p.x,y-p.y)<d){d=Math.hypot(x-p.x,y-p.y);closest=i;}});
      if(closest>=0){profile=closest;$("resident").value=profile;selectMode("follow");}
    }
    drag=null;
  };
  setup();
  return {set,show(on){active=on;if(on)wake();else stop();},bay(i){bay=i;selectMode("bay");},floor(seat,visit){speaker=seat;drawChamber();if(visit)selectMode("forum");else wake();}};
}
