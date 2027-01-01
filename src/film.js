// Regie: Auftritt vor dem Kampf, K.-o.-Kamera, Nachbilder bei schnellen Bewegungen
import {THREE,V,clamp,lerp,damp,ss,easeOut,easeIO} from './core.js';import {DEFS} from './defs.js';import {snd} from './audio.js';
const CX=6.7,lim=(p)=>[clamp(p[0],-CX,CX),p[1],clamp(p[2],-5.3,7.5)];
export class Film{
  constructor(G){this.G=G;this.pool=new Map();this.el=document.getElementById('vsc')}
  // 3 Takte bei 150 Schlaegen = 4,8 s, damit das Schlagzeug genau auf LOS! einsetzt
  start(){const G=this.G;this.on=!(G.test&&!window.__film)&&!G.trn;this.L=this.on?4.8:1.75;this.k=-1;G.me.enter(0);G.foe.enter(this.on?1.6:.3);if(this.on)G.ui.show('intro')}
  card(id,me){const d=DEFS[id],e=this.el;e.className='';void e.offsetWidth;e.style.setProperty('--c',d.hex);e.innerHTML=`<b>${me?'Du':d.name}</b><span>${me?'Skin: '+d.name:d.role}</span>`;e.className='on '+(me?'l':'r');snd.sting(d.id)}
  skip(){if(this.on&&this.G.iT<this.L-.15){this.G.iT=this.L-.1;this.G.me.p.y=this.G.foe.p.y=0;for(const f of[this.G.me,this.G.foe]){f.ch.air=false;f.an.wrap();f.setSt('idle')}snd.M?.jump(1);return true}}
  intro(dt){const G=this.G,t=G.iT,k=t<1.6?0:t<3.2?1:2;if(!this.on)return false;
    if(k!==this.k){this.k=k;G.camSnap=true;if(k<2)this.card(k?G.pair[1]:G.pair[0],!k);else{this.el.className='';G.ui.big(`Du <i>gegen</i> ${DEFS[G.pair[1]].name}`,'vs',1250);snd.p('bigwhoosh')}}
    const u=G.post.u;u.bars.value=k<2?.085:.085*clamp((4.75-t)/.5);
    if(k<2){const f=k?G.foe:G.me,s=k?-1:1,q=(t-k*1.6)/1.6,e=easeOut(q),h=f.ch.r.h,D=lerp(4.3,3.15,e);
      G.camTo(lim([f.p.x+s*D*.72,lerp(.42,.8,e)*h,f.p.z+D*.72]),[f.p.x-s*.15*D*.3,1.3*h+(q<.26?(.26-q)*3.4:0),f.p.z],lerp(44,34,e),dt,60);G.roll=s*lerp(7,2.5,e);this.fo=f.p;this.df=1}
    else{const q=easeIO((t-3.2)/1.5),a=lerp(-1.15,0,q),D=lerp(6.4,6.0,q);G.camTo(lim([Math.sin(a)*D,lerp(.7,2.6,q),.3+Math.cos(a)*D]),[0,1.05,.2],lerp(52,40,q),dt,60);G.roll=lerp(-5,0,q);this.fo=G.me.p;this.df=.5*(1-q)}
    return true}
  // K.-o.: erst tief von der Seite, dann ueber die Schulter des Siegers
  ko(dt){const G=this.G,w=G.winner?.p,l=G.loser?.p;if(!w||!l||!G.koC)return false;const t=G.endT,A=.75,B=1.7;if(t>B){G.koC=0;G.post.u.bars.value=0;G.ui.show('fin');return false}const k=t<A?0:1;if(k!==this.kk){this.kk=k;G.camSnap=true;const a=Math.atan2(l.x-w.x,l.z-w.z);this.ka=a;this.kz=w.z+l.z<1.5?1:-1}
    const a=this.ka,X=Math.sin(a),Z=Math.cos(a);let s=-X>=0?1:-1;G.post.u.bars.value=.085;
    if(!k){const q=t/A,D=lerp(3.1,2.5,q);G.camTo(lim([(w.x+l.x)/2+Z*s*D*.95,.38,(w.z+l.z)/2+Math.abs(X)*D+.25]),[lerp(w.x,l.x,.7),1.05+l.y*.75,lerp(w.z,l.z,.7)],42,dt,60);G.roll=-7*s;this.fo=l;this.df=.9}
    else{const q=(t-A)/(B-A);G.camTo(lim([w.x-X*1.7+Z*1.5,1.6+q*.2,w.z-Z*1.7+Math.abs(X)*1.75]),[l.x,.6+l.y*.6,l.z],lerp(52,44,q),dt,60);G.roll=4*s;this.fo=l;this.df=.8}
    return true}
  // Schaerfe der Kamera
  focus(dt){const G=this.G,u=G.post.u,ph=G.phase;let k=0,p=this.fo;if(ph==='intro'&&this.on||G.koC&&ph==='end')k=this.df;else if(ph==='select'){k=.8;p=G.show?.g.position}else if((ph==='end'||ph==='result')&&G.winner?.st==='pose'){k=.85;p=G.winner.p}else if(ph==='fight'&&G.me){k=G.demo?.55:.34;p=_f.copy(G.me.p).lerp(G.foe.p,.5)}else if(ph==='cine'){k=.4;p=null}
    u.dof.value=G.camCut?k:damp(u.dof.value,k,8,dt);if(p){const d=_v.set(p.x,1,p.z).distanceTo(G.cam.position);u.foc.value=G.camCut||!u.foc.value?d:damp(u.foc.value,d,10,dt)}else u.foc.value=damp(u.foc.value,G.cineF||5,10,dt);G.camCut=false}
  // ---- Nachbilder ----
  ghost(f,o=.5){const G=this.G;if(G.q<1)return;let P=this.pool.get(f);if(!P){P=[];for(let i=0;i<5;i++){const s=f.ch.mesh.skeleton,b=s.bones.map(()=>{const x=new THREE.Bone();x.matrixAutoUpdate=x.matrixWorldAutoUpdate=false;return x}),m=new THREE.SkinnedMesh(f.ch.mesh.geometry,new THREE.MeshBasicMaterial({color:new THREE.Color(f.ch.d.glow).multiplyScalar(.8),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.frustumCulled=false;m.bind(new THREE.Skeleton(b,s.boneInverses),new THREE.Matrix4());m.visible=false;m.renderOrder=3;G.scene.add(m);P.push({m,b,t:0})}P.i=0;this.pool.set(f,P)}
    const g=P[P.i=(P.i+1)%5];f.ch.g.updateMatrixWorld(true);f.ch.bones.forEach((x,i)=>g.b[i].matrixWorld.copy(x.matrixWorld));g.t=g.L=.24;g.o=o;g.m.visible=true}
  update(dt){const G=this.G;for(const f of[G.me,G.foe]){if(!f||f.mob)continue;const big=f.st==='atk'&&f.mv?.big&&f.t>f.clip.hit-.12&&f.t<f.clip.hit+.07;if(big||f.st==='dodge'||f.st==='power'&&f.pw==='turbo'){if((f.ghT=(f.ghT||0)-dt)<=0){f.ghT=.04;this.ghost(f,big?.26:.34)}}else f.ghT=0}
    for(const P of this.pool.values())for(const g of P)if(g.m.visible){g.t-=dt;if(g.t<=0)g.m.visible=false;else g.m.material.opacity=g.o*(g.t/g.L)}}
  drop(f){const P=this.pool.get(f);if(!P)return;for(const g of P){this.G.scene.remove(g.m);g.m.material.dispose();g.m.skeleton.dispose()}this.pool.delete(f)}
}
const _v=V(),_f=V();
