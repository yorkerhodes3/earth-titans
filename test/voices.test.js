"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const A=require("../docs/addresses.js"),{cases,roles}=require("../docs/data.js"),S=require("../docs/setup.js");
const docs=path.resolve(__dirname,"..","docs");
const forumImports=require("../docs/voice-lab.js");

test("repeated preview filenames remain independently identifiable and playable within their passage",async()=>{
  const files=forumImports(new Map());
  try{
    const add=(bytes,passage)=>files.add(new File([bytes],"preview.mp3"),passage);
    const a=add("first","case-3"),b=add("second","case-3"),c=add("other","case-1");
    assert.deepEqual(files.forPassage("case-3").map(clip=>files.label(clip)),[
      "preview.mp3 · Unknown model · take 1","preview.mp3 · Unknown model · take 2"
    ]);
    assert.deepEqual(files.forPassage("case-1"),[c]);
    for(const [clip,text] of [[a,"first"],[b,"second"]]){
      const response=await fetch(files.get(clip.key).url);assert.equal(await response.text(),text);
    }
  }finally{files.clear();}
});
test("only an unambiguous supported model ID in a filename supplies a model hint",()=>{
  const files=forumImports(new Map([["eleven_flash_v2_5","Flash v2.5"],["eleven_v4","Eleven v4"]]));
  try{
    const add=name=>files.add(new File(["test"],name),"case-3");
    const flash=add("meridian-ELEVEN_FLASH_V2_5.mp3");
    assert.equal(flash.source,"filename");assert.match(files.label(flash),/meridian-ELEVEN_FLASH_V2_5\.mp3 · Flash v2\.5/);
    for(const name of ["Bella preview.wav","v4.mp3","meridian-eleven_v4_turbo.mp3","eleven_v4-eleven_flash_v2_5.mp3"]){
      assert.equal(add(name).model,"",name);
    }
  }finally{files.clear();}
});

test("the demo narrator opens the first hearing only; fixed casts and legacy captions still cover every seat",()=>{
  for(let r=0;r<cases.length;r++)for(let s=0;s<roles.length;s++){
    for(const v of ["cast","mark","zira","legacy"]){
      const actual=A.address(r,s,v),voice=v==="cast"?(s%2?"mark":"zira"):v;
      assert.deepEqual(actual,[A.segment(`case-${r+1}`,v==="cast"&&r===0?"archel":voice),A.segment(`seat-${s+1}`,voice)]);
    }
  }
  assert.equal(A.address(0,0)[0].narrator,"Archel");assert.match(A.address(0,0)[0].text,/^Citizens of the Meridian/);
  assert.throws(()=>A.segment("case-2","archel"),/No recording/);
  assert.match(A.address(0,0,"legacy")[0].text,/Look at the standpipe/);
  assert.equal(A.address(4,0),null);assert.equal(A.address(0,-1),null);
  assert.throws(()=>A.segment("seat-1","zira-plain"),/No recording/);
  const c=S.parse(new URLSearchParams("voice=mark"));assert.equal(c.voice,"mark");
  assert.equal(new URL(S.link("index.html",c),"https://example.test/").searchParams.get("voice"),"mark");
});
test("matched water takes have identical spoken words; beat timings are markup, not stage directions read aloud",()=>{
  const key="case-1",text=A.segment(key,"mark").text;
  for(const v of ["zira","mark-plain","zira-plain"])assert.equal(A.segment(key,v).text,text);
  assert.notEqual(A.segment(key,"legacy").text,text);
  assert.equal(A.segment(key,"zira-original").text,A.segment(key,"legacy").text);
  for(const [k,p] of Object.entries(A.passages)){
    const xml=A.ssml(k,"en-US-JennyNeural");
    assert.equal(xml.replace(/<[^>]+>/g,"").trim().replace(/\s+/g," "),p.text);
    assert.equal((xml.match(/<break /g)||[]).length,p.parts.length-1);
    assert.equal(p.parts.at(-1)[0],"close");
  }
});
test("the published size ledger covers every playable cast, plain control and the intact legacy bank",()=>{
  const context=vm.createContext({});
  const read=file=>fs.readFileSync(path.join(docs,file),"utf8").replace(/\r\n/g,"\n");
  vm.runInContext(read("voices/sizes.js"),context);
  const original=read("voice-bank.js");vm.runInContext(original,context);
  assert.equal(context.MeridianVoiceSizes.legacy,Buffer.byteLength(original));
  for(const [key] of Object.entries(A.passages)){
    assert.ok(context.MeridianVoiceBank[key]);
    for(const take of key==="case-1"?["archel","mark","zira","mark-plain","zira-plain","zira-original"]:["mark","zira"]){
      const id=A.segment(key,take).key,asset=read(`voices/${id}.js`);
      vm.runInContext(asset,context);assert.equal(Buffer.byteLength(asset),context.MeridianVoiceSizes[id]);
      assert.ok(Buffer.from(context.MeridianForumTakes[id],"base64").length>1000);
    }
  }
  const preview=fs.readFileSync(path.join(docs,"voices","archel-case-1.mp3"));
  assert.deepEqual(Buffer.from(context.MeridianForumTakes["archel-case-1"],"base64"),preview);
  assert.equal(Object.keys(context.MeridianForumTakes).length,28);
  assert.notEqual(context.MeridianForumTakes["mark-case-1"],context.MeridianForumTakes["zira-case-1"]);
});
