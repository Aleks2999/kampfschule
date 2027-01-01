import {THREE,V,G,clamp,lerp,damp,rnd,ss,easeOut,easeIn,easeIO,back,PI,D2R,GeoB,P,M,toon,ink,canvasTex,pick} from './core.js';
import {CLIPS,GUARD,STAND,sample,Po,Anim} from './anim.js';
import {g,st,addM,COWER,FLOAT,PROUD,blown} from './specials.js';
import {Char} from './chars.js';
import {boardGeo} from './defs2.js';
const Q=new THREE.Quaternion(),VV=V(),SS=V(),MM=new THREE.Matrix4(),UP=V(0,1,0),CC=new THREE.Color();
const LOOKUP=st({hr:[-4,0,0],ch:[-14,0,0],hd:[-44,0,0],aL:[-20,0,40],eL:[-60],aR:[-20,0,40],eR:[-60],lL:[-10,0,12],kL:26,lR:[-10,0,12],kR:26});
export const SP3={
// ================= 6 TUSCHE =================
tusche:{dur:4.9,hit:3.72,make(c){const{A,B,fx,u}=c,K=0x19e0cc,R=0xff3a2e,GO=0xffc21e;
  // Pinsel in der Hand
  const bb=new GeoB();bb.add(P.cyl(.03,.036,1.15,10),0xe9a558,M(0,.25,0)).add(P.cyl(.06,.05,.14,12),0xd8dbe8,M(0,.88,0)).add(P.cone(.11,.36,12),0x0c0a16,M(0,1.12,0));const br=c.add(bb.mesh({}));
  // Drachenbahn
  const pts=[[-1.5,1.3,1.0],[-1.7,2.5,.9],[-.7,2.9,.3],[-.1,1.7,-.3],[.7,1.5,-.2],[1.2,2.6,.1],[2.1,3.3,.3]];for(let i=0;i<=9;i++){const a=(160-i*72)*D2R;pts.push([2.4+Math.cos(a)*(1.75-i*.03),2.5-Math.sin(i/9*PI)*1.5+i*.06,.4+Math.sin(a)*1.6])}pts.push([1.3,3.7,1.3],[1.9,3.0,.8],[2.4,1.1,.4],[3.1,.9,-.3],[4.4,2.0,-.9],[5.4,3.3,0],[4.6,4.1,1.4],[2.5,3.9,1.2],[0,3.9,.2],[-2,3.4,-1]);
  const cur=new THREE.CatmullRomCurve3(pts.map(p=>c.v(...p)),false,'centripetal');cur.arcLengthDivisions=500;const L=cur.getLength(),uAt=(x,y,z)=>{let b=0,d=1e9;const q=c.v(x,y,z);for(let i=0;i<=600;i++){const e=cur.getPointAt(i/600).distanceTo(q);if(e<d){d=e;b=i/600}}return b*L};
  const s1=uAt(2.1,3.3,.3),s2=uAt(1.3,3.7,1.3),s3=uAt(2.4,1.1,.4),BL=Math.min(5.4,s1-.1),N=30;
  const sg=new GeoB();sg.add(P.sph(.25,14,10),0xe8352e).add(P.sph(.2,12,8),0xffe9b0,M(0,-.085,0)).add(P.cone(.09,.3,6),GO,M(0,.28,-.04,-24,0,0));const sgg=sg.build();
  const im=[new THREE.InstancedMesh(sgg,toon({glow:.12,rim:K}),N),new THREE.InstancedMesh(sgg,ink(1.3),N)];for(const m of im){m.frustumCulled=false;m.castShadow=true;c.add(m);m.visible=false}
  const hb=new GeoB();hb.add(P.sph(.36,18,14),0xe8352e,M(0,0,0,0,0,0)).add(P.box(.4,.2,.5,.08),0xe8352e,M(0,.0,.42)).add(P.box(.36,.09,.44,.04),0xffe9b0,M(0,-.22,.36,22,0,0)).add(P.sph(.1,10,8),GO,M(.11,.1,.66)).add(P.sph(.1,10,8),GO,M(-.11,.1,.66));
  for(const s of[-1,1]){hb.add(P.sph(.12,12,10),0xffffff,M(s*.2,.24,.22)).add(P.sph(.06,8,6),0x0c0818,M(s*.215,.25,.325)).add(P.box(.2,.05,.08,.02),0x0c0818,M(s*.2,.36,.25,10,0,s*-24)).add(P.cone(.06,.55,7),GO,M(s*.17,.48,-.2,-42,0,s*-14)).add(P.cone(.035,.3,6),GO,M(s*.27,.52,-.25,-10,0,s*-50)).add(P.cap(.02,.5,6),GO,M(s*.36,-.02,.62,20,0,s*58));for(let k=0;k<3;k++)hb.add(P.cone(.13,.44,6),K,M(s*(.3+k*.02),.14-k*.17,-.24,-70,0,s*-(34+k*16))).add(P.cone(.03,.1,5),0xffffff,M(s*.12,-.13,.62-k*.14,180,0,0))}hb.add(P.cone(.15,.5,6),K,M(0,.36,-.3,-58,0,0));
  const hg=hb.build(),hd=c.add(new THREE.Group());const hm=new THREE.Mesh(hg,toon({glow:.12,rim:K})),hi=new THREE.Mesh(hg,ink(1.3));hd.add(hm,hi);hd.visible=false;
  const blk=new THREE.MeshBasicMaterial({color:0x0c0a16}),mats=[im[0].material,hm.material];let black=true;const setB=b=>{black=b;im[0].material=b?blk:mats[0];hm.material=b?blk:mats[1]};setB(true);
  const stroke=c.rib(150,0x0c0a16,.24,{keep:1,solid:1,hot:1,a:1});const trail=c.rib(40,K,.3,{life:.5,hot:1.6,a:.6});
  const body=(h,len,wig)=>{for(let i=0;i<N;i++){const f=i/(N-1),s=clamp((h-.3-f*len)/L,0,1),p=cur.getPointAt(s),tg=cur.getTangentAt(s),vis=h-.3-f*len>0.02;Q.setFromRotationMatrix(MM.lookAt(tg,VV.set(0,0,0),UP));const k=vis?(Math.sin(clamp(f*1.05+.16)*PI)**.6)*(1-f*.35):0.0001;p.y+=Math.sin(f*9-c.t*10)*wig;MM.compose(p,Q,SS.set(k,k,k*1.05));im[0].setMatrixAt(i,MM);im[1].setMatrixAt(i,MM)}for(const m of im)m.instanceMatrix.needsUpdate=true;const p=cur.getPointAt(clamp(h/L)),tg=cur.getTangentAt(clamp(h/L));hd.position.copy(p);hd.quaternion.setFromRotationMatrix(MM.lookAt(tg,VV.set(0,0,0),UP));return p};
  const H0=st({hr:[0,0,0],ch:[6,0,0],hd:[10,0,0],aL:[-20,0,24],eL:[-60,30],aR:[-60,-40,10],eR:[-80],lL:[-4,0,12],lR:[4,0,12]});
  const SW=a=>st({hr:[0,Math.cos(a)*-26,0],ch:[-Math.sin(a)*12-4,Math.cos(a)*-20,0],hd:[-Math.sin(a)*14-6,Math.cos(a)*30,0],aL:[30,0,60],eL:[-20],aR:[-100-Math.sin(a)*60,Math.cos(a)*-40,10],eR:[-6],lL:[-20,0,16],kL:30,lR:[14,0,16],kR:16});
  const CALL=st({hr:[4,-24,0],ch:[10,-20,0],hd:[-10,40,0],aL:[24,0,60],eL:[-40],aR:[-96,0,0],eR:[0],lL:[-40,0,10],kL:46,lR:[26,0,10],kR:16});
  A.p(H0,999).face('smug');B.p(GUARD,999).face('neutral');c.dark(0,0x0a1c2c);
  c.orbit(0,.75,c.hd(A,-.05),2.3,1.8,62,96,1.5,1.5,42,36,'o',4,1.15);
  c.shot(.75,2.02,[-.4,1.7,5.0],[.5,2.0,5.4],[-1.2,1.9,.3],[.3,2.0,.2],50,56,'io',-4,2,1.2);
  c.shot(2.02,2.42,t=>{const p=cur.getPointAt(s1/L),q=cur.getTangentAt(s1/L);return[c.X(p.x+q.x*2.3),p.y-.15,p.z+q.z*2.3+.9]},t=>{const p=cur.getPointAt(s1/L),q=cur.getTangentAt(s1/L);return[c.X(p.x+q.x*1.9),p.y-.25,p.z+q.z*1.9+.7]},[2.1,3.2,.3],[2.1,3.25,.3],52,46,'io',8,2,1.25);
  c.shot(2.42,3.36,[1.0,.5,5.5],[3.6,.9,4.9],[2.2,1.9,.3],[2.3,2.0,.4],54,56,'io',-6,6,1.1);
  c.shot(3.36,3.72,[4.6,.5,2.8],[4.4,.6,2.6],[1.7,2.4,.6],[2.2,1.4,.4],66,58,'i',-10,-4,1.1);
  c.shot(3.72,5,[-.2,1.0,5.0],[-.3,1.3,5.7],[1.9,1.5,.3],[.5,1.4,.3],54,56,'io',3,0,1.6);
  c.at(.5,()=>{c.s('brush');A.p(SW(-1.2),12)});c.at(.82,()=>c.title({rot:-.04,y:-.62}));for(const t of[.8,1.15,1.5,1.8])c.at(t,()=>c.s('brush',1+t*.2));
  c.at(1.95,()=>{A.p(CALL,18).face('happy');im.forEach(m=>m.visible=true);hd.visible=true;stroke.clear();c.s('brush',1.6)});
  c.at(2.22,()=>{setB(false);u.flashA.value=.4;c.s('roar');c.shake(.6);const p=hd.position.clone();for(const q of[K,GO,0xff4fc0,0xffffff])fx.drops(p,8,q,6,.11);fx.ring(p,K,.2,4,.5);B.face('scared').p(COWER,9)});
  c.at(3.3,()=>{c.s('roar',1.2);B.p(LOOKUP,12)});c.at(3.5,()=>c.s('bigwhoosh'));
  c.at(3.72,()=>{c.impact(c.v(2.4,1.0,.4),{pw:1.5});for(const q of[K,GO,0xff4fc0,0xe8352e,0x2b2350])fx.drops(c.v(2.4,.9,.4),22,q,8,.2)});
  const SP=[];for(let i=0;i<9;i++){const q=c.add(new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:[K,GO,0xff4fc0,0xe8352e][i%4],transparent:true,opacity:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})));q.rotation.x=-PI/2;const a=rnd(6.3),r=i?rnd(.5,2.3):0;q.position.copy(c.v(2.4+Math.cos(a)*r,.014+i*.0015,.4+Math.sin(a)*r));q.userData.s=i?rnd(.14,.5):.95;q.visible=false;SP.push(q)}
  const tip=V();
  return(t,dt)=>{
    u.paper.value=ss(.3,.75,t)*(1-ss(2.2,2.34,t))+(t>3.72&&t<3.9?0:0);
    if(t>2.2&&t<3.72)c.dark(.72,0x06222c,8);if(t>=3.72)c.dark(.2,undefined,3);
    const ht=A.w('handR');const k=ss(.55,1.95,t);
    if(t>.55&&t<1.95){const h=easeIO(k)*s1,n=Math.max(1,Math.round(h/L*220)),last=c.sn||0;for(let i=last+1;i<=n;i++){const p=cur.getPointAt(Math.min(1,i/220));stroke.push(p,.55+.9*Math.abs(Math.sin(i*.17))+(i<4?-.4:0))}c.sn=Math.max(last,n);tip.copy(cur.getPointAt(h/L));const d=tip.clone().sub(ht);const el=Math.atan2(d.y,Math.hypot(d.x,d.z));A.p(SW(el+Math.sin(t*9)*.25),18);if(rnd()<.7)fx.N.spawn({x:tip.x,y:tip.y,z:tip.z,vx:rnd(-.6,.6),vy:rnd(-.5,.8),vz:rnd(-.4,.4),g:6,l:.7,s0:rnd(.03,.08),s1:.02,c:0x0c0a16,ty:7});br.scale.y=clamp(d.length()/1.28,1,2.2);br.quaternion.setFromUnitVectors(UP,d.normalize())}
    else{br.scale.y=damp(br.scale.y,1,10,dt);const d=V(c.dir*(t>1.9&&t<4.1?1:.15),t>1.9&&t<4.1?.15:.85,t<1.9?.75:.2).normalize();br.quaternion.slerp(Q.setFromUnitVectors(UP,d),1-Math.exp(-14*dt))}
    br.position.copy(ht);
    if(t>1.9){let h;if(t<2.3)h=s1;else if(t<3.4)h=lerp(s1,s2,easeIO((t-2.3)/1.1)*.35+.65*(t-2.3)/1.1);else if(t<3.72)h=lerp(s2,s3,easeIn((t-3.4)/.32));else h=lerp(s3,L,Math.min(1,(t-3.72)/.95));const p=body(h,BL,t>2.25?.07:0);if(t>2.3&&t<4.6)trail.push(p.clone());
      if(t>2.25&&t<3.72){c.light(p,K,1.3,5);u.spd.value=t>3.4?.5:0;if(rnd()<.6)fx.drops(p,1,pick([K,GO,0xff4fc0]),2,.1)}
      if(t>4.25){const q=1-ss(4.3,4.75,t);if(q<=.01&&hd.visible){hd.visible=false;im.forEach(m=>m.visible=false)}hd.scale.setScalar(Math.max(.01,q));if(hd.visible)for(let i=0;i<3;i++)fx.drops(cur.getPointAt(clamp((h-rnd(BL))/L)),1,pick([K,GO,0xff4fc0,0xe8352e]),3,.14)}}
    if(t>2.25)setB(c.hold>0);if(t>2.3&&t<3.72){B.yaw=-90+Math.sin(t*7)*30}
    if(t>=3.72){u.spd.value=damp(u.spd.value,0,7,dt);SP.forEach((q,i)=>{q.visible=true;q.scale.setScalar(q.userData.s*back(clamp((t-3.74-i*.02)/.25)))});blown(c,t,3.72,{vx:.7,vy:3.4,y:.3,spin:300});c.light(c.v(2.4,1.2,.4),K,Math.max(0,2-(t-3.72)*3),6);if(t>4.1)A.p(PROUD,9).face('smug')}
  }}},
// ================= 7 OLLIE =================
ollie:{dur:4.9,hit:3.72,make(c){const{A,B,fx,u}=c,K=0xffa01e,K2=0x38c8ff,Y0=60;
  const b=new GeoB();boardGeo((q,col,x,y,z,a=0,e=0,f=0)=>b.add(q,col,M(x,y,z,a,e,f)),P);const bd=c.add(b.mesh({}));bd.scale.setScalar(1.45);
  // Weltall: eigener kleiner Himmel weit oben
  const sp=c.add(new THREE.Group());sp.position.set(0,Y0,0);sp.visible=false;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(26,32,20),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:canvasTex(1024,512,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#05031a');q.addColorStop(.5,'#1a1050');q.addColorStop(1,'#3a1a7a');x.fillStyle=q;x.fillRect(0,0,w,h);for(let i=0;i<14;i++){const a=rnd(w),d=rnd(h*.25,h*.75),r=rnd(50,140),e=x.createRadialGradient(a,d,0,a,d,r);e.addColorStop(0,pick(['#ff4fc055','#38c8ff44','#8f6bff66']));e.addColorStop(1,'#0000');x.fillStyle=e;x.fillRect(0,0,w,h)}for(let i=0;i<620;i++){x.fillStyle=pick(['#fff','#ffe9a8','#a8e8ff']);const r=rnd()<.06?rnd(1.6,2.8):rnd(.4,1.2);x.beginPath();x.arc(rnd(w),rnd(h),r,0,7);x.fill()}})}));sp.add(sky);
  const earth=new THREE.Mesh(new THREE.SphereGeometry(11,48,32),new THREE.MeshBasicMaterial({map:canvasTex(1024,512,(x,w,h)=>{x.fillStyle='#2a8fe8';x.fillRect(0,0,w,h);for(let i=0;i<30;i++){x.fillStyle=pick(['#46c85a','#3ab04e','#8ad45a']);const a=rnd(w),d=rnd(h*.1,h*.9);for(let k=0;k<7;k++){x.beginPath();x.ellipse(a+rnd(-60,60),d+rnd(-30,30),rnd(20,60),rnd(12,34),rnd(3),0,7);x.fill()}}for(let i=0;i<36;i++){x.fillStyle='#ffffffcc';const a=rnd(w),d=rnd(h);for(let k=0;k<5;k++){x.beginPath();x.ellipse(a+k*16-30,d+rnd(-5,5),rnd(14,30),rnd(5,10),0,0,7);x.fill()}}})}));earth.position.set(0,-13.6,-4);sp.add(earth);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(11.5,48,32),addM(0x58b8ff,.3,{side:THREE.BackSide}));halo.position.copy(earth.position);sp.add(halo);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(2.4,28,20),new THREE.MeshBasicMaterial({map:canvasTex(256,128,(x,w,h)=>{x.fillStyle='#ffe9b0';x.fillRect(0,0,w,h);for(let i=0;i<26;i++){x.fillStyle='#e8c878';x.beginPath();x.arc(rnd(w),rnd(h),rnd(3,12),0,7);x.fill()}})}));moon.position.copy(V(c.X(7),4.5,-12));sp.add(moon);
  // Loch in der Decke und Komet
  const hole=c.add(new THREE.Group()),hm=new THREE.Mesh(new THREE.CircleGeometry(.85,11),new THREE.MeshBasicMaterial({color:0x140c3a,side:THREE.DoubleSide})),hr=new THREE.Mesh(new THREE.RingGeometry(.8,1.02,11),new THREE.MeshBasicMaterial({color:0x6a5a4a,side:THREE.DoubleSide}));for(const q of[hm,hr]){q.rotation.x=PI/2;hole.add(q)}hr.position.y=-.01;hole.visible=false;
  const com=c.add(new THREE.Mesh(new THREE.ConeGeometry(.85,4.2,20,1,true),addM(0xff8a1e,.0)));const com2=c.add(new THREE.Mesh(new THREE.ConeGeometry(.5,2.9,16,1,true),addM(0xfff0a0,.0)));c.soft=[com,com2];
  const wheel=c.rib(40,K,.14,{life:.5,hot:2}),wh2=c.rib(40,K2,.14,{life:.5,hot:2});
  const RIDE=Po({hr:[18,62,0],ch:[10,10,0],hd:[-14,-66,0],aL:[-20,0,76],eL:[-20],aR:[-10,0,70],eR:[-30],lL:[-46,0,20],kL:62,lR:[-34,0,20],kR:60});
  const LOW=Po({hr:[40,62,0],ch:[20,10,0],hd:[-34,-66,0],aL:[-10,0,70],eL:[-30],aR:[10,0,60],eR:[-40],lL:[-84,0,20],kL:112,lR:[-70,0,20],kR:110});
  const OL=Po({hr:[6,62,0],ch:[-10,0,0],hd:[-30,-50,0],aL:[-150,0,30],eL:[-20],aR:[-130,0,40],eR:[-20],lL:[-30,0,16],kL:40,lR:[-8,0,16],kR:24});
  const GRAB=Po({hr:[30,62,0],ch:[36,0,0],hd:[-40,-50,0],aL:[-140,0,50],eL:[-10],aR:[-40,0,4],eR:[-10],lL:[-100,0,18],kL:116,lR:[-84,0,18],kR:112});
  A.p(RIDE,999).face('happy');B.p(GUARD,999).face('neutral');c.dark(.5,0x1a1040);
  c.shot(0,.95,[-1.6,.35,3.3],[-.9,.5,2.9],t=>[A.x,.85,A.z],t=>[A.x,1.0,A.z],56,44,'o',-8,3,1.15);
  c.shot(.95,1.4,[-.6,.25,1.7],[-.8,.2,1.5],[-1.6,1.2,.4],[-1.6,4.1,.4],66,74,'i',4,10,1);
  c.orbit(1.4,2.62,[-1.2,Y0+.75,0],5.4,3.5,-30,34,Y0-.6,Y0+.9,54,44,'o',-12,1.15);
  c.shot(2.62,3.12,t=>[A.x-.5,A.y+3.1,A.z+1.5],t=>[A.x-.3,A.y+2.5,A.z+1.1],t=>[A.x+.2,A.y-.8,A.z-.2],t=>[A.x+.2,A.y-1,A.z-.2],70,86,'i',14,-20,1);
  c.shot(3.12,3.5,[3.5,.5,2.3],[3.4,.45,2.1],[2.2,2.2,.4],[2.2,2.9,.4],66,74,'io',-8,0,1.05);
  c.shot(3.5,3.72,[-1.6,1.3,4.9],[-1.3,1.2,4.6],[1.9,2.2,.3],[2.1,1.2,.3],58,54,'l',0,4,1.3);
  c.shot(3.72,5,[.4,.6,4.7],[-.5,1.1,5.1],[2.2,1.2,.3],[1.6,1.1,.3],52,54,'io',5,0,1.5);
  for(const t of[.05,.35,.65])c.at(t,()=>c.s('scratch',.6));
  c.at(.82,()=>{A.p(LOW,16).face('angry');c.s('charge')});
  c.at(1.08,()=>{A.p(OL,30);c.s('block');c.s('bigwhoosh');fx.dust(c.v(-1.6,0,.4),12,4);fx.ring(c.v(-1.6,.08,.4),K,.2,2.4,.4,[-PI/2,0,0]);B.face('scared').p(LOOKUP,9)});
  c.at(1.3,()=>{hole.visible=true;hole.position.copy(c.v(-1.6,4.26,.4));c.s('clatter');c.s('desk');c.shake(.8);for(let i=0;i<26;i++)fx.N.spawn({x:c.X(-1.6)+rnd(-.7,.7),y:4.1,z:.4+rnd(-.7,.7),vx:rnd(-2,2),vy:rnd(-2,1),vz:rnd(-2,2),g:9,l:1.1,s0:rnd(.08,.24),s1:.08,c:pick([0xf3ead8,0xd8c8ae,0xa89878]),ty:3,vr:rnd(-8,8)})});
  c.at(1.4,()=>{sp.visible=true;u.flashA.value=.3;c.s('slowmo');A.p(GRAB,999).face('happy').snap();B.vis=false;fx.clear()});
  c.at(1.5,()=>c.title({rot:-.05,y:-.68}));
  c.at(2.56,()=>{c.s('fire');c.s('rise',1.2);u.flashA.value=.35;A.face('angry');c.shake(.4)});
  c.at(3.12,()=>{sp.visible=false;B.vis=true;hole.position.copy(c.v(2.0,4.26,.4));c.s('tick')});
  c.at(3.4,()=>c.s('bigwhoosh'));
  c.at(3.72,()=>{A.vis=bd.visible=true;c.impact(c.v(2.3,.8,.4),{pw:2});for(let i=0;i<30;i++)fx.N.spawn({x:c.X(2.3)+rnd(-.5,.5),y:.2,z:.4+rnd(-.5,.5),vx:rnd(-6,6),vy:rnd(3,9),vz:rnd(-5,5),g:14,l:1.2,s0:rnd(.1,.26),s1:.1,c:pick([0xd89a5a,0xb87a3e,0xf0b870]),ty:3,vr:rnd(-9,9)})});
  return(t,dt)=>{
    const put=(x,y,z,yaw,roll=0,pit=0)=>{bd.position.copy(c.v(x,y,z));bd.rotation.set(pit,c.dir>0?yaw:-yaw,roll,'YXZ')};
    com.material.opacity=com2.material.opacity=0;
    if(t<1.4){const k=easeOut(t/1.05),x=lerp(-5.6,-1.6,k),up=t>1.08?easeIn((t-1.08)/.3)*5.2:0;A.at(x,.17+up,.4);A.yaw=90;put(x,.14+up,.4,PI/2,0,t>1.08?-.5*Math.sin(clamp((t-1.08)/.3)*PI):0);if(t<.95){const p=c.v(x-.4,.08,.4);wheel.push(p);if(rnd()<.6)fx.sparks(p,2,K,4)}c.light(c.v(x,.8,1),K,.5,4)}
    else if(t<2.62){const k=(t-1.4)/1.22;A.at(-1.2,Y0+.1+Math.sin(k*PI)*.7,0);A.rx=0;A.yaw=90+easeIO(k)*540;const a=A.yaw*D2R;const fl=easeIO(ss(.1,.9,k))*PI*4;put(-1.2,A.y-.02-Math.sin(ss(.1,.9,k)*PI)*.35,0,a,fl);earth.rotation.y+=dt*.12;c.dark(.0);u.bloom.value=.9;
      for(const[r,s]of[[wheel,1],[wh2,-1]]){const e=V(Math.sin(a+s*.3),0,Math.cos(a+s*.3)).multiplyScalar(.6);r.push(V(c.X(-1.2+e.x),A.y+.05,e.z))}
      if(k>.55)for(let i=0;i<3;i++)fx.A.spawn({x:c.X(-1.2)+rnd(-.5,.5),y:A.y+rnd(-.2,1.2),z:rnd(-.5,.5),vy:rnd(1,3),l:.5,s0:rnd(.1,.2),s1:.01,c:pick([K,0xff5a1e,0xffe14a]),b:1.3,ty:0});c.light(c.v(-.6,A.y+1,1.5),K,.35+k*.5,4)}
    else if(t<3.12){const k=(t-2.62)/.5;A.at(-1.2+k*.6,Y0-k*k*3.2,0);A.yaw=90+k*360;put(A.x,A.y-.02,0,PI/2+k*6);const p=c.v(A.x,A.y+.5,0);u.spd.value=.7;u.spdC.value.set(0xffd08a);for(let i=0;i<5;i++)fx.A.spawn({x:p.x+rnd(-.5,.5),y:p.y+rnd(-.4,.4),z:p.z+rnd(-.5,.5),vx:rnd(-1,1),vy:rnd(2,6),vz:rnd(-1,1),l:.3,s0:rnd(.14,.26),s1:.02,c:pick([K,0xff5a1e,0xffe14a]),b:.9,ty:0});c.light(c.v(A.x,A.y-.2,.6),0xff6a1e,1.5,3)}
    else if(t<3.72){const k=clamp((t-3.36)/.36);A.vis=bd.visible=k>.25;c.dark(.8);B.at(2.4,0,.4);const y=lerp(7.5,.5,easeIn(k)*.5+k*.5),x=lerp(1.6,2.3,k);A.at(x,y,.4);A.yaw=90;A.p(LOW,30);put(x,y-.02,.4,PI/2);hole.visible=k>.22;u.spd.value=k>0?.6:.15;
      const g0=ss(3.12,3.5,t);c.light(c.v(2.1,lerp(4.1,1.6,k),.5),K,g0*2.6,3+g0*4);for(const[m,o,h]of[[com,.55,2.1],[com2,.75,1.45]]){m.material.opacity=k>0?o:0;m.position.copy(c.v(x,y+h-.35,.4))}if(k>0)for(let i=0;i<6;i++)fx.A.spawn({x:c.X(x)+rnd(-.5,.5),y:y+rnd(0,2),z:.4+rnd(-.5,.5),vy:rnd(1,4),l:.35,s0:rnd(.12,.24),s1:.02,c:pick([K,0xff5a1e,0xffe14a]),b:1,ty:0});B.jit=.01}
    else{const k=t-3.72;B.jit=0;u.spd.value=damp(u.spd.value,0,7,dt);c.dark(.2,undefined,3);blown(c,t,3.72,{vx:2.4,vy:4.6,y:.4,spin:520});const q=easeOut(k/.95),x=lerp(2.3,-.2,q),h=Math.max(0,Math.sin(clamp(k/.5)*PI)*.9);A.at(x,.17+h,lerp(.4,1.3,q));A.yaw=90+easeOut(clamp(k/.5))*360;A.p(k<.5?OL:RIDE,16).face('happy');put(x,.14+h,A.z,PI/2+easeOut(clamp(k/.5))*PI*2,clamp(k/.5)*PI*2);if(k<.9)wheel.push(c.v(x,.08,A.z));c.light(c.v(2.3,.8,.5),K,Math.max(0,2.4-k*2.6),6)}
  }}},
// ================= 8 BROCKEN =================
brocken:{dur:4.9,hit:3.6,make(c){const{A,B,fx,u}=c,K=0xffb25a,HOT=0xff6a1e,S=.62;
  const tg=new GeoB();tg.add(P.box(S*.97,.1,S*.97,.012),0xe0a868,M(0,-.05,0)).add(P.box(S*.95,.5,S*.95,.02),0x7a5232,M(0,-.34,0)).add(P.ico(S*.48,0),0x5a3a26,M(0,-.7,0));const tb=tg.build();const X0=-3,NX=16,NZ=9,N=NX*NZ,T=[];
  for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)T.push({x:X0+i*S,z:.4+(j-4)*S,a:rnd(6.3),r:rnd(.7,1.35),h:0});
  const im=[new THREE.InstancedMesh(tb,toon({}),N),new THREE.InstancedMesh(tb,ink(1),N)];for(const m of im){m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;c.add(m)}
  const gl=c.add(new THREE.Mesh(new THREE.PlaneGeometry(NX*S,NZ*S),new THREE.MeshBasicMaterial({color:new THREE.Color(HOT).multiplyScalar(1.7),transparent:true,depthWrite:false})));gl.rotation.x=-PI/2;gl.position.copy(c.v(X0+(NX-1)*S/2,.008,.4));gl.visible=false;
  const gt=new THREE.InstancedMesh(new THREE.PlaneGeometry(S*1.0,S*1.0).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(HOT).multiplyScalar(1.8)}),N);gt.frustumCulled=false;c.add(gt);gl.visible=false;
  const waves=[];const tiles=()=>{T.forEach((q,i)=>{const d=Math.hypot(q.x+1.7,(q.z-.4)*.8);let h=0;for(const w of waves){const r=(c.t-w.t)*w.v;if(r<0)continue;const e=(d-r)/w.w;h+=w.a*Math.exp(-e*e)*(d<1?.3:1);if(w.rest&&d<r)h+=w.rest*(.4+.6*Math.abs(Math.sin(q.a*3)))*Math.exp(-Math.abs(q.z-.4)*.5)}
      if(c.pil){const e=Math.hypot(q.x-2.4,q.z-.4);h+=c.pil*Math.exp(-e*e*1.9)}q.h=h*q.r;const on=q.h>.03;Q.setFromEuler(EU.set(Math.sin(q.a)*Math.min(.5,q.h*.35),q.a*.06*q.h,Math.cos(q.a)*Math.min(.5,q.h*.35)));MM.compose(VV.set(c.X(q.x),on?q.h+.01:-3,q.z),Q,SS.set(1,1,1));for(const m of im)m.setMatrixAt(i,MM);MM.compose(VV.set(c.X(q.x),on?.012:-3,q.z),QI,SS);gt.setMatrixAt(i,MM)});for(const m of[...im,gt])m.instanceMatrix.needsUpdate=true};
  const FL1=st({hr:[0,0,0],ch:[-10,0,0],hd:[6,0,0],aL:[-10,0,92],eL:[-128,0],aR:[-10,0,92],eR:[-128,0],lL:[-4,0,20],kL:8,lR:[-4,0,20],kR:8});
  const FL2=st({hr:[14,0,0],ch:[22,0,0],hd:[-20,0,0],aL:[-50,-10,40],eL:[-96,40],aR:[-50,-10,40],eR:[-96,40],lL:[-20,0,24],kL:34,lR:[-20,0,24],kR:34});
  const LIFT=st({hr:[-10,0,-6],ch:[-14,0,0],hd:[10,0,0],aL:[-20,0,90],eL:[-70],aR:[-20,0,90],eR:[-70],lL:[6,0,8],kL:10,lR:[-116,0,20],kR:96,fR:-20});
  const STOMP=st({hr:[20,0,0],ch:[26,0,0],hd:[-30,0,0],aL:[20,0,70],eL:[-40],aR:[20,0,70],eR:[-40],lL:[-40,0,26],kL:72,lR:[-60,0,22],kR:66});
  const FIST=st({hr:[6,0,0],ch:[-26,0,0],hd:[10,0,0],aL:[-176,-8,2],eL:[-30],aR:[-176,-8,2],eR:[-30],lL:[-16,0,22],kL:26,lR:[-4,0,22],kR:20});
  const POUND=st({hr:[46,0,0],ch:[40,0,0],hd:[-64,0,0],aL:[-74,-8,2],eL:[-4],aR:[-74,-8,2],eR:[-4],lL:[-84,0,26],kL:96,lR:[-50,0,26],kR:86});
  A.p(FL1,999).face('angry');B.p(GUARD,999).face('neutral');c.dark(.85,0x2a1206);
  c.orbit(0,.98,[-2.4,1.5,.4],2.9,2.2,118,70,1.0,1.35,44,38,'o',5,1.2);
  c.shot(.98,1.5,[-.9,.14,2.0],[-.95,.14,1.8],[-2.2,1.15,.4],[-2.1,.7,.4],58,60,'io',-7,-3,1.15);
  c.shot(1.5,2.32,[-3.6,2.5,4.0],[-.6,1.5,4.5],[-.6,.5,.4],[1.6,.9,.4],56,54,'io',4,-3,1.2);
  c.shot(2.32,2.98,[-.4,.5,2.4],[-.65,.45,2.1],[-2.2,1.7,.4],[-2.0,1.0,.4],58,54,'io',6,0,1.25);
  c.shot(2.98,3.6,[4.7,.45,3.5],[4.9,.5,3.9],[.9,.9,.3],[2.1,1.5,.3],60,62,'io',-6,-10,1.25);
  c.shot(3.6,4.15,[4.3,2.7,5.0],[4.1,2.3,5.1],[2.2,2.3,.4],[2.3,2.7,.4],56,56,'io',-4,0,1.25);
  c.shot(4.15,5,[-.2,1.3,5.4],[-.6,1.4,5.6],[1.4,1.5,.3],[1.2,1.2,.3],56,56,'io',0,0,1.35);
  c.at(.12,()=>{c.s('heavy',.5)});c.at(.42,()=>c.title());c.at(.5,()=>{A.p(FL2,20);c.s('heavy',.6);c.shake(.3);fx.ring(c.v(-2.3,1.3,.4),K,.3,2,.35)});
  c.at(.98,()=>{A.p(LIFT,11);c.s('rise',.7)});
  const boom=(v,a,w,rest)=>{waves.push({t:c.t,v,a,w,rest});c.shake(1);c.s('boom');c.s('crack');const p=c.v(-1.7,.1,.4);fx.ring(p,K,.3,6,.6,[-PI/2,0,0]);fx.dust(p,20,7,0xe8cfa8,.36);u.flashA.value=.2;for(let i=0;i<14;i++)fx.N.spawn({x:p.x+rnd(-.5,.5),y:.1,z:p.z+rnd(-.5,.5),vx:rnd(-4,4),vy:rnd(3,7),vz:rnd(-4,4),g:13,l:1,s0:rnd(.08,.2),s1:.08,c:pick([0xd89a5a,0x7a5232,0xf0b870]),ty:3,vr:rnd(-9,9)})};
  c.at(1.36,()=>{A.p(STOMP,45)});c.at(1.42,()=>boom(5.6,.75,.75,.05));
  c.at(2.0,()=>{B.face('scared').p(FLOAT,14)});c.at(2.32,()=>{A.p(FIST,12);c.s('rise',.6)});
  c.at(2.72,()=>A.p(POUND,45));c.at(2.8,()=>boom(6.2,1.5,.95,.12));c.at(3.0,()=>{B.p(COWER,12);c.s('crack')});c.at(3.3,()=>c.s('crack',1.3));
  c.at(3.6,()=>{c.impact(c.v(2.4,1.3,.4),{pw:1.4});c.s('crack',.7);B.p(CLIPS.fly,999).face('hurt')});
  c.at(3.94,()=>{c.s('heavy',.7);fx.word('KLONK',c.v(3.9,3.1,.9),'#fff','#c9543a',1.3);fx.dust(c.v(2.4,4.1,.4),12,4);c.shake(.6)});
  return(t,dt)=>{
    tiles();if(t<1){c.light(c.v(-1.6,1.4,1.4),HOT,.5,4);A.jit=t>.5&&t<.75?.012:0;if(rnd()<.4)fx.N.spawn({x:c.X(-2.4)+rnd(-.5,.5),y:2.0,z:.3,vy:rnd(.6,1.2),vx:rnd(-.4,.4),l:.6,s0:.1,s1:.3,c:0xffffff,ty:2,a:.6,ease:0})}
    if(t>1.3&&t<1.42)c.ts=1;
    const w=waves[waves.length-1];if(w){const r=Math.min(5,(t-w.t)*w.v);c.light(c.v(-1.7+r,.5,.6),HOT,2.0*(t<3.6?1:Math.max(0,1-(t-3.6)*1.2)),4.5);if(r<5)fx.dust(c.v(-1.7+r,.2,rnd(-1.5,2.3)),2,2,0xe8cfa8,.26)}
    const e=T.reduce((m,q)=>Math.abs(q.x-2.4)<.4&&Math.abs(q.z-.4)<.4?Math.max(m,q.h):m,0);
    if(t<3.5){B.at(2.4,e,.4);B.rz=Math.sin(t*16)*Math.min(14,e*22)}
    if(t>3.48&&t<3.6)c.pil=easeIn((t-3.48)/.12)*1.6;if(t>=3.6){c.pil=lerp(c.pil,1.25,1-Math.exp(-5*dt));c.dark(.3,undefined,3);const k=t-3.6;B.rz=0;if(k<.34){B.at(2.4,1.6+easeOut(k/.34)*1.55,.4);B.p(CLIPS.fly,20);B.rx=-10}else if(k<.56){B.at(2.4,3.15,.4);B.sc.set(1.15,.8,1.15);B.face('ko');B.jit=.008}else{const q=k-.56;B.jit=0;B.sc.set(1,1,1);const y=Math.max(c.pil*.95,3.15-7.5*q*q);B.at(2.4,y,.4);B.rx=0;B.p(y>c.pil*.96?CLIPS.fly:CLIPS.lie,16);if(y<=c.pil*.96&&!B.land){B.land=1;c.s('fall');fx.dust(c.v(2.4,c.pil,.4),12,4);c.shake(.5)}}
      if(k>.6){A.p(FL1,10).face('happy')}}
  }}},
// ================= 9 FORMEL =================
formel:{dur:4.9,hit:3.72,make(c){const{A,B,fx,u}=c,K=0x3aa8ff,K2=0xffe14a,K3=0x7affe0;
  const tx=(s,w=256,h=256,px=200,col='#fff',font='"Baloo 2"')=>canvasTex(w,h,x=>{x.font=`800 ${px}px ${font},sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=px*.12;x.strokeStyle='rgba(10,30,90,.9)';x.strokeText(s,w/2,h/2+px*.06);x.fillStyle=col;x.fillText(s,w/2,h/2+px*.06)});
  const gm=new THREE.PlaneGeometry(1,1),mk=(s,col,sz,w=1,o={})=>{const m=new THREE.Mesh(gm,new THREE.MeshBasicMaterial({map:tx(s,256*w,256,o.px??(w>1?150:210)),color:new THREE.Color(col).multiplyScalar(o.b??1.5),transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:0}));m.scale.set(sz*w,sz,1);m.userData={sz,w};m.renderOrder=12;return c.add(m)};
  const D=['0','1','2','3','4','5','6','7','8','9','+','−','×','÷','=','π','√','%','∞','x'],col=[K,K2,K3,0xffffff],tm=D.map((s,i)=>new THREE.MeshBasicMaterial({map:tx(s),color:new THREE.Color(col[i%4]).multiplyScalar(1.7),transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:0}));
  const nums=[];for(let i=0;i<48;i++){const m=new THREE.Mesh(gm,tm[(i*7+((i/20)|0))%20]);m.renderOrder=12;m.userData={r:i%3,a:(i/3|0)/16*PI*2,v:V(rnd(-1,1),rnd(-.2,1),rnd(-1,1)).normalize().multiplyScalar(rnd(4,10)),s:rnd(.34,.56)};c.add(m);nums.push(m)}
  const EQ=[['a²+b²=c²',-1.0,2.25,-.9],['F = m·a',-3.9,1.95,-.6],['E = ?',-3.5,2.75,-1.0],['√144 = 12',-.9,1.35,-1.2],['x = 7',-3.9,1.2,-.9]].map(([s,x,y,z],i)=>{const m=mk(s,col[i%4],.44,4,{px:150});m.position.copy(c.v(x,y,z));return m});
  const cd=['3','2','1'].map((s,i)=>mk(s,[K3,K2,0xff6a5a][i],1,1,{b:1.6}));const res=mk('= 0',0xffffff,1,2,{b:1.5,px:210});res.material.depthTest=false;for(const q of cd)q.material.depthTest=false;
  const core=c.add(new THREE.Mesh(new THREE.SphereGeometry(1,20,14),addM(K,0)));const rg=[0,1,2].map(i=>{const m=c.add(new THREE.Mesh(new THREE.TorusGeometry(1,.012,6,64),addM(col[i],0)));return m});c.soft=[core,...rg,...nums,...cd,...EQ];
  const TH=st({hr:[0,0,0],ch:[4,0,0],hd:[10,0,0],aL:[-34,-34,8],eL:[-96,30],aR:[-62,-46,10],eR:[-128,0],lL:[-2,0,8],lR:[2,0,8]});
  const WR=a=>st({hr:[0,-10,0],ch:[-4,-14,0],hd:[-6,16,0],aL:[20,0,24],eL:[-70,40],aR:[-96+Math.sin(a)*26,Math.cos(a)*24-6,6],eR:[-18],lL:[-6,0,12],lR:[6,0,12]});
  const SNAP=st({hr:[0,-16,0],ch:[-6,-10,0],hd:[4,22,0],aL:[14,0,18],eL:[-80,40],aR:[-104,-4,10],eR:[-56],lL:[-8,0,12],lR:[8,0,12]});
  const ctr=()=>c.v(2.4,1.15,.4);
  A.p(TH,999).face('smug');B.p(GUARD,999).face('neutral');c.dark(.95,0x04143a);
  c.shot(0,.62,[-.75,1.85,1.35],[-1.0,1.8,1.15],c.hd(A,.05),c.hd(A,.07),42,34,'o',4,0,1.1);
  c.shot(.62,1.52,[-2.0,1.5,4.0],[-2.5,1.7,4.6],[-2.3,1.65,0],[-2.3,1.7,0],50,54,'o',-3,2,1.1);
  c.orbit(1.52,2.6,[2.4,1.25,.4],5.2,3.9,-50,28,2.6,1.2,50,48,'io',-5,1.15);
  c.orbit(2.6,3.44,[2.4,1.35,.4],4.0,3.3,28,8,1.2,1.1,46,40,'io',3,1.3);
  c.shot(3.44,3.72,[-3.3,1.9,1.5],[-3.2,1.85,1.35],[2.4,1.2,.4],[2.4,1.2,.4],50,38,'io',0,0,1);
  c.shot(3.72,5,[.2,.9,5.2],[-.2,1.2,5.7],[2.0,1.4,.3],[.9,1.3,.3],54,56,'io',3,0,1.6);
  c.at(.3,()=>{c.s('ready');c.s('tick');const p=A.w('head').add(V(c.dir*.24,.2,.16));fx.glow(p,0xffffff,.1,.5,.3,2);fx.A.spawn({x:p.x,y:p.y,z:p.z,l:.35,s0:.3,s1:.03,c:0xffffff,b:1.6,ty:1,vr:5})});
  c.at(.62,()=>{for(const q of[0,.15,.3,.45])c.s('brush',1.5)});c.at(.78,()=>c.title({y:-.6}));
  EQ.forEach((m,i)=>c.at(.66+i*.13,()=>{m.userData.t=c.t;c.s('tick')}));
  c.at(1.52,()=>{B.face('scared').p(LOOKUP,10);c.s('rise',1.1);A.p(SNAP,12)});
  [2.6,2.88,3.16].forEach((t,i)=>c.at(t,()=>{cd[i].userData.t=t;c.s('tick');c.s('bell');c.shake(.28);B.p(COWER,12);fx.ring(ctr(),col[i],.4,2.6,.3)}));
  c.at(3.44,()=>{c.s('charge',2);A.p(SNAP,30)});c.at(3.56,()=>c.s('block',2));
  c.at(3.72,()=>{c.impact(ctr(),{pw:1.9});res.userData.t=3.74});
  c.at(4.3,()=>fx.word('NOTE 6',c.v(3.4,1.9,.9),'#fff','#e8352e',1.5));
  return(t,dt)=>{const cam=c.G.cam;
    for(const m of EQ){const q=m.userData;if(q.t){const k=t-q.t;m.material.opacity=Math.min(1,k*6)*(1-ss(1.45,1.9,t));const s=back(clamp(k/.2));m.scale.set(q.sz*q.w*s,q.sz*s,1);m.position.y+=Math.sin(t*3+q.sz*9)*.0006;if(t>1.4){m.position.lerp(ctr(),1-Math.exp(-5*dt))}m.quaternion.copy(cam.quaternion)}}
    if(t>.6&&t<1.5)A.p(WR(t*15),16);
    const on=ss(1.3,1.75,t),R=t<2.6?lerp(3.6,1.75,ss(1.35,2.5,t)):t<3.44?1.75-((t-2.6)/.28|0)*.22:lerp(1.1,.06,easeIn((t-3.44)/.26)),sp=t<2.6?1.6:2.6+(t-2.6)*4;c.a=(c.a||0)+dt*sp;
    if(t<3.72){for(const q of tm)q.opacity=on;const o=ctr();nums.forEach((m,i)=>{const q=m.userData,a=q.a+c.a*(q.r===1?-1:1),ti=[.45,-.5,.0][q.r],r=R*(1+q.r*.06);VV.set(Math.cos(a)*r,Math.sin(a)*r*ti,Math.sin(a)*r);m.position.copy(o).add(VV);m.position.y+=[0,0,-.5+.9*Math.sin(t*2)][q.r]*Math.min(1,R/1.7);m.quaternion.copy(cam.quaternion);m.scale.setScalar(q.s*Math.min(1,.35+R*.5))});
      rg.forEach((m,i)=>{m.position.copy(o);m.rotation.set(PI/2+[.45,-.46,0][i],0,0);m.scale.setScalar(R*(1+i*.06));m.material.opacity=on*.7});
      core.position.copy(o);core.scale.setScalar(t>3.44?lerp(1.3,.25,easeIn((t-3.44)/.28)):1.3);core.material.opacity=t>3.44?.35+.6*(t-3.44)/.28:on*.10;c.light(t<1.4?c.v(-1.7,1.9,1.2):o,K,t<1.4?.7:1.0+(t>2.6?(t-2.6)*1.2:0),t<1.4?4:5);
      if(t>1.5){const w=ss(2.2,3.2,t);B.at(2.4,w*.35,.4);B.yaw=-90+t*t*40*w}if(rnd()<.6&&t>.6)fx.A.spawn({x:(t<1.5?c.X(-2.4):o.x)+rnd(-2,2),y:rnd(0,2.6),z:o.z+rnd(-2,1),vy:.5,l:.8,s0:.05,s1:.01,c:pick(col),b:2,ty:0})}
    else{const k=t-3.72;core.material.opacity=Math.max(0,.5-k*2);core.scale.setScalar(.3+k*9);rg.forEach((m,i)=>{m.scale.setScalar(.2+k*(7+i*3));m.material.opacity=Math.max(0,.9-k*1.6)});for(const q of tm)q.opacity=1-ss(.55,1.05,k);nums.forEach(m=>{const v=m.userData.v;v.y-=5*dt;m.position.addScaledVector(v,dt);m.quaternion.copy(cam.quaternion);m.rotateZ(k*v.x*.6);m.scale.setScalar(m.userData.s*1.15)});c.dark(.3,undefined,3);blown(c,t,3.72,{vx:1.5,vy:4.8,y:.6,spin:560});c.light(c.v(2.4,1.2,.4),K,Math.max(0,2.6-k*3),7);A.p(k<.5?SNAP:PROUD,9).face('smug')}
    cd.forEach((m,i)=>{const q=m.userData;if(!q.t)return;const k=(t-q.t)/.28;m.visible=k<1;m.material.opacity=k<.75?1:Math.max(0,1-(k-.75)*4);const s=lerp(2.5,1.25,easeOut(clamp(k/.35)));m.scale.set(s,s,1);m.position.copy(c.v(2.4,2.35,.4));m.quaternion.copy(cam.quaternion)});
    if(res.userData.t&&c.hold<=0){const k=t-res.userData.t;const s=back(clamp(k/.2))*.85;res.scale.set(s*2,s,1);res.material.opacity=1-ss(.45,.6,k);res.position.copy(c.v(2.4,2.5,.4));res.quaternion.copy(cam.quaternion)}
  }}},
// ================= 10 SCHATTEN =================
schatten:{dur:4.9,hit:3.72,make(c){const{A,B,fx,u}=c,K=0x8f6bff,K2=0xe6dcff;
  // Mond und Lichtkreis
  const moon=c.add(new THREE.Mesh(new THREE.CircleGeometry(1.15,48),new THREE.MeshBasicMaterial({color:new THREE.Color(.82,.78,1.05),transparent:true,opacity:0,depthWrite:false})));moon.position.copy(c.v(.2,2.8,-4.6));const ml=c.add(new THREE.Mesh(new THREE.CircleGeometry(1.5,48),addM(K,0)));ml.position.copy(c.v(.2,2.8,-4.65));
  const N=8,CL=[];for(let i=0;i<N;i++){const ch=new Char(A.ch.d,{noShadow:true});ch.g.traverse(m=>{if(m.geometry)m.geometry.keep=true});const an=new Anim(ch);an.cur.set(GUARD);c.add(ch.g);ch.g.visible=false;const a=(i/N*360+22)*D2R;CL.push({ch,an,a,x:2.4+Math.cos(a)*2.1,z:.4+Math.sin(a)*1.9,i})}
  const eg=new THREE.SphereGeometry(1,10,8),em=new THREE.MeshBasicMaterial({color:new THREE.Color(1.15,.9,1.9),depthTest:true});const eyes=CL.map(()=>{const q=c.add(new THREE.Group());for(const s of[-1,1]){const m=new THREE.Mesh(eg,em);m.scale.set(.062,.036,.03);m.position.set(s*.085,0,0);m.rotation.z=s*.32;q.add(m)}q.visible=false;return q});
  const sl=[c.rib(26,K,.34,{life:.24,hot:2.2}),c.rib(26,K2,.1,{life:.2,hot:2.4})];
  const arcs=[];for(let i=0;i<9;i++){const g0=new THREE.RingGeometry(.9,1.16,32,1,0,PI*.95);const p=g0.attributes.position;const m=c.add(new THREE.Mesh(g0,addM(i&1?0xffffff:K,0)));m.visible=false;arcs.push(m)}c.soft=[...eyes,...arcs];
  const SIGN=st({hr:[0,0,0],ch:[6,0,0],hd:[16,0,0],aL:[-66,-50,6],eL:[-84,-10],aR:[-66,-50,6],eR:[-84,-10],lL:[-4,0,8],lR:[4,0,8]});
  const STALK=g({hr:[18,-14,0],ch:[16,-10,0],hd:[-20,22,0],aL:[-50,0,30],eL:[-70],aR:[20,0,40],eR:[-90],lL:[-44,0,10],kL:60,lR:[14,0,10],kR:40});
  const CUT=Po({hr:[30,40,0],ch:[14,36,0],hd:[-20,-60,0],aL:[40,0,50],eL:[-30],aR:[-90,30,6],eR:[-4],lL:[-70,0,6],kL:50,lR:[46,0,6],kR:20});
  const RISE=st({hr:[-8,0,0],ch:[-20,0,0],hd:[26,0,0],aL:[-150,0,36],eL:[-34],aR:[-150,0,36],eR:[-34],lL:[-2,0,10],lR:[2,0,10]});
  const DOWN=st({hr:[30,0,0],ch:[30,0,0],hd:[-30,0,0],aL:[-50,-14,4],eL:[-10],aR:[-50,-14,4],eR:[-10],lL:[-60,0,16],kL:70,lR:[-20,0,16],kR:60});
  A.p(SIGN,999).face('neutral');B.p(GUARD,999).face('neutral');c.dark(.3,0x04021a);
  c.orbit(0,.85,c.hd(A,.05),2.1,1.35,70,90,1.7,1.72,40,32,'io',0,1.15);
  c.orbit(.85,2.06,[2.4,1.3,.4],2.7,3.5,150,-10,1.75,1.55,58,58,'io',-5,1.25);
  c.shot(2.06,3.2,[.2,3.6,5.2],[1.6,2.1,5.3],[2.4,.9,.3],[2.4,1.0,.3],50,52,'io',4,-4,1.25);
  c.shot(3.2,3.72,[.3,1.1,1.9],[.55,1.05,1.7],[2.5,1.5,.4],[2.6,1.55,.4],58,48,'io',-6,-2,1.3);
  c.shot(3.72,5,[-.6,.8,4.7],[-1.3,1.1,5.1],[2.2,1.2,.3],[1.5,1.1,.3],52,54,'io',3,0,1.35);
  c.at(.1,()=>c.s('bell',.5));[.2,.34,.5].forEach((t,i)=>c.at(t,()=>{c.s('tick');c.dark(i&1?.4:.97,undefined,50)}));
  c.at(.62,()=>{c.dark(1,undefined,30);c.s('whisper')});
  c.at(.84,()=>{for(let i=0;i<24;i++)fx.N.spawn({x:c.X(-2.4)+rnd(-.3,.3),y:rnd(.1,1.9),z:.4+rnd(-.3,.3),vx:rnd(-1.5,1.5),vy:rnd(.4,2),vz:rnd(-1,1),l:.5,s0:rnd(.15,.3),s1:.02,c:pick([0x2b2350,0x17132a,0x6a4dff]),ty:2,ease:0});A.vis=false;B.face('scared');c.s('whoosh')});
  CL.forEach((q,i)=>c.at(.95+i*.115,()=>{eyes[i].visible=true;eyes[i].userData.t=c.t;c.s('blip',.3+i*.03)}));
  c.at(1.2,()=>c.title({rot:0,y:-.6}));
  c.at(2.06,()=>{u.flashA.value=.5;u.flash.value.set(0xc8b8ff);c.s('zap');c.s('slash');CL.forEach(q=>q.ch.g.visible=true);B.p(COWER,10);c.shake(.4)});
  const T0=2.26,TP=.112;for(let i=0;i<N;i++)c.at(T0+(i+.5)*TP,()=>{const q=CL[(i*3)%N],m=arcs[i];m.visible=true;m.userData.t=c.t;m.position.copy(c.v(2.4,1.15,.4));m.rotation.set(rnd(-1.2,1.2),rnd(-1,1),rnd(6.3));c.s('slash',.9+i*.05);fx.sparks(c.v(2.4,1.2,.4),9,K,7);c.shake(.35);B.p(i&1?CLIPS.hit1:CLIPS.hit2,60).face('hurt');B.fl=1;B.flC=K2;B.yaw+=95;sl[0].clear();sl[1].clear()});
  c.at(3.2,()=>{u.flash.value.set(0xffffff);CL.forEach(q=>{q.ch.g.visible=false});for(const e of eyes)e.visible=false;A.vis=true;A.at(3.25,0,.4).p(RISE,999).face('angry').snap();A.yaw=-90;B.yaw=-90;B.p(st({hd:[8,0,0],ch:[10,0,0]}),14).face('scared');c.s('slowmo');c.s('whisper')});
  c.at(3.64,()=>{A.p(DOWN,50);c.s('slash',.6)});
  c.at(3.72,()=>c.impact(c.v(2.35,1.2,.4),{pw:1.6,col:0x6a3cff}));
  return(t,dt)=>{const o=ss(.62,1.1,t)*(1-ss(3.72,4.1,t));moon.material.opacity=o;ml.material.opacity=o*.35;B.fl=damp(B.fl,0,16,dt);
    if(t<.84)c.light(c.v(-1.7,1.7,.9),K,.35+(t>.5?.4:0),2.6);else if(t<3.2)c.light(c.v(2.4,1.8,1.3),0x9a86ff,.62,3.4);else if(t<3.72)c.light(c.v(3.6,2.3,.9),K,1.0,2.6);else c.light(c.v(2.4,1.2,.5),K,Math.max(0,2.2-(t-3.72)*3),6);
    A.ch.flash(t>.55&&t<.86||t>3.18&&t<3.72?.8:0,0x0a0618);if(t>3.2&&t<3.72)A.ch.rim=1.0;else A.ch.rim=.1;
    if(t<3.25){CL.forEach((q,i)=>{const j=[0,3,6,1,4,7,2,5].indexOf(i),f=clamp((t-T0-j*TP)/TP),spn=t*.25;let x=2.4+Math.cos(q.a+spn)*2.1,z=.4+Math.sin(q.a+spn)*1.9,pose=STALK,yaw=Math.atan2(2.4-x,.4-z);if(t>=T0+j*TP){const e=easeIO(f);x=lerp(x,2.4-Math.cos(q.a+spn)*2.3,e);z=lerp(z,.4-Math.sin(q.a+spn)*2.1,e);if(f<1){pose=CUT;for(const s of sl)s.push(c.v(x,1.15,z))}else yaw+=PI}
        q.ch.g.position.set(c.X(x),0,z);q.ch.g.rotation.y=c.dir>0?yaw:-yaw;q.ch.flash(.86,f>0&&f<1?0x3a22a0:0x0c0620);q.ch.rim=1.1;q.an.to(pose,f>0&&f<1?60:12,dt);q.an.apply(true);if(q.ch.g.visible)q.ch.dyn(dt);
        const e=eyes[i];if(e.visible){const k=t-e.userData.t;q.ch.g.updateMatrixWorld(true);const h=q.ch.wp('head');const fw=V(Math.sin(q.ch.g.rotation.y),0,Math.cos(q.ch.g.rotation.y));e.position.set(h.x,h.y+.2,h.z).addScaledVector(fw,.285);e.rotation.y=q.ch.g.rotation.y;e.scale.set(1,clamp(k/.1)*(k>.5&&k<.58?.1:1),1)}});
      if(t>.9&&rnd()<.7){const a=rnd(6.3);fx.N.spawn({x:c.X(2.4)+Math.cos(a)*2.3,y:.05,z:.4+Math.sin(a)*2.1,vy:rnd(.2,.7),l:1,s0:rnd(.16,.34),s1:.03,c:pick([0x17132a,0x2b2350]),ty:2,a:.5,ease:0})}}
    for(const m of arcs)if(m.visible){const k=(t-m.userData.t)/.22;m.material.opacity=Math.max(0,1-k)*.9;m.scale.setScalar(.8+k*.5);m.rotation.z-=dt*9;if(k>1)m.visible=false}
    if(t>1&&t<2.1)B.yaw=-90+Math.sin(t*5)*80;
    if(t>=3.72){const k=t-3.72;c.dark(.1,undefined,4);blown(c,t,3.72,{vx:-1.6,vy:3.2,y:.2,spin:-240});if(k>.1){A.at(3.25,0,.4).p(SIGN,9).face('smug')}if(k<.7)for(let i=0;i<2;i++){const a=rnd(6.3);fx.N.spawn({x:c.X(3.25)+Math.cos(a)*1.4,y:.1,z:.4+Math.sin(a)*1.4,vx:-Math.cos(a)*2.6,vy:.3,vz:-Math.sin(a)*2.6,l:.5,s0:.24,s1:.02,c:0x17132a,ty:2,ease:0})}}
  }}},
};
const EU=new THREE.Euler(),QI=new THREE.Quaternion();
