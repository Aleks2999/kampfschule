import {THREE,V,rnd,clamp,lerp,PI,canvasTex,pick,G,toon,ink,GeoB,P,M} from './core.js';
// ---- Teilchen: ein Zeichenaufruf fuer alle ----
// Formen: 0 weich, 1 Stern, 2 Comic-Wolke, 3 Quadrat, 4 Funkenstrich, 5 Papier, 6 Ring, 7 Tropfen, 8 Schneeflocke/Kreuz
class Pool{
  constructor(scene,n,add){this.n=n;this.i=0;this.add=add;
    const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);
    const A=(k,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);q.setAttribute(k,a);return a};
    this.aP=A('iP',4);this.aC=A('iC',4);this.aV=A('iV',4);q.instanceCount=n;
    this.s=Array.from({length:n},()=>({l:0}));
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{},vertexShader:`
      attribute vec4 iP,iC,iV;varying vec2 u;varying vec4 c;varying float ty;
      void main(){u=position.xy;c=iC;ty=iV.w;vec4 mv=modelViewMatrix*vec4(iP.xyz,1.);vec2 p=position.xy;
        if(ty>3.5&&ty<4.5){vec3 v=(viewMatrix*vec4(iV.xyz,0.)).xyz;float l=length(v.xy);vec2 d=l>.001?v.xy/l:vec2(1,0);float st=1.+l*.22;p=d*p.x*st+vec2(-d.y,d.x)*p.y*.22;}
        else{float a=iV.x,cs=cos(a),sn=sin(a);if(ty>4.5&&ty<5.5)p.x*=cos(iV.y)*.75;p=mat2(cs,sn,-sn,cs)*p;}
        mv.xy+=p*iP.w;gl_Position=projectionMatrix*mv;if(iP.w<=0.)gl_Position=vec4(2,2,2,1);}`,fragmentShader:`
      varying vec2 u;varying vec4 c;varying float ty;
      void main(){float r=length(u),a=0.;vec3 k=c.rgb;
        if(ty<.5){a=pow(max(0.,1.-r),1.6);}
        else if(ty<1.5){float t=atan(u.x,u.y);float th=abs(mod(t+.62832,1.25664)-.62832);float e=.95*.44*.5878/(.95*sin(th)+.44*sin(.62832-th));a=step(r,e);k=mix(k,vec3(.08,.06,.12),step(e-.16,r));}
        else if(ty<2.5){a=step(r,.96);k=mix(k,k*.72,step(.35,length(u-vec2(-.2,.25))-.35));k=mix(k,vec3(.08,.06,.12),step(.82,r));}
        else if(ty<3.5){a=step(max(abs(u.x),abs(u.y)),.9);k=mix(k,k*.6,step(.62,max(-u.y,u.x)));}
        else if(ty<4.5){a=(1.-abs(u.y))*(1.-abs(u.x));k=mix(k,vec3(1.),a*.6);a=smoothstep(.05,.5,a);}
        else if(ty<5.5){a=step(max(abs(u.x),abs(u.y)),.92);k=mix(k,vec3(.25,.3,.55),step(.8,max(abs(u.x),abs(u.y))));k=mix(k,k*.75,step(.5,fract(u.y*3.))*step(abs(u.x),.6)*.5);}
        else if(ty<6.5){a=smoothstep(.72,.8,r)*smoothstep(1.,.94,r);}
        else if(ty<7.5){a=step(r,.92);k=mix(k,k*1.5+.15,step(length(u-vec2(-.3,.35)),.25));k=mix(k,k*.35,step(.76,r));}
        else{float d=min(abs(u.x),abs(u.y));a=max(0.,1.-d*9.)*max(0.,1.-r);}
        a*=c.a;if(a<.01)discard;gl_FragColor=vec4(k,a);
        #include <colorspace_fragment>
      }`});
    this.m=new THREE.Mesh(q,m);this.m.frustumCulled=false;this.m.renderOrder=add?12:10;scene.add(this.m);this.live=0}
  spawn(o){const s=this.s[this.i];this.i=(this.i+1)%this.n;Object.assign(s,{vx:0,vy:0,vz:0,g:0,drag:0,rot:rnd(6),vr:0,s0:.1,s1:0,l:.5,a:1,ty:0,fl:0,d:0},o);s.L=s.l;const c=_c.set(o.c??0xffffff);s.r=c.r*(o.b??1);s.gg=c.g*(o.b??1);s.bb=c.b*(o.b??1);return s}
  update(dt){const p=this.aP.array,c=this.aC.array,v=this.aV.array;
    for(let i=0;i<this.n;i++){const s=this.s[i],j=i*4;if(s.l<=0){p[j+3]=0;continue}
      if(s.d>0){s.d-=dt;p[j+3]=0;continue}
      s.l-=dt;const t=1-Math.max(0,s.l)/s.L;s.vy-=s.g*dt;const k=Math.exp(-s.drag*dt);s.vx*=k;s.vy*=k;s.vz*=k;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
      if(s.fl&&s.y<.05){s.y=.05;s.vy*=-.35;s.vx*=.7;s.vz*=.7}
      s.rot+=s.vr*dt;p[j]=s.x;p[j+1]=s.y;p[j+2]=s.z;p[j+3]=lerp(s.s0,s.s1,s.ease?1-(1-t)*(1-t):t);c[j]=s.r;c[j+1]=s.gg;c[j+2]=s.bb;c[j+3]=s.a*(t>.6?1-(t-.6)/.4:1);
      if(s.ty===4){v[j]=s.vx;v[j+1]=s.vy;v[j+2]=s.vz}else{v[j]=s.rot;v[j+1]=s.rot*1.7}v[j+3]=s.ty}
    this.aP.needsUpdate=this.aC.needsUpdate=this.aV.needsUpdate=true}
  clear(){for(const s of this.s)s.l=0}
}
const _c=new THREE.Color();
// ---- Bandspur (Lichtspur, Pinselstrich, Schlagbogen) ----
export class Ribbon{
  constructor(scene,n=24,col=0xffffff,w=.12,o={}){this.n=n;this.w=w;this.pts=[];this.life=o.life??.2;this.o=o;
    const g=this.g=new THREE.BufferGeometry();this.p=new Float32Array(n*6);this.c=new Float32Array(n*8);g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('color',new THREE.BufferAttribute(this.c,4));
    const ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);
    this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:o.solid?THREE.NormalBlending:THREE.AdditiveBlending}));this.m.frustumCulled=false;this.m.renderOrder=11;this.col=new THREE.Color(col);scene.add(this.m);this.scene=scene;this.on=false}
  push(v,w=1){this.pts.unshift({x:v.x,y:v.y,z:v.z,t:0,w});if(this.pts.length>this.n)this.pts.pop()}
  update(dt,cam){const P_=this.pts;for(const q of P_)q.t+=dt;if(!this.o.keep)while(P_.length&&P_[P_.length-1].t>this.life)P_.pop();
    const L=P_.length;this.m.visible=L>1;if(L<2)return;const hot=this.o.hot??2;
    for(let i=0;i<this.n;i++){const q=P_[Math.min(i,L-1)],a=P_[Math.max(0,Math.min(i,L-1)-1)],b=P_[Math.min(L-1,i+1)];
      _a.set(b.x-a.x,b.y-a.y,b.z-a.z);_b.set(cam.position.x-q.x,cam.position.y-q.y,cam.position.z-q.z);_a.cross(_b).normalize();
      const f=this.o.keep?1:clamp(1-q.t/this.life),e=this.o.keep?Math.min(1,i/3+.1,(L-1-i)/3+.1):f,w=this.w*q.w*e*.5*(i>=L?0:1),j=i*6,k=i*8;
      this.p[j]=q.x+_a.x*w;this.p[j+1]=q.y+_a.y*w;this.p[j+2]=q.z+_a.z*w;this.p[j+3]=q.x-_a.x*w;this.p[j+4]=q.y-_a.y*w;this.p[j+5]=q.z-_a.z*w;
      for(const d of[0,4]){this.c[k+d]=this.col.r*hot;this.c[k+d+1]=this.col.g*hot;this.c[k+d+2]=this.col.b*hot;this.c[k+d+3]=f*(this.o.a??.9)}}
    this.g.attributes.position.needsUpdate=this.g.attributes.color.needsUpdate=true}
  clear(){this.pts.length=0;this.m.visible=false}
  dispose(){this.scene.remove(this.m);this.g.dispose();this.m.material.dispose()}
}
const _a=V(),_b=V();
const wordTex={};
function wordT(w,c1,c2){const k=w+c1;return wordTex[k]??=canvasTex(512,256,(g,W,H)=>{g.translate(W/2,H/2);
  g.fillStyle=c2;g.strokeStyle='#14101f';g.lineWidth=10;g.lineJoin='round';g.beginPath();for(let i=0;i<32;i++){const a=i/32*PI*2,r=i&1?.66:.93+((i*37)%7)*.01;g.lineTo(Math.cos(a)*r*245,Math.sin(a)*r*118)}g.closePath();g.fill();g.stroke();
  g.rotate(-.07);let px=112;g.font=`${px}px Bangers,"Arial Black",sans-serif`;const mw=g.measureText(w).width;if(mw>330){px*=330/mw;g.font=`${px}px Bangers,"Arial Black",sans-serif`}g.textAlign='center';g.textBaseline='middle';g.lineWidth=18;g.strokeText(w,0,4);g.fillStyle=c1;g.fillText(w,0,4)})}
export class FX{
  constructor(scene){this.scene=scene;this.N=new Pool(scene,420,false);this.A=new Pool(scene,700,true);this.k=1;this.time=0;
    this.words=[];for(let i=0;i<5;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false}));s.visible=false;s.renderOrder=20;s.t=9;scene.add(s);this.words.push(s)}this.wi=0;
    const rg=new THREE.RingGeometry(.82,1,48);this.rings=[];for(let i=0;i<8;i++){const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.visible=false;m.renderOrder=11;m.t=9;scene.add(m);this.rings.push(m)}this.ri=0;
    this.ribs=[];
    const st=canvasTex(128,128,(g)=>{g.translate(64,64);const q=g.createRadialGradient(0,0,2,0,0,60);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(.6,'rgba(0,0,0,.35)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(-64,-64,128,128)});this.blobT=st;
  }
  blob(r=.5){const m=new THREE.Mesh(P.plane(r*2,r*2),new THREE.MeshBasicMaterial({map:this.blobT,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.012;m.renderOrder=1;this.scene.add(m);return m}
  word(w,pos,c1='#ffe14a',c2='#e8352e',sc=1){const s=this.words[this.wi=(this.wi+1)%5];s.material.map=wordT(w,c1,c2);s.material.needsUpdate=true;s.position.copy(pos);s.t=0;s.sc=sc;s.visible=true;s.material.rotation=rnd(-.25,.25)}
  ring(pos,col=0xffffff,r0=.2,r1=2,l=.35,rot,a=1){const m=this.rings[this.ri=(this.ri+1)%8];m.position.copy(pos);m.material.color.set(col).multiplyScalar(1.6);if(rot)m.rotation.set(...rot);else m.userData.face=1;m.userData.face=rot?0:1;Object.assign(m,{t:0,r0,r1,l,al:a});m.visible=true;return m}
  rib(...a){const r=new Ribbon(this.scene,...a);this.ribs.push(r);return r}
  unrib(r){const i=this.ribs.indexOf(r);if(i>=0)this.ribs.splice(i,1);r.dispose()}
  cnt(n){return Math.max(1,Math.round(n*this.k))}
  // --- fertige Rezepte ---
  hit(p,big,col=0xffe14a){for(let i=0;i<this.cnt(big?16:8);i++){const a=rnd(PI*2),b=rnd(-.5,1),v=rnd(3,big?10:6);this.A.spawn({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*v,vy:b*v,vz:Math.sin(a)*v,drag:5,l:rnd(.18,.4),s0:big?.16:.1,s1:.01,c:col,b:2.4,ty:4})}
    for(let i=0;i<this.cnt(big?6:2);i++){const a=rnd(PI*2),v=rnd(2,5);this.N.spawn({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*v,vy:rnd(1,4),vz:Math.sin(a)*v,g:9,l:rnd(.35,.6),s0:big?.17:.1,s1:.05,c:pick([0xffe14a,0xffffff,0xff8a2b]),ty:1,vr:rnd(-9,9)})}
    this.A.spawn({...p3(p),l:.1,s0:big?1.3:.7,s1:big?1.7:.9,c:0xffffff,b:1.4,ty:0});this.ring(p,0xffffff,.1,big?1.5:.7,big?.28:.18)}
  dust(p,n=5,sp=2,c=0xf3e3c8,s=.2){for(let i=0;i<this.cnt(n);i++){const a=rnd(PI*2),v=rnd(.4,1)*sp;this.N.spawn({x:p.x+Math.cos(a)*.1,y:(p.y||0)+.1,z:p.z+Math.sin(a)*.1,vx:Math.cos(a)*v,vy:rnd(.3,1.3),vz:Math.sin(a)*v,drag:3.5,l:rnd(.3,.6),s0:s*rnd(.6,1.2),s1:.02,c,ty:2,ease:0})}}
  papers(p,n=10,v=4){for(let i=0;i<this.cnt(n);i++)this.N.spawn({x:p.x+rnd(-.4,.4),y:p.y+rnd(.3),z:p.z+rnd(-.4,.4),vx:rnd(-v,v),vy:rnd(1,v*1.2),vz:rnd(-v,v),g:3.2,drag:1.6,l:rnd(1.2,2.4),s0:rnd(.09,.16),s1:.1,c:pick([0xffffff,0xfff4c8,0xdff1ff]),ty:5,vr:rnd(-7,7)})}
  sparks(p,n,c,v=6,g=6,s=.1){for(let i=0;i<this.cnt(n);i++){const a=rnd(PI*2),b=rnd(-1,1),w=rnd(.3,1)*v,q=Math.sqrt(1-b*b);this.A.spawn({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*q*w,vy:b*w,vz:Math.sin(a)*q*w,g,drag:2,l:rnd(.25,.7),s0:s,s1:.01,c,b:2.4,ty:4})}}
  glow(p,c,s0,s1,l,b=1.5){this.A.spawn({...p3(p),c,s0,s1,l,b,ty:0})}
  drops(p,n,c,v=5,s=.14,up=1){for(let i=0;i<this.cnt(n);i++){const a=rnd(PI*2),w=rnd(.3,1)*v;this.N.spawn({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*w,vy:rnd(.3,1.2)*v*up,vz:Math.sin(a)*w,g:13,l:rnd(.5,1.1),s0:s*rnd(.5,1.3),s1:.03,c,ty:7,fl:1})}}
  update(dt,cam){this.time+=dt;this.N.update(dt);this.A.update(dt);
    for(const s of this.words){if(!s.visible)continue;s.t+=dt;const k=s.t<.09?lerp(.3,1.25,s.t/.09):s.t<.15?lerp(1.25,1,(s.t-.09)/.06):1;const q=s.sc*k*(cam.userData.ws??1);s.scale.set(1.5*q,.75*q,1);s.position.y+=dt*.35;s.material.opacity=clamp((.62-s.t)/.12);if(s.t>.62)s.visible=false}
    for(const m of this.rings){if(!m.visible)continue;m.t+=dt;const u=m.t/m.l;if(u>=1){m.visible=false;continue}const e=1-Math.pow(1-u,3);m.scale.setScalar(lerp(m.r0,m.r1,e));m.material.opacity=(1-u)*m.al;if(m.userData.face)m.quaternion.copy(cam.quaternion)}
    for(const r of this.ribs)r.update(dt,cam)}
  clear(){this.N.clear();this.A.clear();for(const s of this.words)s.visible=false;for(const s of this.rings)s.visible=false;for(const r of this.ribs)r.clear()}
}
const p3=p=>({x:p.x,y:p.y,z:p.z});
// Sterne, die ueber dem Kopf kreisen
export class Stars{constructor(scene){this.g=new THREE.Group();const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*PI*2+PI/2,r=i&1?.055:.125;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
    const ge=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1});this.s=[];for(let i=0;i<5;i++){const m=new GeoB().add(ge,i&1?0xffb82e:0xffe14a,M(0,0,-.015)).mesh({glow:.5,cast:false});this.g.add(m);this.s.push(m)}this.g.visible=false;scene.add(this.g);this.t=0}
  show(p){this.g.visible=true;this.g.position.copy(p)}hide(){this.g.visible=false}
  update(dt){if(!this.g.visible)return;this.t+=dt;this.s.forEach((m,i)=>{const a=this.t*3.4+i*PI*2/5;m.position.set(Math.cos(a)*.42,Math.sin(a*2)*.05,Math.sin(a)*.42);m.rotation.y=-a*1.5;m.scale.setScalar(.9+.2*Math.sin(a*3))})}}
