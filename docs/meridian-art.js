"use strict";
// Original low-poly set, in metres. Y is elevation; the quay faces positive Z.
const MeridianArt = (() => {
  const TAU=Math.PI*2, rgb=new Map();
  function color(hex) {
    if(!rgb.has(hex)) rgb.set(hex,[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255));
    return rgb.get(hex);
  }
  class Mesh {
    constructor(){this.v=[];this.panels=new Map();}
    // Preserve paint order for shallow details that share a surface in the Canvas renderer.
    panel(first,center){this.panels.set(first,{end:this.v.length,center});}
    face(points,hex,light=1) {
      const c=color(hex);
      for(let i=1;i<points.length-1;i++) for(const p of [points[0],points[i],points[i+1]]) this.v.push(...p,c[0]*light,c[1]*light,c[2]*light);
    }
    box(x,y,z,w,h,d,c,cap=true) {
      const a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2,t=y+h;
      this.face([[a,y,f],[b,y,f],[b,t,f],[a,t,f]],c,.94);
      this.face([[b,y,k],[a,y,k],[a,t,k],[b,t,k]],c,.69);
      this.face([[b,y,f],[b,y,k],[b,t,k],[b,t,f]],c,.79);
      this.face([[a,y,k],[a,y,f],[a,t,f],[a,t,k]],c,.99);
      if(cap)this.face([[a,t,f],[b,t,f],[b,t,k],[a,t,k]],c,1.08);
    }
    ring(x,y,z,r,h,rt,c,n=12,rz=1) {
      const top=[];
      for(let i=0;i<n;i++) {
        const a=i*TAU/n,b=(i+1)*TAU/n, p=(angle,radius,yy)=>[x+Math.cos(angle)*radius,yy,z+Math.sin(angle)*radius*rz];
        this.face([p(a,r,y),p(b,r,y),p(b,rt,y+h),p(a,rt,y+h)],c,.82-.14*Math.cos((a+b)/2)+.10*Math.sin((a+b)/2));
        top.push(p(a,rt,y+h));
      }
      if(rt>0)this.face(top,c,1.05);
    }
    beam(a,b,r,c) {
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
      if(!len)return;
      const flat=Math.hypot(dx,dz),u=flat?[dz/flat*r,0,-dx/flat*r]:[r,0,0];
      const v=[dy*u[2]/len,(dz*u[0]-dx*u[2])/len,-dy*u[0]/len];
      const rim=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>p.map((q,j)=>q+s*u[j]+t*v[j]));
      const l=rim(a),h=rim(b);this.face(h,c);
      for(let i=0;i<4;i++)this.face([l[i],l[(i+1)%4],h[(i+1)%4],h[i]],c,[.84,1,.91,.72][i]);
    }
  }
  const stone="#e4d1ad", marble="#f7e9c9", trim="#bfab88", wood="#87664e", tile="#bf6e4b", teal="#397d79";
  const roofTiles=[
    ["#b57355","#bb7758","#c18060","#a9634c"],
    ["#9c8070","#a38573","#aa8d79","#886c5d"],
    ["#bd906d","#c29671","#c89d77","#aa805e"],
    ["#a96b57","#ae705b","#b87963","#955c4c"]
  ];
  const banners=["#4eaca9","#d99556","#9d5369","#6c80a5","#be8752","#88739b","#719064","#4d91ae"];
  const skin=["#cf926c","#906649","#e4b78c","#ab775a","#80583f"];
  const berth={x:MeridianDistrict.cargoLanding.x,z:31,holdY:-.62},crateHeight=.7;
  function column(m,x,y,z,h,r) {
    m.box(x,y,z,r*3,.22,r*3,trim);m.ring(x,y+.22,z,r*1.22,.18,r*1.22,marble);
    m.ring(x,y+.4,z,r,h-.85,r*.78,stone,10);m.ring(x,y+h-.45,z,r*.87,.25,r*1.42,marble);
    m.box(x,y+h-.2,z,r*3,.2,r*3,marble);
  }
  function roof(m,x,y,z,w,d,h,c) {
    const a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2;
    m.face([[a,y,f],[b,y,f],[b,y+h,z],[a,y+h,z]],c);
    m.face([[a,y,k],[a,y+h,z],[b,y+h,z],[b,y,k]],c,.77);
    for(const xx of [a,b])m.face([[xx,y,f],[xx,y,k],[xx,y+h,z]],stone,.87);
    m.box(x,y+h-.06,z,w+.14,.12,.19,tile);
    for(let i=a+.55;i<b;i+=1.02)m.beam([i,y+.02,f],[i,y+h+.02,z],.04,"#d28660");
  }
  function houseRoof(m,x,y,z,w,d,c,style,palette) {
    const a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2;
    if(style==="terrace"){
      m.box(x,y,z,w,.16,d,palette[1]);
      for(const zz of [f-.1,k+.1])m.box(x,y+.16,zz,w,.37,.2,c);
      for(const xx of [a+.1,b-.1])m.box(xx,y+.16,z,.2,.37,d-.4,c);
      m.box(x+w*.16,y+.16,z-d*.14,w*.31,.87,d*.38,c);
      m.box(x+w*.16,y+1.03,z-d*.14,w*.31+.13,.13,d*.38+.13,palette[0]);
      return;
    }
    const ridge=style==="shed"?k:z, rise=style==="shed"?.82:1.26;
    for(const [eave,light] of style==="shed"?[[f,1]]:[[f,1],[k,.82]]){
      const rows=Math.ceil(Math.abs(eave-ridge)/.52),slope=(u,v)=>[u,y+rise*v,eave+(ridge-eave)*v];
      for(let row=0;row<rows;row++){
        const lo=row/rows,hi=(row+1)/rows;
        for(let i=0,u=a-(row%2)*.25;u<b;i++,u+=.5){
          const l=Math.max(a,u),r=Math.min(b,u+.5),ink=palette[(i*23+row*41+i*row*3)%29%3];
          m.face([slope(l,lo),slope(r,lo),slope(r,hi),slope(l,hi)],ink,light);
          if(r-l>.12){
            const rib=(v)=>[l+.065,y+rise*v+.027,eave+(ridge-eave)*v];
            m.face([slope(l,lo),rib(lo),rib(hi),slope(l,hi)],ink,light*1.08);
          }
        }
      }
      m.box(x,y-.065,eave,w,.09,.11,palette[3]);
    }
    for(const xx of [a,b])m.face([[xx,y,f],[xx,y,k],[xx,y+rise,ridge]],c,xx===a?.94:.78);
    if(style==="shed")m.box(x,y,k,w,rise,.12,c);
    m.box(x,y+rise-.045,ridge,w+.055,.095,.13,palette[3]);
  }
  function windowInset(m,x,y,z,width,kind,shutter,side,axis=0){
    const p=(u,v,n)=>axis?[x+side*n,y+v,z+u]:[x+u,y+v,z+side*n];
    const h=kind==="vent"?.56:1.01, r=width/2, shoulder=kind==="arch"?h-.26:h;
    const opening=(w,bottom,top,n)=>kind==="arch"?
      [p(-w,bottom,n),p(w,bottom,n),p(w,shoulder,n),p(w*.68,top-.055,n),p(0,top,n),p(-w*.68,top-.055,n),p(-w,shoulder,n)]:
      [p(-w,bottom,n),p(w,bottom,n),p(w,top,n),p(-w,top,n)];
    m.face(opening(r+.095,-.06,h+.09,.012),trim);
    m.face(opening(r,0,h,.022),"#344b50");
    m.face([p(-r,0,.025),p(r,0,.025),p(r,.24,.025),p(-r,.24,.025)],"#566f6d");
    m.beam(p(-r-.12,-.025,.079),p(r+.12,-.025,.079),.065,marble);
    if(kind==="vent"||kind==="arch"){
      m.beam(p(0,.02,.043),p(0,h-.015,.043),.022,wood);
      if(kind==="arch")m.beam(p(-r,.66,.044),p(r,.66,.044),.022,wood);
    }else{
      for(const s of [-1,1]){
        const a=s*(r+.065),b=s*(r+.275);
        m.face([p(a,0,.033),p(b,0,.033),p(b,h,.04),p(a,h,.04)],shutter);
        for(const yy of [.17,.77])m.beam(p(a,yy,.052),p(b,yy,.052),.022,wood);
      }
    }
  }
  function house(m,x,z,w,d,h,c,style,palette,detail,awning=false) {
    m.box(x,0,z,w+.6,.35,d+.6,trim);
    const f=z+d/2+.03,y=.35,top=y+h;
    const shutter=[teal,"#697e73","#91634c"][detail%3];
    for(const side of [-1,1]){
      const zz=z+side*d/2,front=m.v.length;
      m.face([[x-w/2,y,zz],[x+w/2,y,zz],[x+w/2,top,zz],[x-w/2,top,zz]],c,side>0?.94:.69);
      if(side>0)m.box(x,y,f,1.1,2.1,.12,wood);
      for(const s of [-1,1]){
        const xx=x+s*w*.30;
        windowInset(m,xx,1.22,zz,.80,(detail+s)%3===0?"arch":"shutter",shutter,side);
        if(h>=4)windowInset(m,xx,h-1.12,zz,.62,"vent",shutter,side);
      }
      m.panel(front,[x,y+h/2,zz]);
      const xx=x+side*w/2,end=m.v.length;
      m.face([[xx,y,z-d/2],[xx,y,z+d/2],[xx,top,z+d/2],[xx,top,z-d/2]],c,side>0?.79:.99);
      windowInset(m,xx,h>4?h-1.42:1.86,z-d*.13,.64,detail%2?"arch":"vent",shutter,side,1);
      m.panel(end,[xx,y+h/2,z]);
    }
    m.box(x,h+.23,z,w+.38,.25,d+.38,marble,false);
    houseRoof(m,x,h+.48,z,w+.6,d+.6,c,style,roofTiles[palette]);
    if(awning)m.cloth.push({type:"awning",x:x-w/2,y:h*.68,z:f,width:w,depth:1.6,drop:.48,stripes:6,color:teal,hem:.12,tied:false});
  }
  function cypress(m,x,z,h=5) {
    m.ring(x,0,z,.21,1.6,.15,wood,6);m.ring(x,1,z,.35,h*.31,1.0,"#56836c",7);m.ring(x,1+h*.31,z,1,h*.68,.03,"#4c7962",7);
  }
  function palm(m,x,z,scale) {
    const h=5.1*scale;
    m.beam([x,0,z],[x+.48,h*.62,z],.23*scale,"#a48261");
    m.beam([x+.48,h*.62,z],[x+.18,h,z+.19],.17*scale,"#9f805d");
    for(let i=0;i<9;i++){
      const t=i*TAU/9+x, dx=Math.cos(t)*scale,dz=Math.sin(t)*scale;
      const tip=[x+dx*3.1,h-.8*scale,z+dz*3.1],l=[x+1.6*dx+.39*dz,h+.55*scale,z+1.6*dz-.39*dx],r=[x+1.6*dx-.39*dz,h+.55*scale,z+1.6*dz+.39*dx],mid=[x+1.55*dx,h+.81*scale,z+1.55*dz];
      m.face([[x+.18,h,z+.19],l,mid],"#57845a");m.face([mid,l,tip],"#658f62");
      m.face([[x+.18,h,z+.19],mid,r],"#74975d");m.face([mid,tip,r],"#517c58");
    }
  }
  function arch(m,x,y,z,w,h) {
    const radius=w*.24, spring=y+h-radius-.24;
    for(const s of [-1,1])m.box(x+s*w*.38,y,z,w*.24,spring-y,.75,stone);
    for(let i=0;i<10;i++) {
      const a=i*Math.PI/10,b=(i+1)*Math.PI/10,p=(t,r,zz)=>[x+Math.cos(t)*r,spring+Math.sin(t)*r,zz];
      m.face([p(a,radius,z+.38),p(a,radius+.43,z+.38),p(b,radius+.43,z+.38),p(b,radius,z+.38)],i%2?stone:marble);
      m.face([p(a,radius,z-.38),p(a,radius,z+.38),p(b,radius,z+.38),p(b,radius,z-.38)],trim);
    }
  }
  const forum={x:0,z:-13};
  function hangStandard(m,x,y,z,dx,dz,height,color,motif,inset){
    m.beam([x,y,z],[x+dx,y,z+dz],.047,"#aa8551");
    m.beam([x,y-.35,z],[x+dx*.44,y,z+dz*.44],.03,wood);
    m.cloth.push({type:"banner",x:x+dx*inset,y:y-.035,z:z+dz*inset,
      dx:dx*(.97-inset),dz:dz*(.97-inset),height,color,motif});
  }
  function buildForum(m) {
    const {x,z}=forum;
    for(let i=0;i<3;i++)m.box(x,i*.23,z,24-i*.84,.23,11-i*.8, i===1?trim:marble);
    m.ring(x,.70,z+.7,3.1,.08,3.1,"#a7664e",32);m.ring(x,.79,z+.7,2.78,.06,2.78,marble,32);
    m.ring(x,.86,z+.7,1.25,.07,1.25,"#b99b6f",16);
    for(let i=0;i<8;i++){
      const xx=-10.3+i*2.94;
      column(m,xx,.69,z-3.85,5.5,.34);
      const direction=i<4?-1:1, flank=i===0||i===7, zz=z+(flank?2.35:-3.85);
      hangStandard(m,xx+direction*.28,5.55,zz,direction*1.93,.36,2.40,
        ["#286567","#904b38","#874652","#435b81","#79522e","#655077","#43694d","#355d75"][i],
        ["sun","plain","grain","drop","sun","plain","drop","grain"][i],.15);
    }
    for(const xx of [-10.3,10.3])for(const zz of [z-.75,z+2.35])column(m,xx,.69,zz,5.5,.34);
    m.box(0,6.17,z-3.85,22.35,.67,1.23,marble);m.box(0,6.84,z-3.85,22.65,.18,1.45,tile);
    roof(m,0,7.02,z-3.85,22.8,1.65,.43,"#b76c50");
    m.face([[-3.4,6.85,z-3.12],[3.4,6.85,z-3.12],[0,8.52,z-3.12]],marble);
    m.face([[-2.65,7.04,z-3.10],[2.65,7.04,z-3.10],[0,8.22,z-3.10]],"#bb9268");
    for(const xx of [-10.3,10.3])m.box(xx,6.18,z-.81,1.2,.65,7,marble);
    for(const s of [-1,1])for(let i=0;i<3;i++) {
      m.box(s*(4.4+i*1.35),.69,z+.38,1.15,.48+i*.34,5.35,stone);
      m.box(s*(4.4+i*1.35),1.17+i*.34,z+.38,1.26,.12,5.45,marble);
    }
  }
  function stall(m,x,z,c,motif) {
    const y=2.5;
    for(const xx of [-1.6,1.6])for(const zz of [-1,1])m.box(x+xx,0,z+zz,.12,y,.12,wood);
    for(const dir of [-1,1])m.cloth.push({type:"awning",x:x-2,y:y+.62,z,width:4,depth:dir*1.42,drop:.62,stripes:8,color:c,hem:dir>0?.25:0,tied:true});
    const side=x<0?1:-1,post=x+side*1.6;
    m.beam([post,y,z+1],[post,y+.87,z+1],.065,wood);
    hangStandard(m,post,y+.82,z+1,side*1.62,.29,1.35,c,motif,.30);
    m.box(x,0,z+.46,3.15,.85,1.02,wood);
    for(let i=-1;i<2;i++){
      m.ring(x+i,.85,z+.44,.34,.26,.42,"#b58b57",10);
      for(let j=0;j<6;j++)m.ring(x+i+Math.cos(j)*.22,1.08,z+.44+Math.sin(j)*.19,.13,.16,.085,["#bd603f","#bf9e4f","#84984f"][i+1],7);
    }
  }
  function quayJoints(){
    // Clip the Canvas paving to dry land; adjacent arcades share one staggered tile grid.
    const m=new Mesh(),{quay:q,north:n,canal:c,columns,rows}=MeridianDistrict,y=.058;
    const joint=(a,b,c,d)=>m.face([[a,y,c],[b,y,c],[b,y,d],[a,y,d]],"#bda989");
    for(const [left,right,back,front] of [[q.west,q.east,q.back,n.front],[q.west,columns[0],n.front,q.south],
      [columns[0],columns[4],rows[3],q.south],[columns[4],c.west,n.front,q.south],[c.west,c.east,n.front,c.head],[c.east,q.east,n.front,q.south]]){
      for(let i=0,z=q.back;z<front;i++,z+=1.18){
        if(z+1.18<=back)continue;
        if(z>=back)joint(left,right,z,Math.min(z+.045,front));
        for(let x=q.west+(i%2)*.93;x<right;x+=1.86)if(x>=left)joint(x,Math.min(x+.045,right),Math.max(z,back),Math.min(z+1.18,front));
      }
    }
    return m.v;
  }
  function canvasWater(diorama){
    const m=new Mesh(),{quay:q,canal:c}=MeridianDistrict;
    const sea=diorama?[-42.5,42.5,-39.5,41.5]:[-76,76,-60,69];
    const [l,r,b,f]=sea;
    function bands(left,right,back,front,y,dx,dz,palette){
      for(let row=0,z=back+dz*.35;z+.22+dz*.22<front;row++,z+=dz){
        for(let i=0,x=left+(row%3)*dx*.24;x+.3<right;i++,x+=dx){
          const end=x+Math.min(right-x,dx*(.4+(i*13+row*11)%7*.08));
          const v=z+((i*11+row*7)%5-2)*dz*.11;
          m.face([[x,y,v],[end,y,v+.10],[x+(end-x)*.63,y,v+.22],[x+(end-x)*.18,y,v+.14]],palette[(i+row*3)%palette.length]);
        }
      }
    }
    const tones=["#458594","#4b909c","#5797a3","#438493"];
    for(const area of [[l,r,q.south,f],[l,q.west,q.back,q.south],[q.east,r,q.back,q.south],[l,r,b,q.back]])bands(...area,-1.84,4.4,1.55,tones);
    bands(c.west+c.rim/2,c.east-c.rim/2,c.head,q.south,-.50,.69,1.46,["#579ca3","#60a7ad","#53949f"]);
    return m.v;
  }
  function staticWorld() {
    const m=new Mesh();
    const {north:n,quay:q,canal:c,pier,gangway,quayTrees,quayPalms,freight,bollards}=MeridianDistrict;
    m.canvasPaving=quayJoints;m.canvasWater=canvasWater;
    m.cloth=[];
    m.box(0,-2.5,0,650,.65,650,"#417f90");
    for(let i=0;i<42;i++){
      const t=i*TAU/42,r=111+(i*19%26);
      m.ring(Math.cos(t)*r,-2,Math.sin(t)*r,16+i%13,6+i*7%14,1+i%3,"#94af9d",7,1.4);
    }
    m.environmentEnd=m.v.length;
    m.box(0,-4.2,1,85,2.35,81,"#417f90");
    m.tableEnd=m.v.length;
    // Leave an actual cut through the east quay to the sea, not a blue strip on top of paving.
    const slab=(west,east,back,front)=>m.box((west+east)/2,-1.7,(back+front)/2,east-west,1.65,front-back,"#d3bd96");
    slab(q.west,c.west,q.back,q.south);slab(c.east,q.east,q.back,q.south);slab(c.west,c.east,q.back,c.head);
    m.quayEnd=m.v.length;
    const cx=(c.west+c.east)/2,cz=(c.head+q.south)/2;
    m.box(cx,-1.4,cz,c.east-c.west,.89,q.south-c.head,"#54939b");
    for(const x of [c.west,c.east])m.box(x,-.95,cz,c.rim,1.15,q.south-c.head,trim);
    for(const z of c.bridges){
      m.box(cx,c.deckY-.24,z,c.east-c.west+1.2,.24,2*c.halfDeck,wood);
      for(const x of [c.west,c.east])for(const side of [-1,1])m.box(x,.2,z+side*(c.halfDeck+.075),.15,.86,.15,wood);
    }
    for(const x of [35.1,36.9])m.beam([x,-.65,10.8],[x,1.48,10.8],.12,wood);
    m.beam([34.8,1.03,10.8],[37.2,1.03,10.8],.12,"#695446");
    for(const x of MeridianStreets.columns)m.box(x,-.025,-.1,3.9,.05,47,"#e9d8b7");
    for(const z of MeridianStreets.rows)m.box(-1.25,.026,z,70.5,.025,3.9,"#ecdbba");
    for(const [a,b] of MeridianDistrict.lanes){
      const d=MeridianDistrict.distance(a,b),dx=(b.z-a.z)/d*.8,dz=(a.x-b.x)/d*.8;
      m.face([[a.x+dx,.038,a.z+dz],[b.x+dx,.038,b.z+dz],[b.x-dx,.038,b.z-dz],[a.x-dx,.038,a.z-dz]],"#dfcdac");
    }
    for(const z of MeridianStreets.rows)for(let x=-32;x<33;x+=2.2){
      for(const s of [-1,1])m.box(x,.053,z+s*1.83,2.13,.05,.22,"#ccbc9c");
      if(Math.abs(x%7)<2)m.box(x,.054,z+.46,.04,.008,2.67,"#d4c3a3");
    }
    for(let i=-36;i<=34;i+=2)m.box(i,.01,26.8,1.8,.22,1.3,stone);
    for(const p of bollards)m.ring(p.x,.2,p.z,.27,.68,.32,"#705f51",8);
    buildForum(m);
    n.houses.forEach((x,i)=>house(m,x,n.houseZ,n.width,n.depth,3.4+i*5%4,["#ddbc8e","#cfa18c","#f0dcc1","#c8c2a4"][i%4],["gable","shed","terrace","gable"][i%4],i%4,i,i%3===2));
    for(const [x,z,h,c,style,palette] of [[-23,-14,5,"#dbb79b","gable",1],[23,-14,4,"#d6cba8","shed",2],[-8,0,4,"#e7c89e","shed",0],[7.5,0,4.4,"#f1d8b6","terrace",2],[-23,14,3.8,"#ded2b1","gable",3],[7.5,14,3.5,"#e1b794","shed",1]])house(m,x,z,7.8,5.4,h,c,style,palette,palette,true);
    // Four different receiving works, rather than four interchangeable warehouses.
    for(const x of [-24.5,-20.3]){m.ring(x,0,.7,1.85,3.5,1.85,"#9cbeb3",16);m.ring(x,3.5,.7,2,.75,.34,"#719f97",16);}
    for(let i=0;i<4;i++)arch(m,-27+i*3,0,-3.3,3,4.2);
    m.box(-22.5,4.12,-3.3,12.4,.42,1.08,marble);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=21+i*2.1,z=-2+j*2.5;m.box(x,0,z,.23,1.85,.22,wood);m.face([[x-1,2.15,z-1],[x+1,2.15,z-1],[x+1,1.52,z+1],[x-1,1.52,z+1]],"#3d7083");}
    for(const x of [-11,-7,-3.5]){m.ring(x,0,14,1.6,4.35,1.6,"#d7ad71",12);m.ring(x,4.35,14,1.83,1.15,0,tile,12);}
    for(const [x,z,c,motif] of [[-5,4,"#a94e3d","grain"],[4,4,teal,"drop"],[-7,18,"#9d6439","sun"],[8,18,"#975557","grain"]])stall(m,x,z,c,motif);
    receivingYard(m);
    for(const [x,z] of [...quayTrees,[-26,18],[-18,-9],[-11,-20],[11,-20],[19,-10],[-2,18],[10,10]])cypress(m,x,z,4.7+Math.abs(x)%3);
    for(const [x,z,s] of [...quayPalms,[-17,18,1.25],[17,17,.92],[-4,-4,.87],[11,-10,.9],[-19,-19,.98]])palm(m,x,z,s);
    for(const {x,z,jar} of freight){
      if(jar){m.ring(x,0,z,.31,.52,.45,"#bc805d",9);m.ring(x,.52,z,.45,.37,.22,tile,9);}
      else {m.box(x,0,z,1.04,.83,.97,wood);m.box(x,.32,z,1.07,.08,1.0,trim);m.box(x,.7,z,1.07,.07,1.0,trim);}
    }
    for(const [x,z] of [[-12,9],[17,-18],[-31,-2],[27,4]]){
      m.box(x,0,z,2.7,.32,1.28,trim);m.box(x,.32,z,2.35,.13,1.06,stone);m.ring(x,.45,z,.49,.5,.56,"#8ba071",8);
    }
    for(const [x,z] of [[-17,8],[14,9],[6,-8]]){
      m.beam([x,0,z],[x,4.8,z],.065,wood);
      hangStandard(m,x,4.76,z,1.12,.24,1.46,"#a95341","plain",.08);
    }
    // A cloth line and hanging pennants frame the market street at pedestrian height.
    for(const z of [1.8,11.3]) {
      m.beam([-4.9,4.2,z],[0,3.8,z],.024,wood);m.beam([0,3.8,z],[5,4.25,z],.024,wood);
      for(let i=0;i<12;i++){
        const x=-4.5+i*.77,rope=u=>3.8+(u<0?-u*.4/4.9:u*.45/5);
        m.cloth.push({type:"pennant",x,y:rope(x),z,rise:rope(x+.48)-rope(x),color:banners[i%8]});
      }
    }
    dock(m,pier,gangway);
    merchantShip(m);
    m.ring(-34,-1.7,30,3.2,1.9,2.8,trim,12);
    m.ring(-34,.2,30,1.5,5.8,1.03,marble,12);m.ring(-34,6,30,1.14,1.25,1.14,tile,12);
    m.ring(-34,7.25,30,1.04,1.65,.87,marble);m.ring(-34,8.9,30,1.28,.25,1.28,wood);
    m.ring(-34,9.15,30,.8,1,.8,"#d0ac68",8);m.ring(-34,10.15,30,1.2,.9,0,teal,8);
    // Include the still canopy silhouettes in the baked shade, not in the visible rigid mesh.
    m.rigidLength=m.v.length;MeridianCloth.draw(m,m.cloth.filter(f=>f.type==="awning"),0,0);
    return m;
  }
  function person(m,x,y,z,id,heading,phase,gait,coat,carrying=false,orator=false,lane=-1,kind="man",gesture="idle",time=0) {
    const base=m.v.length;
    const pose=gait?null:MeridianCrowd.posture(gesture,id,time);
    const s=Math.sin(heading),c=Math.cos(heading),p=(u,v,w)=>[x+u*c+w*s,y+v,z-u*s+w*c];
    const head=(u,v,w)=>{
      if(!pose)return p(u,v,w);
      const cy=Math.cos(pose.turn),sy=Math.sin(pose.turn),cn=Math.cos(pose.nod),sn=Math.sin(pose.nod),dy=v-1.42;
      const f=dy*sn+w*cn;
      return p(u*cy+f*sy,1.42+dy*cn-w*sn,-u*sy+f*cy);
    };
    const stride=Math.sin(phase)*.34*gait, skinColor=skin[id%skin.length];
    m.ring(x+.13,y+.055,z+.08,.39,.005,.39,"#b4a488",8,.56);
    for(const side of [-1,1]){
      const foot=p(side*.105,.12,stride*side);
      m.beam(p(side*.095,.85,0),p(side*.1,.48,stride*side*.54+.06),.078,"#485563");
      m.beam(p(side*.1,.48,stride*side*.54+.06),foot,.067,"#4d5e66");
      m.box(foot[0],y+.065,foot[2],.18,.12,.22,"#574d45");
      const speaking=orator&&side===1;
      const arm=side===1?1:0;
      const elbow=pose?p(...pose.elbows[arm]):p(side*(speaking?.32:.25),speaking?1.26:1.02,-stride*side*.32);
      const hand=pose?p(...pose.hands[arm]):p(side*(speaking?.48:.245),speaking?1.54:.83,-stride*side*.7+.08);
      m.beam(p(side*.19,1.32,0),elbow,.083,coat);m.beam(elbow,hand,.062,skinColor);
      if(carrying&&side===1)m.box(hand[0],hand[1]-.28,hand[2],.29,.29,.26,"#c99c59");
      if(side===-1&&lane===0){m.ring(hand[0],hand[1]-.32,hand[2],.10,.23,.17,"#ad6947",9);m.ring(hand[0],hand[1]-.09,hand[2],.17,.085,.075,tile,9);}
    }
    m.ring(...p(0,.74,0),.238,.32,.201,coat,8,.78);m.ring(...p(0,1.06,0),.201,.28,.255,coat,8,.78);m.ring(...p(0,1.34,0),.095,.13,.10,skinColor,7);
    m.ring(...head(0,1.44,0),.144,.24,.155,skinColor,8,.94);m.ring(...head(0,1.66,0),.158,.09,.13,"#51433a",8);
    const nose=head(0,1.56,.145);m.box(...nose,.053,.063,.065,skinColor);
    for(const side of [-1,1]){const eye=head(side*.064,1.60,.128);m.box(...eye,.036,.023,.032,"#4c403b");}
    if(pose)m.beam(head(-.041,1.505,.139),head(.041,1.505,.139),.006+pose.mouth*.45,"#714c42");
    if(orator || id%3===2){
      m.face([p(-.20,1.34,.12),p(-.07,1.36,.18),p(.19,.84,.12),p(.13,.74,.15)],orator?marble:"#dac6a0");
    }
    if(lane===2)m.face([p(-.17,1.17,.17),p(.17,1.17,.17),p(.19,.69,.19),p(-.19,.69,.19)],"#e5d7b6");
    if(lane===1||lane===3){const bag=p(-.19,.76,-.07);m.box(...bag,.14,.29,.29,wood);}
    if(kind==="woman"){
      const braid=head(0,1.51,-.14);m.ring(...braid,.10,.19,.12,id%4?"#574439":"#795843",8);
      if(id%3!==1)m.ring(x,y+.51,z,.30,.39,.19,coat,8,.81);
      else {const bun=head(0,1.63,-.18);m.ring(...bun,.10,.12,.08,"#51433a",8);}
    }
    if(id%3===0){m.ring(...head(0,1.66,0),.22,.035,.22,"#d6b77d",10);m.ring(...head(0,1.7,0),.14,.08,.105,"#c7a86f",9);}
    // Skin the upper body as a unit so the neck, sleeves and carried props
    // follow the gesture without translating stationary feet or collision discs.
    if(pose||kind==="child")for(let i=base;i<m.v.length;i+=6){
      if(pose){
        const k=Math.max(0,Math.min(1,(m.v[i+1]-y-.70)/.74));
        m.v[i]+=k*(pose.sway*c+pose.lean*s);m.v[i+1]+=k*pose.lift;m.v[i+2]+=k*(-pose.sway*s+pose.lean*c);
      }
      if(kind==="child"){m.v[i]=x+(m.v[i]-x)*.69;m.v[i+1]=y+(m.v[i+1]-y)*.69;m.v[i+2]=z+(m.v[i+2]-z)*.69;}
    }
  }
  function dog(m,a){
    const y=MeridianDistrict.terrain(a.x,a.z),c=Math.cos(a.heading),s=Math.sin(a.heading),p=(u,h,v)=>[a.x+u*c+v*s,y+h,a.z-u*s+v*c];
    const coat=a.id%2?"#976747":"#c89b63",stride=a.moving?Math.sin(a.phase*1.5)*.11:0;
    m.beam(p(0,.36,-.23),p(0,.42,.23),.145,coat);m.beam(p(0,.40,.22),p(0,.59,.30),.11,coat);
    m.beam(p(0,.58,.29),p(0,.56,.47),.09,coat);m.beam(p(0,.55,.44),p(0,.54,.5),.05,"#493c32");
    for(const q of [-1,1]){
      m.beam(p(q*.093,.62,.27),p(q*.13,.47,.23),.045,"#735137");
      for(const v of [-1,1])m.beam(p(q*.1,.33,v*.19),p(q*.1,.07,v*.19+q*v*stride),.045,coat);
    }
    m.beam(p(0,.39,-.21),p(.05*Math.sin(a.phase),.57,-.42),.047,coat);
  }
  const halfHull=2.58,sole=.21,seatY=.63,helmSeat=-1.76,crewSeat=.26;
  function hull(m,p,length,width,paint,open=false){
    const rim=[[-1,.20],[-.79,.71],[-.36,1],[.26,.90],[.72,.51],[1,0],[.72,-.51],[.26,-.90],[-.36,-1],[-.79,-.71],[-1,-.20]];
    const bottom=(u,v)=>open?p(u*length*.86,sole,v*width*.66):p(u*length,.6,v*width*.91);
    const deck=rim.map(([u,v])=>bottom(u,v));
    const lip=rim.map(([u,v])=>p(u*length,.68+.19*u*u,v*width));
    const inside=open?rim.map(([u,v])=>p(u*length*.96,.67+.19*u*u,v*width*.91)):lip;
    const rail=rim.map(([u,v])=>p(u*length,.55+.19*u*u,v*width*.98));
    const keel=rim.map(([u,v])=>p(u*length*.84,-.12,v*width*.64));
    if(open){
      const plank=(i,k)=>bottom(rim[i][0],rim[i][1]*k/3);
      for(let i=0;i<5;i++)for(let k=-3;k<3;k++){
        const corners=[plank(i,k),plank(i,k+1),plank(i+1,k+1)];
        if(i<4)corners.push(plank(i+1,k));
        m.face(corners,k%2?"#94613f":"#a9754a");
      }
    }else m.face(deck,"#ac855e");
    for(let i=0;i<rim.length;i++){
      const j=(i+1)%rim.length,light=i<5?1:.78;
      m.face([keel[i],keel[j],rail[j],rail[i]],paint,light);
      m.face([rail[i],rail[j],lip[j],lip[i]],"#d8b583",light);
      if(open){
        const rib=(a,b)=>a.map((n,k)=>n+.05*(b[k]-n));
        const top=rib(inside[i],inside[j]),foot=rib(deck[i],deck[j]);
        m.face([inside[i],top,foot,deck[i]],"#bd8652",light);
        m.face([top,inside[j],deck[j],foot],"#765337",light);
        m.face([lip[i],lip[j],inside[j],inside[i]],"#eac187");
      }else m.face([lip[i],lip[j],deck[j],deck[i]],"#765337",light);
    }
  }
  // Build the fixed fittings once in boat coordinates so even the small gear heels with the hull.
  const dinghy=(()=>{
    const m=new Mesh();
    hull(m,(a,h,b)=>[a,h,b],halfHull,.88,"#a16449",true);
    const bucket=(i,h,r)=>[-.86+r*Math.cos(i*TAU/10),sole+h,-.035-r*Math.sin(i*TAU/10)];
    for(let i=0;i<10;i++){
      const stave=(h,r,y,t,c)=>m.face([bucket(i,h,r),bucket(i+1,h,r),bucket(i+1,y,t),bucket(i,y,t)],c);
      stave(0,.15,.33,.2,i%2?"#bb8048":"#d1985c");
      stave(.33,.2,.33,.174,"#e7bc82");stave(.33,.174,.025,.13,"#65412b");
      for(const h of [.05,.26])stave(h,.154+.15*h,h+.033,.159+.15*h,"#514b41");
    }
    m.face(Array.from({length:10},(_,i)=>bucket(i,.025,.13)),"#462f21");
    const shellEnd=m.v.length;
    const bail=i=>[-.86+.2*Math.cos(i*Math.PI/6),sole+.3+.18*Math.sin(i*Math.PI/6),-.035];
    for(let i=0;i<6;i++)m.beam(bail(i),bail(i+1),.013,"#594f41");

    for(const [a,span] of [[helmSeat,1.12],[crewSeat,1.42]]){
      for(const s of [-1,1])m.box(a,sole,s*span*.33,.21,seatY-sole-.08,.07,"#68432e");
      m.box(a,seatY-.08,0,.32,.08,span,"#d39b60");
    }
    m.box(-.13,sole,0,.094,.7-sole,.094,wood);
    m.box(-.13,.7,0,.094,3.23,.094,wood);
    m.box(-.13,sole,0,.22,.1,.21,"#573c2c");

    // A pair of oars laid across the unused ends of the thwarts.
    for(const [a,b] of [[.64,-.42],[.84,-.23]]){
      const h=seatY+.032;
      m.beam([a-2.61,h,b],[-.13,h,b],.028,"#e4b470");
      m.beam([-.13,h,b],[a+.12,h,b],.028,"#e4b470");
      m.beam([a-2.61,h,b],[a-2.41,h,b],.035,"#704530");
      for(const s of [-1,1])m.face([[a,h+.02,b],[a+.2,h,b+s*.078],[a+.57,h,b+s*.075],[a+.57,h+.02,b]],"#e2ac65",s===1?1:.77);
      m.box(a+.54,h-.012,b,.085,.036,.15,teal);
    }
    // Glazed water jug with a loop handle.
    const jug=(h,r,d,rt,c)=>m.ring(-.51,sole+h,.29,r,d,rt,c,10);
    jug(0,.11,.18,.17,"#347d84");jug(.18,.17,.05,.17,"#efd2a1");
    jug(.23,.17,.12,.067,"#45939a");jug(.35,.067,.09,.066,teal);
    jug(.44,.083,.035,.083,"#e2b477");jug(.475,.053,.003,.053,"#273e41");
    const handle=[[-.45,.4],[-.32,.39],[-.29,.27],[-.37,.19]].map(([a,h])=>[a,sole+h,.29]);
    for(let i=1;i<handle.length;i++)m.beam(handle[i-1],handle[i],.024,teal);

    const line=i=>{
      const r=.205-i*.0043;
      return [1.49+1.28*r*Math.cos(i*TAU/12),sole+.024,.045+r*Math.sin(i*TAU/12)];
    };
    for(let i=0;i<32;i++)m.beam(line(i),line(i+1),.021,"#efd09a");
    m.box(1.91,sole,0,.09,.56,.09,wood);m.box(1.91,.7,0,.1,.055,.27,"#5e4434");
    m.beam(line(0),[1.91,.69,0],.021,"#efd09a");
    return {v:m.v,shellEnd};
  })();
  function sailingPose(t) {
    const a=t*.044-Math.PI/2,s=Math.sin(a),c=Math.cos(a),x=12.4*c,z=2.35*s,dx=-12.4*s,dz=2.35*c;
    const speed=Math.hypot(dx,dz),u=dx/speed,v=dz/speed;
    // The ellipse's second derivative is (-x,-z); its signed curvature sets the helm.
    return {x:1.5+x,z:35.7+z,u,v,curvature:(x*v-z*u)/(speed*speed)};
  }
  function rudder(m,p,curvature){
    const angle=Math.max(-.56,Math.min(.56,Math.atan(halfHull*curvature))),c=Math.cos(angle),s=Math.sin(angle);
    // The trailing edge swings into the turn; the tiller swings the other way on the same pin.
    const pivot=(a,h,b=0)=>[-halfHull-.045+a*c+b*s,h,b*c-a*s];
    const blade=[[0,.8],[-.19,.75],[-.43,.24],[-.39,-.38],[0,-.38]];
    const side=b=>blade.map(([a,h])=>p(...pivot(a,h,b)));
    const left=side(-.033),right=side(.033);
    m.face(left,"#855032");m.face(right,"#995e38");
    for(let i=0;i<blade.length-1;i++)m.face([left[i],right[i],right[i+1],left[i+1]],"#d19a5c");
    m.beam(p(...pivot(0,-.38)),p(...pivot(0,.94)),.044,"#513728");
    for(const h of [.38,.78])m.beam(p(-halfHull+.21,h,0),p(...pivot(-.06,h)),.035,"#504b40");
    const grip=pivot(1.02,.98);
    m.beam(p(...pivot(0,.94)),p(...grip),.036,"#bc8549");
    return grip;
  }
  function crate(m,x,y,z,c="#bc8958"){
    m.box(x,y,z,.8,crateHeight-.025,.8,c);
    for(const s of [-1,1]){
      m.box(x+s*.34,y,z,.08,crateHeight,.86,"#775238");
      m.beam([x-.29,y+.06,z+s*.403],[x+.29,y+.61,z+s*.403],.027,"#e0b578");
    }
  }
  function cask(m,x,y,z){
    m.ring(x,y,z,.29,.39,.36,"#95623e",10);
    m.ring(x,y+.39,z,.36,.39,.29,"#b47c47",10);
    for(const dy of [.12,.6])m.ring(x,y+dy,z,.334,.06,.334,"#50483e",10);
  }
  const jibY=z=>8+2*(z-19)/12.5;
  function receivingYard(m){
    for(let i=0;i<9;i++){
      const x=19+i%3*3.1,z=12+Math.floor(i/3)*2.1;
      for(let j=0;j<3;j++){
        const xx=x+(j-1)*.92;
        if(i===2||i===6){
          cask(m,xx,0,z+.42);cask(m,xx,0,z-.42);
        }else{
          const count=1+(i*2+j)%3;
          for(let k=0;k<count;k++)crate(m,xx,k*crateHeight,z,["#aa7045","#ce965b","#bd8452"][(i+j+k)%3]);
        }
      }
    }
    const {x,z}=berth;
    for(const s of [-1,1]){
      m.beam([x+s*1.5,0,19],[x,8,19],.22,"#a87343");
      m.beam([x+s*1.5,0,17.6],[x,10.65,19],.035,"#63472d");
    }
    m.beam([x-1.1,2,19],[x+1.1,2,19],.16,wood);
    m.beam([x,7.65,19],[x,10.7,19],.14,wood);
    m.beam([x,8,19],[x,jibY(z+.5),z+.5],.2,"#b88248");
    m.beam([x,5.75,19],[x,jibY(25)-.15,25],.14,wood);
    m.beam([x,10.65,19],[x,jibY(z+.5),z+.5],.04,"#63472d");
  }
  // The pier is a floating timber deck on pontoons; a hinged gangway slopes down to it from the quay.
  function dock(m,pier,gangway){
    const top=pier.y, west=pier.x-pier.w/2, east=pier.x+pier.w/2, north=pier.z-pier.d/2, south=pier.z+pier.d/2;
    const boards=["#9a7556","#8b6a4f","#a47e5c","#7f6049","#957255","#a07a58"];
    const base=m.v.length;
    for(let i=0;i<4;i++)m.box(west+1.75+i*3.5,-1.86,pier.z,3.15,top-.25+1.86,pier.d-.45,"#69716f");
    m.face([[west,top-.075,south],[east,top-.075,south],[east,top-.075,north],[west,top-.075,north]],"#3b2e27");
    for(const z of [north+.08,pier.z,south-.08])m.box(pier.x,top-.27,z,pier.w,.2,.16,"#6b4f3c");
    for(const x of [west+.08,east-.08])m.box(x,top-.27,pier.z,.16,.2,pier.d,"#6b4f3c");
    const pitch=.255, n=Math.floor(pier.w/pitch);
    for(let i=0;i<n;i++){
      const x=west+(i+.5)*pier.w/n, c=boards[(i*7+Math.floor(i/5))%boards.length];
      // Stagger butt joints so the boards read as separate lengths.
      const joint=north+(i%3===0?1.15:i%3===1?2.35:pier.d);
      m.box(x,top-.07,(north+joint)/2,.22,.07,joint-north-.02,c);
      if(joint<south)m.box(x,top-.07,(joint+south)/2,.22,.07,south-joint-.02,boards[(i*5+2)%boards.length]);
    }
    m.panel(base,[pier.x,top,pier.z]);
    m.box(pier.x,top-.36,south+.07,pier.w,.16,.12,"#d6cfbd");
    for(const side of [-1,1]){
      const x=pier.x+side*3.6;
      m.box(x,top,south-.2,.12,.08,.1,"#4b4a45");m.box(x,top+.08,south-.2,.46,.05,.11,"#4b4a45");
    }
    for(const [x,z] of [[west-.27,pier.z],[east+.27,pier.z],[pier.x+1.2,north-.27],[east-2.2,north-.27]]){
      m.ring(x,-2,z,.19,3.3,.17,"#6f5745",8);m.ring(x,1.3,z,.2,.08,0,"#5f4a3b",8);
      m.ring(x,top-.32,z,.3,.16,.3,"#55595a",8);
    }
    const gx=gangway.x, hw=gangway.w/2, start=gangway.z-gangway.d/2, z0=gangway.top, z1=gangway.z+gangway.d/2;
    const y=z=>MeridianDistrict.terrain(gx,z);
    m.box(gx,-.05,(start+z0)/2,gangway.w,gangway.topY+.05,z0-start,wood);
    m.beam([gx-hw,y(z0),z0],[gx+hw,y(z0),z0],.045,"#544033");
    for(const s of [-1,1]){
      m.beam([gx+s*hw,y(z0)-.1,z0],[gx+s*hw,y(z1)-.1,z1],.07,"#6a503d");
      for(const k of [0,.33,.66,1]){const z=z0+(z1-z0)*k;m.beam([gx+s*hw,y(z)-.05,z],[gx+s*hw,y(z)+.98,z],.035,"#6a503d");}
      m.beam([gx+s*hw,y(z0)+.98,z0],[gx+s*hw,y(z1)+.98,z1],.035,"#a88b67");
      m.beam([gx+s*hw,y(z0)+.5,z0],[gx+s*hw,y(z1)+.5,z1],.025,"#a88b67");
    }
    const steps=12;
    for(let i=0;i<steps;i++){
      const za=z0+(z1-z0)*i/steps+(i?.012:0), zb=z0+(z1-z0)*(i+1)/steps-(i===steps-1?0:.012), c=boards[i%boards.length];
      m.face([[gx-hw,y(za),za],[gx+hw,y(za),za],[gx+hw,y(zb),zb],[gx-hw,y(zb),zb]],c,1.04);
      m.face([[gx-hw,y(za)-.06,za],[gx+hw,y(za)-.06,za],[gx+hw,y(za),za],[gx-hw,y(za),za]],c,.74);
      m.box(gx,y(zb)-.005,zb-.03,hw*1.7,.035,.045,"#5f4636");
    }
    for(const s of [-1,1])m.ring(gx+s*.6,top,z1-.12,.09,.1,.09,"#3d3d3a",8);
  }
  // At berth the canvas hangs in folds, brailed partway up each sloping yard.
  function lateen(m,p,mast,fore,aft,peak,[upper,lower,ink]){
    const rise=peak-2.3, head=2.3+rise*(mast-fore)/(aft-fore)+.45, rope="#60452f";
    const sail=(u,v)=>{
      const fold=.5-.5*Math.cos(8*Math.PI*u);
      const drop=.68*rise*u+.32*Math.sin(Math.PI*u)+.16*fold;
      return p(fore+(aft-fore)*u-.25*u*v,2.3+rise*u-drop*v,.18+v*(.5*u+.16*fold)+.25*u*Math.sin(Math.PI*v));
    };
    m.ring(...p(mast,0,0),.15,head,.083,"#795035",9);
    m.beam(p(mast,head,-.35),p(mast,head,.35),.062,wood);
    m.beam(sail(-.04,0),sail(1.035,0),.085,"#754529");
    m.face([p(mast,head,0),p(mast-1.36,head-.16,.12),p(mast,head-.4,0)],ink);
    for(let i=0;i<8;i++){
      const a=i/8,b=(i+1)/8,light=i%2?.94:1;
      for(const [top,bottom,c] of [[0,.46,upper],[.46,.84,lower],[.84,.91,ink],[.91,1,"#dabb8c"]]){
        const panel=[sail(a,top),sail(b,top),sail(b,bottom)];
        if(i)panel.push(sail(a,bottom));
        m.face(panel,c,light);
        if(i===7)m.beam(panel[1],panel[2],.022,rope);
      }
      m.beam(sail(a,1),sail(b,1),.02,rope);
    }
    for(const s of [-1,1]){
      const stay=(side,t)=>p(mast+side*.88*(1-t),head*t,s*(2-1.68*t));
      for(const side of [-1,1])m.beam(stay(side,0),stay(side,1),.025,rope);
      for(let i=1;i<=6;i++)m.beam(stay(-1,i*.066),stay(1,i*.066),.014,rope);
    }
    m.beam(p(mast,head-.16,0),fore<0?p(-9,1.96,0):p(7.3,1.23,0),.028,rope);
    m.beam(sail(0,0),p(fore+.18,fore<0?.6:0,.35),.024,rope);
    m.beam(sail(1,1),p(aft-.25,aft<0?0:.6,1.1),.025,rope);
  }
  function merchantShip(m){
    const {x,z,holdY}=berth,p=(a,h,b)=>[x+a,h,z+b];
    // Bow to transom: distance along the keel, half-beam and deck height.
    const stations=[[-8,0,.95],[-6.85,1.32,.46],[-5.25,2.06,0],[-3.6,2.32,0],[-1.25,2.4,0],
      [1.25,2.4,0],[3.8,2.32,0],[5.45,2.07,0],[6.6,1.74,.48],[7.38,1.32,.86]];
    const rim=[...stations,...stations.slice(1).reverse().map(([a,b,h])=>[a,-b,h])];
    const ribs=rim.map(([a,b,h])=>[p(a*.90,-1.86,b*.76),p(a*.97,-1.43+h*.18,b*.93),
      p(a,-.9+h*.48,b*.98),p(a,h-.44,b),p(a,h-.27,b),p(a,h-.13,b),p(a,h+.23,b),p(a,h+.35,b*.98)]);
    const strakes=["#483127","#78412c","#965d38","#543524","#d9a763",teal,"#f1c57d"];
    for(let i=0;i<ribs.length;i++){
      const a=ribs[i],b=ribs[(i+1)%ribs.length],light=rim[i][1]<0?.75:1;
      strakes.forEach((c,j)=>m.face([a[j],b[j],b[j+1],a[j+1]],c,light));
      m.beam(a[7],b[7],.052,"#64432d");
    }
    // The two halves of the deck stop at the hatch; no deck polygon cuts through the load.
    for(let i=1;i<stations.length;i++){
      const [a,w,h]=stations[i-1],[b,d,k]=stations[i],inner=a<0&&b>0?1:0;
      for(const s of [-1,1])m.face([p(a,h,s*inner),p(b,k,s*inner),p(b,k,s*d),p(a,h,s*w)],"#bd9163",i%2?.97:1);
    }
    m.box(x,holdY-.1,z,2.5,.1,2,"#382b25");
    for(const s of [-1,1]){
      m.box(x+s*1.25,holdY,z,.14,.2-holdY,2.14,"#69462b");
      m.box(x,holdY,z+s,2.36,.2-holdY,.14,"#865937");
      for(const a of [-2.13,2.13])crate(m,...p(a,0,s*.55));
      crate(m,...p(s*2.13,crateHeight,s*.55),"#cd995e");
      for(const a of [-4.73,3.35])cask(m,...p(a,0,s*.86));
    }
    m.beam(p(-7.8,-.7,0),p(-8.18,1.65,0),.13,"#583526");
    m.beam(p(-6.1,.86,0),p(-9.15,2,0),.1,wood);
    m.face([p(7.1,-1.8,0),p(8,-1.8,0),p(7.65,.9,0),p(7.23,.9,0)],"#71462f");
    m.beam(p(7.15,-1.45,0),p(7.68,1.56,0),.1,wood);
    m.beam(p(7.68,1.56,0),p(5.63,.9,.1),.065,wood);
    lateen(m,p,-3.48,-7.4,-1.48,10.35,["#efc685","#dba76a","#a44b32"]);
    lateen(m,p,4.35,1.62,7.14,8.65,["#f4e1b9","#efdab0",teal]);
    for(const [a,h,b,bollard] of [[-6.85,.81,-1.3,18],[-2.2,.35,-2.3,24],[2.45,.35,-2.3,30],[6.6,.83,-1.7,30]]){
      const end=[bollard,.64,26.55],start=p(a,h,b),mid=start.map((v,i)=>(v+end[i])/2-(i===1?.15:0));
      m.beam(start,mid,.035,"#9c7247");m.beam(mid,end,.035,"#9c7247");
    }
    for(const a of [-4.6,-1.6,1.6,4.4]){
      m.beam(p(a,.33,-2.24),p(a,-.3,-2.68),.024,"#9c7247");
      m.ring(...p(a,-1.14,-2.68),.22,.86,.22,"#936942",8);
    }
  }
  // Seated sailor in a boat frame p(a,h,b): forward a, height h, beam b.
  function sailor(m,p,a,b,shoulder,hands,coat,skinColor,hat){
    const S=p(...shoulder);
    m.beam(p(a,seatY+.07,b),S,.15,coat);
    for(const side of [-1,1]){
      const offset=b+side*.11,knee=p(a+.39,seatY+.06,offset-.04),ankle=p(a+.42,sole+.06,offset-.09);
      m.beam(p(a,seatY+.07,offset),knee,.07,"#45505c");
      m.beam(knee,ankle,.06,"#3e4750");
      m.beam(ankle,p(a+.6,sole+.06,offset-.09),.06,"#4e382c");
      const arm=p(shoulder[0],shoulder[1]-.04,shoulder[2]+side*.17),hand=p(...hands[side<0?0:1]);
      const elbow=arm.map((n,i)=>(n+hand[i])/2-(i===1?.13:0));
      m.beam(arm,elbow,.066,coat);m.beam(elbow,hand,.047,skinColor);
      m.box(...hand,.08,.08,.08,skinColor);
    }
    const head=p(shoulder[0]+.03,shoulder[1]+.06,shoulder[2]);
    m.beam(S,head,.069,skinColor);
    m.ring(...head,.1,.24,.11,skinColor,8);
    if(hat){m.ring(head[0],head[1]+.2,head[2],.21,.03,.21,hat,10);m.ring(head[0],head[1]+.22,head[2],.11,.09,.09,hat,9);}
    else m.ring(head[0],head[1]+.19,head[2],.12,.07,.09,"#51433a",8);
  }
  function crane(m,w){
    const {x:cx,z:cz,holdY}=berth,high=4.8,sling=1.55;
    let x=cx,z=cz,hookY=high;
    if(w.event==="shipment"){
      // Four lifts per call. Keep landed crates on the quay while the empty hook returns.
      const lifts=4,progress=lifts*(w.time-w.eventStart)/(w.eventEnd-w.eventStart);
      const done=Math.min(lifts-1,Math.floor(progress)),cycle=progress-done;
      const landing=MeridianDistrict.cargoLanding,y=MeridianDistrict.terrain(landing.x,landing.z);
      const stack=i=>[landing.x+(i%2?.46:-.46),y+Math.floor(i/2)*crateHeight,landing.z];
      const [tx,ty,tz]=stack(done);
      const seg=(a,b)=>{const k=Math.max(0,Math.min(1,(cycle-a)/(b-a)));return k*k*(3-2*k);};
      const across=seg(.28,.5)-seg(.82,1);
      x+=(tx-cx)*across;z+=(tz-cz)*across;
      hookY+=(holdY+sling-high)*(seg(0,.1)-seg(.1,.28))+(ty+sling-high)*(seg(.5,.64)-seg(.68,.82));
      for(let i=0;i<done;i++)crate(m,...stack(i));
      if(cycle<.1)crate(m,cx,holdY,cz);
      else if(cycle<.66){
        crate(m,x,hookY-sling,z);
        for(const dx of [-.34,.34])for(const dz of [-.4,.4])
          m.beam([x,hookY-.15,z],[x+dx,hookY-sling+crateHeight,z+dz],.018,"#946a41");
      }else crate(m,tx,ty,tz);
    }else crate(m,cx,holdY,cz);
    m.box(cx,jibY(z)-.36,z,.5,.28,.56,wood);
    m.beam([cx,jibY(z)-.36,z],[x,hookY+.35,z],.03,"#4f4132");
    m.box(x,hookY,z,.32,.35,.28,"#bb8740");m.beam([x,hookY,z],[x,hookY-.18,z+.04],.035,"#3f3b36");
  }
  function harbor(m,w){
    const {pier}=MeridianDistrict, dockZ=pier.z+pier.d/2, y=-1.85,t=w.time,wind=w.config.wind;
    const cargoZ=dockZ+1.72+.07*Math.sin(t*.51), cargoY=y+.05*Math.sin(t*.87);
    const cargo=(a,h,b)=>[pier.x+a,cargoY+h,cargoZ+b];
    hull(m,cargo,4.85,1.29,"#6f5548");
    for(const side of [-1,1]){
      const a=[pier.x+side*3.6,pier.y+.1,dockZ-.2],b=cargo(side*3.55,.78,side<0?-.94:-.61);
      const slack=a.map((n,i)=>(n+b[i])/2-(i===1?.1:0));
      m.beam(a,slack,.027,"#aa8962");m.beam(slack,b,.027,"#aa8962");
    }
    for(const s of [-1,1]){
      for(const a of [-3.6,-1.8])m.beam(cargo(a,.6,s*.72),cargo(a,1.88,s*.72),.042,wood);
      for(let i=0;i<5;i++){
        const a=-3.8+.44*i;
        m.face([cargo(a,2.14,0),cargo(a+.44,2.14,0),cargo(a+.44,1.82,s*.9),cargo(a,1.82,s*.9)],i%2?marble:teal);
      }
      for(const a of [-1,0,.95])crate(m,...cargo(a,.6,s*.47));
    }
    cask(m,...cargo(2,.6,0));
    m.beam(cargo(3.5,.71,0),cargo(3.5,1.36,0),.057,wood);
    crane(m,w);
    person(m,berth.x-.16,0,berth.z+1.64,6,Math.PI-.25,0,false,"#ab563d",false,false,-1,"man",w.event==="shipment"?"talk":"idle",t);

    const pace=wind/7,{x,z,u,v,curvature}=sailingPose(t*pace),lift=.055*Math.sin(t*1.14);
    const heel=.015*wind,roll=.034*Math.sin(t*.88);
    // Heel to leeward: the mast top leans toward the side the sail bellies out to.
    const p=(a,h,b)=>{
      const bb=b-h*heel, hh=h+b*heel;
      return [x+a*u-bb*v,y+hh+lift+b*roll,z+a*v+bb*u];
    };
    // Sample the earlier stern positions so the wake bends with the boat.
    const wake=m.v.length;
    if(wind>0)for(const side of [-1,1]){
      const spray=(i,edge)=>{
        const boat=sailingPose((t-i*1.05)*pace);
        const spread=side*(.28+i*.12+edge*(.075+i*.017)), stern=-halfHull*.96;
        return [boat.x+stern*boat.u-spread*boat.v,y+.028,boat.z+stern*boat.v+spread*boat.u];
      };
      for(let i=0;i<6;i++)m.face([spray(i,-1),spray(i,1),spray(i+1,1),spray(i+1,-1)],["#8eb4b0","#81aca9","#70a2a5","#6198a0","#568e9a","#4c8795"][i]);
    }
    const fixed=dinghy.v;
    m.wake={first:wake,end:m.v.length};
    m.shell={first:m.v.length,end:m.v.length+dinghy.shellEnd};
    for(let i=0;i<fixed.length;i+=6)m.v.push(...p(fixed[i],fixed[i+1],fixed[i+2]),fixed[i+3],fixed[i+4],fixed[i+5]);
    const grip=rudder(m,p,wind>0?curvature:0),sheet=[-1.38,1.04,.48];
    const yaw=.85, cy=Math.cos(yaw), sy=Math.sin(yaw);
    const depth=.075*wind*(1+.1*Math.sin(t*1.27));
    const across=f=>f<.4?Math.sin(Math.PI/2*f/.4):Math.cos(Math.PI/2*(f-.4)/.6);
    const billow=(f,h)=>{
      const down=Math.sin(Math.PI*(1-h)/1.25);
      const flutter=.06*Math.sin(t*8.3+h*5.5)*Math.max(0,1-f/.22)*(1-h)*pace;
      return depth*across(f)*down+flutter;
    };
    const sail=(f,h)=>{
      const chord=(f-.5)*(2.29+.23*h),bulge=billow(f,h);
      const foot=1.72+.31*Math.abs(2*f-1)-.12*across(f);
      return p(-.13+chord*cy+bulge*sy,foot+(3.77-.16*f-foot)*h,chord*sy-bulge*cy);
    };
    m.beam(sail(0,1),sail(1,1),.04,wood);
    const canvas=["#dcc8a3","#e8d6b3","#eddbb7","#e2cca6","#d8bf99","#e4d0ac"];
    const cols=6, rows=4;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const a=i/cols,b=(i+1)/cols,c=j/rows,d=(j+1)/rows;
      const light=.9+.9*(billow(b,(c+d)/2)-billow(a,(c+d)/2))+.06*(j/rows);
      m.face([sail(a,c),sail(b,c),sail(b,d),sail(a,d)],canvas[i],Math.max(.68,Math.min(1.12,light)));
    }
    sailor(m,p,helmSeat,.27,[-1.72,1.24,.27+grip[2]*.19],[grip,sheet],banners[3],skin[2],"#d7bd85");
    sailor(m,p,crewSeat,.34,[.12,1.21,.5],[[-.1,1.18,.045],[.55,.81,.37]],banners[1],skin[1],null);
    m.beam(sail(0,0),p(...sheet),.014,"#9d896d");
    m.beam(sail(1,0),p(1.91,.74,0),.014,"#9d896d");
  }
  function mills(m,w){
    for(const xx of [21.5,26]){
      m.ring(xx,0,-4,.18,6,.1,marble,7);m.box(xx,5.83,-4,.42,.35,.48,teal);
      for(let i=0;i<3;i++){
        const a=w.time*w.power.windRate+i*TAU/3+(xx===26?.42:0),c=Math.cos(a),s=Math.sin(a);
        const p=(r,width)=>[xx+c*r-s*width,6+s*r+c*width,-3.70];
        m.face([p(.12,-.09),p(.5,-.17),p(1.8,-.055),p(1.74,.07),p(.48,.15)],marble);
        m.face([p(1.50,-.07),p(1.76,-.055),p(1.74,.07),p(1.5,.08)],tile);
      }
    }
    for(let i=0;i<12;i++){
      const a=w.time*w.power.wheelRate+i*TAU/12,b=a+TAU/12;
      const p=(x,r,t)=>[x,1.03+r*Math.sin(t),10.8+r*Math.cos(t)];
      for(const x of [35.47,36.53]){
        m.beam(p(x,1.48,a),p(x,1.48,b),.082,wood);
        if(i%2===0)m.beam(p(x,.1,a),p(x,1.48,a),.052,"#916e4f");
      }
      m.face([p(35.39,1.31,a),p(36.61,1.31,a),p(36.61,1.59,a+.13),p(35.39,1.59,a+.13)],i%3?wood:"#d0a578");
    }
    const {canal:c,quay:q}=MeridianDistrict;
    for(let i=0;i<20;i++){
      const z=c.head+.12+(i*1.8+w.time*w.config.flow*1.8)%(q.south-c.head-1.2);
      const x=c.west+c.rim+.12+(i*3%7)*.24, y=-.494, l=.5+i%4*.15;
      m.face([[x,y,z],[x+.1,y,z+.27],[x+.05,y,z+l],[x-.035,y,z+.44]],["#86b7b8","#73a7ad","#6c9da6"][i%3]);
    }
  }
  function dynamicWorld(w,speaker,cloth,stageTime,social) {
    const m=new Mesh(), t=w.time;
    MeridianCloth.draw(m,cloth,stageTime,w.config.wind);
    for(const a of [...w.people,...w.town]) {
      if(a.kind==="dog"){dog(m,a);continue;}
      const gait=a.kind==="child"?(a.gait>.04?a.gait:0):a.moving, pose=gait?null:social.poses.get(a.id);
      person(m,a.x,MeridianDistrict.terrain(a.x,a.z),a.z,a.id,pose?.heading??a.heading,a.phase,gait,banners[(a.id*5)%8],a.received,false,a.lane??-1,a.kind,pose?.kind,stageTime);
    }
    for(const g of w.groups)for(const a of g.members)if(a.kind==="dog"){
      const p=g.members[0],nearSide=Math.sign((a.x-p.x)*Math.cos(p.heading)-(a.z-p.z)*Math.sin(p.heading))||1;
      const hand=[p.x+nearSide*.25*Math.cos(p.heading),MeridianDistrict.terrain(p.x,p.z)+.84,p.z-nearSide*.25*Math.sin(p.heading)];
      const collar=[a.x+.20*Math.sin(a.heading),MeridianDistrict.terrain(a.x,a.z)+.51,a.z+.20*Math.cos(a.heading)];
      const slack=hand.map((v,i)=>(v+collar[i])*.5-(i===1?.12:0));
      m.beam(hand,slack,.015,wood);m.beam(slack,collar,.015,wood);
    }
    MeridianStreetLines.sellers.forEach((v,i)=>{
      const pose=social.poses.get(v.id);
      person(m,v.x,.05,v.z,i+11,pose?.heading??.13*Math.sin(stageTime*.49+i),0,false,banners[i],false,true,-1,v.kind,pose?.kind||"talk",stageTime);
    });
    for(let i=0;i<8;i++){
      const active=i===speaker, side=i%2?1:-1;
      person(m,active?0:side*(4.35+Math.floor(i/4)*1.36),active?.94:1.32+Math.floor(i/4)*.34,
        forum.z+(active?.7:(Math.floor(i/2)%2?1.8:-.7)),i+3,active?0:-side*Math.PI/2,0,false,banners[i],false,active,-1,i%2?"man":"woman",active?"orate":"listen",stageTime);
    }
    harbor(m,w);
    mills(m,w);
    if(w.event==="shipment"){
      for(let i=0;i<5;i++)crate(m,16+i*.9,.05,25.9);
    }else if(w.event==="bout"){
      m.box(-21,.02,25.55,3.8,.35,1.9,wood);
      for(const sign of [-1,1])person(m,-21+sign*(1.12+.14*Math.sin(t)),.37,25.55,sign+4,-sign*Math.PI/2,t*3,true,banners[sign+3],false,true,-1,sign<0?"woman":"man");
    }
    return m;
  }
  return {staticWorld,dynamicWorld,forum,banners};
})();
