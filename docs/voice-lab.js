"use strict";
(()=>{
  const A=MeridianAddresses,$=id=>document.getElementById(id),passage=$("lab-passage"),take=$("lab-take"),player=$("lab-player");
  const labels={legacy:"Original · neutral reference",zira:"Zira · female · paced",mark:"Mark · male · paced","zira-plain":"Zira · female · plain","mark-plain":"Mark · male · plain","zira-original":"Zira · original words · plain",local:"Your exported challenger"};
  const titles=Object.fromEntries([...AtlasData.cases.map((c,i)=>[`case-${i+1}`,c.title]),...AtlasData.roles.map((r,i)=>[`seat-${i+1}`,r.name])]);
  const params=new URLSearchParams(location.search),ratings=new Map(),scores=[$("score-clear"),$("score-turn"),$("score-fit")];
  const characters=Object.values(A.passages).reduce((n,p)=>n+p.text.length,0);
  let token=0,loaded="",heard=false,started=null,challenger=null,importId=0;
  for(const [key,title] of Object.entries(titles))passage.add(new Option(title,key));
  passage.value=Object.hasOwn(titles,params.get("passage"))?params.get("passage"):"case-1";
  for(const s of scores){s.add(new Option("Not rated",""));for(let i=1;i<=5;i++)s.add(new Option(String(i),String(i)));}
  function populate(prefer){
    take.replaceChildren();
    for(const [id,title] of Object.entries(labels))if((id!=="local"||challenger)&&(!id.includes("-")||passage.value==="case-1"))take.add(new Option(title,id));
    take.value=Array.from(take.options).some(o=>o.value===prefer)?prefer:"zira";
  }
  function estimate(){
    const raw=$("lab-rate").value,rate=$("lab-rate").valueAsNumber;
    const prefix=`One cast: ${characters.toLocaleString("en-US")} spoken characters; both casts: ${(2*characters).toLocaleString("en-US")}. `;
    $("lab-estimate").textContent=prefix+(raw===""?`At a hypothetical $10 per million (not a quote), both casts would be $${(characters*2*10/1e6).toFixed(4)} once. Enter your own rate to compare.`:Number.isFinite(rate)&&rate>=0?
      `At that rate: $${(characters*rate/1e6).toFixed(4)} for one cast, $${(2*characters*rate/1e6).toFixed(4)} for both; no per-replay synthesis.`:"Enter a finite, nonnegative price.");
    const markup=A.ssml(passage.value,$("lab-neural").value);
    $("lab-ssml").textContent=markup;$("lab-download").hidden=false;
    $("lab-download").href="data:application/ssml+xml;charset=utf-8,"+encodeURIComponent(markup);
    $("lab-download").download=`meridian-${passage.value}-${$("lab-neural").value}.ssml`;
  }
  function select(){
    token++;loaded="";heard=false;started=null;player.pause();player.removeAttribute("src");player.load();player.hidden=true;
    $("save-score").disabled=true;$("lab-play").disabled=false;
    const p=A.passages[passage.value],external=take.value==="local",seg=external?null:A.segment(passage.value,take.value);
    $("lab-transcript").textContent=external?p.text:seg.text;$("lab-beats").replaceChildren();
    const notes=external?["Reference script only · verify the imported recording says these words."]:take.value==="legacy"||take.value.includes("-")?["Plain reading · punctuation only, no directed breaks."]:
      p.parts.map(([move],i)=>{const b=A.beats[move];return `${b.label} · rate ${b.rate}${i===p.parts.length-1?" · finish":` · ${b.pause} ms break`}`;});
    for(const text of notes){const li=document.createElement("li");li.textContent=text;$("lab-beats").append(li);}
    const file=external?null:take.value==="legacy"?"legacy":seg.key;
    $("lab-size").textContent=external?`Local challenger ${importId}: ${challenger.bytes.toLocaleString("en-US")} audio file bytes. Generation cost is not known here.`:
      `Cold audio asset: ${MeridianVoiceSizes[file].toLocaleString("en-US")} bytes (${file==="legacy"?"whole original bank":"this take only"}, before HTTP compression). Paid synthesis calls per play: 0.`;
    const share=new URL("forum-voices.html",location.href);share.search=new URLSearchParams({passage:passage.value,take:take.value});share.hash="audition";$("lab-link").href=share.href;$("lab-link").hidden=external;
    $("lab-floor").hidden=external||take.value.includes("-");
    if(!$("lab-floor").hidden)$("lab-floor").href=`index.html?voice=${take.value}&camera=forum#council`;
    $("lab-note").textContent=external?"Ready to listen. Press Play take above.":"Press Play take to load this recording.";
    const old=ratings.get(ratingKey());
    scores.forEach((s,i)=>s.value=old?old.values[i]:"");estimate();
  }
  $("lab-play").onclick=async()=>{
    const generation=++token,key=take.value==="local"?"local":A.segment(passage.value,take.value).key;
    $("lab-play").disabled=true;started=performance.now();
    try{
      if(loaded!==key){
        const src=key==="local"?challenger.url:"data:audio/mpeg;base64,"+await A.recording(key);if(generation!==token)return;
        player.src=src;loaded=key;player.hidden=false;
      }else player.currentTime=0;
      await player.play();
    }catch(e){if(token===generation){started=null;$("lab-note").textContent=`Playback unavailable: ${e.message}${loaded?" Try the player's Play control.":" The script is still available."}`;}}
    finally{if(token===generation)$("lab-play").disabled=false;}
  };
  player.onplaying=()=>{
    if(!loaded)return;
    heard=true;$("save-score").disabled=false;
    const delay=started===null?"":` · ${Math.round(performance.now()-started)} ms from click to playing on this device`;
    $("lab-note").textContent=`${labels[take.value]} · ${Number.isFinite(player.duration)?player.duration.toFixed(1)+" s":"playing"}${delay}.`;started=null;
  };
  player.onerror=()=>{if(player.hasAttribute("src"))$("lab-note").textContent="Audio could not be decoded on this device. The script remains available.";};
  function ratingKey(){return `${passage.value}/${take.value}${take.value==="local"?"-"+importId:""}`;}
  $("score-form").onsubmit=e=>{
    e.preventDefault();if(!heard||!e.target.reportValidity())return;
    const title=`${titles[passage.value]} / ${labels[take.value]}${take.value==="local"?" "+importId:""}`;
    ratings.set(ratingKey(),{title,values:scores.map(s=>s.value)});
    $("lab-scores").replaceChildren();
    for(const {title,values} of ratings.values()){const tr=document.createElement("tr"),th=document.createElement("th");
      th.scope="row";th.textContent=title;tr.append(th);
      for(const value of values){const td=document.createElement("td");td.textContent=value;tr.append(td);}
      $("lab-scores").append(tr);
    }
    $("lab-note").textContent="Rating recorded on this page. Choose another take to compare.";
  };
  function releaseFile(){if(challenger)URL.revokeObjectURL(challenger.url);challenger=null;}
  $("lab-import").onchange=e=>{const file=e.target.files[0];if(!file)return;releaseFile();challenger={url:URL.createObjectURL(file),bytes:file.size};importId++;populate("local");select();$("audition").scrollIntoView();};
  passage.onchange=()=>{releaseFile();$("lab-import").value="";populate(take.value);select();};take.onchange=select;
  for(const link of document.querySelectorAll('a[href^="?passage="]'))link.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();const choice=new URL(link.href).searchParams;
    if(passage.value!==choice.get("passage")){releaseFile();$("lab-import").value="";}
    passage.value=choice.get("passage");populate(choice.get("take"));select();
    $("audition").scrollIntoView();$("lab-play").focus({preventScroll:true});
  };
  $("lab-rate").oninput=estimate;$("lab-neural").onchange=estimate;
  window.addEventListener("pagehide",e=>{token++;player.pause();started=null;$("lab-play").disabled=false;if(!e.persisted)releaseFile();});
  const format=n=>n.toLocaleString("en-US"),bytes=MeridianVoiceSizes,full=Object.values(bytes).reduce((a,b)=>a+b,0)-bytes.legacy;
  $("lab-footprint").textContent=`Round one + Compute Chair: ${format(bytes["zira-case-1"]+bytes["zira-seat-1"])} bytes for Zira or ${format(bytes["mark-case-1"]+bytes["mark-seat-1"])} for Mark. All ${Object.keys(bytes).length-1} new clip assets together: ${format(full)} bytes, plus the retained original bank. Source file sizes, not compressed wire measurements.`;
  populate(params.get("take"));select();$("listening-controls").hidden=false;
})();
