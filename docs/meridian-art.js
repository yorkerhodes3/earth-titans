"use strict";
// Original low-poly set, in metres. Y is elevation; the quay faces positive Z.
const MeridianArt = (() => {
  const TAU=Math.PI*2, rgb=new Map();
  function color(hex) {
    if(!rgb.has(hex)) rgb.set(hex,[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255));
    return rgb.get(hex);
  }
  class Mesh {
    constructor(){this.v=[];}
    face(points,hex,light=1) {
      const c=color(hex);
      for(let i=1;i<points.length-1;i++) for(const p of [points[0],points[i],points[i+1]]) this.v.push(...p,c[0]*light,c[1]*light,c[2]*light);
    }
    box(x,y,z,w,h,d,c) {
      const a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2,t=y+h;
      this.face([[a,y,f],[b,y,f],[b,t,f],[a,t,f]],c,.94);
      this.face([[b,y,k],[a,y,k],[a,t,k],[b,t,k]],c,.69);
      this.face([[b,y,f],[b,y,k],[b,t,k],[b,t,f]],c,.79);
      this.face([[a,y,k],[a,y,f],[a,t,f],[a,t,k]],c,.99);
      this.face([[a,t,f],[b,t,f],[b,t,k],[a,t,k]],c,1.08);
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
  const banners=["#4eaca9","#d99556","#9d5369","#6c80a5","#be8752","#88739b","#719064","#4d91ae"];
  const skin=["#cf926c","#906649","#e4b78c","#ab775a","#80583f"];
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
  function house(m,x,z,w,d,h,c,style=0) {
    m.box(x,0,z,w+.6,.35,d+.6,trim);m.box(x,.35,z,w,h,d,c);
    const f=z+d/2+.03;
    m.box(x,0.35,f,1.1,2.1,.12,wood);
    for(const facade of [f,z-d/2-.03])for(const xx of [x-w*.31,x+w*.31]) for(const yy of h>4?[1.1,3.55]:[1.1]) {
      m.box(xx,yy,facade,.94,1.17,.13,"#3d605f");m.box(xx,yy-.09,facade,1.25,.13,.29,marble);
      for(const q of [-1,1])m.box(xx+q*.58,yy,facade,.17,1.17,.14,teal);
    }
    m.box(x,h+.23,z,w+.38,.25,d+.38,marble);
    if(style===0)roof(m,x,h+.48,z,w+.6,d+.6,1.38,tile);
    else {m.box(x,h+.48,z,w+.33,.27,d+.33,c);m.box(x+w*.16,h+.74,z-.6,w*.34,1.4,d*.4,c);}
    if(style===2)m.cloth.push({type:"awning",x:x-w/2,y:h*.68,z:f,width:w,depth:1.6,drop:.48,stripes:6,color:teal,hem:.12,tied:false});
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
  function staticWorld() {
    const m=new Mesh();
    const {north:n,quay:q,canal:c,pier,gangway,quayTrees,quayPalms,freight,bollards}=MeridianDistrict;
    m.canvasPaving=quayJoints;
    m.cloth=[];
    m.box(0,-2.5,0,650,.65,650,"#65afb1");
    for(let i=0;i<42;i++){
      const t=i*TAU/42,r=111+(i*19%26);
      m.ring(Math.cos(t)*r,-2,Math.sin(t)*r,16+i%13,6+i*7%14,1+i%3,"#94af9d",7,1.4);
    }
    m.environmentEnd=m.v.length;
    m.box(0,-4.2,1,85,2.35,81,"#437b80");
    m.tableEnd=m.v.length;
    // Leave an actual cut through the east quay to the sea, not a blue strip on top of paving.
    const slab=(west,east,back,front)=>m.box((west+east)/2,-1.7,(back+front)/2,east-west,1.65,front-back,"#d3bd96");
    slab(q.west,c.west,q.back,q.south);slab(c.east,q.east,q.back,q.south);slab(c.west,c.east,q.back,c.head);
    const cx=(c.west+c.east)/2,cz=(c.head+q.south)/2;
    m.box(cx,-1.4,cz,c.east-c.west,.89,q.south-c.head,"#60aaaf");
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
    n.houses.forEach((x,i)=>house(m,x,n.houseZ,n.width,n.depth,3.4+i*5%4,["#ddbc8e","#cfa18c","#f0dcc1","#c8c2a4"][i%4],i%3));
    for(const [x,z,h,c] of [[-23,-14,5,"#dbb79b"],[23,-14,4,"#d6cba8"],[-8,0,4,"#e7c89e"],[7.5,0,4.4,"#f1d8b6"],[-23,14,3.8,"#ded2b1"],[7.5,14,3.5,"#e1b794"]])house(m,x,z,7.8,5.4,h,c,2);
    // Four different receiving works, rather than four interchangeable warehouses.
    for(const x of [-24.5,-20.3]){m.ring(x,0,.7,1.85,3.5,1.85,"#9cbeb3",16);m.ring(x,3.5,.7,2,.75,.34,"#719f97",16);}
    for(let i=0;i<4;i++)arch(m,-27+i*3,0,-3.3,3,4.2);
    m.box(-22.5,4.12,-3.3,12.4,.42,1.08,marble);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=21+i*2.1,z=-2+j*2.5;m.box(x,0,z,.23,1.85,.22,wood);m.face([[x-1,2.15,z-1],[x+1,2.15,z-1],[x+1,1.52,z+1],[x-1,1.52,z+1]],"#3d7083");}
    for(const x of [-11,-7,-3.5]){m.ring(x,0,14,1.6,4.35,1.6,"#d7ad71",12);m.ring(x,4.35,14,1.83,1.15,0,tile,12);}
    for(const [x,z,c,motif] of [[-5,4,"#a94e3d","grain"],[4,4,teal,"drop"],[-7,18,"#9d6439","sun"],[8,18,"#975557","grain"]])stall(m,x,z,c,motif);
    for(let i=0;i<9;i++){let x=19+i%3*3.1,z=12+Math.floor(i/3)*2.1;m.box(x,0,z,2.9,1.48,1.9,[teal,"#c78056","#ae5d48"][i%3]);if(i%2)m.box(x,1.5,z,2.9,1.4,1.9,"#bbb292");}
    for(const x of [25,28])m.beam([x,0,19],[26.5,8,19],.22,"#ce9851");
    m.beam([26.5,8,19],[26.5,10,28],.2,"#d5a656");m.beam([26.5,6.5,19],[26.5,10,28],.09,wood);
    m.beam([26.5,9.9,27],[26.5,4,27],.04,"#645d50");m.box(26.5,3.5,27,1.3,.55,1.2,wood);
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
    for(let i=0;i<6;i++)m.box(-28+i*2.3,-1.55,32,.32,1.56,.36,wood);
    for(const deck of [pier,gangway])m.box(deck.x,-.23,deck.z,deck.w,.36,deck.d,wood);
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
    for(let i=0;i<22;i++){
      const z=-7+(i*1.61+w.time*w.config.flow*1.8)%34;
      m.box(35.15+(i%4)*.50,-.50,z,.23,.012,.51,"#98cecb");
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
    const x=-2+3*Math.sin(t*.022),y=-1.42+Math.sin(t*.8)*.07,z=33;
    m.ring(x,y,z,4.4,.73,5.2,"#435e60",10,.31);m.ring(x,y+.73,z,5.22,.15,5.22,"#b78052",10,.31);
    m.box(x+2.7,y+.88,z,2.3,1.35,2.1,marble);m.box(x+2.7,y+2.23,z,2.55,.18,2.3,teal);
    for(let i=0;i<3;i++)m.box(x-2.85+i*1.44,y+.89,z,1.36,.97,1.7,[tile,teal,"#c89b5d"][i]);
    mills(m,w);
    if(w.event==="shipment"){
      for(let i=0;i<5;i++)m.box(16+i*.9,.05,25.9,.8,.68,.86,"#bd9361");
    }else if(w.event==="bout"){
      m.box(-21,.02,25.55,3.8,.35,1.9,wood);
      for(const sign of [-1,1])person(m,-21+sign*(1.12+.14*Math.sin(t)),.37,25.55,sign+4,-sign*Math.PI/2,t*3,true,banners[sign+3],false,true,-1,sign<0?"woman":"man");
    }
    return m;
  }
  return {staticWorld,dynamicWorld,forum,banners};
})();
