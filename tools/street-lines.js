"use strict";
const {lines}=require("../docs/street-lines.js");
for(const line of lines.filter(l=>!l.cue))for(const kind of line.voices){
  const voice=kind==="man"?"Microsoft Mark":"Microsoft Zira";
  const text=line.text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  const ssml=`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US"><voice name="${voice}"><prosody rate="${kind==="child"?"+5%":"-2%"}" pitch="${kind==="child"?"+14%":"+0%"}">${text}</prosody></voice></speak>`;
  console.log([`${kind}-${line.id}`,voice,"ssml",Buffer.from(ssml).toString("base64")].join("\t"));
}
