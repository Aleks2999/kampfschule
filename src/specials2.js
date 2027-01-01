import {THREE,V,G,clamp,lerp,damp,rnd,ss,easeOut,easeIn,easeIO,back,PI,D2R,GeoB,P,M,toon,ink,canvasTex,pick} from './core.js';
import {CLIPS,GUARD,STAND,sample,Po} from './anim.js';
import {g,st,addM,COWER,FLOAT,PROUD,blown} from './specials.js';
const disc=(r,c,o=1)=>new THREE.Mesh(new THREE.CircleGeometry(r,64),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide}));
export const SP2={
// ================= 3 KICK =================
kick:{dur:4.75,hit:3.3,make(c){const{A,B,fx,u}=c,F=0xff5a1e,F2=0xffc21e;
  const bg=new GeoB();bg.add(P.ico(.19,2),0xffffff);for(const[x,y,z]of[[0,1,0],[0,-1,0],[.89,.45,0],[-.89,-.45,0],[.28,.45,.85],[-.28,-.45,-.85],[-.72,.45,.53],[.72,-.45,-.53],[-.72,.45,-.53],[.72,-.45,.53],[.28,.45,-.85],[-.28,-.45,.85]])bg.add(P.sph(.066,8,6),0x1c1a2e,M(x*.145,y*.145,z*.145));
  const ball=c.add(bg.mesh({}));
  // Sonne hinter dem Fallrueckzieher
  const sun=c.add(disc(1.9,new THREE.Color(2.0,.62,.12)));sun.visible=false;sun.position.copy(c.v(-2.0,2.1,-2.6));sun.renderOrder=-1;const sun2=c.add(disc(2.2,new THREE.Color(1.1,.16,.06),.55));sun2.visible=false;sun2.position.copy(c.v(-2.0,2.1,-2.7));
  // Tor aus Kreide-Licht
  const goal=c.add(new THREE.Group()),W=3.8,Hh=2.7,gp=[];const gm=new GeoB();for(const z of[-W/2,W/2])gm.add(P.cyl(.07,.07,Hh,10),0xffffff,M(0,Hh/2,z));gm.add(P.cyl(.07,.07,W,10),0xffffff,M(0,Hh,0,90,0,0));goal.add(gm.mesh({glow:.4}));
  const NL=[];for(let i=0;i<=14;i++){const z=-W/2+i*W/14;for(let k=0;k<8;k++)NL.push([k*Hh/8,z],[(k+1)*Hh/8,z])}for(let k=0;k<=8;k++)for(let i=0;i<14;i++)NL.push([k*Hh/8,-W/2+i*W/14],[k*Hh/8,-W/2+(i+1)*W/14]);
  const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(NL.length*3,3));const net=new THREE.LineSegments(ng,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.8}));net.frustumCulled=false;goal.add(net);goal.position.copy(c.v(4.3,0,.4));goal.scale.y=.001;goal.visible=false;
  const setNet=b=>{const a=ng.attributes.position;NL.forEach(([y,z],i)=>{const q=Math.exp(-((y-1.2)**2+z*z)*.7);a.setXYZ(i,c.dir*(.75*Math.sin(clamp(y/Hh)*PI*.5+.35)*(1-y/Hh*.7)+b*q),y,z)});a.needsUpdate=true};setNet(0);
  const JUG=(k)=>g({hr:[-6,0,0],ch:[-4,0,0],hd:[18,0,0],aL:[-20,0,60],eL:[-20],aR:[-20,0,60],eR:[-20],lL:[0,0,6],kL:14,lR:[-30-k*26,0,4],kR:44,fR:-16});
  const AIR=Po({hr:[0,0,0],ch:[-22,0,0],hd:[-20,0,0],aL:[-30,0,84],eL:[-10],aR:[-30,0,84],eR:[-10],lL:[-110,0,8],kL:70,lR:[-20,0,4],kR:90});
  const HITP=Po({hr:[0,0,0],ch:[14,0,0],hd:[20,0,0],aL:[20,0,90],eL:[-10],aR:[20,0,90],eR:[-10],lL:[-30,0,8],kL:96,lR:[-112,0,0],kR:2,fR:24});
  const SLIDE=st({hr:[-16,0,0],ch:[-22,0,0],hd:[-10,0,0],aL:[-30,0,100],eL:[-20],aR:[-30,0,100],eR:[-20],lL:[-20,0,12],kL:118,fL:30,lR:[-20,0,12],kR:118,fR:30});
  c.dark(.88,0x1a0826);A.p(JUG(0),999).face('smug');B.p(GUARD,999).face('neutral');
  c.shot(0,.95,[-.3,.45,2.9],[-.7,.7,2.5],[-2.3,.75,.4],[-2.3,1.1,.4],44,38,'o',6,0,1.15);
  c.shot(.95,1.35,[-1.3,.3,2.2],[-1.5,.5,2.6],[-2.2,1.4,.4],[-2.1,2.9,.4],58,58,'o',-4,0,1.1);
  c.shot(1.35,2.28,[-1.6,1.7,6.2],[-2.3,2.1,5.0],[-2.0,1.75,.4],[-2.0,1.95,.4],48,42,'io',-8,6,1.0);
  const bp=t=>{const k=(t-2.28)/(3.3-2.28);return[lerp(-1.75,2.15,k*.75+k*k*.25),lerp(3.0,1.35,k)+Math.sin(k*PI)*.25,.4+Math.sin(k*PI)*.5]};
  c.shot(2.28,2.98,t=>{const q=bp(t);return[q[0]-1.5,q[1]+.5,q[2]+1.15]},t=>{const q=bp(t);return[q[0]-1.35,q[1]+.35,q[2]+1.0]},t=>[2.6,1.2,.4],t=>[2.6,1.2,.4],78,64,'l',18,-6,1);
  c.shot(2.98,3.3,[3.75,1.55,1.5],[3.55,1.5,1.3],[1,1.55,.4],[1.2,1.5,.4],52,62,'i',0,8,1);
  c.shot(3.3,4.8,[-.9,.9,5.0],[-1.5,1.2,5.4],[2.6,1.45,.3],[1.9,1.2,.3],52,52,'io',-4,1,1.45);
  for(const t of[.3,.62])c.at(t,()=>c.s('light',.5));
  c.at(.95,()=>{c.s('heavy');c.s('rise',1.2);fx.ring(c.v(-2,.7,.5),F2,.1,1.2,.3);c.shake(.3);A.face('angry').p(CLIPS.upper.k[1][1],20)});
  c.at(1.3,()=>{A.p(AIR,14);A.yaw=-90;sun.visible=sun2.visible=true;c.s('slowmo')});
  c.at(1.42,()=>c.title({rot:.07,y:-.7}));
  c.at(2.14,()=>A.p(HITP,40));
  c.at(2.24,()=>{const p=c.v(-1.75,3.0,.4);c.s('heavy');c.s('fire');c.shake(.7);u.flashA.value=.5;fx.ring(p,F2,.2,3,.4);fx.sparks(p,40,F,10,4);B.face('scared').p(COWER,9)});
  c.at(2.34,()=>{sun.visible=sun2.visible=false;goal.visible=true;c.s('fire')});c.at(2.75,()=>c.s('fire'));
  c.at(3.3,()=>{ball.visible=false;c.impact(c.v(2.2,1.35,.4),{pw:1.2});A.y=0;A.rx=0;A.yaw=90;A.p(SLIDE,999).face('happy')});
  c.at(3.62,()=>{c.s('bell');fx.word('TOR!',c.v(2.6,3.2,.8),'#fff','#e8352e',2)});
  let px=V();
  return(t,dt)=>{
    c.ts=t<1.3?1:t<2.24?.35:t<3.3?.55:.9;
    if(t<.95){const k=(t%.32)/.32,h=Math.sin(k*PI);ball.position.copy(c.v(-1.93,.62+h*.72,.3));A.p(JUG(Math.max(0,1-h*2)),22);c.light(c.v(-1.9,1,.9),F2,.5,4)}
    else if(t<2.24){const k=ss(.95,1.5,t);ball.position.copy(c.v(-1.85,lerp(.8,3.35,k)-.35*ss(1.7,2.24,t),.4));const j=ss(1.28,1.95,t);if(t>1.28){A.y=j*2.85;A.rx=-j*168;A.x=lerp(-2.4,-2.2,j)}c.light(c.v(-1.9,2.6,1.6),F,1.2*j+.3,6);
      if(t>1.35&&rnd()<.6)fx.A.spawn({x:c.X(rnd(-4,0)),y:rnd(0,.5),z:rnd(-2,2),vy:rnd(1,3),l:1.2,s0:.05,s1:.01,c:F2,b:2.4,ty:0})}
    else if(t<3.3){const q=bp(t),p=c.v(...q);ball.position.copy(p);c.light(p,F,2.4,5.5);u.spd.value=.6;u.spdC.value.set(0xffd08a);u.ab.value=.008;
      for(let i=0;i<4;i++){const a=rnd(6.3),r=rnd(.2);fx.A.spawn({x:p.x+Math.cos(a)*r-c.dir*rnd(.1),y:p.y+Math.sin(a)*r,z:p.z+rnd(-.2,.2),vx:-c.dir*rnd(2,6),vy:rnd(-.3,1.2),vz:rnd(-.6,.6),drag:2,l:rnd(.25,.55),s0:rnd(.12,.24),s1:.02,c:pick([F,F,F2,0xff2a10]),b:.75,ty:0})}
      fx.A.spawn({x:p.x,y:p.y,z:p.z,l:.08,s0:.42,s1:.34,c:F,b:.6,ty:0});
      goal.scale.y=Math.max(.001,back((t-2.45)/.3));A.rx=-168-ss(2.24,2.7,t)*180;A.y=2.85*(1-ss(2.4,3.0,t));if(t>2.6)A.p(SLIDE,10)}
    else{u.spd.value=damp(u.spd.value,0,8,dt);u.ab.value=0;c.dark(.3,undefined,3);const k=t-3.3;blown(c,t,3.3,{vx:3.6,y:.4,vy:3.2,z:.4,spin:-160});B.x=Math.min(4.75,B.x);setNet(1.3*Math.exp(-k*2.2)*Math.cos(k*7));A.at(lerp(-2.4,-.9,easeOut(k/.9)),0,1.0).face('happy');if(k<.8&&rnd()<.5)fx.dust(c.v(A.x,0,A.z),2,1.5);c.light(c.v(3,1.4,.4),F,Math.max(0,2.4-k*2.4),6);
      if(k>.1&&k<.7)fx.sparks(c.v(4.2,1.6,rnd(-1,1)),2,F2,4)}
  }}},
// ================= 4 BASS =================
bass:{dur:5.0,hit:3.72,make(c){const{A,B,fx,u}=c,K=0xa855ff,K2=0x2af0ff;
  // Mischpult
  const dj=c.add(new THREE.Group()),b=new GeoB();b.add(P.box(.55,.1,1.7,.03),0x262238,M(0,.95,0)).add(P.box(.46,.86,1.5,.03),0x3a2f66,M(0,.45,0)).add(P.box(.5,.06,.4,.01),0x3a2f66,M(0,1.02,0));for(let i=0;i<5;i++)b.add(P.box(.05,.05,.03,.008),i&1?K2:0xff4fc0,M(-.15+i*.075,1.06,(i%3-1)*.1));dj.add(b.mesh({rim:K,keep:.6}));
  const plates=[-.55,.55].map(z=>{const q=new GeoB().add(P.cyl(.25,.25,.03,28),0x14101f).add(P.cyl(.09,.09,.034,20),z<0?0xff4fc0:K2).add(P.box(.2,.036,.02,.004),0xffffff,M(.12,0,0)).mesh({glow:.35});q.position.set(0,1.02,z);dj.add(q);return q});dj.position.copy(c.v(-1.75,0,.4));
  // Boxentuerme
  const sp=[-2.0,2.8].map(z=>{const q=new GeoB();for(let k=0;k<3;k++){q.add(P.box(.8,1.05,1.05,.05),0x1f1b30,M(0,.55+k*1.08,0));q.add(P.tor(.33,.05,8,24),K,M(.41,.62+k*1.08,0,0,90,0)).add(P.cyl(.3,.12,.1,20),0x3a3358,M(.38,.62+k*1.08,0,0,0,90)).add(P.sph(.11,10,8),0xffffff,M(.4,.62+k*1.08,0)).add(P.cyl(.1,.1,.05,12),K2,M(.4,.2+k*1.08,.32,0,0,90))}const m=q.mesh({glow:.15,keep:.5});m.position.copy(c.v(-4.0,-3.4,z));m.rotation.y=c.dir>0?0:PI;c.add(m);return m});
  // Equalizer im Kreis
  const N=40,eq=c.add(new THREE.InstancedMesh(P.box(.2,1,.2,.01),new THREE.MeshBasicMaterial({color:0xffffff}),N));eq.frustumCulled=false;eq.visible=false;const mm=new THREE.Matrix4(),cc=new THREE.Color();
  const props=c.G.props.items.filter(o=>!o.own&&!o.hide);const sv=props.map(o=>({o,x:o.pos.x,y:o.pos.y,z:o.pos.z,q:o.q.clone(),a:rnd(6),s:rnd(.7,1.3),st:o.state}));for(const q of sv)q.o.state='held';
  const beats=[1.15,1.55,1.95,2.3,2.6,2.82];let bt=0,lift=0,beat=0;
  const DJ=(k)=>st({hr:[4,0,0],ch:[14+k*8,8,0],hd:[10+k*16,0,-6],aL:[-64,-10,62],eL:[-132],aR:[-52+k*6,0,8],eR:[-36],lL:[-4,0,14],kL:10+k*16,lR:[-4,0,14],kR:10+k*16});
  const UP=st({hr:[-4,0,0],ch:[-12,0,0],hd:[-6,0,0],aL:[-64,-10,62],eL:[-132],aR:[-176,0,8],eR:[-2],lL:[-4,0,14],lR:[-4,0,14]});
  const SL=st({hr:[26,0,0],ch:[30,0,0],hd:[-30,0,0],aL:[-40,0,70],eL:[-30],aR:[-64,0,4],eR:[-4],lL:[-30,0,20],kL:50,lR:[-20,0,20],kR:46});
  c.dark(.93,0x140a34);A.p(DJ(0),999).face('smug');
  c.orbit(0,1.12,[-2.0,1.35,.4],3.1,2.2,126,62,.9,1.7,44,36,'io',6,1.2);
  c.shot(1.12,2.1,[1.2,.6,5.6],[3.6,1.7,5.0],[-.6,1.5,0],[.6,1.5,0],58,54,'io',-6,4,1.45);
  c.shot(2.1,2.92,[4.6,.5,2.4],[4.5,.8,2.8],[1.4,2.2,.2],[1.6,2.75,.2],70,68,'io',-10,-4,1.1);
  c.shot(2.92,3.6,[-.75,1.5,-.5],[-.95,1.55,-.35],[-2.35,1.75,.4],[-2.35,1.72,.4],44,26,'io',0,0,1.15);
  c.shot(3.6,5.1,[.6,1.2,5.9],[-.4,1.6,5.3],[.8,1.7,.2],[.9,1.2,.2],60,54,'io',5,0,1.5);
  for(const t of[.18,.42,.58])c.at(t,()=>c.s('scratch'));
  c.at(.72,()=>c.title({rot:.04}));
  beats.forEach((t,i)=>c.at(t,()=>{beat=1;bt=i+1;c.s('bass',1+i*.06);c.shake(.35);const p=c.v(-1.6,1.1,.4);fx.ring(p,i&1?K2:K,.3,9,.75,[0,PI/2,0]);fx.ring(V(p.x,.05,p.z),i&1?K2:K,.3,9,.75,[-PI/2,0,0]);eq.visible=true;u.ab.value=.014;if(i===0){B.face('scared').p(FLOAT,7)}}));
  c.at(2.2,()=>c.s('rise',1));
  c.at(2.94,()=>{A.p(UP,12);c.s('slowmo')});
  c.at(3.5,()=>{A.p(SL,40).face('angry');c.s('scratch')});
  c.at(3.68,()=>{B.p(CLIPS.fly,999)});
  c.at(3.72,()=>{c.impact(c.v(2.4,.9,.4),{pw:1.0,props:false,hold:.45});for(const t of[0,.1,.2])fx.ring(c.v(-1.4+t*8,1.3,.4),t?K2:K,1,10,.9,[0,PI/2,0]);fx.dust(c.v(2.4,0,.4),24,9,0xd9c8ff,.5);c.s('bass',.7);for(const q of sv){q.o.state='fly';q.o.vel.set(rnd(-1,1),-11,rnd(-1,1));q.o.av.set(rnd(-4,4),0,rnd(-4,4));q.o.tipped=true}});
  c.at(3.95,()=>c.s('bass',.8));c.at(4.25,()=>c.s('bass',.8));
  return(t,dt)=>{
    c.ts=t>2.92&&t<3.68?.25:1;beat=damp(beat,0,6,dt);u.ab.value=damp(u.ab.value,0,7,dt);
    plates.forEach((p,i)=>p.rotation.y+=dt*(t<.7?Math.sin(t*26)*14:5)*(i?1:-1));
    sp.forEach((m,i)=>{m.position.y=-3.4*(1-back((t-.25-i*.12)/.4));const s=1+beat*.07;m.scale.set(s,s,s)});
    const top=ss(1.1,2.9,t)*2.05;if(t<3.68){lift=top+beat*.25;if(t>1.1){B.at(2.4,lift,.4);B.rz=Math.sin(t*2)*16;B.rx=Math.sin(t*1.4)*12}for(const q of sv){const h=lift*q.s*.95;q.o.pos.set(q.x+Math.sin(t*2+q.a)*.12*lift,q.y+h,q.z+Math.cos(t*2.2+q.a)*.1*lift);q.o.q.copy(q.q);_q.setFromAxisAngle(_v.set(Math.sin(q.a),.3,Math.cos(q.a)).normalize(),h*.5+beat*.08);q.o.q.premultiply(_q)}}
    else if(t>=3.72){const k=t-3.72;B.rx=0;B.rz=0;B.at(2.4+k*.6,Math.max(0,.0+k*2.6-k*k*9),.4);B.p(CLIPS.lie,20).face('ko');if(k>.45)A.p(DJ(Math.abs(Math.sin(t*9))),14).face('happy');c.dark(.45,undefined,3);if((c.b2=(c.b2||0)+dt)>.28&&k<1){c.b2=0;beat=1}}
    for(let i=0;i<N;i++){const a=i/N*PI*2,x=Math.cos(a)*6.6,z=Math.sin(a)*4.6,h=.1+(t>1.1?(.3+Math.abs(Math.sin(i*1.7+t*9)*Math.cos(i*.6-t*5))*1.5)*(.35+beat*1.3)*(t>2.92&&t<3.68?.12:1)*(z>.5?.16:1):0);mm.compose(_v.set(x,h/2,z),_q.identity(),_s.set(1,h,1));eq.setMatrixAt(i,mm);cc.set(i&1?K:K2).multiplyScalar(1.1+beat*.8);eq.setColorAt(i,cc)}eq.instanceMatrix.needsUpdate=true;if(eq.instanceColor)eq.instanceColor.needsUpdate=true;
    const on=t>2.92&&t<3.68;if(t<3.72)A.k||(!on&&A.p(DJ(beat),22));c.light(on?c.v(-1.6,2.2,1.4):c.v(t<1.1?-1.6:1.0,1.6,.8),bt&1?K2:K,on?.9:.8+beat*1.8,on?3.4:8);
    if(t>1&&rnd()<.5)fx.A.spawn({x:rnd(-6,6),y:rnd(.2),z:rnd(-3.5,3),vy:rnd(.6,2),l:1,s0:.07,s1:.02,c:rnd()<.5?K:K2,b:2,ty:3})
  }},end(c){for(const o of c.G.props.items)if(o.state==='held'){o.state='fly'}}},
// ================= 5 PIXEL =================
pixel:{dur:4.85,hit:3.5,make(c){const{A,B,fx,u}=c,K=0xff4fc0,K2=0x2fe8ff;
  const vox=(rows,pal,s,dz=1)=>{const q=new GeoB(),H=rows.length,W=rows[0].length;rows.forEach((r,y)=>[...r].forEach((k,x)=>{if(pal[k]!==undefined)for(let d=0;d<dz;d++)q.add(new THREE.BoxGeometry(s,s,s),pal[k],M((x-(W-1)/2)*s,((H-1)/2-y)*s,(d-(dz-1)/2)*s))}));return q};
  const heart=()=>vox(['.XX.XX.','XoXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'],{X:0xff3355,o:0xffffff},.07).mesh({glow:.7,cast:false});
  const hearts=[0,1,2].map(i=>{const m=c.add(heart());m.position.copy(c.v(2.4+(i-1)*.58,2.75,.4));m.visible=false;return m});
  const coin=()=>vox(['.XX.','XooX','XoXX','XoXX','XooX','.XX.'],{X:0xffb81e,o:0xffe98a},.06).mesh({glow:.5,cast:false});const coins=[...Array(8)].map(()=>{const m=c.add(coin());m.visible=false;return m});
  const pad=c.add(vox(['.XXXXXXX.','XoXXXXaXX','oooXXXXbX','XoXXXXXXX','XX.....XX'],{X:0x2c2f6b,o:0xffffff,a:0xff4fc0,b:0x2fe8ff},.055,2).mesh({glow:.3}));
  // Riesenhammer aus Bloecken
  const hm=c.add(new THREE.Group()),hb=new GeoB(),S=.3,pal=[0xff4fc0,0xd9379f,0xff86d6];for(let x=-4;x<=4;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){if(Math.abs(x)<4&&Math.abs(y)<2&&Math.abs(z)<2)continue;if(Math.abs(y)===2&&Math.abs(z)===2)continue;const e=Math.abs(x)===4||Math.abs(x)===3;hb.add(new THREE.BoxGeometry(S,S,S),e?[0x2fe8ff,0x1fb8e0][(x+y+z)&1]:pal[((x*7+y*3+z*5)%3+3)%3],M(y*S,x*S,z*S))}for(let k=3;k<17;k++)hb.add(new THREE.BoxGeometry(S*.9,S,S*.9),k&1?0xffe14a:0xe0a52a,M(-k*S,0,0));
  hm.add(hb.mesh({glow:.12,ink:1.4}));hm.visible=false;hm.scale.x=c.dir;const pv=new THREE.Group();
  // Blockmauern
  const bl=[],blk=new GeoB().add(new THREE.BoxGeometry(.56,.56,.56),0xc86a3a).add(new THREE.BoxGeometry(.58,.07,.58),0x6a2f1a,M(0,-.02,0)).add(new THREE.BoxGeometry(.07,.3,.58),0x6a2f1a,M(.1,.14,0));const bgq=blk.build();
  for(let i=0;i<14;i++){const m=new THREE.Group(),q=new THREE.Mesh(bgq,toon({glow:.15}));q.castShadow=true;m.add(q,new THREE.Mesh(bgq,ink(1)));c.add(m);const s=i<7?-1:1,k=i%7;m.userData={x:2.4+(k%3-1)*.58+(k>5?0:0),y:.28+((k/3)|0)*.57,z:.4+s*1.15,t:1.5+i*.055};m.visible=false;bl.push(m)}
  const PAD=st({hr:[4,0,0],ch:[6,0,0],hd:[16,0,0],aL:[-46,-28,4],eL:[-62,-6],aR:[-46,-28,4],eR:[-62,-6],lL:[-6,0,12],kL:12,lR:[-2,0,12],kR:12});
  const PADU=st({hr:[-6,0,0],ch:[-14,0,0],hd:[-16,0,0],aL:[-150,-20,10],eL:[-50],aR:[-150,-20,10],eR:[-50],lL:[-6,0,16],lR:[-2,0,16]});
  const LOOK=st({hr:[-4,0,0],ch:[-14,0,0],hd:[-44,0,0],aL:[-20,0,40],eL:[-60],aR:[-20,0,40],eR:[-60],lL:[-10,0,12],kL:26,lR:[-10,0,12],kR:26});
  c.dark(.55,0x1a1450);A.p(PAD,999).face('smug');B.p(GUARD,999).face('neutral');
  c.orbit(0,1.3,[-2.4,1.2,.4],3.0,1.9,38,96,1.3,1.35,44,36,'io',0,1.15);
  c.shot(1.3,2.3,[.2,1.9,5.2],[.9,1.7,4.6],[2.2,1.5,.4],[2.4,1.6,.4],50,42,'io',0,0,1.15);
  c.shot(2.3,3.16,[.5,.75,4.4],[.9,.7,4.0],[2.1,1.7,.4],[2.2,2.25,.3],62,62,'io',-8,4,1.15);
  c.shot(3.16,3.5,[-1.6,1.7,5.0],[-1.3,1.6,4.7],[1.9,2.3,.3],[2.1,1.6,.3],56,52,'i',0,0,1.35);
  c.shot(3.5,4.9,[.6,.9,5.0],[0,1.2,5.5],[1.9,1.2,.4],[.5,1.1,.4],54,54,'io',3,0,1.6);
  for(const t of[.1,.25,.4,.55])c.at(t,()=>c.s('blip',.7+t));
  c.at(.62,()=>{c.s('glass');u.flashA.value=.25;c.shake(.25)});
  c.at(.74,()=>c.title({near:true,rot:0,draw(x,l,X,Y,px,d){const F={G:'0111010001100001011110001100010111',A:'01110100011000111111100011000110001',M:'10001110111010110101100011000110001',E:'11111100001000011110100001000011111',O:'01110100011000110001100011000101110',V:'10001100011000110001100010101000100',R:'11110100011000111110101001001010001'};F.G='01110100011000010111100011000101110';
    x.setTransform(1,0,0,1,0,0);const W=x.canvas.width,H=x.canvas.height,n=[...l].reduce((a,q)=>a+(q===' '?3:6),0)-1,z=Math.min(W*.95/(n+1),H*.9/8.4);let ox=(W-n*z)/2;const oy=Y-3.5*z,ps=[];for(const q of l){if(q!==' ')for(let i=0;i<35;i++)if(F[q]?.[i]==='1')ps.push([ox+(i%5)*z,oy+(i/5|0)*z,i/5|0]);ox+=z*(q===' '?3:6)}
    for(const[dx,dy]of[[0,1.1],[.35,.35],[-.35,.35],[.35,-.3],[-.35,-.3]]){x.fillStyle='#0c0818';for(const[a,b]of ps)x.fillRect(a+dx*z,b+dy*z,z+1,z+1)}for(const[a,b,r]of ps){x.fillStyle=r<3?'#fff':r<4?'#ff9fdc':d.hex;x.fillRect(a,b,z+1,z+1)}}}));
  c.at(1.34,()=>{hearts.forEach(h=>h.visible=true);c.s('blip',1.4)});
  bl.forEach((m,i)=>i<10&&c.at(m.userData.t,()=>{m.visible=true;if(i%2===0)c.s('block')}));
  [1.75,1.98,2.2].forEach((t,i)=>c.at(t,()=>{const h=hearts[2-i];h.visible=false;for(let k=0;k<12;k++)fx.N.spawn({x:h.position.x,y:h.position.y,z:h.position.z,vx:rnd(-3,3),vy:rnd(0,4),vz:rnd(-2,2),g:10,l:.6,s0:.06,s1:.05,c:0xff3355,ty:3,rot:0});c.s('blip',.9-i*.22);B.face('scared')}));
  c.at(2.32,()=>{hm.visible=true;B.p(LOOK,12);A.p(PADU,14).face('happy');c.s('rise',1.3)});
  c.at(3.12,()=>c.s('bigwhoosh'));
  c.at(3.5,()=>{c.impact(c.v(2.4,.5,.4),{pw:1.5});for(let k=0;k<90;k++){const a=rnd(6.3),v=rnd(2,9);fx.N.spawn({x:c.X(2.4)+rnd(-1,1),y:rnd(.2,1),z:.4+rnd(-1,1),vx:Math.cos(a)*v,vy:rnd(2,9),vz:Math.sin(a)*v,g:14,l:rnd(.7,1.4),s0:rnd(.07,.17),s1:.05,c:pick([0xff4fc0,0x2fe8ff,0xffe14a,0xc86a3a,0xffffff]),ty:3,rot:0,fl:1})}bl.forEach(m=>m.visible=false);c.s('blip',.4)});
  c.at(4.2,()=>{c.s('quack');fx.word('BOING',c.v(2.4,1.6,.9),'#fff','#1fb0e0',1)});
  return(t,dt)=>{
    const pr=Math.min(c.u.res.value.y,c.u.res.value.x*1.25)/96;u.pix.value=(t<.62?[0,1,1.6,2.2][Math.min(3,t/.16|0)]/2.2:1)*pr*(t>4.5?Math.max(.0,1-(t-4.5)*4):1);if(u.pix.value<pr*.3)u.pix.value=0;u.quant.value=t>.3&&t<4.6?.85:0;u.sat.value=1.35;
    pad.position.copy(A.w('handL').add(A.w('handR')).multiplyScalar(.5)).add(V(0,.02,0));pad.rotation.set(t>2.3&&t<3.5?-.4:.5,A.g.rotation.y+PI,0);if(t<1.3&&((t*12)|0)%3===0)A.an.cur[20]-=3;
    coins.forEach((m,i)=>{m.visible=t>.62&&t<1.3;const a=t*2.4+i*PI/4;m.position.copy(c.v(-2.95,1.5+Math.sin(a)*1.0,.4+Math.cos(a)*1.05));m.rotation.y=PI/2+((t*8|0)+i)*PI/4});
    hearts.forEach((m,i)=>{m.position.y=2.75+((t*4|0)+i&1?.06:0)});
    for(const m of bl)if(m.visible){const q=m.userData,k=clamp((t-q.t)/.14);m.position.copy(c.v(q.x,lerp(5,q.y,k*k),q.z))}
    if(t<2.4)c.light(c.v(-2,1.5,1.4),K,.5,5);
    if(t>=2.32&&t<3.5){const fall=easeIn((t-3.16)/.34),ap=ss(2.32,2.75,t);hm.position.copy(c.v(2.4,lerp(lerp(8,3.75,ap),1.25,fall),.3));const sh=(1-fall)*Math.sin(t*40)*.03;hm.rotation.z=(-.12*(1-fall)+sh)*c.dir;const wz=1;hm.scale.set(c.dir*wz,1,1);hm.rotation.z+=c.dir*PI/2*0;c.light(c.v(2.4,1.6,1.6),K2,.7,4)}
    hm.traverse(m=>{const u0=m.material?.userData?.u;if(u0?.uFlashA){u0.uFlashA.value=c.hold>0?1:0;u0.uFlash.value.set(0x030108)}});if(t>=3.5){const k=t-3.5;hm.visible=k<.42;hm.position.y=1.25+(k<.1?0:(k-.1)*12);B.p(STAND,20).face('ko');if(k<.7){B.sc.set(1.7,.1,1.7);B.at(2.4,.02,.4)}else if(k<.95){const q=back((k-.7)/.22);B.sc.set(lerp(1.7,1,q),lerp(.1,1,q),lerp(1.7,1,q));B.y=Math.sin((k-.7)/.25*PI)*.5}else{B.sc.set(1,1,1);B.at(2.4,0,.4).p(CLIPS.lie,12)}c.light(c.v(2.4,1.2,.8),K,Math.max(0,1.6-k*2),5);if(k>.4)A.p(PADU,10).face('happy')}
  }}},
};
const _q=new THREE.Quaternion(),_v=V(),_s=V();
