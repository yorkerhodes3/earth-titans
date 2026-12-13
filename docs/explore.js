"use strict";
const MeridianExplore=(()=>{
  const {quay,pier}=typeof module==="undefined"?MeridianDistrict:require("./district.js");
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  // Fit every corner of the elevated model, not just its footprint at the centre depth.
  function homeRange(width,height){
    const yaw=.4,tilt=.82,s=Math.sin(yaw),c=Math.cos(yaw),up=Math.sin(tilt),flat=Math.cos(tilt);
    let range=0;
    for(const x of [-43,43])for(const y of [-6,11])for(const z of [-40,42]){
      const az=x*s+z*c,depth=flat*az+up*y;
      range=Math.max(range,depth+2.18*Math.max(Math.abs(x*c-z*s)*height/width,Math.abs(y*flat-az*up)));
    }
    return range;
  }
  function ground(cam,p,w,h,y=1){
    const sx=(p.x-w/2)/(.96*h),sy=(h/2-p.y)/(.96*h);
    const ray=cam.f.map((f,i)=>f+sx*cam.r[i]+sy*cam.u[i]);
    if(ray[1]>=-.025)return null;
    const d=(y-cam.eye[1])/ray[1];
    return d>0&&d<430?[cam.eye[0]+ray[0]*d,y,cam.eye[2]+ray[2]*d]:null;
  }
  function fitTarget(p){return [clamp(p[0],quay.west,quay.east),1,clamp(p[2],quay.back,pier.z+pier.d/2)];}
  function pair(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),angle:Math.atan2(b.y-a.y,b.x-a.x)};}
  // CSS pixels, independent of screen width: a thumb and a wall-display fingertip
  // can both return to neutral without travelling across the scene.
  const holdSlop=8;
  const holdTurn=(dx,sensitivity)=>Math.sign(dx)*clamp((Math.abs(dx)-holdSlop)*sensitivity/48,0,1);
  function touchSurface(canvas,handlers){
    const fingers=new Map();let moved=false,multi=false,origin,lastTap=null,timer,pending=0,base=null,prev=null,pinching=false,twisting=false;
    let holdTimer=null,held=false;
    const point=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
    function clearTap(){clearTimeout(timer);lastTap=null;}
    function endHold(){
      clearTimeout(holdTimer);holdTimer=null;
      if(held){held=false;handlers.hold(null,0);}
    }
    function armHold(id){
      if(!handlers.canHold?.())return;
      holdTimer=setTimeout(()=>{
        holdTimer=null;
        if(fingers.size!==1||!fingers.has(id)||moved||multi||!handlers.canHold())return;
        held=true;moved=true;clearTap();handlers.hold(origin,fingers.get(id).x-origin.x);
      },340);
    }
    function flush(){
      cancelAnimationFrame(pending);pending=0;
      if(fingers.size!==2||!prev)return;
      const b=pair(...fingers.values()),rotation=(a,c)=>Math.atan2(Math.sin(c.angle-a.angle),Math.cos(c.angle-a.angle));
      const pinchFrom=pinching?prev:base,turnFrom=twisting?prev:base;
      pinching||=Math.abs(Math.log(b.gap/base.gap))>.035;
      twisting||=Math.abs(rotation(base,b))>.065;
      handlers.two(prev,b,pinching?clamp(b.gap/pinchFrom.gap,.35,3):1,twisting?rotation(turnFrom,b):0);prev=b;
    }
    function rebase(){base=prev=fingers.size===2?pair(...fingers.values()):null;pinching=twisting=false;}
    function cancel(){cancelAnimationFrame(pending);pending=0;endHold();fingers.clear();clearTap();rebase();moved=false;multi=false;}
    canvas.addEventListener("contextmenu",e=>{if(held||holdTimer!==null)e.preventDefault();});
    canvas.addEventListener("pointerdown",e=>{
      if(e.pointerType!=="touch")return;
      e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
      const p=point(e);
      if(!fingers.size){moved=false;multi=false;origin=p;}
      fingers.set(e.pointerId,p);
      if(fingers.size===1){
        if(lastTap&&Math.hypot(lastTap.x-p.x,lastTap.y-p.y)<28)clearTimeout(timer);
        armHold(e.pointerId);
      }else{multi=true;endHold();clearTap();rebase();}
    });
    canvas.addEventListener("pointermove",e=>{
      if(!fingers.has(e.pointerId))return;
      const old=fingers.get(e.pointerId),p=point(e);
      fingers.set(e.pointerId,p);
      if(fingers.size===1){
        if(held){handlers.hold(origin,p.x-origin.x);return;}
        if(!moved&&!multi&&Math.hypot(origin.x-p.x,origin.y-p.y)<(holdTimer!==null?holdSlop:4))return;
        const from=moved||multi?old:origin;moved=true;endHold();clearTap();handlers.one(p.x-from.x,p.y-from.y,p);
      }else if(fingers.size===2&&!pending)pending=requestAnimationFrame(flush);
    });
    canvas.addEventListener("pointerup",e=>{
      if(!fingers.has(e.pointerId))return;
      endHold();
      if(pending)flush();
      fingers.delete(e.pointerId);rebase();
      if(fingers.size||moved||multi)return;
      const p=point(e),now=performance.now();
      if(lastTap&&now-lastTap.time<320&&Math.hypot(lastTap.x-p.x,lastTap.y-p.y)<28){
        clearTap();handlers.double(p);
      }else{
        clearTap();lastTap={...p,time:now};
        timer=setTimeout(()=>{lastTap=null;handlers.tap(p);},320);
      }
    });
    canvas.addEventListener("pointercancel",cancel);
    canvas.addEventListener("lostpointercapture",e=>{if(fingers.has(e.pointerId))cancel();});
    return cancel;
  }
  // The dialog is also a viewport-filling fallback on phones without element fullscreen.
  function fullView(view,button,dialog,note,onResize){
    let placeholder=null,pending=false;
    function expanded(){return document.fullscreenElement===view||dialog.open;}
    function sync(){
      button.textContent=expanded()?"Exit full screen":"Full screen";
      button.setAttribute("aria-pressed",expanded());onResize();
    }
    function restore(){
      if(placeholder){placeholder.replaceWith(view);placeholder=null;}
      document.body.classList.remove("scene-open");note.textContent="";sync();button.focus({preventScroll:true});
    }
    function inWindow(reason){
      placeholder=document.createComment("scene");view.before(placeholder);dialog.append(view);dialog.showModal();
      document.body.classList.add("scene-open");note.textContent=reason;sync();button.focus({preventScroll:true});
    }
    button.addEventListener("click",async()=>{
      if(pending)return;
      if(dialog.open){dialog.close();return;}
      if(document.fullscreenElement===view){
        try{await document.exitFullscreen();sync();}catch(e){note.textContent=`Use the browser's exit fullscreen control (${e.name}).`;}
        return;
      }
      if(!view.requestFullscreen||!document.fullscreenEnabled){inWindow("Browser fullscreen unavailable; using a full-window view.");return;}
      pending=true;
      try{await view.requestFullscreen();sync();}
      catch(e){inWindow(`Browser fullscreen unavailable (${e.name}); using a full-window view.`);}
      finally{pending=false;}
    });
    document.addEventListener("fullscreenchange",()=>{sync();if(!expanded())button.focus({preventScroll:true});});
    dialog.addEventListener("close",restore);
  }
  return {clamp,homeRange,ground,fitTarget,pair,holdTurn,touchSurface,fullView};
})();
if(typeof module!=="undefined")module.exports=MeridianExplore;
