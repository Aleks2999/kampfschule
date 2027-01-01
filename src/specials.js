import {THREE,V,G,clamp,lerp,damp,rnd,ss,easeOut,easeIn,easeIO,back,PI,D2R,GeoB,P,M,toon,ink,canvasTex,pick} from './core.js';
import {CLIPS,GUARD,STAND,sample,Po} from './anim.js';
const g=o=>Po(o,GUARD),st=o=>Po(o,STAND);
const addM=(col,op=1,o={})=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,...o});
const COWER=g({hr:[20,0,0],ch:[20,0,0],hd:[-10,0,0],aL:[-110,-20,-4],eL:[-110,-20],aR:[-110,-20,-4],eR:[-110,-20],lL:[-40,0,-2],kL:66,lR:[-20,0,-2],kR:66});
const FLOAT=Po({hr:[-16,0,0],ch:[-18,0,0],hd:[-28,0,0],aL:[20,0,70],eL:[-20],aR:[20,0,70],eR:[-20],lL:[-16,0,16],kL:40,lR:[10,0,16],kR:50});
const PROUD=st({hr:[-4,0,0],ch:[-10,0,0],hd:[4,0,0],aL:[-10,0,30],eL:[-70,40],aR:[-10,0,30],eR:[-70,40],lL:[-4,0,14],lR:[4,0,14]});
// Opfer wird weggeschleudert (nach dem Einschlag)
function blown(c,t,t0,o={}){const u=t-t0,B=c.B;if(u<0)return;const vx=o.vx??5,vy=o.vy??5,x0=o.x??2.4,y0=o.y??0,X=Math.min(6.9,x0+vx*u);let y=Math.max(0,y0+vy*u-8*u*u);B.at(X,y,o.z??.4);B.p(y>0?CLIPS.fly:CLIPS.lie,20).face('ko');B.rx=y>0?-u*(o.spin??420):0;B.yaw=-90;if(y<=0&&!B.land){B.land=1;c.fx.dust(c.v(X,0,.4),12,4);c.s('fall');c.shake(.4)}}
export const SPECIALS={
// ================= 1 BLITZ =================
blitz:{dur:4.55,hit:3.36,make(c){const{A,B,fx,u}=c,Y=0xffd91a;
  const START=Po({hr:[62,0,0],ch:[14,0,0],hd:[-56,0,0],aL:[-88,0,10],eL:[0],aR:[-88,0,10],eR:[0],lL:[-118,0,4],kL:96,fL:10,lR:[-60,0,4],kR:86,fR:30});
  const SET=Po({hr:[84,0,0],ch:[6,0,0],hd:[-84,0,0],aL:[-92,0,10],eL:[0],aR:[-92,0,10],eR:[0],lL:[-122,0,4],kL:70,fL:10,lR:[-74,0,4],kR:44,fR:30});
  const RUN=Po({hr:[30,0,0],ch:[12,0,0],hd:[-26,0,0],aL:[60,0,14],eL:[-80],aR:[-60,0,14],eR:[-80],lL:[-76,0,2],kL:60,lR:[40,0,2],kR:50});
  const PUNCH=Po({hr:[40,-40,0],ch:[10,-40,0],hd:[-30,70,0],aL:[-120,0,4],eL:[0],aR:[30,0,20],eR:[-90],lL:[-60,0,2],kL:70,lR:[50,0,2],kR:20});
  A.p(START,999);B.p(GUARD,999);c.dark(.9,0x120c3a);c.s('charge',1);
  c.orbit(0,1.35,c.hd(A,.02),2.3,1.5,138,74,.3,.62,40,34,'o',6,1.15);
  c.orbit(1.35,2.72,[2.4,1.3,.4],5.4,4.5,-40,58,1.0,2.5,46,42,'l',-4,1.25);
  c.shot(2.72,3.2,[3.5,1.75,1.15],[3.2,1.6,1.0],[-4.9,.95,.4],[-4.9,.75,.4],30,15,'io',0,0,1);
  c.shot(3.2,3.34,[4.6,1.0,2.9],[4.2,.9,2.5],[1.6,1.2,.4],[2,1.25,.4],50,44,'l',-8,-8,1.2);
  c.shot(3.34,4.6,[.6,.5,4.3],[-1.9,.9,4.5],[1.9,1.35,.3],[2.4,1.1,.2],50,54,'io',6,2,1.55);
  const arcs=[0,1,2,3].map(()=>c.rib(10,0xfff3a0,.05,{keep:1,hot:3}));
  const web=c.rib(60,Y,.42,{life:.95,hot:2.2,a:.85}),core=c.rib(60,0xffffff,.13,{life:.8,hot:3});
  // Ueberschall-Kegel
  const cone=c.add(new THREE.Mesh(new THREE.ConeGeometry(1.5,2.6,28,1,true),addM(0xfff6c0,.0)));cone.rotation.z=-PI/2*c.dir;cone.renderOrder=11;c.soft=[cone];
  c.at(.42,()=>{c.title();A.p(SET,20);A.face('smug')});
  c.at(.9,()=>c.s('rise',1.4));
  c.at(1.35,()=>{fx.dust(c.v(-2.4,0,.4),14,5);fx.ring(c.v(-2.4,.7,.4),Y,.3,3,.4,[0,PI/2,0]);c.s('bigwhoosh');B.face('scared').p(COWER,10)});
  const N=7,T0=1.42,TP=.18,pass=[];for(let i=0;i<N;i++){const a=(i*154+20)*D2R;pass.push([2.4+Math.cos(a)*4.4,.4+Math.sin(a)*3.6,2.4-Math.cos(a)*4.4,.4-Math.sin(a)*3.6])}
  for(let i=0;i<N;i++)c.at(T0+(i+.5)*TP,()=>{const p=V(B.g.position.x,B.y+1.2,B.g.position.z);fx.hit(p,i%2,Y);fx.sparks(p,12,Y,9);c.s('light');c.s('zap');c.shake(.45);B.fl=1;B.p(i&1?CLIPS.hit1:CLIPS.hit2,60).face('hurt');B.yaw+=140;u.flashA.value=.05});
  c.at(T0+N*TP,()=>{c.s('slowmo');A.vis=false});
  c.at(2.72,()=>{A.vis=true;fx.clear();A.at(-4.9,0,.4).p(SET,999).face('angry').snap();A.yaw=90;B.p(FLOAT,12);c.s('charge',2)});
  c.at(3.18,()=>c.s('bigwhoosh'));
  c.at(3.36,()=>{c.impact(c.v(2.2,1.5,.4),{pw:1.8});web.clear();core.clear()});
  return(t,dt)=>{
    B.fl=damp(B.fl,0,18,dt);A.fl=0;
    if(t<1.35){const q=c.v(-2.3,.7,.4);c.light(q,Y,.5+t*.9+rnd(.5),4);A.jit=t>.5?.008:0;
      arcs.forEach((r,i)=>{r.pts.length=0;const a=rnd(6),h=rnd(.1,1.1);for(let k=0;k<9;k++)r.push(V(q.x+Math.cos(a+k*.35)*(.55+rnd(.22)),h+k*.07*rnd(-1,1.6),q.z+Math.sin(a+k*.35)*(.55+rnd(.22))),rnd(.5,1.6))});
      if(rnd()<.6)fx.A.spawn({x:q.x+rnd(-1,1),y:.05,z:q.z+rnd(-1,1),vy:rnd(1,4),l:.5,s0:.09,s1:.01,c:Y,b:2.5,ty:4})}
    else arcs.forEach(r=>r.clear());
    if(t>=1.35&&t<T0+N*TP){const i=clamp((t-T0)/TP,0,N-.001)|0,f=clamp((t-T0)/TP-i),q=pass[i];B.at(2.4,ss(1.5,2.6,t)*.75);
      const n=5;for(let k=n;k>0;k--){const ff=Math.max(0,f-k/n*Math.min(f,dt/TP));if(t>=T0){const p=c.v(lerp(q[0],q[2],ff),.9+.5*Math.sin(i*2.3),lerp(q[1],q[3],ff));web.push(p);core.push(p)}}
      A.p(RUN,999).at(lerp(q[0],q[2],f),.1,lerp(q[1],q[3],f)).lookAt(q[2],q[3]);A.fl=.55;A.flC=0xffe95a;c.light(c.v(A.x,1,A.z),Y,2.2,5);u.spd.value=.35;u.spdC.value.set(0xfff3a0);c.ts=.55}
    else if(t>=2.68&&t<3.36){c.ts=.4;u.spd.value=t>3.15?.95:0;c.dark(.97);B.at(2.4,.8);B.rz=Math.sin(t*5)*6;
      const p=c.v(A.x,.8,A.z);c.light(p,Y,1.6+rnd(1.4),5);
      if(t<3.18){fx.sparks(p,2,Y,5);A.jit=.02}else{const k=easeIn((t-3.18)/.17);A.at(lerp(-4.9,1.35,k),.25,.4).p(PUNCH,60);A.jit=0;web.push(c.v(A.x,1.1,.4),1.6);core.push(c.v(A.x,1.1,.4),2);cone.position.copy(c.v(A.x+.2,1.1,.4));cone.material.opacity=.5;u.ab.value=.02}}
    else if(t>=3.36){c.ts=lerp(.25,1,ss(3.4,4.2,t));c.dark(.25,undefined,3);cone.material.opacity=Math.max(0,.5-(t-3.36)*2);cone.scale.setScalar(1+(t-3.36)*5);u.spd.value=damp(u.spd.value,0,6,dt);u.ab.value=damp(u.ab.value,0,5,dt);B.rz=0;blown(c,t,3.36,{vx:4.2,y:.8,vy:4.2});
      const k=easeOut((t-3.36)/.6);A.at(lerp(1.35,-.4,k),0,lerp(.4,1.5,k));A.yaw=lerp(90,80,k);if(t<3.9){A.p(Po({hr:[10,-40,0],ch:[14,0,0],hd:[-10,40,0],aL:[-40,0,50],eL:[-20],aR:[20,0,50],eR:[-60],lL:[-60,0,16],kL:40,lR:[20,0,20],kR:70}),14).face('angry');if(rnd()<.5)fx.dust(c.v(A.x,0,A.z),2,1.6)}else A.p(PROUD,9).face('smug');c.light(c.v(2.6,1.4,.4),Y,Math.max(0,2.5-(t-3.36)*3),6)}
  }}},
// ================= 2 TOXI =================
toxi:{dur:4.75,hit:3.6,make(c){const{A,B,fx,u}=c,K=0x6dff2a,K2=0xff4fc0;
  const flask=(col)=>{const b=new GeoB();b.add(P.sph(.13,14,10),col,M(0,0,0)).add(P.cyl(.045,.05,.16,10),col,M(0,.15,0)).add(P.tor(.055,.016,6,14),0xffffff,M(0,.235,0,90,0,0));const m=b.mesh({glow:.85,cast:false});return m};
  const f1=flask(K),f2=flask(K2),big=flask(K);big.scale.setScalar(.01);for(const f of[f1,f2,big])c.add(f);
  const P1=st({hr:[0,0,0],ch:[-6,0,0],hd:[6,0,0],aL:[-62,0,52],eL:[-70],aR:[-62,0,52],eR:[-70],lL:[-4,0,12],lR:[4,0,12]});
  const P2=st({ch:[-8,0,0],hd:[-14,0,0],aL:[-148,0,14],eL:[-34],aR:[-148,0,14],eR:[-34],lL:[-4,0,12],lR:[4,0,12]});
  const P3=st({hr:[30,0,0],ch:[34,0,0],hd:[-40,0,0],aL:[-60,0,6],eL:[-4],aR:[-60,0,6],eR:[-4],lL:[-60,0,16],kL:60,lR:[-10,0,16],kR:50});
  const LAUGH=st({hr:[-6,0,0],ch:[-20,0,0],hd:[-24,0,0],aL:[20,0,40],eL:[-100,40],aR:[20,0,40],eR:[-100,40],lL:[-4,0,14],lR:[4,0,14]});
  A.p(P1,999);A.face('smug');B.p(GUARD,999);c.dark(.9,0x0a1c2c);
  // Schleim-Oberflaeche
  const NX=64,NZ=30,W=15.6,D=10.6,geo=new THREE.PlaneGeometry(W,D,NX,NZ);geo.rotateX(-PI/2);{const n=geo.attributes.position.count,cc=new Float32Array(n*3);geo.setAttribute('color',new THREE.BufferAttribute(cc,3))}
  const sm=toon({rim:0x2f6a10,rimA:.3,keep:1,side:THREE.DoubleSide}),slime=c.add(new THREE.Mesh(geo,sm));slime.position.z=0;slime.visible=false;slime.frustumCulled=false;
  const H=new Float32Array((NX+1)*(NZ+1)),dk=new THREE.Color(0x2fae12),li=new THREE.Color(0xb6ff3c);
  const bub=c.add(new THREE.Mesh(new THREE.SphereGeometry(1.15,26,18),toon({vc:1,rim:0xffffff,rimA:1.1,transparent:true})));{const n=bub.geometry.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=.35;a[i*3+1]=1;a[i*3+2]=.1}bub.geometry.setAttribute('color',new THREE.BufferAttribute(a,3))}bub.material.opacity=.42;bub.visible=false;bub.renderOrder=9;
  c.orbit(0,1.5,[-2.4,1.5,.4],3.0,1.9,20,112,1.05,1.75,40,34,'io',-5,1.1);
  c.shot(1.5,1.92,[-.7,.45,2.6],[-.6,.4,2.3],[-2.2,1.5,.4],[-2.1,1.0,.4],50,44,'o',7,7,1.15);
  c.shot(1.92,2.74,[5.2,1.0,2.9],[7.2,2.0,3.4],[-1.5,1.5,.2],[1.6,1.4,.2],58,52,'io',-5,3,1.0);c.shot(2.74,3.02,[2.6,2.5,4.9],[1.9,2.3,4.9],[2.0,1.2,.4],[2.4,1.4,.4],52,48,'l',4,0,1.1);
  c.shot(3.02,3.62,[.2,1.0,4.9],[.6,1.7,4.0],[2.4,1.9,.4],[2.4,2.5,.4],46,34,'o',-3,-6,1.1);
  c.shot(3.58,4.8,[.4,1.5,5.0],[-3.0,1.5,4.3],[.9,1.75,.3],[.2,1.3,.3],56,52,'io',-4,1,1.5);
  c.s('bubble');c.at(.2,()=>c.s('bubble'));c.at(.5,()=>{c.s('glass');A.p(P2,16)});
  c.at(.72,()=>{const p=mid();fx.ring(p,K,.1,1.6,.35);fx.ring(p,K2,.1,1.1,.3);fx.sparks(p,26,K,6);fx.sparks(p,16,K2,5);c.s('rise',1);u.flashA.value=.3;big.visible=true;f1.visible=f2.visible=false;A.face('happy');c.shake(.4)});
  c.at(.84,()=>c.title({rot:-.05}));
  c.at(1.5,()=>{A.p(Po({hp:[0,.1,0],hr:[-10,0,0],ch:[-24,0,0],hd:[10,0,0],aL:[-190,0,10],eL:[-30],aR:[-190,0,10],eR:[-30],lL:[-10,0,8],kL:30,lR:[10,0,8],kR:30},STAND),22).face('angry')});
  c.at(1.72,()=>{A.p(P3,40);});
  c.at(1.84,()=>{big.visible=false;const p=c.v(-1.5,.2,.5);c.s('glass');c.s('boom');c.s('slosh');c.shake(.8);slime.visible=true;fx.drops(p,34,K,8,.24,1.3);fx.ring(V(p.x,.05,p.z),K,.2,4,.5,[-PI/2,0,0]);fx.glow(p,K,3,1,.5,1.5);B.p(COWER,8)});
  c.at(2.3,()=>c.s('slosh'));
  c.at(2.86,()=>{B.p(FLOAT,10).face('scared');c.s('slosh');u.slime.value=0});
  c.at(3.02,()=>{bub.visible=true;c.s('slowmo');c.s('bubble');A.p(LAUGH,10).face('happy')});
  c.at(3.34,()=>c.s('charge',2));
  c.at(3.6,()=>{const p=c.v(2.4,2.5,.4);bub.visible=false;c.impact(p,{props:true,pw:1.3});fx.drops(p,60,K,9,.3,.9);u.slime.value=1;c.s('slosh')});
  const mid=()=>A.w('handL').add(A.w('handR')).multiplyScalar(.5);
  const wave=(t)=>{const fr=lerp(-4.2,10.5,ss(1.84,3.5,t)*.96),amp=2.5*ss(1.84,2.2,t)*(1-ss(3.0,3.5,t)),fl=.55*ss(2.0,3.0,t)*(1-ss(3.75,4.7,t))-.02,pos=geo.attributes.position,col=geo.attributes.color,nor=geo.attributes.normal,NN=NX+1;
    for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const k=j*NN+i,x0=(i/NX-.5)*W,z=(j/NZ-.5)*D,x=x0*c.dir,bend=z*z*.045,d=x-fr+bend+Math.sin(z*1.7+t*3)*.22;
      const cr=d>0?Math.exp(-d*d*3.2):Math.exp(-d*d*.28),beh=d<0?1:Math.exp(-d*d*5);
      let h=amp*(1-.75*ss(1.2,3.4,z))*cr*(.9+.16*Math.sin(z*2.3+t*6))+fl*beh+beh*.07*Math.sin(x*2.6+t*7)*Math.sin(z*2.9-t*5);if(beh<.02)h=-.06;H[k]=h;
      const curl=amp*Math.max(0,cr-.45)*1.05*(d<.3?1:.4);pos.setXYZ(k,x0+curl*c.dir,h,z);const q=clamp(cr*amp*.42+ (Math.sin(x*3+t*4)*Math.sin(z*3.4+t*3)>.72?.5:0));col.setXYZ(k,lerp(dk.r,li.r,q),lerp(dk.g,li.g,q),lerp(dk.b,li.b,q))}
    for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const k=j*NN+i,hx=H[j*NN+Math.min(NX,i+1)]-H[j*NN+Math.max(0,i-1)],hz=H[Math.min(NZ,j+1)*NN+i]-H[Math.max(0,j-1)*NN+i];let nx=-hx/(2*W/NX),nz=-hz/(2*D/NZ);const l=1/Math.hypot(nx,1,nz);nor.setXYZ(k,nx*l,l,nz*l)}
    pos.needsUpdate=col.needsUpdate=nor.needsUpdate=true;return fr};
  return(t,dt)=>{
    c.ts=t<1.5?.8:t<3?1:t<3.6?.35:.8;
    if(t<1.84){f1.position.copy(A.w('handL')).add(V(0,.12,0));f2.position.copy(A.w('handR')).add(V(0,.12,0));const m=mid();
      if(t>.5&&t<.72){const k=ss(.5,.72,t);m.y+=.15;f1.position.lerp(m,k*.8);f2.position.lerp(m,k*.8)}
      if(t>=.72){m.y+=.22;big.position.copy(m);big.scale.setScalar(back((t-.72)/.3)*1.9+Math.sin(t*40)*.04);big.rotation.z=Math.sin(t*22)*.12}
      const gl=t>.72?2.2+Math.sin(t*30)*.5:.7;c.light(m,t>.72?K:(Math.sin(t*12)>0?K:K2),gl,4.5);
      if(rnd()<(t>.72?.8:.3))fx.N.spawn({x:m.x+rnd(-.25,.25),y:m.y+.2,z:m.z+rnd(-.25,.25),vy:rnd(.6,1.8),vx:rnd(-.3,.3),l:rnd(.5,.9),s0:.03,s1:rnd(.08,.15),c:rnd()<.3?K2:K,ty:7});
      if(t>1.72){const k=(t-1.72)/.12;big.position.lerp(c.v(-1.5,.2,.5),k)}}
    else{const fr=wave(t);c.light(c.v(Math.min(fr,2.4),1.6,.6),K,t<2.8?.95:t<3.6?.45:Math.max(0,1.1-(t-3.6)*1.2),7);
      if(t<3)for(let i=0;i<2;i++)fx.drops(c.v(fr+.4,2.1,rnd(-4,4)),1,0x8cff3a,3,.2,.9);
      if(rnd()<.4)fx.N.spawn({x:rnd(-6,6),y:Math.max(.1,.5*ss(2,3,t)),z:rnd(-3,3),vy:.4,l:.5,s0:.04,s1:.2,c:0xa8ff4a,ty:7});
      A.y=ss(1.9,2.2,t)*(1-ss(4.1,4.7,t))*.42;
      if(t<2.86){B.y=0;if(t>2.72)B.fl=.0}
      else if(t<3.6){const k=ss(2.86,3.5,t);B.at(2.4,k*1.45,.4);B.rz=Math.sin(t*3)*14;B.fl=.28;B.flC=K;bub.position.copy(c.v(2.4,B.y+1.05,.4));const q=1+Math.sin(t*16)*.05,e=t>3.34?1+(t-3.34)*1.2+Math.sin(t*90)*.03:1;bub.scale.set(q*e,(2-q)*e,q*e);u.wob.value=.6}
      else{u.wob.value=damp(u.wob.value,0,4,dt);u.slime.value=Math.max(0,1-(t-3.75)*.9);c.dark(.3,undefined,2.5);B.rz=0;B.fl=.3;B.flC=K;blown(c,t,3.6,{vx:3.0,y:1.45,vy:2.5,spin:300});A.p(LAUGH,10).face('happy');A.yaw=70;A.an.cur[9]+=Math.sin(t*22)*3}}
  }}},
};
export {g,st,addM,COWER,FLOAT,PROUD,blown};
