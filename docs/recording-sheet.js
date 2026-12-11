"use strict";
const MeridianRecordingSheet=(()=>{
  const directions={
    "case-1":"An inviting presiding voice, not a town crier. Give the seal and the empty cup equal weight. Pause after “cup”; put the final question to someone who must answer.",
    "case-2":"Hear the contract holder out. Say “A pledge is no small thing” sincerely; pause, then press “tonight.” Slow down so the two circuits feel like a real choice.",
    "case-3":"A courteous rebuttal. Concede the harvest count without irony. Pause before asking for the receipt; end with a quiet, decisive contrast between a reserve and a meal.",
    "case-4":"A chair nearing adjournment. Leave a beat after “The district does not.” Give the pump and hillside equal weight; let the last question remain open rather than delivering a verdict.",
    "seat-1":"A practical negotiator making a real concession. Offer the clinic the first hour freely. Turn firmer on “name another”; finish “Promise no more” without a threat.",
    "seat-2":"A dispatch chief who can picture the quay. Count the bays crisply, pause at the empty one, then let the offer to carry its cargo sound like a personal undertaking.",
    "seat-3":"A public official speaking to the back of the water queue. Welcome the donor without sarcasm. Pause, then give “Publish the queue” the clarity of a motion for the record.",
    "seat-4":"A steward defending a reserve, not a villain defending power. Make tomorrow's need persuasive. Soften at the kitchen door; dictate the two conditions distinctly.",
    "seat-5":"A lender asking for evidence, not selling a loan. Separate credit from delivery. Allow time for the borrower to answer; give “I will lend” and “I will not” the same quiet weight.",
    "seat-6":"A diplomatic broker. Respect what the envoys signed. Pause before “Is it a delivery?” Ask it without mockery; the receiving bay, not the speaker, gives the verdict.",
    "seat-7":"An advocate counting meals with a school buyer. Contrast the lot at the door with the one under seal. Ask the short supper question briskly, then slow down for both remedies.",
    "seat-8":"A clinician giving evidence in public. The thanks for the water is genuine. Turn on “without power,” then ask for both receipts with calm urgency rather than alarm."
  };
  const casts={archel:"Archel · supplied narrator",zira:"Female advocate",mark:"Male advocate"};
  function build(addresses,data,street){
    const needed=new Set();
    data.cases.forEach((_,r)=>data.roles.forEach((__,s)=>addresses.address(r,s).forEach(part=>needed.add(part.key))));
    const forum=Object.entries(addresses.passages).map(([id,p])=>{
      const [type,n]=id.split("-"),title=type==="case"?`Round ${n}: ${data.cases[n-1].title}`:`Seat ${n}: ${data.roles[n-1].name}`;
      const takes=(id==="case-1"?["archel","zira","mark"]:["zira","mark"]).map(voice=>{
        const key=addresses.segment(id,voice).key,shipped=voice==="archel";
        const file=shipped?"archel-case-1.mp3":`${id}-${voice==="zira"?"female":"male"}.mp3`;
        return {key,label:casts[voice],cast:{archel:"narrator",zira:"woman",mark:"man"}[voice],file,shipped,required:needed.has(key)};
      }).sort((a,b)=>Number(b.required)-Number(a.required));
      return {id,group:type,title,text:p.text,direction:directions[id],takes};
    });
    const castNames={woman:"Female voice",man:"Male voice",child:"Child role (adult performer or synthetic character)"};
    const streets=street.lines.map(l=>({id:l.id,group:"street",title:l.title,text:l.text,cue:!!l.cue,direction:`${l.where.replace(/\.$/,"")}. ${l.direction}`,
      takes:l.voices.map(kind=>({key:`street-${kind}-${l.id}`,label:castNames[kind],cast:kind,file:`${kind}-${l.id}.mp3`,required:true}))}));
    const cues=street.ambience.map(([id,title,where,direction])=>({id:`cue-${id}`,group:"cue",title:`Ambient cue: ${title}`,text:direction,cue:true,direction:where,
      takes:id==="silence"?[]:[{key:`cue-${id}`,label:id==="clapping"?"Hands only":id==="talk"?"Two adult voices":"Adult crowd ensemble",cast:"ensemble",file:`cue-${id}.mp3`,required:true}]}));
    const legacy=forum.map(row=>({id:`legacy-${row.id}`,group:"reference",title:`Original: ${row.title}`,text:addresses.passages[row.id].original,
      direction:"Original neutral recording, already shipped. Preserve as a baseline; no new take needed.",takes:[]}));
    return [...forum,...streets,...cues,...legacy];
  }
  function markdown(rows,collected=new Set()){
    const lines=["# Meridian voice and situation recording checklist","",
      "Record the spoken script exactly. For a nonverbal cue, perform the sound instead of reading its description. Use one MP3 per take. A child role can be performed by an adult or a synthetic character; no recordings of real children are needed.","",
      "Forum: replace the default takes first. Optional takes cover fixed-cast overrides. Archel is already in the game. Plain and old-word controls reuse the scripts listed here; the original neutral recordings are reference only.","",
      "Street: numbered pairs are exchanges (1.1 then 1.2, or 2.1 then 2.2); record each turn separately. The actual character selects the female, male or child cast. Existing stock readings and synthesized reactions cover rehearsal; a blank box means a replacement preview is wanted, not that the city is silent.","",
      "Where lines happen: hawkers stay at their own stalls. A stopped shopper can speak across a stall within 4.5 m; adult neighbors converse within 2.15 m; children play within 2.35 m of family or a playmate at their stop. Only a gathered adult with the matching reaction interjects at an event. Navigation, listener distance and a separate seeded draw decide what is heard. These lines do not change the ledger.","",
      "Check a take after exporting it and listening through the final word. Keep the actual voice name, voice ID, model and sharing permission with the file. A checkmark does not upload or install audio.",""];
    let group="";
    for(const row of rows){
      if(row.group!==group){group=row.group;lines.push(`## ${{case:"Round motions",seat:"Delegation speeches",street:"Street encounters",cue:"Nonverbal and silence cues",reference:"Original forum recordings — reference only"}[group]}`,"");}
      lines.push(`### ${row.title}`,"",`Direction: ${row.direction}`,"",row.cue?"**Perform, do not speak these words:**":row.group==="reference"?"**Recorded words:**":"**Record exactly:**","",row.text,"");
      for(const t of row.takes)lines.push(`- [${t.shipped||collected.has(t.key)?"x":" "}] ${t.shipped?"Already in game":t.required?"Collect":"Optional"} · ${t.label} — \`${t.file}\``);
      lines.push("");
    }
    return lines.join("\n").trimEnd()+"\n";
  }
  return {build,markdown};
})();
if(typeof module!=="undefined"){
  module.exports=MeridianRecordingSheet;
  if(require.main===module){
    const fs=require("node:fs"),path=require("node:path");
    const sheet=MeridianRecordingSheet.build(require("./addresses.js"),require("./data.js"),require("./street-lines.js"));
    fs.writeFileSync(path.join(__dirname,"voice-recording-checklist.md"),MeridianRecordingSheet.markdown(sheet));
  }
}else (()=>{
  const $=id=>document.getElementById(id),rows=MeridianRecordingSheet.build(MeridianAddresses,AtlasData,MeridianStreetLines);
  const prefix="earth-titans:voice-collection:",collected=new Set();
  const cards=[];
  let canSave=true;
  function storageError(e){
    canSave=false;$("storage-status").textContent=`Cannot save checkmarks in this browser (${e.name}). Download the checked list before leaving.`;
  }
  function update(){
    const all=rows.flatMap(row=>row.takes),required=all.filter(t=>t.required),optional=all.filter(t=>!t.required),done=t=>t.shipped||collected.has(t.key);
    $("sheet-count").textContent=`${required.filter(t=>!done(t)).length} replacement takes to collect · ${required.filter(done).length}/${required.length} ready. Optional fixed casts: ${optional.filter(done).length}/${optional.length}.`;
    $("sheet-download").href="data:text/markdown;charset=utf-8,"+encodeURIComponent(MeridianRecordingSheet.markdown(rows,collected));
    filter();
  }
  function filter(){
    const cast=$("sheet-cast").value,pending=$("sheet-pending").checked,groups=new Set();
    let visible=0;
    for(const {card,group,labels} of cards){
      for(const {label,box,t} of labels)label.hidden=(cast!=="all"&&cast!==t.cast)||(pending&&box.checked);
      card.hidden=labels.length?labels.every(l=>l.label.hidden):pending||cast!=="all";
      if(!card.hidden){groups.add(group);visible++;}
    }
    for(const section of document.querySelectorAll(".recording-sheet section"))section.hidden=!groups.has(section.id);
    for(const link of document.querySelectorAll(".recording-sheet .contents a"))link.hidden=!groups.has(link.hash.slice(1));
    $("sheet-visible").textContent=visible?`${visible} script or cue cards shown.`:"No remaining cards match this selection.";
  }
  function el(tag,text){const node=document.createElement(tag);node.textContent=text;return node;}
  for(const row of rows){
    const card=document.createElement("article");card.className="recording-card";card.id=row.id;
    card.append(el("h3",row.title),el("p",row.direction),el("strong",row.cue?"Perform this cue, do not read it":row.group==="reference"?"Recorded words":"Record exactly"),el("blockquote",row.text));
    const labels=[];
    for(const t of row.takes){
      const label=document.createElement("label"),box=document.createElement("input");box.type="checkbox";box.disabled=t.shipped;
      if(canSave&&!t.shipped)try{if(localStorage.getItem(prefix+t.key)===row.text)collected.add(t.key);}catch(e){storageError(e);}
      box.checked=t.shipped||collected.has(t.key);
      box.onchange=()=>{
        if(box.checked)collected.add(t.key);else collected.delete(t.key);
        if(canSave)try{if(box.checked)localStorage.setItem(prefix+t.key,row.text);else localStorage.removeItem(prefix+t.key);}catch(e){storageError(e);}
        update();
      };
      label.append(box,el("span",`${t.shipped?"Already in game":t.required?"Collect":"Optional"} · ${t.label}`),el("code",t.file));
      card.append(label);labels.push({label,box,t});
    }
    const group={case:"round-scripts",seat:"seat-scripts",street:"street-scripts",cue:"cue-scripts",reference:"reference-scripts"}[row.group];
    $(group).append(card);cards.push({card,group,labels});
  }
  update();$("sheet-actions").hidden=false;$("sheet-print").onclick=()=>window.print();
  $("sheet-cast").onchange=filter;$("sheet-pending").onchange=filter;
})();
