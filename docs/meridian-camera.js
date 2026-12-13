"use strict";
// Both renderers use the same metre-scale geometry, perspective and camera basis.
const MeridianCamera = (() => {
  const district=typeof module==="undefined"?MeridianDistrict:require("./district.js");
  const vertex = `
    attribute vec3 position, pigment; uniform bool lightPass, modelSky;
    uniform vec3 eye, right, up, forward;
    uniform vec2 scale;
    varying vec3 tint, world;
    varying float depth;
    void main() {
      vec3 p=position-eye;
      depth=dot(p,forward); world=position; tint=pigment;
      gl_Position=vec4(dot(p,right)*scale.x,dot(p,up)*scale.y,depth*(modelSky?1.0001:1.001)-.42,depth);
      if(lightPass) gl_Position=vec4((position.x+.64*position.y)/51.,(position.z-.53*position.y)/45.,.5-position.y/28.,1.);
    }`;
  const fragment = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    varying vec3 tint,world; varying float depth; uniform float clock; uniform bool lightPass, modelSky; uniform sampler2D shadows;
    void main() {
      if(lightPass){gl_FragColor=vec4(vec3(gl_FragCoord.z),1.);return;}
      vec3 c=tint;
      vec2 uv=vec2((world.x+.64*world.y)/102.,(world.z-.53*world.y)/90.)+.5;
      if(all(greaterThan(uv,vec2(.002)))&&all(lessThan(uv,vec2(.998)))&&world.y>-.6) {
        float shade=0.;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) shade+=step(texture2D(shadows,uv+vec2(float(i),float(j))*.00115).r+.006,.75-world.y/56.);
        c*=mix(vec3(1.),vec3(.69,.75,.80),shade/9.);
      }
      float detail=1.-smoothstep(22.,78.,depth);
      if(world.y>-.09&&world.y<.12&&world.x>=${district.quay.west}&&world.x<=${district.quay.east}&&world.z>=${district.quay.back}&&world.z<${district.quay.south.toFixed(1)}) {
        vec2 p=world.xz/vec2(.93,.59);p.x+=mod(floor(p.y),2.)*.5;
        p+=.022*vec2(sin(world.z*13.+world.x),cos(world.x*10.+world.z));
        vec2 edge=min(fract(p),1.-fract(p));
        float joint=1.-smoothstep(.012,.065,min(edge.x,edge.y));
        float variation=fract(sin(dot(mod(floor(p),32.),vec2(12.13,4.71)))*741.);
        c*=1.+detail*(.092*(variation-.5)-.20*joint);
      } else if(world.y>0.) {
        float plaster=sin(dot(world,vec3(3.9,8.2,5.1))+.7*sin(world.x*8.1+world.z*6.3));
        c*=1.+.014*detail*plaster;
      }
      if(abs(world.y+1.85)<.02) {
        float ripple=sin(world.z*2.7+sin(world.x*.9+clock*.61)+clock*.9);
        c=mix(vec3(.18,.52,.57),vec3(.39,.73,.71),.52+.22*sin(world.x*.12+world.z*.15));
        c+=vec3(.13,.14,.12)*smoothstep(.88,1.,ripple)*(.55+.45*sin(world.x*3.1))*(1.-smoothstep(30.,95.,depth));
      }
      gl_FragColor=vec4(mix(c,vec3(.82,.85,.77),smoothstep(50.,180.,depth)*(modelSky?.09:.85)),1.);
    }`;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  function basis(eye,target) {
    const normalize=a=>{const n=Math.hypot(...a);return a.map(v=>v/n);};
    const f=normalize(target.map((v,i)=>v-eye[i])),r=normalize([-f[2],0,f[0]]);
    return {eye,f,r,u:[-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]]};
  }
  function project(p,cam,width,height) {
    const v=p.map((n,i)=>n-cam.eye[i]),z=dot(v,cam.f);
    if(z<.22)return null;
    return {x:width/2+dot(v,cam.r)*height*.96/z,y:height/2-dot(v,cam.u)*height*.96/z,z};
  }
  function gpu(gl,mesh) {
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u=Object.fromEntries(["eye","right","up","forward","scale","clock","lightPass","shadows","modelSky"].map(k=>[k,gl.getUniformLocation(program,k)]));
    const pos=gl.getAttribLocation(program,"position"),col=gl.getAttribLocation(program,"pigment");
    const stat=gl.createBuffer(),dyn=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,stat);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.v),gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
    gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(col);
    const draw=(buf,count,first=0)=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(col,3,gl.FLOAT,false,24,12);
      gl.drawArrays(gl.TRIANGLES,first/6,count/6);
    };
    // The port buildings are stationary: bake their directional shadow map once per context.
    const tex=gl.createTexture(), fbo=gl.createFramebuffer(), depth=gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Could not initialize the city shadow buffer.");
    gl.bindTexture(gl.TEXTURE_2D,null);gl.uniform1i(u.lightPass,1);gl.viewport(0,0,1024,1024);
    gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw(stat,mesh.v.length);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fbo);gl.deleteRenderbuffer(depth);
    gl.uniform1i(u.lightPass,0);gl.uniform1i(u.shadows,0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.clearColor(0,0,0,0);
    return (cam,dynamic,t,width,height,diorama=false)=>{
      gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3fv(u.eye,cam.eye);gl.uniform3fv(u.right,cam.r);gl.uniform3fv(u.up,cam.u);gl.uniform3fv(u.forward,cam.f);
      gl.uniform2f(u.scale,1.92*height/width,1.92);gl.uniform1f(u.clock,t%4096);gl.uniform1i(u.modelSky,+diorama);
      if(diorama)draw(stat,mesh.tableEnd-mesh.environmentEnd,mesh.environmentEnd);else draw(stat,mesh.environmentEnd);
      draw(stat,mesh.rigidLength-mesh.tableEnd,mesh.tableEnd);gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dynamic.v),gl.DYNAMIC_DRAW);
      draw(dyn,dynamic.v.length);
    };
  }
  // Canvas-only laptops keep a navigable 3D scene, not a blank WebGL rectangle.
  function software(ctx,mesh) {
    let fogLimit=.8;
    function faces(v,cam,w,h,list,limit=v.length,first=0) {
      for(let i=first;i<limit;i+=18) {
        const tri=[],pts=[];
        for(let j=0;j<18;j+=6){
          const d=[v[i+j]-cam.eye[0],v[i+j+1]-cam.eye[1],v[i+j+2]-cam.eye[2]];
          tri.push([dot(d,cam.r),dot(d,cam.u),dot(d,cam.f)]);
        }
        const add=(x,y,z)=>pts.push({x:w/2+x*h*.96/z,y:h/2-y*h*.96/z,z});
        for(let j=0;j<3;j++){
          const a=tri[j],b=tri[(j+1)%3];
          if(a[2]>=.22)add(...a);
          if((a[2]<.22)!==(b[2]<.22)){
            const f=(.22-a[2])/(b[2]-a[2]);add(a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]),.22);
          }
        }
        if(pts.length<3||pts.every(p=>p.x<0)||pts.every(p=>p.x>w)||pts.every(p=>p.y<0)||pts.every(p=>p.y>h))continue;
        const z=pts.reduce((s,p)=>s+p.z,0)/pts.length, fog=Math.min(fogLimit,Math.max(0,(z-50)/160));
        const rgb=[.83,.86,.78].map((c,k)=>Math.round(255*Math.min(1,v[i+3+k]*(1-fog)+c*fog)));
        const ymax=Math.max(v[i+1],v[i+7],v[i+13]);
        list.push({pts,z:z+(ymax<-.5?3000:ymax<0?2000:ymax<.11?1000:0),c:`rgb(${rgb.join(",")})`});
      }
    }
    const paving=mesh.canvasPaving();
    let last="",back=[];
    return (cam,dyn,t,w,h,diorama=false)=>{
      fogLimit=diorama?.09:.8;
      const k=[...cam.eye,...cam.f,w,h,diorama].join(",");
      if(k!==last){back=[];faces(mesh.v,cam,w,h,back,diorama?mesh.tableEnd:mesh.environmentEnd,diorama?mesh.environmentEnd:0);faces(mesh.v,cam,w,h,back,mesh.rigidLength,mesh.tableEnd);faces(paving,cam,w,h,back);last=k;}
      const list=back.slice();faces(dyn.v,cam,w,h,list);list.sort((a,b)=>b.z-a.z);
      ctx.clearRect(0,0,w,h);
      for(const {pts,c} of list){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.closePath();ctx.fill();}
    };
  }
  function create(canvas,mesh) {
    const gl=canvas.getContext("webgl",{alpha:true,antialias:true,powerPreference:"low-power"});
    if(gl)return {draw:gpu(gl,mesh),backend:"WebGL"};
    const ctx=canvas.getContext("2d");
    if(!ctx)throw Error("Neither WebGL nor Canvas 2D is available. The cargo ledger below remains accessible.");
    return {draw:software(ctx,mesh),backend:"Canvas 2D"};
  }
  return {create,basis,project};
})();
if(typeof module!=="undefined")module.exports=MeridianCamera;
