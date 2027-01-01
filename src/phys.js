// Moebel mit echter Kipp-Physik (Kisten mit 8 Ecken, Schwerkraft, Reibung) und Dinge zum Aufheben
import {THREE,V,GeoB,P,M,toon,ink,rnd,clamp,ss} from './core.js';
const UP=V(0,1,0),_q=new THREE.Quaternion(),_i=new THREE.Quaternion(),_a=V(),_b=V(),_r=V(),_t=V(),_s=V(1,1,1),_m=new THREE.Matrix4(),_c=new THREE.Color(),GR=15;
const b_=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function deskGeo(){const b=new GeoB(),c=0x3d63c9;b.add(P.box(.68,.05,1.16,.02),0xf3bb6c,M(0,.35,0)).add(P.box(.6,.1,1.0,.02),0xd98f45,M(0,.28,0));
  for(const x of[-.29,.29])for(const z of[-.52,.52])b.add(P.cyl(.024,.02,.7,7),c,M(x,-.02,z));for(const z of[-.52,.52])b.add(P.box(.58,.035,.035,.01),c,M(0,-.33,z));return b.add(P.box(.03,.035,1.04,.01),c,M(0,-.33,0))}
function chairGeo(){const b=new GeoB();b.add(P.box(.42,.045,.42,.02),0xffffff,M(0,.02,0)).add(P.box(.04,.24,.4,.018),0xffffff,M(.2,.29,0,0,0,-8));
  for(const x of[-.17,.17])for(const z of[-.17,.17])b.add(P.cyl(.02,.018,.44,6),0x8a93ad,M(x,-.21,z));for(const z of[-.15,.15])b.add(P.cyl(.016,.016,.32,6),0x8a93ad,M(.19,.15,z,0,0,-8));return b}
function longGeo(){const b=new GeoB(),L=[0xff5a4a,0x2e9bf0,0xffc62e];b.add(b_(3.6,.08,1),0xffffff,M(0,.35,0)).add(b_(.12,.7,.8),0x3d63c9,M(-1.4,-.04,0)).add(b_(.12,.7,.8),0x3d63c9,M(1.4,-.04,0)).add(b_(2.8,.08,.08),0x3d63c9,M(0,-.1,0));[-1.1,0,1.1].forEach((q,i)=>b.add(b_(.5,.03,.36),L[i],M(q,.405,i&1?.2:-.2)).add(P.cyl(.13,.1,.06,10),0xffffff,M(q,.44,i&1?.2:-.2)));return b}
function artGeo(){const b=new GeoB().add(b_(2.2,.08,1.1),0xffffff,M(0,.35,0));for(const x of[-1,1])for(const z of[-.45,.45])b.add(b_(.07,.7,.07),0xb06cf0,M(x,-.04,z));return b.add(b_(2,.08,.06),0xb06cf0,M(0,-.1,0)).add(b_(.5,.02,.36),0xff7ab0,M(-.5,.4,.1,0,12)).add(b_(.44,.02,.3),0x7ad4ff,M(.5,.4,-.1,0,-20))}
// h = halbe Kantenlaengen, r = Abstand zum Ausweichen
export const TY={desk:{h:[.34,.375,.58],r:.5,g:deskGeo},chair:{h:[.22,.43,.21],r:.28,g:chairGeo},long:{h:[1.8,.39,.5],r:.6,g:longGeo},art:{h:[1.1,.39,.55],r:.6,g:artGeo}};
const inst=(par,g,n)=>{const m=new THREE.InstancedMesh(g,toon({rimA:.06}),n),l=new THREE.InstancedMesh(g,ink(.9),n);l.instanceMatrix=m.instanceMatrix;m.castShadow=m.receiveShadow=true;m.frustumCulled=l.frustumCulled=false;m.count=l.count=0;par.add(m,l);return{m,l,n,c:0}};
const flush=I=>{I.m.count=I.l.count=I.c;I.m.visible=I.l.visible=I.c>0;I.m.instanceMatrix.needsUpdate=true;if(I.m.instanceColor)I.m.instanceColor.needsUpdate=true};
export class Bodies{
  static n=0;
  constructor(par,cap,lim){this.items=[];this.lim=lim;this.im={};for(const k in cap)this.im[k]=inst(par,TY[k].g().build(),cap[k]);this.onHit=this.onBounce=null}
  add(type,x,z,ry=0,col=0xffffff){const h=TY[type].h,o={type,h,r:TY[type].r,home:V(x,h[1],z),hq:new THREE.Quaternion().setFromAxisAngle(UP,ry),pos:V(),q:new THREE.Quaternion(),vel:V(),av:V(),state:'stand',tipped:false,hide:false,sl:0,col,ii:[3/(h[1]**2+h[2]**2),3/(h[0]**2+h[2]**2),3/(h[0]**2+h[1]**2)]};this.items.push(o);this.home(o);return o}
  home(o,x=0,z=0){o.pos.copy(o.home);o.pos.x+=x;o.pos.z+=z;o.q.copy(o.hq);o.vel.set(0,0,0);o.av.set(0,0,0);o.state='stand';o.tipped=o.hide=false;if(o.s)o.s.skip=false}
  reset(){for(const o of this.items)this.home(o)}
  write(){}
  // Umstossen: gerade so viel Schwung, dass es ueber die Unterkante kippt
  knock(o,dx,dz,pw=1){if(o.state==='held'||o.state==='lift'||o.hide)return false;const first=!o.tipped;if(first&&o.type!=='chair')Bodies.n++;
    if(o.state==='stand'){_a.set(1,0,0).applyQuaternion(o.q);_b.set(0,0,1).applyQuaternion(o.q);const hx=dx,hz=dz;
      // Tische fallen auf die lange Seite, nicht auf die kurze Kante
      if(o.type!=='chair'){const S=o.h[0]<o.h[2]?_a:_b,L=S===_a?_b:_a;let u=dx*S.x+dz*S.z,w=dx*L.x+dz*L.z;if(Math.abs(u)<.85){u=(Math.abs(u)>.12?Math.sign(u):rnd()<.5?-1:1)*.95;w=Math.sign(w)*.31}dx=S.x*u+L.x*w;dz=S.z*u+L.z*w}
      const r=Math.abs(dx*_a.x+dz*_a.z)*o.h[0]+Math.abs(dx*_b.x+dz*_b.z)*o.h[2],y=o.h[1],d2=r*r+y*y,w=Math.sqrt(2*GR*(Math.sqrt(d2)-y)/(1.333*d2))*(1.2+pw*.2);
      o.vel.set(dx*y*w+hx*pw*1.1,r*w+(pw>1?(pw-1)*2.2:0),dz*y*w+hz*pw*1.1);o.av.set(dz*w,rnd(-1.2,1.2),-dx*w)}
    else{o.vel.x+=dx*1.9*pw;o.vel.z+=dz*1.9*pw;o.vel.y+=.9*pw;o.av.x+=dz*2*pw;o.av.z-=dx*2*pw}
    o.tipped=true;o.state='fly';o.sl=0;if(o.s)o.s.skip=true;return first}
  // Figur gegen Moebel: schieben, umrennen oder Umgefallenes wegkicken
  push(x,z,r,vx,vz,force){for(const o of this.items){if(o.hide||o.s&&o.state==='stand'||o.state==='held'||o.state==='lift')continue;const dx=o.pos.x-x,dz=o.pos.z-z,R=o.r*(o.state==='stand'?1:.8)+r,d2=dx*dx+dz*dz;if(d2>R*R)continue;const d=Math.sqrt(d2)||.01,ux=dx/d,uz=dz/d;
      if(o.state==='stand'){if(force>4.3&&vx*ux+vz*uz>force*.35){if(this.knock(o,ux,uz,clamp(force/7,.6,1.5)))this.onHit?.(o,force);return{x,z,o}}return{x:x-ux*(R-d),z:z-uz*(R-d),o,bl:1}}
      const v=Math.max(0,vx*ux+vz*uz);if(v>.5&&o.pos.y<1){o.vel.x=Math.abs(o.vel.x)>Math.abs(ux*v)?o.vel.x:ux*v*.95;o.vel.z=Math.abs(o.vel.z)>Math.abs(uz*v)?o.vel.z:uz*v*.95;if(o.state==='rest')o.av.y+=rnd(-1,1);o.state='fly';o.sl=0;return{x:x-ux*(R-d)*.25,z:z-uz*(R-d)*.25,o,kick:1}}}
    return null}
  // wieder aufstellen
  right(o,x,z,q,T=.6){o.state='lift';o.l={p:o.pos.clone(),q:o.q.clone(),x,z,e:q.clone(),t:0,T}}
  ang(o,v,k){_i.copy(o.q).invert();v.applyQuaternion(_i);v.x*=o.ii[0];v.y*=o.ii[1];v.z*=o.ii[2];v.applyQuaternion(o.q);o.av.addScaledVector(v,k)}
  kn(o,v){_i.copy(o.q).invert();_t.copy(v).applyQuaternion(_i);return 1+_t.x*_t.x*o.ii[0]+_t.y*_t.y*o.ii[1]+_t.z*_t.z*o.ii[2]}
  sim(o,h){o.vel.y-=GR*h;o.pos.addScaledVector(o.vel,h);const w=o.av.length();if(w>.001){_q.setFromAxisAngle(_a.copy(o.av).divideScalar(w),w*h);o.q.premultiply(_q).normalize()}
    const C=o.cn??=Array.from({length:8},()=>V());let dp=0,hit=0;for(let k=0;k<8;k++){C[k].set(k&1?o.h[0]:-o.h[0],k&2?o.h[1]:-o.h[1],k&4?o.h[2]:-o.h[2]).applyQuaternion(o.q);dp=Math.min(dp,o.pos.y+C[k].y)}
    if(o.pos.y<2){for(let it=0;it<5;it++)for(let k=0;k<8;k++){const r=C[k];if(o.pos.y+r.y>.004)continue;hit=1;const vy=o.vel.y+o.av.z*r.x-o.av.x*r.z;if(vy>=0)continue;
        const e=it===0&&vy<-1.5?.22:0;if(vy<-1.7&&!(o.bt>0)){o.bt=.16;this.onBounce?.(o,-vy)}_r.set(-r.z,0,r.x);const j=-(1+e)*vy/this.kn(o,_r);o.vel.y+=j;this.ang(o,_r,j);
        const tx=o.vel.x+o.av.y*r.z-o.av.z*r.y,tz=o.vel.z+o.av.x*r.y-o.av.y*r.x,tl=Math.hypot(tx,tz);if(tl>1e-4){const ax=-tx/tl,az=-tz/tl;_r.set(r.y*az,r.z*ax-r.x*az,-r.y*ax);const f=Math.min(tl/this.kn(o,_r),j*.5);o.vel.x+=ax*f;o.vel.z+=az*f;this.ang(o,_r,f)}}
      if(dp<-.003)o.pos.y-=(dp+.003)*.5}
    o.av.multiplyScalar(Math.exp(-(hit?1.6:.15)*h));if(hit){const k=Math.exp(-1.5*h);o.vel.x*=k;o.vel.z*=k}return hit}
  update(dt,c,far){const n=Math.max(1,Math.ceil(dt/.0085));
    for(const o of this.items){if(this.wrap)this.wrap(o);
      if(o.state==='lift'){const l=o.l;l.t+=dt/l.T;const u=ss(0,1,l.t);o.pos.set(l.p.x+(l.x-l.p.x)*u,l.p.y+(o.h[1]-l.p.y)*u+Math.sin(u*Math.PI)*.22,l.p.z+(l.z-l.p.z)*u);o.q.copy(l.q).slerp(l.e,u);if(l.t>=1){o.state='stand';o.tipped=false;o.pos.set(l.x,o.h[1],l.z);o.q.copy(l.e);o.vel.set(0,0,0);o.av.set(0,0,0);if(o.s)o.s.skip=false;this.onBounce?.(o,1)}continue}
      if(o.state!=='fly'||dt<=0)continue;if(o.bt>0)o.bt-=dt;let hit=0;for(let i=0;i<n;i++)hit=this.sim(o,dt/n)||hit;this.lim?.(o);
      const sp=Math.hypot(o.vel.x,o.vel.z);if(sp>1.3)for(const e of this.items){if(e.state!=='stand'||e===o||e.hide)continue;const dx=e.pos.x-o.pos.x,dz=e.pos.z-o.pos.z,R=(e.r+o.r)*.9;if(Math.abs(dx)>R||Math.abs(dz)>R)continue;const d=Math.hypot(dx,dz)||.01;if(d<R&&(dx*o.vel.x+dz*o.vel.z)/d>sp*.5){if(this.knock(e,dx/d,dz/d,clamp(sp/5,.35,1)))this.onBounce?.(e,2);o.vel.x*=.6;o.vel.z*=.6}}
      if(hit&&o.vel.lengthSq()<.03&&o.av.lengthSq()<.09){if((o.sl+=dt)>.22){_a.set(0,1,0).applyQuaternion(o.q);o.vel.set(0,0,0);o.av.set(0,0,0);o.tipped=_a.y<.96;o.state=o.tipped?'rest':'stand';if(!o.tipped&&o.s)o.state='rest'}}else o.sl=0}
    this.draw(c,far)}
  draw(c,far=21){for(const k in this.im)this.im[k].c=0;for(const o of this.items){if(o.hide||c&&(Math.abs(o.pos.x-c.x)>far||Math.abs(o.pos.z-c.z)>far*.85))continue;const I=this.im[o.type];if(I.c>=I.n)continue;I.m.setMatrixAt(I.c,_m.compose(o.pos,o.q,_s));I.m.setColorAt(I.c,_c.set(o.col));I.c++}for(const k in this.im)flush(this.im[k])}
}
// ---------- Dinge zum Aufheben und Werfen ----------
const KG={},LY={paper:.12,pen:.04,case:.08,sponge:.1,bag:.25};
export function itemB(k){if(KG[k])return KG[k];const b=new GeoB();
  if(k==='paper'){const g=P.ico(.13,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const s=1+Math.sin(a.getX(i)*70+a.getY(i)*50+a.getZ(i)*90)*.12;a.setXYZ(i,a.getX(i)*s,a.getY(i)*s,a.getZ(i)*s)}g.computeVertexNormals();b.add(g,0xffffff)}
  if(k==='pen')b.add(P.cyl(.035,.035,.3,8),0xffc62e,M(0,0,0,0,0,90)).add(P.cone(.035,.09,8),0xf6cfa8,M(.195,0,0,0,0,-90)).add(P.cone(.014,.035,6),0x22304f,M(.225,0,0,0,0,-90)).add(P.cyl(.037,.037,.05,8),0xff6b8a,M(-.17,0,0,0,0,90));
  if(k==='case')b.add(P.box(.42,.13,.17,.06),0x2e9bf0).add(P.box(.38,.02,.03,.008),0xffffff,M(0,.066,0)).add(P.box(.05,.03,.05,.01),0xffc62e,M(.17,.075,0)).add(P.box(.12,.1,.02,.01),0xff5a4a,M(-.08,0,.085));
  if(k==='sponge')b.add(P.box(.3,.14,.2,.04),0xffd23a).add(P.box(.3,.05,.2,.02),0x3fae6a,M(0,-.08,0));
  if(k==='bag')b.add(P.box(.42,.5,.24,.1),0xff4a3a).add(P.box(.34,.24,.1,.05),0xffc62e,M(0,-.08,.14)).add(P.tor(.07,.02,6,12),0x23264f,M(0,.28,0)).add(P.box(.05,.4,.05,.02),0x23264f,M(-.12,0,-.14)).add(P.box(.05,.4,.05,.02),0x23264f,M(.12,0,-.14)).add(P.box(.43,.03,.25,.01),0x23264f,M(0,.1,0));
  return KG[k]=b}
export class Loot{
  constructor(par,n,lim){this.k=[];this.lim=lim;this.im={};for(const k in LY)this.im[k]=inst(par,itemB(k).build(),n);
    this.mk=new GeoB().add(P.cone(.11,.2,4),0xffe14a,M(0,0,0,180)).mesh({glow:.9});this.mk.visible=false;par.add(this.mk);this.t=0;this.mark=null}
  add(k,o={}){const i={k,p:V(),v:V(),rx:0,ry:rnd(6),st:'floor',b:null,...o};if(o.b)i.h={b:o.b,ox:o.ox,oz:o.oz};this.k.push(i);return i}
  on(k,b,ox,oz){return this.add(k,{b,ox,oz,st:'desk'})}
  put(k,x,y,z){const i=this.add(k);i.p.set(x,y??LY[k],z);return i}
  clear(){this.k.length=0;this.mark=null}
  near(p,R){let b=null,bd=R;for(const i of this.k){if(i.st!=='desk'&&i.st!=='floor')continue;const d=Math.hypot(i.p.x-p.x,i.p.z-p.z);if(d<bd){bd=d;b=i}}return b}
  take(i,f){i.st='hand';i.f=f;i.b=null;f.hold=i}
  drop(f,vx=0,vz=0){const i=f.hold;if(!i)return;f.hold=null;i.st='fall';i.f=null;i.v.set(vx*.4+rnd(-.6,.6),1.6,vz*.4+rnd(-.6,.6));i.p.y=Math.max(i.p.y,.5)}
  fly(i,p,v,tgt){i.f=null;i.st='fly';i.p.copy(p);i.v.copy(v);i.tgt=tgt;i.t=0;i.hit=0}
  update(dt,c,far=21){this.t+=dt;for(const k in this.im)this.im[k].c=0;
    for(const i of this.k){if(i.st==='gone')continue;this.wrap?.(i);let sh=1;
      if(i.st==='desk'){const b=i.b;if(b.hide)continue;if(b.state==='stand'||b.state==='held'){i.p.set(i.ox,b.h[1]+LY[i.k],i.oz).applyQuaternion(b.q).add(b.pos)}else{i.st='fall';i.b=null;i.v.set(b.vel.x*.8+rnd(-.6,.6),rnd(1.2,2.2),b.vel.z*.8+rnd(-.6,.6))}}
      else if(i.st==='hand'){const h=i.f.ch;sh=h.g.visible?1:0;h.wp('handR',i.p);i.ry=i.f.yaw||0;i.rx=0;i.p.y-=i.k==='bag'?.28:0}
      else if(i.st==='fall'||i.st==='fly'){if(i.st==='fly'){i.t+=dt;if(i.tgt&&!i.hit){const dx=i.tgt.x-i.p.x,dz=i.tgt.z-i.p.z,d=Math.hypot(dx,dz)||1,s=Math.hypot(i.v.x,i.v.z),k=1-Math.exp(-7*dt);i.v.x+=(dx/d*s-i.v.x)*k;i.v.z+=(dz/d*s-i.v.z)*k;i.v.y+=(1.45-i.p.y)*9*dt-i.v.y*3*dt}else i.v.y-=7*dt;if(i.t>1.6){i.st='fall'}}else i.v.y-=14*dt;
        i.p.addScaledVector(i.v,dt);i.rx+=dt*9;i.ry+=dt*5;const g=LY[i.k];if(this.lim?.(i)&&i.st==='fly'&&!i.tgt)i.st='fall';if(i.p.y<g){i.p.y=g;i.st='fall';i.v.x*=.55;i.v.z*=.55;if(i.v.y<-1.6)i.v.y*=-.35;else{i.st='floor';i.rx=0}}}
      if(!sh||c&&(Math.abs(i.p.x-c.x)>far||Math.abs(i.p.z-c.z)>far*.85))continue;const I=this.im[i.k];if(I.c<I.n)I.m.setMatrixAt(I.c++,M(i.p.x,i.p.y,i.p.z,i.rx*57,i.ry*57,0))}
    for(const k in this.im)flush(this.im[k]);const q=this.mark,m=this.mk;m.visible=!!q;if(q){m.position.set(q.p.x,q.p.y+.48+Math.sin(this.t*6)*.06,q.p.z);m.rotation.y=this.t*3}}
}
export {LY};
