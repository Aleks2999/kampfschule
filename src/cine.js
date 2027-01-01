import {DEFS} from './defs.js';
import {THREE,V,G,clamp,lerp,damp,rnd,ss,easeOut,easeIn,easeIO,back,PI,canvasTex,D2R} from './core.js';
import {CLIPS,GUARD,STAND,sample,Po} from './anim.js';
import {snd} from './audio.js';
import {SPECIALS} from './specials.js';
import {SP2} from './specials2.js';import {SP3} from './specials3.js';Object.assign(SPECIALS,SP2,SP3);
const EZ={o:easeOut,i:easeIn,io:easeIO,l:t=>t};
// ---- grosser Attacken-Name, Teil des Bildes ----
export class Title{
  constructor(post){this.m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false}));this.m.visible=false;post.ovS.add(this.m);this.post=post}
  show(text,d,dur=1.15,o={}){const two=this.post.u.asp.value<1&&text.length>10;const ls=two?text.split(/(?<=-)| /):[text];
    const px=200,pad=70,cv=document.createElement('canvas');let g=cv.getContext('2d');const F=o.font||`${px}px Bangers,"Arial Black",sans-serif`;g.font=F;
    const w=Math.max(...ls.map(l=>g.measureText(l).width))+pad*2+60,h=ls.length*px*.98+pad*1.7;let W=w,H=h;
    cv.width=W;cv.height=H;g=cv.getContext('2d');g.font=F;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.transform(1,0,-.14,1,W*.03+H*.07,0);
    ls.forEach((l,i)=>{const x=W/2,y=pad*.9+px*.5+i*px*.98;if(o.draw){o.draw(g,l,x,y,px,d);return}
      g.lineWidth=46;g.strokeStyle='#0c0818';g.strokeText(l,x,y+8);g.lineWidth=28;g.strokeStyle=d.hex;g.strokeText(l,x,y+4);g.lineWidth=13;g.strokeStyle='#0c0818';g.strokeText(l,x,y+2);
      const q=g.createLinearGradient(0,y-px*.45,0,y+px*.45);q.addColorStop(0,'#fff');q.addColorStop(.48,'#fff');q.addColorStop(.52,d.hex);q.addColorStop(1,d.hex);g.fillStyle=q;g.fillText(l,x,y)});
    this.m.material.map?.dispose();const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;if(o.near){t.magFilter=THREE.NearestFilter}this.m.material.map=t;this.m.material.needsUpdate=true;
    this.r=W/H;this.t=0;this.dur=dur;this.y=o.y??-.5;this.rot=o.rot??.05;this.m.visible=true;this.kind=o.anim||'slam'}
  update(dt){if(!this.m.visible)return;this.t+=dt;const a=this.post.u.asp.value,t=this.t;let w=Math.min(a*2*.92,2.9),h=w/this.r;const mh=a<1?.8:.98;if(h>mh){h=mh;w=h*this.r}
    let s=1,x=0,o=1;if(t<.13)s=lerp(3.2,.94,easeIn(t/.13));else if(t<.2)s=lerp(.94,1.03,(t-.13)/.07);else s=1.03+(t-.2)*.05;
    const e=this.dur-t;if(e<.14){x=(1-e/.14)*a*2;}if(t<.06)o=t/.06;const j=t>.1&&t<.34?(.34-t)*.12:0;
    this.m.scale.set(w*s,h*s,1);this.m.position.set(x+rnd(-j,j),this.y*(a<1?.8:1)+rnd(-j,j),0);this.m.rotation.z=this.rot;this.m.material.opacity=o;if(e<=0)this.hide()}
  hide(){this.m.visible=false}
}
class Actor{
  constructor(c,f,x,yaw){this.c=c;this.f=f;this.ch=f.ch;this.an=f.an;this.g=f.ch.g;this.x=x;this.y=0;this.z=.4;this.yaw=yaw;this.tg=GUARD;this.rate=14;this.auto=true;this.rx=0;this.rz=0;this.sc=V(1,1,1);this.jit=0;this.vis=true;this.fl=0;this.flC=0xffffff}
  p(pose,rate=14,auto=true){this.tg=pose;this.rate=rate;this.auto=auto;this.k=null;return this}
  clip(n,t,rate=40){this.k=sample(typeof n==='string'?CLIPS[n]:n,t,this.buf??=new Float32Array(35));this.rate=rate;this.auto=true;return this}
  at(x,y,z){this.x=x;this.y=y;this.z=z??this.z;return this}
  face(n){this.ch.setFace(n);return this}
  lookAt(x,z){this.yaw=Math.atan2(x-this.x,z-this.z)/D2R;return this}
  snap(){this.an.cur.set(this.k||this.tg);return this}
  w(bone){this.g.updateMatrixWorld(true);return this.ch.wp(bone)}
  upd(dt){const c=this.c;if(c.evaded&&c.hitDone&&this===c.B){this.eT=(this.eT||0)+dt;const k=easeOut(this.eT/.5);this.at(2.0-k*.4,0,.4+k*2.3);this.rx=this.rz=0;this.fl=0;this.yaw=-90;this.p(this.eT<.45?CLIPS.dodgeF:GUARD,18).face('smug');this.land=1}this.an.to(this.k||this.tg,this.rate,dt);this.an.apply(this.auto);this.g.position.set(c.X(this.x)+(this.jit?rnd(-this.jit,this.jit):0),this.y,this.z+(this.jit?rnd(-this.jit,this.jit):0));this.g.rotation.set(0,(c.dir<0?-1:1)*this.yaw*D2R,0);this.ch.body.rotation.set(this.rx*D2R,0,this.rz*D2R*c.dir);this.ch.body.position.set(0,0,0);this.ch.body.scale.copy(this.sc);this.g.visible=this.vis;this.ch.flash(this.fl,this.flC);this.f.blob.visible=this.vis&&this.y<2.5;this.f.blob.position.set(this.g.position.x,.013,this.g.position.z);this.f.blob.scale.setScalar(clamp(1-this.y*.3,.3,1))}
  done(){this.ch.body.rotation.set(0,0,0);this.ch.body.scale.set(1,1,1);this.g.visible=true;this.ch.flash(0);this.f.blob.visible=true;this.g.rotation.set(0,this.g.rotation.y,0)}
}
// ---- Mini-Film ----
export class Cine{
  constructor(game,att,vic,o={}){this.G=game;this.fx=game.fx;this.scene=game.scene;this.post=game.post;this.u=game.post.u;this.sid=o.sid||att.spc||att.ch.d.id;this.d=DEFS[this.sid];this.o=o;this.t=0;this.rt=0;this.hold=0;this.ts=1;this.objs=[];this.ev=[];this.sh=[];this.camJ=0;this.darkT=0;this.over=false;this.hitDone=false;this.evaded=false;
    this.dir=o.dir??(att.p.x<=vic.p.x?1:-1);this.saveA={x:att.p.x,z:att.p.z};
    this.A=new Actor(this,att,-2.4,90);this.B=new Actor(this,vic,2.4,-90);this.B.face('scared');
    for(const q of game.props.items)if(q.pos.z>2.6||Math.abs(q.pos.z-.4)<2.3&&Math.abs(q.pos.x)<6.4){q.hide=true;q.wasC=true;game.props.write(q)}
    this.fx.clear();game.dropProjectiles();this.S=SPECIALS[this.sid];this.dur=this.S.dur;this.rk=Math.max(1,this.dur/4.5);this.upd=this.S.make(this)||(()=>{});this.ev.sort((a,b)=>a[0]-b[0]);
    for(const a of[this.A,this.B])a.snap();if(game.room?.apron)game.room.apron.visible=this.u.asp.value<1}
  X(x){return x*this.dir}
  v(x,y,z){return V(this.X(x),y,z)}
  at(t,f){this.ev.push([t,f])}
  // Kameraeinstellung: ab t0 bis t1, Weg von p0->p1, Blick l0->l1
  shot(t0,t1,p0,p1,l0,l1,f0=40,f1=f0,e='io',roll=0,roll1=roll,pw=1){this.sh.push({t0,t1,p0,p1,l0,l1,f0,f1,e,roll,roll1,pw})}
  orbit(t0,t1,c,r0,r1,a0,a1,y0,y1,f0=40,f1=f0,e='io',roll=0,pw=1){this.sh.push({t0,t1,orb:1,c,r0,r1,a0,a1,y0,y1,f0,f1,e,roll,roll1:roll,pw})}
  dark(v,col,r=6){this.darkT=v;this.darkR=r;if(col!==undefined)G.darkCol.value.set(col)}
  // Kopf einer Figur als Kameraziel (unabhaengig von der Spiegelung)
  hd(a,dy=.12){return()=>{const h=a.w('head');return[h.x*this.dir,h.y+dy,h.z]}}
  light(p,c,i,r=5){G.glowPos.value.copy(p);G.glowCol.value.set(c).multiplyScalar(i);G.glowR.value=r}
  add(o){this.scene.add(o);this.objs.push(o);return o}
  rib(...a){const r=this.fx.rib(...a);(this.rs??=[]).push(r);return r}
  title(o){this.G.title.show(this.d.special.toUpperCase(),this.d,1.2,o);snd.p('title');this.camJ=Math.max(this.camJ,.35)}
  s(n,x){snd.p(n,x)}
  shake(x){this.camJ=Math.min(1,Math.max(this.camJ,x))}
  // Einschlag: Manga-Standbild, dann Druckwelle
  impact(p,o={}){
    if(!this.bst){const R=seed(5),sh=new THREE.Shape(),n=26;for(let i=0;i<n*2;i++){const a=i/n*PI,r=i&1?1.15+R()*.35:2.3+R()*2.4;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}this.bst=this.add(new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:new THREE.Color(3,3,3),side:THREE.DoubleSide})))}
    this.bst.visible=true;this.bp=p.clone();const c=this.d.glow;this.hold=o.hold??.42;this.h0=this.hold;this.manga=true;this.u.manC.value.set(o.col??c);this.shake(1);snd.p('boom');this.fx.glow(p,0xffffff,.9,1.6,.05,2);this.fx.glow(p,c,2,4.4,.45,1.1);for(let i=0;i<3;i++)this.fx.ring(p,i?c:0xffffff,.3,4+i*2.4,.5+i*.16);this.fx.ring(V(p.x,.06,p.z),c,.4,7,.6,[-PI/2,0,0]);this.fx.sparks(p,46,c,13,5,.17);this.fx.sparks(p,20,0xffffff,9,3,.12);this.fx.dust(V(p.x,0,p.z),16,7,0xf3e3c8,.38);this.fx.papers(p,16,6);this.hitDone=true;this.G.cineHit?.(this);if(o.props!==false)this.G.blast(p,o.pw??1.5)}
  update(rdt){this.rt+=rdt;
    let dt=rdt;
    if(this.hold>0){this.hold-=rdt;const k=this.h0-this.hold;this.u.man.value=k<.3?1:1-ss(.3,this.h0,k);this.u.inv.value=k<.07?1:0;this.u.flashA.value=0;dt=rdt*.03;if(this.hold<=0){this.u.man.value=0;this.u.inv.value=0;this.u.flashA.value=.5;this.after=1;this.shake(1)}}
    else{dt*=this.rk;this.t+=dt;this.u.flashA.value=damp(this.u.flashA.value,0,13,dt)}
    while(this.ev.length&&this.ev[0][0]<=this.t)this.ev.shift()[1]();
    G.dark.value=damp(G.dark.value,this.darkT,this.darkR||6,dt);
    // Aura der Figur beim Aufladen, Nachbeben nach dem Einschlag
    if(!this.hitDone&&this.hold<=0&&this.A.vis&&this.t<1.9&&(this.auT=(this.auT||0)-dt)<0){this.auT=.11;const q=this.A.w('hips');this.fx.elem(this.d.id,q,5);if((this.auN=(this.auN||0)+1)%4===1)this.fx.ring(V(q.x,.05,q.z),this.d.glow,.3,2.3,.5,[-PI/2,0,0])}
    if(this.after>0&&this.hold<=0){const k=this.after;this.after-=dt*1.6;this.u.rad.value=Math.max(0,this.after)*.4;if(k===1&&this.bp){this.center(this.bp);const f=V(this.bp.x,.05,this.bp.z);if(this.bp.y<3)this.fx.crack(f,2.6,this.d.glow);this.fx.elem(this.d.id,this.bp,46);this.G.fans?.cheer(3)}if(k>.72&&this.after<=.72&&this.bp){this.fx.elem(this.d.id,this.bp,26);for(let i=0;i<2;i++)this.fx.ring(V(this.bp.x,.06,this.bp.z),i?0xffffff:this.d.glow,1,6+i*3,.6,[-PI/2,0,0]);this.shake(.6)}if(this.after<=0)this.u.rad.value=0}
    this.upd(this.t,dt);this.A.upd(dt*this.ts);this.B.upd(dt*this.ts);this.A.ch.dyn(dt*this.ts);this.B.ch.dyn(dt*this.ts);
    if(this.hold>0){const inv=this.u.inv.value>.5;for(const a of[this.A,this.B]){a.ch.flash(1,inv?0xffffff:0x030108);a.sil=1}this.u.spd.value=this.u.ab.value=this.u.wob.value=this.u.pix.value=this.u.quant.value=this.u.paper.value=0;this.fx.A.m.visible=false;for(const r of this.fx.rings)r.visible=false;for(const o of this.soft||[])if(o.visible){o.visible=false;o.wasV=1}for(const r of this.rs||[])r.m.visible=false;G.dark.value=0;G.glowCol.value.set(0,0,0)}
    else for(const a of[this.A,this.B])if(a.sil){a.sil=0;G.dark.value=this.darkT;this.bst.visible=false;for(const o of this.soft||[])if(o.wasV){o.visible=true;o.wasV=0}this.fx.A.m.visible=true}
    this.cam(rdt);this.fxdt=dt*this.ts;
    if(this.t>=this.dur)this.over=true}
  cam(dt){let s=this.sh[0];for(const q of this.sh)if(q.t0<=this.t)s=q;const u=EZ[s.e]((this.t-s.t0)/(s.t1-s.t0)),C=this.G.cam;let p,l;
    const L=(a,b)=>V(lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u));
    if(s.orb){const c=typeof s.c==='function'?s.c(this.t):s.c,a=lerp(s.a0,s.a1,u)*D2R,r=lerp(s.r0,s.r1,u)*(this.u.asp.value<1?s.pw:1);l=V(c[0],c[1],c[2]);p=V(c[0]+Math.sin(a)*r,lerp(s.y0,s.y1,u),c[2]+Math.cos(a)*r)}
    else{const r=f=>typeof f==='function'?f(this.t):f;p=L(r(s.p0),r(s.p1));l=L(r(s.l0),r(s.l1));if(this.u.asp.value<1&&s.pw!==1)p.sub(l).multiplyScalar(s.pw).add(l)}
    this.G.cineF=p.distanceTo(l);p.x=this.X(p.x);l.x=this.X(l.x);p.y=Math.max(.12,p.y);
    this.camJ=Math.max(0,this.camJ-dt*1.7);const j=this.camJ*this.camJ*.28;C.position.copy(p).add(_v.set(rnd(-j,j),rnd(-j,j),rnd(-j,j)));C.up.set(0,1,0);C.lookAt(l);C.rotateZ((lerp(s.roll,s.roll1,u)*this.dir+rnd(-j,j)*8)*D2R);
    let f=lerp(s.f0,s.f1,u);if(this.u.asp.value<1)f=2*Math.atan(Math.tan(f*D2R/2)*1.5)/D2R;C.fov=Math.min(120,f);C.updateProjectionMatrix();if(this.bst?.visible){this.bst.quaternion.copy(C.quaternion);this.bst.position.copy(this.bp).sub(C.position).setLength(this.bp.distanceTo(C.position)+1.3).add(C.position);this.bst.scale.setScalar(.8+(this.h0-this.hold)*.9)}}
  // Blickpunkt fuer Strahlenlinien auf dem Bildschirm
  center(p){_v.copy(p).project(this.G.cam);this.u.ctr.value.set(clamp(_v.x*.5+.5,-.3,1.3),clamp(_v.y*.5+.5,-.3,1.3))}
  end(){if(this.G.room?.apron)this.G.room.apron.visible=false;this.fx.A.m.visible=true;for(const o of this.objs){this.scene.remove(o);o.traverse?.(m=>{if(m.skeleton)m.skeleton.dispose();if(m.geometry&&!m.geometry.keep)m.geometry.dispose();if(m.material){m.material.map?.dispose();m.material.dispose()}})}for(const r of this.rs||[])this.fx.unrib(r);this.post.reset();G.dark.value=0;G.darkCol.value.set(0x0a0826);G.glowCol.value.set(0,0,0);this.G.title.hide();this.A.done();this.B.done();this.S.end?.(this);
    for(const q of this.G.props.items)if(q.wasC){q.wasC=false;q.hide=false;this.G.props.write(q)}this.G.cam.up.set(0,1,0)}
}
const _v=V();const seed=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
