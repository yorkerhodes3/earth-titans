"use strict";
// Authored English for a fictional forum. The first edition remains the listening control.
const MeridianAddresses=(()=>{
  const originalCases=[
    "Look at the standpipe. The reservoir has water, but the low canal can carry only one ordinary cistern. Who should get it first, and who will answer to the households still in line?",
    "The heat has outlasted the daylight. A clinic cannot refrigerate medicine with a promise of power tomorrow. Before we grant another reservation, tell us which circuit will actually receive service tonight.",
    "There is grain in storage, yet the school buyer still has an empty kitchen. Before we call this a failed harvest, ask who owns the stock and whether a second signature can put a second lot on the quay.",
    "This is our last sitting, but it is not the district's last year. The pump yard needs metal. If we choose fresh extraction over recovered parts, who inherits the cost after this council goes home?"
  ];
  const originalSeats=[
    "I speak for the compute corridor. I can move a batch to a later interval. Show me a public power receipt before asking the clinic to share its slot.",
    "From the freight desk, my question is simple. Which bay is still empty? Give me a cargo, a destination, and a deadline I can actually meet.",
    "My cabinet must answer at the standpipe. I will support a queue the public can inspect, not a larger promise that nobody can challenge.",
    "A buffer can protect tomorrow's kitchens. If we keep it private today, put the cost of that choice in the minutes, and name the condition for release.",
    "The bank can finance a repair. It cannot turn a credit into a delivery. Show me the additional capacity and say when it comes on line.",
    "I can convene the signatories, not command their stocks. Put the cargo and the deadline in the agreement. Then let the receiving bay test it.",
    "At the food desk we count grain at the kitchen door. If the second lot is still in a warehouse, do not announce a second delivery.",
    "The clinic needs both water and reliable power. A surplus in one bay cannot repair a shortage in the other. Let us inspect both receipts."
  ];
  const beats={
    address:{label:"Call the assembly",rate:"-4%",pause:180},
    evidence:{label:"Lay out the evidence",rate:"+2%",pause:180},
    concede:{label:"Grant the objection",rate:"-4%",pause:340},
    challenge:{label:"Challenge the inference",rate:"+5%",pause:260},
    close:{label:"Put the question or motion",rate:"-9%",pause:0}
  };
  const caseLines=[
    [["address","Citizens of the Meridian, one cistern can pass the canal today."],["evidence","The holder shows us a seal. The steward shows us an empty cup."],["close","Which of these shall have the first claim? Name also the household that must wait."]],
    [["evidence","The holder asks for the hour of power already pledged."],["concede","A pledge is no small thing."],["challenge","But will that pledge give light in the clinic tonight?"],["close","Let each side name the circuit it would serve, and the one it would leave dark."]],
    [["concede","You say the harvest is ample. I grant you the count."],["challenge","Now bring this assembly the receipt from the kitchen. Did the grain cross its threshold?"],["close","Until it does, call it a reserve. Do not call it a meal."]],
    [["address","Members of the council, our term ends tonight. The district does not."],["evidence","A broken pump is a debt. So too is a hillside stripped of metal."],["close","Set the recovered parts upon the scales. Which debt shall we leave to those who cannot vote here?"]]
  ];
  const seatLines=[
    [["concede","I speak for the compute works. Give the clinic the first hour."],["challenge","But if I yield that hour, will the keeper of the grid name another that can be kept?"],["close","Enter the interval on the public roll. Promise no more."]],
    [["evidence","Four bays stand before us. Three may prosper while the fourth stands idle."],["challenge","Will another pallet at a full bay mend a pump at an empty one?"],["close","Name the neglected bay. I shall carry its cargo, and show its receipt."]],
    [["address","Citizens, I must answer at the standpipe, not in this chamber alone."],["concede","A donor offers more water. I welcome it."],["close","Publish the queue. Let the last household challenge its place as freely as the first."]],
    [["challenge","Would you empty the granary today and call the morrow someone else's affair?"],["concede","Yet every lot I hold back has a cost at a kitchen door."],["close","Grant a buffer only on these terms: record what is withheld, and the day it must be released."]],
    [["evidence","My credit can pay for a repair. It cannot deliver water by decree."],["challenge","Will the borrower name the extra slot, and the round in which it opens?"],["close","On that evidence I will lend. Without it, I will not."]],
    [["concede","Two envoys have set their seals. That is an agreement."],["challenge","Is it a delivery? Neither seal commands a ship, and I command neither signatory."],["close","Name the cargo and the deadline. Let the bay pronounce the verdict."]],
    [["address","Hear the school buyer's reckoning."],["evidence","One lot is at the kitchen door. Another is under seal."],["challenge","Shall one supper be counted twice?"],["close","Release the grain, or strike the second meal from the roll."]],
    [["concede","You bring water to the clinic. For that, thanks."],["challenge","But shall we praise a full cistern while the cold room stands without power?"],["close","Show both receipts before you declare the clinic served."]]
  ];
  const passages=Object.fromEntries([["case",caseLines,originalCases],["seat",seatLines,originalSeats]].flatMap(([prefix,lines,original])=>
    lines.map((parts,i)=>[`${prefix}-${i+1}`,{parts,original:original[i],text:parts.map(p=>p[1]).join(" ")}])));
  const voices={mark:"Microsoft Mark",zira:"Microsoft Zira"};
  const escape=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  function ssml(key,voiceName){
    const body=passages[key].parts.map(([move,line],i,all)=>{
      const {rate,pause}=beats[move];
      return `  <prosody rate="${rate}">${escape(line)}</prosody>${i<all.length-1?`<break time="${pause}ms"/>`:""}`;
    }).join("\n");
    return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">\n<voice name="${escape(voiceName)}">\n${body}\n</voice>\n</speak>`;
  }
  function segment(key,take){
    const p=passages[key];if(!p)throw Error("Unknown forum passage.");
    if(take==="legacy")return {key,text:p.original};
    if(take==="archel"&&key==="case-1")return {key:"archel-case-1",text:p.text,narrator:"Archel"};
    if(take==="zira-original"&&key==="case-1")return {key:"zira-case-1-original",text:p.original};
    const plain=take.endsWith("-plain"),voice=plain?take.slice(0,-6):take;
    if(!Object.hasOwn(voices,voice)||(plain&&key!=="case-1"))throw Error("No recording for that delivery.");
    return {key:`${voice}-${key}${plain?"-plain":""}`,text:p.text};
  }
  function address(round,seat,cast="cast"){
    if(!Number.isInteger(round)||!caseLines[round]||!Number.isInteger(seat)||!seatLines[seat])return null;
    const take=cast==="cast"?(seat%2?"mark":"zira"):cast;
    return [segment(`case-${round+1}`,cast==="cast"&&round===0?"archel":take),segment(`seat-${seat+1}`,take)];
  }
  const pending=new Map();
  function loadBank(file){
    if(!pending.has(file)){
      pending.set(file,new Promise((resolve,reject)=>{
        const script=document.createElement("script");script.src=file;
        script.onload=()=>{script.remove();resolve();};
        script.onerror=()=>{script.remove();pending.delete(file);reject(Error(`Could not load ${file}.`));};
        document.head.append(script);
      }));
    }
    return pending.get(file);
  }
  function recording(key){
    const legacy=/^(case-[1-4]|seat-[1-8])$/.test(key);
    if(!legacy&&!/^(?:(?:mark|zira)-(?:case-[1-4]|seat-[1-8]|case-1-plain)|zira-case-1-original|archel-case-1)$/.test(key))throw Error("Unknown recording key.");
    const file=legacy?"voice-bank.js":`voices/${key}.js`;
    return loadBank(file).then(()=>{
      const bytes=(legacy?globalThis.MeridianVoiceBank:globalThis.MeridianForumTakes)?.[key];
      if(!bytes)throw Error(`Missing audio: ${key}.`);return bytes;
    });
  }
  return {passages,beats,voices,ssml,segment,address,recording,loadBank};
})();
if(typeof module!=="undefined")module.exports=MeridianAddresses;
