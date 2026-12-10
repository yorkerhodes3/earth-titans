"use strict";
(()=>{
  const S=MeridianSetup,cfg=S.read(),$=id=>document.getElementById(id);
  const groups={hearing:["earth","treasury","rule","voice"],street:["visitors","seed","variance","event","reaction","bulletin"],energy:["wind","flow"],display:["camera","speed","lens"],touch:["touchDrag","streetDrag","cruise","doubleTap","sensitivity"]};
  for(const [section,keys] of Object.entries(groups))for(const k of keys){
    const f=S.fields[k],label=document.createElement("label"),control=document.createElement(f.options?"select":"input");
    label.textContent=f.label;control.name=k;control.id=k;
    if(f.options){for(const [v,title] of Object.entries(f.options))control.add(new Option(title,v,v===f.value));}
    else {control.type="number";control.required=true;control.min=f.min;control.max=f.max;control.step=f.step;control.defaultValue=f.value;}
    control.value=cfg[k];label.append(control);$(section+"-settings").append(label);
  }
  $("back").href=S.link("index.html",cfg);
  $("setup-cases").textContent=AtlasData.cases.map((c,i)=>`${i+1}. ${c.title}`).join(" · ");
  $("setup-seats").textContent=AtlasData.roles.map(r=>r.name).join(" · ");
  let originalProxy="";
  try {originalProxy=sessionStorage.getItem(S.proxyKey)||"";$("setup-proxy").value=originalProxy;}
  catch(e){$("setup-error").hidden=false;$("setup-error").textContent=`Tab storage unavailable (${e.name}). Leave proxy blank; the setup link still works.`;}
  $("randomize").onclick=()=>{$("seed").value=1+crypto.getRandomValues(new Uint32Array(1))[0]%999999;};
  $("settings").onsubmit=e=>{
    e.preventDefault();
    try {const values=S.parse(new URLSearchParams(new FormData(e.target)));
      const proxy=$("setup-proxy").value.trim();
      if(proxy!==originalProxy){if(proxy)sessionStorage.setItem(S.proxyKey,S.proxyOrigin(proxy));else sessionStorage.removeItem(S.proxyKey);}
      location.href=S.link("index.html",values)+(e.submitter?.value==="new"?"#new-assembly":"#board");
    }catch(err){$("setup-error").hidden=false;$("setup-error").textContent=err.message;}
  };
})();
