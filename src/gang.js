// Cliquen-Kampf: beide Cliquen stuermen das Klassenzimmer und pruegeln sich comichaft
import {THREE,V,clamp,damp,rnd,pick,PI,angDiff} from './core.js';
import {Crowd} from './crowd.js';import {solids,around} from './world.js';import {snd} from './audio.js';import {DEFS} from './defs.js';
const N=20,OUT=['gone','fly','down','up','flee'],LV={leicht:{cd:1.3,d:4,hp:24,at:3,en:.5},mittel:{cd:.85,d:6,hp:32,at:4,en:.6},schwer:{cd:.55,d:8,hp:42,at:5,en:.7}};
// Ein Mitglied: verhaelt sich gegenueber Fighter wie ein Gegner (p, v, hurt, busyDown ...)
class Mob{
  constructor(g,o){this.g=g;this.o=o;this.p=o.p;this.v=V();this.mob=true;this.cpu=true;this.ch={r:{h:.92,w:1},d:{}};this.s='gone';this.combo=0}
  get st(){return this.s==='down'||this.s==='fly'?'down':'idle'}
  get busyDown(){return OUT.includes(this.s)}
  get ok(){return !this.busyDown&&this.s!=='enter'}
  spawn(team,i,hex,hp){const o=this.o,c=this.g.cr;this.team=team;this.hp=this.max=hp;this.s='enter';this.t=-i*.17;this.sl=i;this.tgt=null;this.cd=rnd(.3,1);this.sd=rnd()<.5?1:-1;this.v.set(0,0,0);o.on=false;o.rx=0;o.y=0;o.st='idle';o.bag=false;
    const k=new THREE.Color(hex),h={};k.getHSL(h);k.setHSL(h.h,h.s,clamp(h.l+rnd(-.09,.07),.14,.75));c.col('t',o.i,k);c.col('cap',o.i,hex);
    if(team)this.p.set(8.9,0,1.7+rnd(-.25,.25));else this.p.set(-5.2+rnd(-.25,.25),.3,-6.2);this.gx=team?rnd(3.2,6):rnd(-6,-2.5);this.gz=team?rnd(-2.6,3.2):rnd(-2.6,2.6)}
  hurt(dmg,dx,dz,m){if(this.busyDown)return 0;const g=this.g,o=this.o;this.hp-=dmg;this.s='hit';this.t=0;o.st='hit';this.v.x=dx*m.kb*1.15;this.v.z=dz*m.kb*1.15;o.yaw=Math.atan2(-dx,-dz);
    if(this.hp<=0||m.big||m.up>2){this.s='fly';o.st='fly';this.vy=rnd(4.6,7);this.v.x=dx*Math.max(5,m.kb)+rnd(-1,1);this.v.z=dz*Math.max(5,m.kb)+rnd(-1,1);this.sp=rnd(7,12);o.rx=0;g.G.stop(.02)}
    return dmg}
}
export class Gang{
  constructor(G){this.G=G;this.cr=new Crowd(G.room.g,N);this.m=this.cr.k.map(o=>new Mob(this,o));for(const o of this.cr.k){o.on=false;o.s=1.06}
    this.ring=new THREE.Mesh(new THREE.RingGeometry(.42,.56,28),new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.9,depthWrite:false}));this.ring.rotation.x=-PI/2;this.ring.renderOrder=3;G.scene.add(this.ring);this.arr=new THREE.Group();{const g=new THREE.ConeGeometry(.17,.3,4);for(const[c,k]of[[0x14101f,1.45],[0x5dff7a,1]]){const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));q.scale.setScalar(k);q.renderOrder=k>1?20:21;q.rotation.x=PI;this.arr.add(q)}}this.arr.visible=false;G.scene.add(this.arr);this.clear()}
  clear(){this.on=false;this.st=null;this.cam=0;this.wave=0;this.outs=0;this.done=false;this.cdH=[0,0];this.tg=this.ft=null;this.side=1;this.ring.visible=this.arr.visible=false;for(const m of this.m){m.s='gone';m.o.on=false}this.cr.show(false);this.ui(-1)}
  ui(a,b){const e=this.G.ui?.el.gangc;if(!e)return;const k=a+'|'+b;if(this.uk===k)return;this.uk=k;e.classList.toggle('on',a>=0);if(a>=0)e.innerHTML=(this.side?'GEGNER-CLIQUE':'DEINE CLIQUE')+`<b style="background:${this.hex(this.side)}">${this.side?b:a}</b>`}
  n(t){let c=0;for(const m of this.m)if(m.team===t&&m.hp>0&&m.s!=='gone'&&m.s!=='flee')c++;return c}
  hex(t){return DEFS[(t?this.G.foe:this.G.me).ch.d.id].hex}
  call(t,n){let i=0;const L=LV[this.G.sv.diff];for(const m of this.m){if(i>=n)break;if(m.s==='gone')m.spawn(t,i++,this.hex(t),t?L.hp:48)}this.cr.show(true)}
  start(again){const G=this.G,k=[8,11,16,20][G.q];this.size=k;this.on=true;this.st='storm';this.t=0;this.cam=again?0:1.35;this.wave=again?this.wave:1;if(!again)this.side=this.force??(rnd()<LV[G.sv.diff].en?1:0);const sd=this.side;this.cr.show(true);this.call(sd,Math.round(k*(sd?.7:.5)));
    G.ui.big(again?'SIE SIND WIEDER DA!':sd?'GEGNER-CLIQUE KOMMT!':'DEINE CLIQUE KOMMT!',sd?'al cq':'go cq',1300);snd.p('slam');snd.p('bigwhoosh');G.trauma(.6);if(!again)G.slowmo(.16,1.15);G.fx.dust(sd?{x:7,y:0,z:1.7}:{x:-5.2,y:0,z:-3.6},14,5)}
  // der Gegner wehrt sich auch gegen deine Clique
  foeTarget(){const{me,foe}=this.G;if(!this.on||this.side)return me;const c=this.ft||me;if(!foe.free&&foe.st!=='dodge'&&!(c.mob&&c.busyDown))return c;let b=me,bs=foe.p.distanceTo(me.p)-.6-(c===me?.5:0);for(const m of this.m)if(!m.team&&m.ok){const d=foe.p.distanceTo(m.p)-(c===m?.5:0);if(d<bs){bs=d;b=m}}return this.ft=b}
  // Alarm: alle hauen ab
  alarm(){if(!this.on){this.back=false;return}this.back=!this.done;this.on=false;this.st='scat';this.cam=0;this.ring.visible=this.arr.visible=false;this.ui(-1);for(const m of this.m)if(m.s!=='gone'){if(m.s==='enter'&&m.t<0){m.s='gone';m.o.on=false}else this.flee(m)}}
  flee(m){m.s='flee';m.t=0;m.o.rx=0;m.o.y=0;m.win=m.p.x<-1.5}
  // wen greift der Spieler an?
  target(){const G=this.G,me=G.me,foe=G.foe;if(!this.on)return foe;const c=this.tg||foe;if(!me.free&&me.st!=='dodge'&&!(c.mob&&c.busyDown))return c;
    const I=me.in,l=Math.hypot(I.x,I.z);let b=null,bs=1e9;const sc=(f)=>{const dx=f.p.x-me.p.x,dz=f.p.z-me.p.z,d=Math.hypot(dx,dz)||.01;let s=d;if(l>.2)s-=1.5*(dx*I.x+dz*I.z)/d/l;if(f===c)s-=.45;if(f===foe)s-=foe.busyDown?-1:.5;if(s<bs){bs=s;b=f}};
    sc(foe);for(const m of this.m)if(m.team===1&&m.ok)sc(m);return this.tg=b}
  // Schlag eines Helden trifft alle, die im Weg stehen
  sweep(f,m,foe,R,all){if(!this.on&&this.st!=='storm')return;const G=this.G,tm=f===G.me?1:0,r=(R??m.r+.25);let n=0;const go=e=>{const dx=e.p.x-f.p.x,dz=e.p.z-f.p.z,d=Math.hypot(dx,dz)||.01;if(d>r||!all&&(Math.sin(f.yaw)*dx+Math.cos(f.yaw)*dz)/d<.15)return;
      const q=e.hurt(m.d*f.pow*(f.dm??1)*rnd(.9,1.1),dx/d,dz/d,m,f);if(q<=0)return;n++;f.combo++;f.coT=1.5;f.stats.hits++;const h=V(e.p.x-dx/d*.25,1.15,e.p.z-dz/d*.25);if(e.mob)this.fx(f,e,m,h);else G.onHit(f,e,m,h,q)};
    for(const e of this.m)if(e.team===tm&&e.ok&&e!==foe)go(e);if(foe?.mob&&f===G.me&&G.foe.p.y<1.6)go(G.foe);if(n>1&&m.big){G.trauma(.35);G.fx.word(n+'× WUMMS!',V(f.p.x,2.7,f.p.z),'#ffe14a',f.ch.d.hex,1.3)}return n}
  fx(f,e,m,h){const G=this.G;G.fx.hit(h,m.big,f.ch.d.glow);if(m.big)G.fx.elem(f.ch.d.id,h,6)}
  out(m){if(m.cnt)return;m.cnt=true;if(m.team===1){this.outs++;if(!this.G.demo)this.G.sc.mobs=(this.G.sc.mobs||0)+1}}
  // Fussvolk trifft einen Helden: kleiner Piks, nie ein K.O.
  poke(m,f){const G=this.G,t=f===G.me?0:1,L=LV[G.sv.diff];if(this.cdH[t]>0||f.hp<=0||G.phase!=='fight')return;const dx=f.p.x-m.p.x,dz=f.p.z-m.p.z,d=Math.hypot(dx,dz)||.01;if(d>1.25||f.p.y>1)return;this.cdH[t]=t?.9:L.cd;
    const mn=t?f.max*.3:2,dm=Math.min(t?9:L.d,f.hp-mn);if(dm<=0)return;const h=V(f.p.x-dx/d*.3,1.2,f.p.z-dz/d*.3);
    if(f.st==='atk'||f.st==='power'||t&&f.st==='block'){if(f.inv<=0&&!(f.shT>0)){f.hp-=dm;f.flT=.07;G.fx.hit(h,0,0xffffff);snd.p('light')}return}
    const r=f.hurt(dm,dx/d,dz/d,{kb:1.3,st:.16,hs:.03,sh:.1,n:0});if(r>0){G.fx.hit(h,0,0xffffff);snd.p('light');G.trauma(.1)}}
  // Nach einem Special fliegt die halbe Clique mit
  boom(f){if(!this.on)return;const G=this.G,tm=f===G.me?1:0;for(const m of this.m)if(m.team===tm&&m.ok){const a=rnd(6.3);m.hurt(99,Math.sin(a),Math.cos(a),{kb:7,big:1,up:4})}}
  finish(w){if(!this.m.some(m=>m.s!=='gone'))return;this.on=false;this.st='end';this.ring.visible=this.arr.visible=false;this.ui(-1);const t=w===this.G.me?0:1;let i=0;for(const m of this.m){if(m.s==='gone')continue;if(m.team===t){if(m.s==='enter'&&m.t<0){m.s='gone';continue}if(!m.busyDown||m.s==='up'){m.s='party';m.sl=i++}}else if(!m.busyDown)this.flee(m)}}
  update(dt,rdt){const G=this.G,ph=G.phase,{me,foe}=G;if(G.demo||!me||!foe)return;
    if(ph==='fight'&&!this.on&&!this.done&&this.st!=='end'){if(this.back){if((this.bt=(this.bt||0)+dt)>2.5){this.back=false;this.bt=0;this.start(true)}}else if(!this.wave&&me.hp>0&&foe.hp>0&&(me.stats.hits>=4||foe.stats.hits>=7||G.fightT>15))this.start()}
    if(!this.st)return;
    if(ph==='end'&&this.st!=='end')this.finish(G.winner);if(ph==='teacher'){for(const m of this.m){m.s='gone';m.o.on=false}this.cr.show(false);this.st=null;return}
    const mdt=this.cam>0?rdt:dt;this.cam=Math.max(0,this.cam-rdt);for(let i=0;i<2;i++)this.cdH[i]-=dt;
    if(this.on){this.t+=rdt;const a=this.n(0),b=this.n(1);
      const sd=this.side,W=sd?4:2,c=sd?b:a;
      if(this.t>3&&this.wave<W&&c<=2){this.wave++;this.call(sd,Math.round(this.size*(sd?.5:.35)));G.ui.toast(this.wave===W?'Letzte Welle!':'Noch mehr Verstärkung!','spc',1500);snd.p('bell')}
      else if(this.t>3&&this.wave===W&&c===0&&!this.m.some(m=>m.s==='enter')){this.done=true;this.on=false;this.st='won';this.ring.visible=this.arr.visible=false;this.tg=null;this.ft=null;if(sd){G.sc.gang=1;G.ui.big('CLIQUE BESIEGT!','go cq',1300);snd.p('perfect');G.fans?.cheer(4)}else G.ui.toast('Deine Clique ist k. o.!','spc',1700);this.ui(-1);for(const m of this.m)if(m.team===0&&m.ok)m.s='watch'}
      if(this.on)this.ui(a,b)}
    let door=false;
    for(const m of this.m){if(m.s==='gone')continue;const o=m.o,p=m.p;m.t+=mdt;if(m.s==='enter'||m.s==='flee'&&!m.win)door=true;let gx=null,gz=0,sp=3.6,ty=null;
      switch(m.s){
        case'enter':{m.cnt=false;if(m.t<0)break;o.on=true;if(m.team){o.st='idle';gx=p.x>6.5?6.2:m.gx;gz=p.x>6.5?1.7:m.gz;sp=6.2;if(p.x<6.4&&(m.t>1||Math.hypot(p.x-m.gx,p.z-m.gz)<.5))m.s='fight'}
          else{const u=clamp(m.t/.5,0,1);o.st='fly';o.yaw=0;p.z=-6.2+u*2.7;p.y=.3*(1-u)+Math.sin(u*PI)*1.25;o.rx=u*PI*2;if(u>=1){p.y=0;o.rx=0;o.st='idle';m.s='fight';G.fx.dust(p,6,3);snd.p('step')}}break}
        case'fight':{m.cd-=dt;
          if(!m.tgt||m.tgt.busyDown||m.tgt.s==='enter'||(m.rt-=dt)<0){m.rt=rnd(.8,1.8);let b=null,bs=1e9;for(const e of this.m)if(e.team!==m.team&&e.ok){const d=p.distanceTo(e.p)+(this.m.filter(q=>q.ok&&q!==m&&q.tgt===e).length)*1.1;if(d<bs){bs=d;b=e}}
            const H=m.team?me:foe,c=this.m.filter(q=>q.ok&&q!==m&&q.tgt===H).length,d=p.distanceTo(H.p)+(c<LV[G.sv.diff].at?c*.8:30);if(!b||d<bs){b=H;m.far=c>=LV[G.sv.diff].at}m.tgt=b}
          const e=m.tgt,dx=e.p.x-p.x,dz=e.p.z-p.z,d=Math.hypot(dx,dz)||.01;ty=Math.atan2(dx,dz);const rg=e.mob?.88:1.02;
          if(d>rg){const w=e.mob?0:clamp(2.4-d,0,1)*.9*m.sd;gx=p.x+dx/d-dz/d*w;gz=p.z+dz/d+dx/d*w;sp=d>2?4.3:2.3;if(!e.mob&&(m.far&&d<2.9||this.cdH[m.team?0:1]>.35&&d<1.9)){gx=p.x-dz/d*m.sd-dx/d*.25;gz=p.z+dx/d*m.sd-dz/d*.25;sp=1.7}}
          o.st='guard';if(d<rg+.25&&m.cd<=0){m.s='punch';m.t=0;m.hit=false;o.pj=rnd()<.5?1:0;o.st=rnd()<.3?'kick':'punch';o.tw=0}break}
        case'punch':{const e=m.tgt;if(!e){m.s='fight';break}ty=Math.atan2(e.p.x-p.x,e.p.z-p.z);o.tw=clamp(m.t/.5,0,1);
          if(!m.hit&&m.t>.3){m.hit=true;const dx=e.p.x-p.x,dz=e.p.z-p.z,d=Math.hypot(dx,dz)||.01;if(!e.mob)this.poke(m,e);else if(d<1.25&&e.ok){const big=rnd()<.16,w=e.hurt(big?9:rnd(2,4),dx/d,dz/d,{kb:big?4:2.2,big});if(w>0){const h=V(e.p.x-dx/d*.2,1.1,e.p.z-dz/d*.2);G.fx.hit(h,0,0xffffff);if(rnd()<.18)G.fx.word(pick(['ZACK','PENG','AUTSCH','UFF','POW']),h.setY(1.9),'#fff',pick(['#ff8a2b','#2e7ff0','#e8352e','#1fb8a6']),.55);if(rnd()<.4)snd.p('light')}}}
          if(m.t>.5){m.s='fight';m.cd=rnd(.5,1.5);if(rnd()<.3)m.sd*=-1}break}
        case'hit':o.st='hit';if(m.t>.34)m.s='fight';break;
        case'fly':{m.vy-=17*mdt;o.y+=m.vy*mdt;o.rx-=m.sp*mdt;o.st='fly';
          if(o.y<=0&&m.vy<0){o.y=0;if(m.vy<-4&&!m.bn){m.bn=true;m.vy=2.4;m.v.multiplyScalar(.55);snd.p('fall');G.fx.dust(p,5,2.4)}else{m.bn=false;m.s='down';m.t=0;m.dl=m.hp>0?rnd(.5,.9):rnd(1.6,2.6);if(m.hp<=0)this.out(m)}}break}
        case'down':o.rx=-PI/2;o.y=.12;o.st='down';if(m.t>m.dl){m.s='up';m.t=0}break;
        case'up':{const u=clamp(m.t/.35,0,1);o.rx=-PI/2*(1-u);o.y=.12*(1-u);o.st='hit';if(u>=1){o.rx=0;if(this.st==='end'&&m.team===(G.winner===me?0:1)){m.s='party'}else if(m.hp>0&&this.on)m.s='fight';else if(m.hp>0&&this.st==='won'&&!m.team)m.s='watch';else this.flee(m)}break}
        case'flee':{o.st='panic';sp=6.6;if(m.win){gx=-5.2;gz=p.z>-4.1?-4.3:-7;if(p.z<-3.95&&Math.abs(p.x+5.2)<.55||m.jmp){m.jmp=true;gx=p.x;gz=-7;const u=clamp((-4-p.z)/2.3,0,1);p.y=Math.sin(u*PI)*1.3}if(p.z<-6.3){m.s='gone';o.on=false;m.jmp=false;p.y=0}}else{gx=p.x>6.1?9.2:6.3;gz=1.7;if(p.x>8.8){m.s='gone';o.on=false}}if(m.t>6){m.s='gone';o.on=false;p.y=0;m.jmp=false}break}
        case'watch':{const a=m.sl*1.3+(m.sl&1),f=foe;gx=clamp(f.p.x+Math.sin(a)*3.2,-6.3,6.3);gz=clamp(f.p.z-1.6-Math.abs(Math.cos(a))*1.6,-3.6,0);if(Math.hypot(gx-p.x,gz-p.z)<.5){gx=null;o.st='cheer'}else o.st='idle';ty=Math.atan2(f.p.x-p.x,f.p.z-p.z);break}
        case'party':{const w=G.winner||me,k=m.sl,s=k&1?1:-1;gx=clamp(w.p.x+s*(.95+(k>>1)*.62),-6.6,6.6);gz=clamp(w.p.z-.9-(k%3)*.45,-4,3);if(Math.hypot(gx-p.x,gz-p.z)<.3){gx=null;o.st='cheer';ty=.05}else{o.st='idle';sp=4.6}break}
      }
      if(m.s==='fight'&&gx!==null&&m.tgt){const w=around(p.x,p.z,m.tgt.p.x,m.tgt.p.z);if(w){gx=w.x;gz=w.z;sp=Math.max(sp,3)}}
      // Umweg, wenn jemand an einem Moebel klemmt
      if(m.s==='fight'&&gx!==null){if((m.kT=(m.kT||0)+mdt)>.6){if(Math.hypot(p.x-(m.kx??99),p.z-(m.kz??99))<.15&&Math.hypot(gx-p.x,gz-p.z)>.5)m.go=.8;m.kT=0;m.kx=p.x;m.kz=p.z}if(m.go>0){m.go-=mdt;const a=gx-p.x,b=gz-p.z;if(Math.abs(a)>Math.abs(b)){gx=p.x+a*.2;gz=p.z+(p.z>.1?1:-1)*2}else{gx=p.x+(p.x>0?-1:1)*2;gz=p.z+b*.2}}}
      // Bewegung
      if(m.s==='fly'||m.s==='hit'||m.s==='down'){const k=Math.exp(-(m.s==='fly'?.8:7)*mdt);m.v.x*=k;m.v.z*=k}
      else if(gx!==null){const dx=gx-p.x,dz=gz-p.z,d=Math.hypot(dx,dz)||.01,k=1-Math.exp(-11*mdt),q=Math.min(sp,d*7);m.v.x+=(dx/d*q-m.v.x)*k;m.v.z+=(dz/d*q-m.v.z)*k;if(ty===null)ty=Math.atan2(dx,dz)}
      else{const k=Math.exp(-10*mdt);m.v.x*=k;m.v.z*=k}
      if(!(m.s==='enter'&&!m.team)){p.x+=m.v.x*mdt;p.z+=m.v.z*mdt}o.v=Math.hypot(m.v.x,m.v.z);if(ty!==null&&m.s!=='fly')o.yaw+=angDiff(o.yaw,ty)*(1-Math.exp(-13*mdt));if(m.s!=='flee'&&m.s!=='enter')p.y=0;
      if(m.s!=='enter'&&m.s!=='flee'){const[sx,sz]=solids(p.x,p.z,.3);if(m.s==='fly'&&(sx!==p.x||sz!==p.z)&&o.v>3){if(sx!==p.x)m.v.x*=-.5;if(sz!==p.z)m.v.z*=-.5;snd.p('slam');G.fx.dust({x:sx,y:.8,z:sz},5,3)}p.x=sx;p.z=sz;
        if(o.y<.8){const q=G.props.push(p.x,p.z,.22,m.v.x,m.v.z,m.s==='fly'?o.v*1.15:0);if(q){p.x=q.x;p.z=q.z}}}}
    // Auseinanderschieben
    for(let i=0;i<N;i++){const a=this.m[i];if(!a.ok||a.s==='party')continue;for(let j=i+1;j<N;j++){const b=this.m[j];if(!b.ok||b.s==='party')continue;const dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,d=Math.hypot(dx,dz)||.01;if(d<.78){const k=(.78-d)/2/d;a.p.x-=dx*k;a.p.z-=dz*k;b.p.x+=dx*k;b.p.z+=dz*k}}
      for(const f of[me,foe]){if(f.p.x>50||f.p.y>1||f.st==='down'||f.st==='ko')continue;const dx=a.p.x-f.p.x,dz=a.p.z-f.p.z,d=Math.hypot(dx,dz)||.01;if(d<.82){const k=(.82-d)/d;a.p.x+=dx*k;a.p.z+=dz*k}}}
    if(ph==='fight'||ph==='end'||ph==='alarm')G.room.doorT=door?1.9:0;
    const tg=this.tg;this.ring.visible=this.on&&ph==='fight'&&!!tg;if(this.ring.visible){this.ring.position.set(tg.p.x,.03,tg.p.z);this.ring.scale.setScalar((tg.mob?1:1.25)+.08*Math.sin(G.time*9))}
    this.arr.visible=this.on&&ph==='fight'&&this.cam<=0;if(this.arr.visible){this.arr.position.set(me.p.x,me.p.y+2.35+.08*Math.sin(G.time*7),me.p.z);this.arr.rotation.y=G.time*3}
    if(this.st==='scat'&&!this.m.some(m=>m.s!=='gone')){this.st=null;this.cr.show(false)}
    this.cr.draw(mdt)}
}
