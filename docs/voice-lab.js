"use strict";
function forumImports(models){
  const files=new Map();
  return {
    add(file,passage){
      // Only a complete model ID is a hint; a voice name or the open trial is not provenance.
      const stem=file.name.replace(/\.[^.]+$/,"").toLowerCase();
      const hints=new Set(Array.from(stem.matchAll(/(?:^|[^a-z0-9])(eleven_[a-z0-9_.]+)/g),m=>m[1]));
      const [hint]=hints,model=hints.size===1&&models.has(hint)?hint:"",number=files.size+1;
      const clip={key:`import-${number}`,number,name:file.name,model,source:model?"filename":"",passage,bytes:file.size,url:URL.createObjectURL(file)};
      files.set(clip.key,clip);return clip;
    },
    get:key=>files.get(key),
    forPassage:passage=>Array.from(files.values()).filter(c=>c.passage===passage),
    label:clip=>`${clip.name} · ${models.get(clip.model)||"Unknown model"} · take ${clip.number}`,
    clear(){for(const clip of files.values())URL.revokeObjectURL(clip.url);files.clear();}
  };
}
if(typeof module!=="undefined")module.exports=forumImports;
else (()=>{
  const A=MeridianAddresses,$=id=>document.getElementById(id),passage=$("lab-passage"),take=$("lab-take"),player=$("lab-player");
  const labels={archel:"Archel · calm, clear narrator v4 · demo opening",legacy:"Original · neutral reference",zira:"Zira · female · paced",mark:"Mark · male · paced","zira-plain":"Zira · female · plain","mark-plain":"Mark · male · plain","zira-original":"Zira · original words · plain"};
  const titles=Object.fromEntries([...AtlasData.cases.map((c,i)=>[`case-${i+1}`,c.title]),...AtlasData.roles.map((r,i)=>[`seat-${i+1}`,r.name])]);
  const params=new URLSearchParams(location.search),ratings=new Map(),scores=[$("score-clear"),$("score-turn"),$("score-fit")];
  const characters=Object.values(A.passages).reduce((n,p)=>n+p.text.length,0);
  const elModel=$("el-model"),elFile=$("el-file"),modelLabel=$("lab-model-label"),harvest="case-3",bella="hpp4J3VqNfWAUOO0d1Us";
  const modelNames=new Map(Array.from(elModel.options,o=>[o.value,o.text.split(" · ")[0]]));
  const imports=forumImports(modelNames);
  const takeLabel=key=>imports.get(key)?imports.label(imports.get(key)):labels[key];
  for(const [id,title] of modelNames)modelLabel.add(new Option(title,id));
  let token=0,loaded="",heard=false,started=null;
  for(const [key,title] of Object.entries(titles))passage.add(new Option(title,key));
  passage.value=Object.hasOwn(titles,params.get("passage"))?params.get("passage"):"case-1";
  for(const s of scores){s.add(new Option("Not rated",""));for(let i=1;i<=5;i++)s.add(new Option(String(i),String(i)));}
  function populate(prefer){
    take.replaceChildren();
    for(const [id,title] of Object.entries(labels))if(passage.value==="case-1"||["mark","zira","legacy"].includes(id))take.add(new Option(title,id));
    for(const clip of imports.forPassage(passage.value))take.add(new Option(imports.label(clip),clip.key));
    take.value=Array.from(take.options).some(o=>o.value===prefer)?prefer:passage.value==="case-1"?"archel":"zira";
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
    const p=A.passages[passage.value],external=imports.get(take.value),seg=external?null:A.segment(passage.value,take.value);
    $("lab-transcript").textContent=external?p.text:seg.text;$("lab-beats").replaceChildren();
    const notes=external?["Reference script only · verify the imported recording says these words."]:seg.narrator?["Supplied narrator performance · timing is in the MP3, not the Mark/Zira beat score."]:take.value==="legacy"||take.value.includes("-")?["Plain reading · punctuation only, no directed breaks."]:
      p.parts.map(([move],i)=>{const b=A.beats[move];return `${b.label} · rate ${b.rate}${i===p.parts.length-1?" · finish":` · ${b.pause} ms break`}`;});
    for(const text of notes){const li=document.createElement("li");li.textContent=text;$("lab-beats").append(li);}
    const file=external?null:take.value==="legacy"?"legacy":seg.key;
    $("lab-size").textContent=external?`${external.bytes.toLocaleString("en-US")} audio file bytes. Actual generation cost is not known here; replay makes no API call.`:
      `Cold audio asset: ${MeridianVoiceSizes[file].toLocaleString("en-US")} bytes (${file==="legacy"?"whole original bank":"this take only"}, before HTTP compression). Paid synthesis calls per play: 0.`;
    const share=new URL("forum-voices.html",location.href);share.search=new URLSearchParams({passage:passage.value,take:take.value});share.hash="audition";$("lab-link").href=share.href;$("lab-link").hidden=external;
    $("lab-floor").hidden=external||take.value.includes("-");
    if(!$("lab-floor").hidden)$("lab-floor").href=`index.html?voice=${seg.narrator?"cast":take.value}&camera=forum#council`;
    $("lab-note").textContent=external?"Press Play take to hear this file.":"Press Play take to load this recording.";
    $("lab-import-details").hidden=!external;
    if(external){showFileDetails(external);if(external.passage===harvest)elFile.value=external.key;}
    const old=ratings.get(ratingKey());
    scores.forEach((s,i)=>s.value=old?old.values[i]:"");estimate();
  }
  $("lab-play").onclick=async()=>{
    const generation=++token,external=imports.get(take.value),key=external?external.key:A.segment(passage.value,take.value).key;
    $("lab-play").disabled=true;started=performance.now();
    try{
      if(loaded!==key){
        const src=external?external.url:"data:audio/mpeg;base64,"+await A.recording(key);if(generation!==token)return;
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
    $("lab-note").textContent=`${takeLabel(take.value)} · ${Number.isFinite(player.duration)?player.duration.toFixed(1)+" s":"playing"}${delay}.`;started=null;
  };
  player.onerror=()=>{if(player.hasAttribute("src"))$("lab-note").textContent="Audio could not be decoded on this device. The script remains available.";};
  function ratingKey(){return `${passage.value}/${take.value}`;}
  $("score-form").onsubmit=e=>{
    e.preventDefault();if(!heard||!e.target.reportValidity())return;
    ratings.set(ratingKey(),{subject:passage.value,key:take.value,values:scores.map(s=>s.value)});
    drawScores();$("lab-note").textContent="Rating recorded on this page. Choose another take to compare.";
  };
  function drawScores(){
    $("lab-scores").replaceChildren();
    for(const {subject,key,values} of ratings.values()){const tr=document.createElement("tr"),th=document.createElement("th");
      th.scope="row";th.textContent=`${titles[subject]} / ${takeLabel(key)}`;tr.append(th);
      for(const value of values){const td=document.createElement("td");td.textContent=value;tr.append(td);}
      $("lab-scores").append(tr);
    }
  }
  function showFileDetails(clip){
    modelLabel.value=clip.model;
    const source=clip.source==="filename"?"Model from filename; not verified.":clip.model?"Model labeled by you; not verified.":"Check the model in ElevenLabs generation history if you want to label it.";
    $("lab-file-info").textContent=`${imports.label(clip)}. ${source}`;
  }
  function showHarvestFiles(prefer){
    const clips=imports.forPassage(harvest);elFile.replaceChildren();
    for(const clip of clips)elFile.add(new Option(imports.label(clip),clip.key));
    if(!clips.length)elFile.add(new Option("No imported recordings",""));
    else if(clips.some(c=>c.key===prefer))elFile.value=prefer;
    elFile.disabled=$("el-listen").disabled=!clips.length;
  }
  function listenToFile(key){
    passage.value=imports.get(key).passage;populate(key);select();$("audition").scrollIntoView();$("lab-play").focus({preventScroll:true});
  }
  function importFile(input,subject){
    const file=input.files[0];if(!file)return;
    const clip=imports.add(file,subject);input.value="";
    if(subject===harvest)showHarvestFiles(clip.key);
    listenToFile(clip.key);
  }
  modelLabel.onchange=()=>{
    const clip=imports.get(take.value);clip.model=modelLabel.value;clip.source=clip.model?"manual":"";
    populate(clip.key);if(clip.passage===harvest)showHarvestFiles(clip.key);showFileDetails(clip);drawScores();
    $("lab-note").textContent=`Updated label: ${imports.label(clip)}.`;
  };
  $("lab-import").onchange=e=>importFile(e.target,passage.value);
  passage.onchange=()=>{populate(take.value);select();};take.onchange=select;
  function showModel(){
    const id=elModel.value,text=A.passages[harvest].text,studio=$("el-studio");
    // An instructor's file:// launch link may identify a private draft, never a credential or arbitrary URL.
    const draft=location.protocol==="file:"?params.get(id):null,prepared=draft!==null&&/^[A-Za-z0-9]{20}$/.test(draft);
    studio.href=prepared?`https://elevenlabs.io/app/flows/${draft}`:"https://elevenlabs.io/app/speech-synthesis/text-to-speech";
    studio.textContent=prepared?`Open prepared ${modelNames.get(id)} take`:"Open ElevenLabs Playground";
    $("el-instructions").textContent=(prepared?"The draft already has Bella, this model and the harvest rebuttal. Sign in to the workspace that prepared it.":"Choose this model and the premade voice “Bella – Professional, Bright, Warm” in the Playground. Use the exact script below.")+" Opening ElevenLabs does not render audio. Choose Generate there only if you approve the credits; export one take and import it below.";
    $("el-script").textContent=text;
    $("el-command").textContent=`# ${modelNames.get(id)} / Bella / one take\nif (-not $env:ELEVENLABS_API_KEY) { throw 'Set the key locally first.' }\n$out = Join-Path $env:TEMP 'meridian-${id}.mp3'\nif (Test-Path -LiteralPath $out) { throw "Already rendered: import $out instead." }\n$body = @{ model_id = '${id}'; text = '${text.replaceAll("'","''")}' } | ConvertTo-Json -Compress\nInvoke-WebRequest -Method Post -Uri 'https://api.elevenlabs.io/v1/text-to-speech/${bella}?output_format=mp3_44100_128' -Headers @{'xi-api-key'=$env:ELEVENLABS_API_KEY} -ContentType 'application/json' -Body $body -OutFile $out -UseBasicParsing -ErrorAction Stop\nWrite-Output $out`;
  }
  $("el-import").onchange=e=>importFile(e.target,harvest);
  elModel.onchange=showModel;$("el-listen").onclick=()=>listenToFile(elFile.value);showModel();showHarvestFiles();$("el-import-controls").hidden=false;
  for(const link of document.querySelectorAll('a[href^="?passage="]'))link.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();const choice=new URL(link.href).searchParams;
    passage.value=choice.get("passage");populate(choice.get("take"));select();
    $("audition").scrollIntoView();$("lab-play").focus({preventScroll:true});
  };
  $("lab-rate").oninput=estimate;$("lab-neural").onchange=estimate;
  window.addEventListener("pagehide",e=>{token++;player.pause();started=null;$("lab-play").disabled=false;if(!e.persisted)imports.clear();});
  const format=n=>n.toLocaleString("en-US"),bytes=MeridianVoiceSizes,full=Object.values(bytes).reduce((a,b)=>a+b,0)-bytes.legacy;
  $("lab-footprint").textContent=`Round one + Compute Chair: ${format(bytes["archel-case-1"]+bytes["zira-seat-1"])} bytes for the demo cast, ${format(bytes["zira-case-1"]+bytes["zira-seat-1"])} for all Zira or ${format(bytes["mark-case-1"]+bytes["mark-seat-1"])} for all Mark. The ${Object.keys(bytes).length-1} playback wrappers total ${format(full)} bytes, excluding the downloadable Archel MP3 and original bank. Source file sizes, not compressed wire measurements.`;
  populate(params.get("take"));select();$("listening-controls").hidden=false;
})();
