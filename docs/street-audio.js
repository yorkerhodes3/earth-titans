"use strict";
// Local crowd synthesis and on-demand prerecorded demo testimony share the same listener.
const MeridianSound=(()=>{
  function spatial(camera,position){
    const delta=position.map((n,i)=>n-camera.eye[i]),d=Math.hypot(...delta);
    const pan=d?delta.reduce((sum,n,i)=>sum+n*camera.r[i],0)/d:0;
    return {pan:Math.max(-1,Math.min(1,pan)),gain:Math.min(1,Math.max(0,(55-d)/15))/(1+Math.max(0,d-2)/4)};
  }
  // Pitch, glide, first/second formants, syllable length and onset times.
  const voices={
    talk:[156,-.12,470,1540,.16,[0,.19,.38]],giggle:[289,.13,670,1870,.15,[0,.19,.39]],
    anger:[106,-.20,640,1230,.23,[0,.28]],groans:[125,-.40,360,890,.68,[0,.09]],
    taunting:[185,.23,640,1590,.17,[0,.22,.53]],heckling:[155,-.15,740,1430,.21,[0,.27,.54]],
    joy:[204,.37,620,1130,.38,[0,.18,.47]]
  };
  function cue(ctx,kind){
    const clap=kind==="clapping";
    const [pitch,glide,f1,f2,length,starts]=clap?[0,0,0,0,.09,[0,.045,.24,.29,.49,.52]]:voices[kind];
    const sr=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.ceil((starts.at(-1)+length+.01)*sr),sr),out=buffer.getChannelData(0);
    let seed=127;
    starts.forEach((start,j)=>{
      const base=pitch*(1+.075*Math.sin(j*3.1+.4*j)),weights=Array.from({length:13},(_,k)=>{
        const f=(k+1)*base;return (.34/(k+1)+Math.exp(-((f-f1)**2)/24000)+.43*Math.exp(-((f-f2)**2)/50000))*.20;
      });
      let phase=0,previous=0;
      for(let i=0;i<length*sr;i++){
        const t=i/sr,u=t/length;let sample;
        if(clap){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;
          sample=(noise-.68*previous)*Math.min(1,t/.003)*Math.exp(-t*58)*.54;previous=noise;
        }else{
          phase+=2*Math.PI*base*(1+glide*u+.016*Math.sin(t*35))/sr;
          sample=weights.reduce((sum,v,k)=>sum+v*Math.sin(phase*(k+1)),0)*Math.sin(Math.PI*u)**1.3;
        }
        out[Math.floor(start*sr)+i]+=sample;
      }
    });
    return buffer;
  }
  function sceneSound(){
    let ctx=null,master=null,speechGain,speechPan,line=null,serial=0,speaking=false;
    let streetGain,streetPan,streetVoice=null,streetTurn=null;
    const clips=new Map(),buses=new Map();
    async function enable(){
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!Context)throw Error("Web Audio is not supported in this browser.");
      ctx=new Context();
      if(!ctx.createStereoPanner)throw Error("This browser does not support stereo positioning.");
      master=ctx.createGain();master.gain.value=.26;master.connect(ctx.destination);
      speechGain=ctx.createGain();speechPan=ctx.createStereoPanner();
      speechGain.connect(speechPan);speechPan.connect(ctx.destination);
      streetGain=ctx.createGain();streetPan=ctx.createStereoPanner();
      streetGain.connect(streetPan);streetPan.connect(ctx.destination);
      await ctx.resume();
      if(ctx.state!=="running")throw Error("The browser did not grant audio playback.");
    }
    function mute(bus){
      bus.level.gain.cancelScheduledValues(ctx.currentTime);bus.level.gain.setTargetAtTime(0,ctx.currentTime,.015);
      if(bus.voice){bus.voice.stop(ctx.currentTime+.04);bus.voice=null;}
      bus.next=0;
    }
    function stopStreet(){
      streetTurn=null;
      if(streetVoice){streetVoice.onended=null;streetVoice.stop();streetVoice.disconnect();streetVoice=null;}
    }
    function quiet(){stopStreet();if(ctx)for(const bus of buses.values())mute(bus);}
    function stopAddress(){
      serial++;speaking=false;
      if(line){line.onended=null;line.stop();line.disconnect();line=null;}
    }
    function positionAddress(camera){
      if(!ctx)return;
      const {gain,pan}=spatial(camera,[0,2.52,-12.3]);
      speechGain.gain.setTargetAtTime(gain*.95,ctx.currentTime,.045);
      speechPan.pan.setTargetAtTime(pan,ctx.currentTime,.045);
    }
    async function address(segments,onLine,onEnd){
      if(!ctx||ctx.state!=="running")throw Error("Audio output is not available.");
      stopStreet();stopAddress();speaking=true;const id=serial,engine=ctx;
      try{
        const buffers=await Promise.all(segments.map(async({key})=>{
          if(!clips.has(key)){
            const encoded=await MeridianAddresses.recording(key);if(id!==serial)return null;
            const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
            const decoded=await engine.decodeAudioData(bytes.buffer);if(id!==serial)return null;
            clips.set(key,decoded);
          }
          return clips.get(key);
        }));
        function play(i){
          if(id!==serial)return;
          if(i===segments.length){speaking=false;onEnd();return;}
          const voice=engine.createBufferSource();voice.buffer=buffers[i];voice.connect(speechGain);
          line=voice;voice.onended=()=>{voice.disconnect();if(line===voice)line=null;play(i+1);};
          onLine(segments[i]);voice.start();
        }
        play(0);
      }catch(e){if(id===serial){stopAddress();throw e;}}
    }
    async function disable(){
      if(!ctx)return;
      quiet();stopAddress();const old=ctx;ctx=null;master=null;buses.clear();clips.clear();await old.close();
    }
    async function playStreet(turn,camera,onError){
      if(!turn||speaking){stopStreet();return;}
      const {line:part,actor,token}=turn,engine=ctx;
      const pos=[actor.x,MeridianDistrict.terrain(actor.x,actor.z)+(actor.kind==="child"?1:1.55),actor.z],mix=spatial(camera,pos);
      streetGain.gain.setTargetAtTime(mix.gain*.76,ctx.currentTime,.045);
      streetPan.pan.setTargetAtTime(mix.pan,ctx.currentTime,.045);
      if(streetTurn?.token===token)return;
      stopStreet();streetTurn=turn;
      const key=`${actor.kind}-${part.id}`;
      try{
        if(!clips.has(key)){
          if(part.cue)clips.set(key,cue(engine,part.cue));
          else{
            await MeridianAddresses.loadBank(`voices/street-${actor.kind}.js`);
            if(streetTurn!==turn)return;
            const encoded=globalThis.MeridianStreetTakes?.[key];if(!encoded)throw Error(`Missing street recording: ${key}`);
            const decoded=await engine.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
            if(streetTurn!==turn)return;clips.set(key,decoded);
          }
        }
        const src=engine.createBufferSource();src.buffer=clips.get(key);src.connect(streetGain);
        streetVoice=src;src.onended=()=>{src.disconnect();if(src===streetVoice)streetVoice=null;};src.start();
      }catch(e){if(streetTurn===turn)onError(`Street audio unavailable: ${e.message} Street captions remain available.`);}
    }
    function update(camera,scene,onError){
      if(!ctx||ctx.state!=="running")return;
      playStreet(scene.utterance,camera,onError);
      const heard=new Set(),now=ctx.currentTime;
      function emit(key,kind,pos,level,cadence){
        const mix=spatial(camera,pos);if(!mix.gain)return;
        heard.add(key);
        let b=buses.get(key);
        if(!b){
          const gain=ctx.createGain(),pan=ctx.createStereoPanner();gain.gain.value=0;gain.connect(pan);pan.connect(master);
          b={level:gain,pan,next:0,voice:null,sequence:0};buses.set(key,b);
        }
        b.level.gain.setTargetAtTime(level*mix.gain,now,.045);b.pan.pan.setTargetAtTime(mix.pan,now,.045);
        if(now<b.next)return;
        if(!clips.has(kind))clips.set(kind,cue(ctx,kind));
        const voice=ctx.createBufferSource();voice.buffer=clips.get(kind);
        voice.playbackRate.value=.93+.11*Math.sin(++b.sequence*1.7);
        voice.connect(b.level);voice.onended=()=>{voice.disconnect();if(b.voice===voice)b.voice=null;};
        voice.start();b.voice=voice;b.next=now+Math.max(cadence,voice.buffer.duration/voice.playbackRate.value)+.24*(1+Math.sin(b.sequence));
      }
      for(const s of scene.sources.values())if(s.kind!=="silence")
        emit(s.kind,s.kind,[s.x,MeridianDistrict.terrain(s.x,s.z)+1.4,s.z],.38+.10*Math.min(4,s.count),1.04);
      let closest=null,dist=Infinity;
      for(const a of scene.talkers){const d=Math.hypot(a.x-camera.eye[0],a.z-camera.eye[2]);if(d<dist){dist=d;closest=a;}}
      if(closest&&!scene.utterance&&!speaking)emit("neighbors","talk",[closest.x,MeridianDistrict.terrain(closest.x,closest.z)+1.5,closest.z],.36,1.8);
      for(const [key,b] of buses)if(!heard.has(key)&&(b.voice||b.next))mute(b);
    }
    return {enable,disable,quiet,update,address,stopAddress,positionAddress,get speaking(){return speaking;},get enabled(){return ctx!==null;}};
  }
  return {sceneSound,spatial,cue};
})();
if(typeof module!=="undefined")module.exports=MeridianSound;
