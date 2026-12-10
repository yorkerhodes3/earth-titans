"use strict";
// Feed the offline Windows encoder. Only allowlisted, authored scripts enter this pipe.
const forum=require("../docs/addresses.js");
for(const key of Object.keys(forum.passages)){
  for(const [voice,name] of Object.entries(forum.voices)){
    const takes=key==="case-1"?[voice,`${voice}-plain`]:[voice];
    if(key==="case-1"&&voice==="zira")takes.push("zira-original");
    for(const take of takes){
      const {key:id,text}=forum.segment(key,take),plain=take!==voice;
      const input=plain?text:forum.ssml(key,name);
      console.log([id,name,plain?"text":"ssml",Buffer.from(input,"utf8").toString("base64")].join("\t"));
    }
  }
}
