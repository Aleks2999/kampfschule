import {THREE,V,GeoB,P,M,toon,ink,canvasTex,rnd,clamp,lerp,ss,damp,PI,D2R,G,pick} from './core.js';
export const ROOM={x:7.9,z:5.4,h:4.3};
export const SPOT={mySeat:V(-2.0,0,-3.75),opSeat:V(5.0,0,-3.75),window:V(-5.2,0,-4.7),closet:V(6.75,0,-4.35),pult:V(-6.15,0,.1),door:V(7.5,0,1.7)};
const WALL=0xffe3a0,WALL2=0x47b39c,WOOD=0xe9a558,WOODD=0xb9713a;
const _q=new THREE.Quaternion(),_v=V(),_v2=V(),UP=V(0,1,0);
function shadowless(m){m.traverse(o=>{o.castShadow=false});return m}
export function texPlane(w,h,tex,o={}){const m=new THREE.Mesh(P.plane(w,h),toon({map:tex,transparent:o.tr,rimA:0,glow:o.glow,side:o.side}));m.receiveShadow=!o.glow;return m}
const txt=(g,s,x,y,px,c,f='Bangers',a='center')=>{g.font=`${px}px ${f}, "Arial Black", sans-serif`;g.textAlign=a;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};

// ---------- umkippbare Moebel ----------
const HALF={desk:[.36,.375,.58],chair:[.23,.43,.22]};
function deskGeo(){const b=new GeoB(),c=0xffffff;
  b.add(P.box(.68,.05,1.16,.02),0xf3bb6c,M(0,.35,0)).add(P.box(.6,.1,1.0,.02),0xd98f45,M(0,.28,0));
  for(const x of[-.29,.29])for(const z of[-.52,.52])b.add(P.cyl(.024,.02,.66,7),0x3d63c9,M(x,0,z));
  for(const z of[-.52,.52])b.add(P.box(.58,.035,.035,.01),0x3d63c9,M(0,-.3,z));
  b.add(P.box(.03,.035,1.04,.01),0x3d63c9,M(.0,-.3,0));return b}
function chairGeo(){const b=new GeoB();
  b.add(P.box(.42,.045,.42,.02),0xffffff,M(0,.02,0)).add(P.box(.04,.24,.4,.018),0xffffff,M(.2,.29,0,0,0,-8));
  for(const x of[-.17,.17])for(const z of[-.17,.17])b.add(P.cyl(.02,.018,.44,6),0x8a93ad,M(x,-.21,z));
  for(const z of[-.15,.15])b.add(P.cyl(.016,.016,.32,6),0x8a93ad,M(.19,.15,z,0,0,-8));return b}
export class Props{
  constructor(scene){
    this.items=[];this.onHit=null;
    const mk=(geoB,n)=>{const g=geoB.build(),m=new THREE.InstancedMesh(g,toon({rimA:.06}),n),l=new THREE.InstancedMesh(g,ink(.9),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=l.frustumCulled=false;scene.add(m,l);return{m,l}};
    const rows=[[-2.5,-3.75,'me'],[-.1,-3.75],[2.2,-3.75],[4.5,-3.75,'op'],[-4.3,4.3],[-1.7,4.35],[1.2,4.3],[4.0,4.35],[6.3,3.9]];
    this.im={desk:mk(deskGeo(),rows.length),chair:mk(chairGeo(),rows.length)};
    const cc=[0xff5a4a,0x2e9bf0,0xffc62e,0x3ecf7a,0xff8a2b];
    rows.forEach(([x,z,o],i)=>{this.add('desk',i,x,z,rnd(-.06,.06),o);this.add('chair',i,x+.62,z+rnd(-.05,.05),rnd(-.25,.25),o);this.im.chair.m.setColorAt(i,new THREE.Color(o==='me'?0xff3b2e:cc[i%5]))});
    this.reset();
  }
  add(type,i,x,z,ry,own){this.items.push({type,i,own,home:V(x,HALF[type][1],z),hq:new THREE.Quaternion().setFromAxisAngle(UP,own?0:ry),pos:V(),q:new THREE.Quaternion(),vel:V(),av:V(),state:'stand',tipped:false,r:type==='desk'?.5:.28,hide:false})}
  reset(){for(const o of this.items){o.pos.copy(o.home);o.q.copy(o.hq);o.vel.set(0,0,0);o.av.set(0,0,0);o.state='stand';o.tipped=false;o.hide=false;this.write(o)}}
  // Moebelstueck wegschleudern
  knock(o,dx,dz,pw=1){if(o.own||o.state==='held')return false;const first=!o.tipped;o.tipped=true;o.state='fly';
    const k=o.type==='desk'?1:1.35;o.vel.set(dx*2.6*pw*k,(1.9+pw*1.1)*k*.9,dz*2.6*pw*k);o.av.set(dz*4.2*k+rnd(-1,1),rnd(-2,2),-dx*4.2*k+rnd(-1,1));return first}
  push(x,z,r,vx,vz,force){ // Figur gegen Moebel: schubst oder kippt um
    for(const o of this.items){if(o.state!=='stand'||o.hide)continue;const dx=o.pos.x-x,dz=o.pos.z-z,R=o.r+r,d2=dx*dx+dz*dz;if(d2>R*R)continue;const d=Math.sqrt(d2)||.01;
      if(force>5.2&&!o.own){if(this.knock(o,dx/d,dz/d,clamp(force/7,.7,1.6)))this.onHit?.(o,force)}
      else return{x:x-dx/d*(R-d),z:z-dz/d*(R-d),o}}
    return null}
  write(o){const{m,l}=this.im[o.type];_v2.setScalar(o.hide?0:1);const a=new THREE.Matrix4().compose(o.pos,o.q,_v2);m.setMatrixAt(o.i,a);l.setMatrixAt(o.i,a);m.instanceMatrix.needsUpdate=l.instanceMatrix.needsUpdate=true}
  update(dt){for(const o of this.items){if(o.state==='stand'||o.state==='rest')continue;if(o.state==='held'){this.write(o);continue}
    if(o.state==='fly'){o.vel.y-=15*dt;o.pos.addScaledVector(o.vel,dt);const w=o.av.length();if(w>.01){_q.setFromAxisAngle(_v.copy(o.av).divideScalar(w),w*dt);o.q.premultiply(_q)}
      const X=ROOM.x-.5,Z=ROOM.z-.4;if(Math.abs(o.pos.x)>X){o.pos.x=clamp(o.pos.x,-X,X);o.vel.x*=-.4}if(Math.abs(o.pos.z)>Z){o.pos.z=clamp(o.pos.z,-Z,Z);o.vel.z*=-.4}
      const h=HALF[o.type],mn=Math.min(...h);
      if(o.pos.y<mn+.12&&o.vel.y<0){if(o.vel.y<-2.4){o.vel.y*=-.32;o.vel.x*=.6;o.vel.z*=.6;o.av.multiplyScalar(.5);this.onBounce?.(o)}
        else{let bd=-2,ba=0,bs=1;for(let a=0;a<3;a++)for(const s of[1,-1]){if(a===1&&s===1)continue;_v.set(a===0?s:0,a===1?s:0,a===2?s:0).applyQuaternion(o.q);if(_v.y>bd){bd=_v.y;ba=a;bs=s}}
          _v.set(ba===0?bs:0,ba===1?bs:0,ba===2?bs:0).applyQuaternion(o.q);o.tq=new THREE.Quaternion().setFromUnitVectors(_v,UP).multiply(o.q);o.ty=h[ba];o.state='settle';o.t=0}}}
    else if(o.state==='settle'){o.t+=dt;const k=1-Math.exp(-14*dt);o.q.slerp(o.tq,k);o.pos.y=lerp(o.pos.y,o.ty,k);o.vel.multiplyScalar(Math.exp(-7*dt));o.pos.x+=o.vel.x*dt;o.pos.z+=o.vel.z*dt;if(o.t>.6){o.state='rest';o.q.copy(o.tq);o.pos.y=o.ty}}
    this.write(o)}}
}
// ---------- Klassenzimmer ----------
export class Classroom{
  constructor(){
    const g=this.g=new THREE.Group(),{x:X,z:Z,h:H}=ROOM,W=X+.1,D=Z+.1;
    // Boden
    const fl=canvasTex(1024,1024,(c,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)&1?'#f0b77c':'#f6c48c';c.fillRect(i*128,j*128,128,128);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(i*128+10,j*128+10,60,8);c.strokeStyle='rgba(120,60,20,.28)';c.lineWidth=4;c.strokeRect(i*128,j*128,128,128)}
      c.strokeStyle='rgba(70,40,20,.25)';c.lineWidth=5;c.lineCap='round';for(let i=0;i<16;i++){const a=rnd(w),b=rnd(h),t=rnd(6);c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+Math.cos(t)*40,b+Math.sin(t)*20,a+Math.cos(t)*80,b+Math.sin(t)*70);c.stroke()}});
    fl.wrapS=fl.wrapT=THREE.RepeatWrapping;fl.repeat.set(2,1.4);
    this.floor=new THREE.Mesh(P.plane(W*2,D*2),toon({map:fl,rimA:0}));this.floor.rotation.x=-PI/2;this.floor.receiveShadow=true;g.add(this.floor);
    // Waende: nur von innen sichtbar
    const b=new GeoB(),wall=(w,h,x,y,z,ry,c)=>b.add(P.plane(w,h),c,M(x,y,z,0,ry,0));
    const low=1.15;
    const seg=(x0,x1,y0,y1,c,c2)=>{ // Rueckwand-Stueck
      if(y0<low){wall(x1-x0,Math.min(y1,low)-y0,(x0+x1)/2,(y0+Math.min(y1,low))/2,-D,0,c2);if(y1>low)wall(x1-x0,y1-low,(x0+x1)/2,(low+y1)/2,-D,0,c)}else wall(x1-x0,y1-y0,(x0+x1)/2,(y0+y1)/2,-D,0,c)};
    const win=[[-6.5,-3.9],[-3.3,-.7],[-.1,2.5],[3.1,5.7]];this.win=win;let px=-W;
    for(const[a,c]of win){seg(px,a,0,H,WALL,WALL2);seg(a,c,0,1.0,WALL,WALL2);seg(a,c,3.3,H,WALL,WALL2);px=c}seg(px,W,0,H,WALL,WALL2);
    wall(D*2,H-low,-W,(H+low)/2,0,90,WALL);wall(D*2,low,-W,low/2,0,90,WALL2);
    const dz=SPOT.door.z;for(const[a,c]of[[-D,dz-.62],[dz+.62,D]]){wall(c-a,H-low,W,(H+low)/2,(a+c)/2,-90,WALL);wall(c-a,low,W,low/2,(a+c)/2,-90,WALL2)}
    wall(1.24,H-2.35,W,(H+2.35)/2,dz,-90,WALL);
    wall(W*2,H-low,0,(H+low)/2,D,180,0xf3d48c);wall(W*2,low,0,low/2,D,180,WALL2);
    b.add(P.plane(W*2,D*2),0xfff3d6,M(0,H,0,90,0,0));
    const sh=new THREE.Mesh(b.build(),toon({rimA:0}));sh.receiveShadow=true;g.add(sh);this.shell=sh;
    // Verlaengerung nach vorn: nur fuer Hochkant-Filme, damit man nicht ins Leere schaut
    const ap=this.apron=new THREE.Group(),a2=new GeoB();const f2=new THREE.Mesh(this.floor.geometry,this.floor.material);f2.rotation.x=-PI/2;f2.position.z=D*2;ap.add(f2);for(const s of[-1,1]){a2.add(P.plane(D*2,H-low),WALL,M(s*W,(H+low)/2,D*2,0,-s*90,0)).add(P.plane(D*2,low),WALL2,M(s*W,low/2,D*2,0,-s*90,0))}a2.add(P.plane(W*2,D*2),0xfff3d6,M(0,H,D*2,90,0,0));ap.add(new THREE.Mesh(a2.build(),sh.material));ap.visible=false;g.add(ap);
    // Einrichtung (ein Mesh)
    const f=new GeoB(),W0=0xffffff;
    f.add(P.box(W*2,.1,.06,.02),0x2e7f6e,M(0,low,-D+.03)).add(P.box(.06,.1,D*2,.02),0x2e7f6e,M(-W+.03,low,0)).add(P.box(W*2,.16,.06,.02),0xfff6e0,M(0,.08,-D+.03)).add(P.box(.06,.16,D*2,.02),0xfff6e0,M(-W+.03,.08,0));
    for(const[a,c]of win){const m=(a+c)/2,w=c-a;for(const y of[1.0,3.3])f.add(P.box(w+.2,.11,.2,.02),W0,M(m,y,-D+.02));for(const x of[a,c,m])f.add(P.box(x===m?.07:.11,2.3,.16,.02),W0,M(x,2.15,-D+.02));f.add(P.box(w,.06,.1,.02),W0,M(m,2.65,-D+.02));
      f.add(P.box(w+.3,.05,.36,.02),W0,M(m,1.02,-D+.16));
      for(let k=0;k<9;k++)f.add(P.box(w/11,.62,.1,.03),0xf4f0e6,M(a+w*(k+1)/10,.52,-D+.14));}
    // Vorhaenge
    const cu=[0xff6b5e,0xff6b5e,0xff6b5e,0xff6b5e];win.forEach(([a,c],i)=>{for(const[s,x]of[[1,a-.12],[-1,c+.12]])for(let k=0;k<3;k++)f.add(P.cap(.085,2.25,7),k&1?0xe0463c:cu[i],M(x+s*k*.12,2.2,-D+.2,0,0,0,1,1,.8))});
    f.add(P.cyl(.03,.03,13,6),0x8a6a4a,M(-.4,3.48,-D+.22,0,0,90));
    // Tafel links
    f.add(P.box(.1,1.75,4.9,.03),WOODD,M(-W+.05,2.25,.1)).add(P.box(.22,.06,4.6,.02),WOODD,M(-W+.16,1.38,.1));
    for(let k=0;k<5;k++)f.add(P.cyl(.022,.022,.13,6),[0xffffff,0xffe14a,0xff7ab0,0x7ad4ff,0xffffff][k],M(-W+.18,1.43,-1.2+k*.24,90,0,0));
    f.add(P.box(.1,.07,.22,.02),0xffe14a,M(-W+.18,1.45,1.5));
    // Schrank
    const cx=SPOT.closet.x+.15,cz=-D+.42;f.add(P.box(1.35,2.5,.78,.03),0xc77f3f,M(cx,1.25,cz)).add(P.box(1.45,.1,.86,.03),WOODD,M(cx,2.53,cz));
    f.add(P.sph(.2,12,10),0x3aa0e8,M(cx-.3,2.86,cz)).add(P.tor(.235,.018,6,18,PI),0xffc62e,M(cx-.3,2.86,cz,0,0,-70)).add(P.cyl(.1,.13,.06,10),0xffc62e,M(cx-.3,2.6,cz)).add(P.box(.5,.16,.36,.02),0xff6b5e,M(cx+.33,2.66,cz)).add(P.box(.42,.1,.3,.02),0x47b3ff,M(cx+.3,2.79,cz,0,12,0));
    // Lehrerpult
    const p=SPOT.pult;f.add(P.box(.95,.07,2.1,.025),0xc77f3f,M(p.x,.82,p.z)).add(P.box(.86,.74,.07,.02),WOOD,M(p.x,.42,p.z-.98)).add(P.box(.86,.74,.07,.02),WOOD,M(p.x,.42,p.z+.98)).add(P.box(.06,.46,1.96,.02),WOODD,M(p.x+.36,.55,p.z));
    f.add(P.box(.3,.06,.22,.01),0xff4a4a,M(p.x-.05,.89,p.z-.6,0,20,0)).add(P.box(.3,.05,.22,.01),0x3d8bff,M(p.x-.05,.95,p.z-.6,0,5,0)).add(P.cyl(.06,.05,.13,10),0xffffff,M(p.x+.1,.92,p.z+.2)).add(P.sph(.085,10,8),0xe8362c,M(p.x-.1,.94,p.z+.65)).add(P.cyl(.01,.01,.07,5),0x3b7a2a,M(p.x-.1,1.04,p.z+.65,0,0,15));
    // Pinnwand, Uhr, Lautsprecher rechts
    f.add(P.box(.07,1.3,2.3,.03),WOODD,M(W-.04,2.2,-1.6)).add(P.cyl(.3,.3,.08,20),0x22304f,M(W-.05,3.3,1.7,0,0,90)).add(P.cyl(.25,.25,.1,20),0xffffff,M(W-.05,3.3,1.7,0,0,90)).add(P.box(.03,.17,.025,.005),0x22304f,M(W-.11,3.37,1.7)).add(P.box(.03,.025,.13,.005),0x22304f,M(W-.11,3.3,1.76));
    // Tuerrahmen
    for(const z of[dz-.67,dz+.67])f.add(P.box(.2,2.42,.1,.02),WOODD,M(W,1.2,z));f.add(P.box(.2,.1,1.44,.02),WOODD,M(W,2.4,dz));
    // Papierkorb, Pflanze, Wandhaken, Jacken
    f.add(P.cyl(.2,.15,.42,12),0x3d63c9,M(7.3,.21,3.1)).add(P.ico(.09),W0,M(7.25,.45,3.1)).add(P.ico(.08),W0,M(7.38,.44,3.05)).add(P.ico(.08),W0,M(7.0,.08,3.4));
    f.add(P.cyl(.2,.15,.34,10),0xe0603a,M(-7.3,.17,-4.7));for(let k=0;k<9;k++)f.add(P.sph(.12,8,6),k&1?0x3fae4f:0x2c8c48,M(-7.3+Math.cos(k*2.4)*.16,.62+k*.075,-4.7+Math.sin(k*2.4)*.16,k*30,k*50,40,.7,1.9,.5));
    for(let k=0;k<4;k++){const z=-4.3+k*.36;f.add(P.cap(.13,.42,8),[0xff8a2b,0x3a62e0,0xe04c9a,0x36b37e][k],M(W-.16,1.5,z-.1,0,0,4))}f.add(P.box(.05,.09,1.6,.02),WOODD,M(W-.04,1.86,-3.9));
    const fm=f.mesh({ink:.85,rimA:.05});g.add(fm);
    // Deckenlampen
    const lg=new GeoB();    for(const x of[-4.6,0,4.6])lg.add(P.box(1.9,.1,.42,.03),0xffffff,M(x,H-.35,-.6)).add(P.cyl(.012,.012,.3,4),0x666666,M(x-.7,H-.15,-.6)).add(P.cyl(.012,.012,.3,4),0x666666,M(x+.7,H-.15,-.6));
    g.add(lg.mesh({cast:false,ink:.85}));
    const lamp=new THREE.Mesh(new GeoB().add(P.box(1.75,.03,.32,.01),0xfff3c0,M(-4.6,0,0)).add(P.box(1.75,.03,.32,.01),0xfff3c0).add(P.box(1.75,.03,.32,.01),0xfff3c0,M(4.6,0,0)).build(),toon({glow:1}));lamp.position.set(0,H-.415,-.6);g.add(lamp);
    // Tafelbild
    const bt=canvasTex(1024,352,(c,w,h)=>{c.fillStyle='#1f6150';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.strokeStyle=`rgba(255,255,255,${rnd(.015,.05)})`;c.lineWidth=rnd(10,40);c.beginPath();const y=rnd(h);c.moveTo(rnd(w),y);c.lineTo(rnd(w),y+rnd(-60,60));c.stroke()}
      const k='#f2fbf2';txt(c,'HEUTE: STILLARBEIT!',360,70,74,k);c.strokeStyle='#ffe14a';c.lineWidth=6;c.beginPath();c.moveTo(80,116);c.quadraticCurveTo(360,100,650,118);c.stroke();
      txt(c,'a² + b² = c²',230,190,56,'#9fe6ff');txt(c,'PSSST!!',250,280,66,'#ff9ec4');
      c.strokeStyle=k;c.lineWidth=5;c.beginPath();c.moveTo(470,300);c.lineTo(620,300);c.lineTo(620,170);c.closePath();c.stroke();
      // Lehrerin-Kritzelei
      c.save();c.translate(850,190);c.beginPath();c.arc(0,0,66,0,7);c.stroke();c.beginPath();c.arc(0,-82,26,0,7);c.stroke();for(const s of[-1,1]){c.beginPath();c.arc(s*26,-8,17,0,7);c.stroke();c.beginPath();c.moveTo(s*10,-36);c.lineTo(s*44,-50);c.stroke()}c.beginPath();c.arc(0,48,22,PI*1.15,PI*1.85);c.stroke();c.restore();txt(c,'♥ nicht',850,310,34,'#ff9ec4')});
    const bd=texPlane(4.7,1.6,bt);bd.rotation.y=PI/2;bd.position.set(-W+.115,2.25,.1);g.add(bd);
    const pt=canvasTex(720,400,(c,w,h)=>{c.fillStyle='#d9a566';c.fillRect(0,0,w,h);c.fillStyle='rgba(120,70,20,.25)';for(let i=0;i<500;i++)c.fillRect(rnd(w),rnd(h),3,3);
      const card=(x,y,cw,ch,a,bg,fn)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-cw/2+5,-ch/2+6,cw,ch);c.fillStyle=bg;c.fillRect(-cw/2,-ch/2,cw,ch);fn();c.fillStyle='#e8352e';c.beginPath();c.arc(0,-ch/2+10,8,0,7);c.fill();c.restore()};
      card(120,110,180,150,-.06,'#fff',()=>{txt(c,'KLASSE 8',0,-20,38,'#2743c9');txt(c,'Die Besten!',0,25,28,'#222')});
      card(340,120,190,180,.05,'#ffe14a',()=>{txt(c,'PAUSE',0,-30,50,'#e8352e');txt(c,'10:15 – 10:35',0,20,26,'#222');txt(c,'Kiosk: Brezel 1 €',0,54,20,'#222')});
      card(580,110,200,160,-.03,'#bff0ff',()=>{txt(c,'Bitte nicht',0,-34,30,'#222');txt(c,'KÄMPFEN!',0,8,46,'#e8352e');txt(c,'(wirklich nicht)',0,46,20,'#222')});
      card(200,300,260,130,.04,'#ffc4dd',()=>{txt(c,'Klassenfahrt',0,-16,36,'#7a2b6b');txt(c,'Zettel abgeben!!',0,24,26,'#222')});
      card(520,300,300,140,-.05,'#fff',()=>{c.fillStyle='#8fd0f5';c.fillRect(-130,-45,260,100);c.fillStyle='#4fae5a';for(const[a,b,r]of[[-70,-5,34],[-50,30,20],[20,-10,30],[40,20,26],[95,25,18]]){c.beginPath();c.ellipse(a,b,r*1.3,r,0,0,7);c.fill()}})});
    const pn=texPlane(2.16,1.16,pt);pn.rotation.y=-PI/2;pn.position.set(W-.085,2.2,-1.6);g.add(pn);
    // Draussen: Himmel, Wiese, Baeume, Turnhalle
    const sky=texPlane(60,24,canvasTex(1024,512,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#3aa5f5');q.addColorStop(.75,'#bdeeff');q.addColorStop(1,'#eafcff');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='#fff';for(const[x,y,s]of[[150,190,1],[420,120,1.4],[700,210,1.1],[900,130,.9],[560,290,.8]])for(const[a,b,r]of[[-46,8,24],[-15,-8,34],[22,-4,30],[52,10,20]]){c.beginPath();c.ellipse(x+a*s,y+b*s,r*s*1.15,r*s*.8,0,0,7);c.fill()}}),{glow:.8});
    sky.position.set(0,7,-26);g.add(sky);this.sky=sky;
    const o=new GeoB();o.add(P.plane(60,22),0x9bd14f,M(0,-.6,-16.5,-90,0,0)).add(P.plane(60,5),0xd9cfc0,M(0,-.58,-9,-90,0,0));
    for(const[x,z,s]of[[-11,-15,1.2],[-5.5,-18,1.4],[1,-16,1],[7,-19,1.5],[12,-15,1.1]]){o.add(P.cyl(.25*s,.35*s,2.6*s,8),0x8a5a33,M(x,.6*s,z));for(const[a,e,r]of[[0,3,1.5],[-1,2.3,1.1],[1,2.4,1.15],[.2,4,1]])o.add(P.ico(r*s,1),e>2.8?0x4fc257:0x36a34a,M(x+a*s,e*s,z))}
    o.add(P.box(14,4,3,.05),0xf08a5a,M(-15,1.4,-23)).add(P.box(14.6,.5,3.4,.05),0xc2502e,M(-15,3.5,-23));
    const om=o.mesh({ink:.8,cast:false,recv:false,glow:.25});g.add(om);this.out=om;
    // offenes Fenster (Fluchtweg)
    this.pane=new THREE.Group();const pg=new GeoB();pg.add(P.box(1.25,.07,.06,.01),W0,M(.62,1.08,0)).add(P.box(1.25,.07,.06,.01),W0,M(.62,-1.08,0)).add(P.box(.07,2.2,.06,.01),W0,M(.03,0,0)).add(P.box(.07,2.2,.06,.01),W0,M(1.22,0,0));this.pane.add(pg.mesh({ink:.8}));this.pane.position.set(-6.45,2.15,-D+.1);this.pane.rotation.y=-.9;g.add(this.pane);
    const gm=new THREE.MeshBasicMaterial({color:0xd8f6ff,transparent:true,opacity:.16,depthWrite:false});for(const[a,c]of win.slice(1)){const m=new THREE.Mesh(P.plane(c-a,2.3),gm);m.position.set((a+c)/2,2.15,-D-.02);g.add(m)}
    // Tuer (beweglich), Klinke, Schranktuer
    this.door=new THREE.Group();const dg=new GeoB();dg.add(P.box(.07,2.32,1.22,.02),0x3d8bd9,M(0,1.17,-.61)).add(P.box(.09,.7,.5,.02),0xbfe8ff,M(0,1.75,-.61)).add(P.box(.085,.5,.8,.02),0x2f6fb5,M(0,.5,-.61));this.door.add(dg.mesh({ink:.9}));
    this.knob=new THREE.Group();this.knob.add(new GeoB().add(P.cyl(.02,.02,.16,8),0xffd34a,M(0,0,0,0,0,90)).add(P.cap(.024,.15,8),0xffd34a,M(-.08,0,.08,90,0,0)).mesh({ink:.8}));this.knob.position.set(0,1.1,-1.12);this.door.add(this.knob);
    this.door.position.set(W,0,dz+.61);g.add(this.door);
    this.closet=new THREE.Group();this.closet.add(new GeoB().add(P.box(1.18,2.3,.05,.02),0xe09a55,M(.59,0,0)).add(P.box(.9,.9,.06,.02),0xd18846,M(.59,.55,.005)).add(P.box(.9,.9,.06,.02),0xd18846,M(.59,-.55,.005)).add(P.sph(.04,8,6),0xffd34a,M(1.06,0,.06)).mesh({ink:.9}));this.closet.position.set(cx-.59,1.25,cz+.4);g.add(this.closet);
    // Sonnenstrahlen
    const rt=canvasTex(8,128,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,240,190,.55)');q.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=q;c.fillRect(0,0,w,h)});
    this.rayM=new THREE.MeshBasicMaterial({map:rt,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:.42});
    this.rays=new THREE.Group();for(const[a,c]of win)for(const k of[0,1]){const w=(c-a)/2-.12,x=a+w/2+.06+k*(w+.12);const q=new THREE.BufferGeometry();const x0=x-w/2,x1=x+w/2,dx=1.5;q.setAttribute('position',new THREE.Float32BufferAttribute([x0,3.25,-D+.1,x1,3.25,-D+.1,x0+dx,.02,-.2,x1+dx,.02,-.2],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));q.setIndex([0,2,1,1,2,3]);this.rays.add(new THREE.Mesh(q,this.rayM))}g.add(this.rays);
    // Markierung: mein Platz
    const my=texPlane(.5,.34,canvasTex(192,128,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.strokeStyle='#e8352e';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);txt(c,'MEIN',w/2,42,46,'#2743c9');txt(c,'PLATZ',w/2,88,46,'#2743c9')}));my.rotation.set(-PI/2,0,-.2);my.position.set(-2.55,.757,-3.5);g.add(my);
    g.traverse(o=>{o.matrixAutoUpdate=o.matrixAutoUpdate});
    this.doorA=0;this.doorT=0;this.closA=0;this.closT=0;
  }
  update(dt,t){this.doorA=damp(this.doorA,this.doorT,9,dt);this.door.rotation.y=this.doorA;this.closA=damp(this.closA,this.closT,9,dt);this.closet.rotation.y=-this.closA;this.pane.rotation.y=-.9+Math.sin(t*1.3)*.08;this.rayM.opacity=.42*(1-G.dark.value)*(.9+.1*Math.sin(t*.7));}
}
// Weg ums Lehrerpult: liefert den naechsten Zielpunkt (Ecke) oder null, wenn der Weg frei ist
const cut=(ax,az,bx,bz,h)=>{const x0=SPOT.pult.x-.48-h,x1=SPOT.pult.x+.48+h,z0=SPOT.pult.z-1.05-h,z1=SPOT.pult.z+1.05+h;let a=0,b=1;for(const[p,d,l,u]of[[ax,bx-ax,x0,x1],[az,bz-az,z0,z1]]){if(Math.abs(d)<1e-6){if(p<=l||p>=u)return false;continue}let s=(l-p)/d,e=(u-p)/d;if(s>e)[s,e]=[e,s];a=Math.max(a,s);b=Math.min(b,e);if(a>=b)return false}return true};
export function around(x,z,tx,tz){if(!cut(x,z,tx,tz,.28))return null;let r=null,bs=1e9;for(const i of[-1,1])for(const j of[-1,1]){const cx=SPOT.pult.x+i*.85,cz=SPOT.pult.z+j*1.45,d=Math.hypot(cx-x,cz-z);if(d<.12)continue;const s=d+Math.hypot(tx-cx,tz-cz)+(cut(x,z,cx,cz,.28)?20:0)+(cut(cx,cz,tx,tz,.28)?3:0);if(s<bs){bs=s;r={x:cx,z:cz}}}return r}
// Feste Hindernisse im Raum
export function solids(x,z,r){const X=ROOM.x-r-.05,Z=ROOM.z-r-.12;x=clamp(x,-X,X);z=clamp(z,-Z,Z);
  for(const[cx,cz,hx,hz]of[[SPOT.pult.x,SPOT.pult.z,.48,1.05],[SPOT.closet.x+.15,-5.1,.7,.45]]){const dx=x-cx,dz=z-cz,ox=hx+r-Math.abs(dx),oz=hz+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)x+=Math.sign(dx||1)*ox;else z+=Math.sign(dz||1)*oz}}
  return[x,z]}
