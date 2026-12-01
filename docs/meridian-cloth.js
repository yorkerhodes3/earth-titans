"use strict";
const MeridianCloth=(()=>{
  // Cut the ink and the field from the same sheet. A reverse view sees the
  // reverse of the design, with no floating decal or depth fighting.
  function weave(shapes){
    const levels=[...new Set([0,.125,.25,.375,.5,.625,.75,.875,1,...shapes.flatMap(p=>p.map(([,v])=>v))])].sort((a,b)=>a-b);
    const panels=[];
    for(let i=1;i<levels.length;i++){
      const top=levels[i-1],bottom=levels[i],mid=(top+bottom)/2,runs=[];
      for(const polygon of shapes){
        const cuts=[];
        polygon.forEach(([x,y],j)=>{
          const [a,b]=polygon[(j+1)%polygon.length];
          if((y<mid)===(b<mid))return;
          const at=v=>x+(a-x)*(v-y)/(b-y);
          cuts.push([at(top),at(bottom)]);
        });
        if(cuts.length){cuts.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);runs.push(cuts);}
      }
      runs.sort((a,b)=>a[0][0]+a[0][1]-b[0][0]-b[0][1]);
      let left=[0,0];
      function span(l,r,ink){
        if(r[0]+r[1]-l[0]-l[1]>1e-8)panels.push({ink,uv:[[l[0],top],[r[0],top],[r[1],bottom],[l[1],bottom]]});
      }
      for(const [a,b] of runs){span(left,a,false);span(a,b,true);left=b;}
      span(left,[1,1],false);
    }
    return panels;
  }
  const stripe=(a,b)=>[[0,a],[1,a],[1,b],[0,b]];
  const grain=[[[.47,.31],[.53,.31],[.53,.80],[.47,.80]],[[.5,.13],[.58,.22],[.5,.31],[.42,.22]]];
  for(const v of [.28,.43,.58]){
    const leaf=[[.20,v],[.37,v+.035],[.47,v+.125],[.47,v+.17],[.29,v+.105]];
    grain.push(leaf,leaf.map(([u,y])=>[1-u,y]));
  }
  const drop=[[[.5,.16],[.73,.46],[.76,.56],[.70,.665],[.59,.715],[.41,.715],[.30,.665],[.24,.56],[.27,.46]]];
  const sun=[Array.from({length:12},(_,i)=>[.5+.23*Math.cos(i*Math.PI/6),.48+.15*Math.sin(i*Math.PI/6)])];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,p=(r,t)=>[.5+r*Math.cos(t),.48+.67*r*Math.sin(t)];
    sun.push([p(.30,a-.12),p(.41,a),p(.30,a+.12)]);
  }
  const patterns=Object.fromEntries(Object.entries({grain,drop,sun,plain:[]}).map(([name,s])=>[name,weave([...s,stripe(.045,.065),stripe(.875,.90)])]));
  function ripple(t,phase){return .70*Math.sin(t*1.3+phase)+.30*Math.sin(t*.81+phase*1.7);}

  function banner(m,f,t,breeze){
    const length=Math.hypot(f.dx,f.dz),phase=f.x*.32+f.z*.17;
    const point=([u,v])=>{
      // Keep each cross-thread straight where adjacent bands have different ink cuts.
      const fold=.04*Math.sin(v*Math.PI)+v*breeze*(.16*ripple(t,phase-v*3)+.09*(u-.5)*ripple(t,phase+1-v*2));
      return [f.x+f.dx*u-f.dz/length*fold,f.y-f.height*v+.035*v*breeze*(.6+.4*u)*ripple(t,phase-v*2),f.z+f.dz*u+f.dx/length*fold];
    };
    for(const {ink,uv} of patterns[f.motif])m.face(uv.map(point),ink?"#ffdfa0":f.color,.97+.035*breeze*ripple(t,phase-uv[0][1]*2.6));
  }
  function awning(m,f,t,breeze){
    const point=(u,v)=>{
      const x=f.x+u*f.width,wave=breeze*ripple(t,x*.88+f.z*.2-v*1.2);
      const free=f.tied?Math.sin(Math.PI*v):v;
      return [x,f.y-f.drop*v+free*.085*wave-.07*Math.sin(Math.PI*v),f.z+f.depth*v+free*.045*wave];
    };
    for(let i=0;i<f.stripes;i++){
      const u=i/f.stripes,b=(i+1)/f.stripes,c=i%2?"#f7e9c9":f.color;
      let a=point(u,0),d=point(b,0);
      for(const v of [.33,.67,1]){
        const p=point(u,v),q=point(b,v);
        m.face([a,d,q,p],c,.95+.035*Math.sin(Math.PI*v));a=p;d=q;
      }
      if(f.hem){
        const fringe=([x,y,z])=>[x,y-f.hem,z+.06*breeze*ripple(t,x+.3*f.z)];
        m.face([a,d,fringe(d),fringe(a)],c,.9);
      }
    }
  }
  function draw(m,pieces,t,wind){
    const breeze=Math.min(wind/9,1);
    for(const f of pieces){
      if(f.type==="banner")banner(m,f,t,breeze);
      else if(f.type==="awning")awning(m,f,t,breeze);
      else {
        const {x,y,z}=f,swish=breeze*ripple(t,x*.59+z*.37);
        const tip=[x+.26+.035*swish,y-.54+.018*swish,z+.08+.14*swish];
        m.face([[x,y,z],[x+.48,y+f.rise,z],tip],f.color);
      }
    }
  }
  return {draw};
})();
if(typeof module!=="undefined")module.exports=MeridianCloth;
