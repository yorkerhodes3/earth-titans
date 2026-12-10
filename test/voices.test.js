"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const A=require("../docs/addresses.js"),{cases,roles}=require("../docs/data.js"),S=require("../docs/setup.js");
const docs=path.resolve(__dirname,"..","docs");

test("every open hearing casts both passages in one selected voice, with legacy captions still available",()=>{
  for(let r=0;r<cases.length;r++)for(let s=0;s<roles.length;s++){
    for(const v of ["cast","mark","zira","legacy"]){
      const actual=A.address(r,s,v),voice=v==="cast"?(s%2?"mark":"zira"):v;
      assert.deepEqual(actual,[A.segment(`case-${r+1}`,voice),A.segment(`seat-${s+1}`,voice)]);
    }
  }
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
    for(const take of key==="case-1"?["mark","zira","mark-plain","zira-plain","zira-original"]:["mark","zira"]){
      const id=A.segment(key,take).key,asset=read(`voices/${id}.js`);
      vm.runInContext(asset,context);assert.equal(Buffer.byteLength(asset),context.MeridianVoiceSizes[id]);
      assert.ok(Buffer.from(context.MeridianForumTakes[id],"base64").length>1000);
    }
  }
  assert.equal(Object.keys(context.MeridianForumTakes).length,27);
  assert.notEqual(context.MeridianForumTakes["mark-case-1"],context.MeridianForumTakes["zira-case-1"]);
});
