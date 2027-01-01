import {THREE,V,clamp,lerp,damp,rnd,pick,PI,angDiff,ss,GeoB,P,M} from './core.js';
import {Anim,CLIPS,GUARD,STAND,STANCE,TAUNT,ALT,sample,Po,NP} from './anim.js';
import {solids,ROOM,around} from './world.js';
import {itemB} from './phys.js';import {snd} from './audio.js';import {startPower,runPower,shield,HOME,PIDS} from './powers.js';
// Schlaege: Schaden, Rueckstoss, Betaeubung, Reichweite, Hitstop, Wackeln, Schritt nach vorn
export const MV={
  jab:{d:4,kb:2.0,st:.3,r:1.45,hs:.055,sh:.16,ln:3.4,n:1.6},cross:{d:4,kb:2.2,st:.32,r:1.5,hs:.06,sh:.18,ln:3.6,n:1.6},hook:{d:6,kb:3.0,st:.38,r:1.5,hs:.075,sh:.25,ln:3.8,n:2.4},
  knee:{d:5,kb:2.2,st:.34,r:1.35,hs:.06,sh:.2,ln:4.2,n:2},kick:{d:6,kb:3.6,st:.38,r:1.7,hs:.075,sh:.26,ln:3.4,n:2.4},
  upper:{d:12,kb:3.6,st:.5,r:1.55,hs:.13,sh:.55,ln:4.4,n:6,up:6.2,big:1},smash:{d:13,kb:5.4,st:.5,r:1.65,hs:.13,sh:.6,ln:4.6,n:7,up:3.2,big:1,gb:1},spin:{d:12,kb:8.4,st:.5,r:1.85,hs:.12,sh:.55,ln:3.8,n:6,up:3.4,big:1}};
export const STYLE={
  box:{l:['jab','cross','hook'],f:'upper',h:'spin'},wild:{l:['jab','knee','hook'],f:'spin',h:'smash'},kick:{l:['knee','kick','kick'],f:'spin',h:'spin'},
  brawl:{l:['cross','hook','hook'],f:'smash',h:'smash'},swift:{l:['jab','kick','cross'],f:'spin',h:'upper'},smart:{l:['jab','cross','kick'],f:'upper',h:'smash'}};
export const ITEMS={paper:{n:'Papier',d:4,v:13,g:3,r:.13,noise:1},pen:{n:'Stift',d:5,v:16,g:1.5,r:.1,noise:1},case:{n:'Mäppchen',d:7,v:12,g:5,r:.17,noise:3},sponge:{n:'Schwamm',d:6,v:11.5,g:5,r:.17,noise:2},bag:{n:'Rucksack',d:13,v:9.5,g:8,r:.28,noise:7}};
const STY=Object.values(STYLE),POW_=Object.fromEntries(PIDS.map((p,i)=>['p'+(i+1),p]));
export const itemMesh=k=>itemB(k).mesh({});
const _v=V();
export class Fighter{
  constructor(game,ch,cpu,stat){this.cds={};this.G=game;this.ch=ch;this.an=new Anim(ch);this.cpu=cpu;const s=stat||ch.d.stat;this.p=ch.g.position;
    this.spd=3.5+s.tempo*.34;this.rate=.9+s.tempo*.045;this.pow=.74+s.kraft*.1;this.max=640+s.leben*92;this.style=STYLE[ch.d.style];this.sta=STANCE[ch.d.id]||GUARD;this.hop={box:1,swift:1,kick:.8,smart:.3,wild:.4}[ch.d.style]||0;this.pw=HOME[ch.d.id];this.pl=3;
    this.rib=game.fx.rib(14,ch.d.glow,.26,{life:.13,hot:1.5,a:.75});this.blob=game.fx.blob(.55*(ch.r.w>1.2?1.35:1));this.reset()}
  kick(x){this.vq+=x}
  // Stauchen und Strecken
  squash(dt){const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){this.vq+=(-this.sq*420-this.vq*15)*h;this.sq+=this.vq*h}const y=clamp(1+this.sq,.68,1.34),x=1/Math.sqrt(y);this.ch.body.scale.set(x,y,x)}
  reset(){this.sq=this.vq=0;this.idT=0;this.taT=-1;this.ch.air=false;this.ch.body.scale.set(1,1,1);this.hp=this.max;this.vis=this.max;this.v=V();this.vy=0;this.yaw=0;this.st='idle';this.t=0;this.chain=0;this.chT=0;this.guard=100;this.hold=null;this.cdD=0;this.cdT=0;for(const q of PIDS)this.cds[q]=3;this.kd='light';this.shT=0;this.sp=false;this.inv=0;this.buf=null;this.combo=0;this.coT=0;this.coD=0;this.maxCombo=0;this.in={x:0,z:0};this.flT=0;this.clip=null;this.ext=null;this.shk=0;this.p.y=0;this.stats={hits:0,taken:0};this.ch.flash(0);this.ch.setFace('neutral');this.dizzy=0;this.blob.visible=true;this.fin=0;this.rh=this.rhT=this.arm=0}
  // jede Kraft hat ihre eigene Wartezeit
  get cdP(){return this.cds[this.pw]||0}
  set cdP(v){this.cds[this.pw]=v}
  lm(k){return this.ls?.[k]||1}
  get ammo(){return this.hold?1:0}
  get next(){return this.hold?.k||'paper'}
  get free(){return this.st==='idle'||this.st==='block'}
  get busyDown(){return['down','air','up','ko','give'].includes(this.st)}
  press(a){this.buf={a,t:.22}}
  face(tx,tz,dt,r=16){const y=Math.atan2(tx-this.p.x,tz-this.p.z);this.yaw+=angDiff(this.yaw,y)*(1-Math.exp(-r*dt))}
  setSt(s,t=0){if(this.st!==s||s==='atk')this.an.wrap();this.ch.air=false;this.st=s;this.t=0;this.dur=t;this.idT=0;this.taT=-1}
  attack(n,foe){const m=MV[n],c=CLIPS[ALT[n]&&Math.random()<.5?ALT[n]:n];this.arc=false;this.kick(m.big?-3.4:-1.6);this.clip=c;this.mv=m;this.mn=n;this.hitDone=false;this.setSt('atk');this.ch.setFace('angry');
    const d=Math.hypot(foe.p.x-this.p.x,foe.p.z-this.p.z);const go=clamp((d-.95)*5.2,-1,m.ln*1.25);this.yaw=Math.atan2(foe.p.x-this.p.x,foe.p.z-this.p.z);
    this.v.x=Math.sin(this.yaw)*go;this.v.z=Math.cos(this.yaw)*go;snd.p('whoosh',m.big?1.8:1);this.rib.clear()}
  act(foe){ // Eingabe verarbeiten
    const b=this.buf;if(!b)return;
    const canCh=this.st==='atk'&&this.hitDone&&this.t>this.clip.hit+.07;
    if(b.a==='light'&&(this.free||canCh)){this.buf=null;this.kd='light';if(this.chT<=0){this.chain=0;if(this.hero)this.style=pick(STY)}const S=this.style;const n=this.chain<S.l.length?S.l[this.chain]:S.f;this.chain=this.chain<S.l.length?this.chain+1:0;this.chT=.75;this.attack(n,foe)}
    else if(b.a==='heavy'&&(this.free||canCh)){this.buf=null;this.kd='heavy';const fin=this.chain>=2&&this.chT>0;this.chain=0;if(this.hero&&!fin)this.style=pick(STY);this.attack(fin?'upper':this.style.h,foe)}
    else if(b.a==='dodge'&&(this.free||(this.st==='atk'&&this.t>this.clip.hit+.05))&&this.cdD<=0){this.buf=null;this.dodge(foe)}
    else if((b.a==='power'||POW_[b.a])&&this.free&&(this.cds[POW_[b.a]||this.pw]||0)<=0){this.buf=null;if(POW_[b.a])this.pw=POW_[b.a];if(this.pls)this.pl=this.pls[this.pw];this.power(foe)}
    else if(b.a==='throw'&&this.free&&!this.hold&&this.cdT<=0){this.buf=null;this.grab()}
    else if(b.a==='throw'&&this.free&&this.cdT<=0){this.buf=null;this.clip=CLIPS.throw;this.mv=null;this.setSt('throw');this.hitDone=false;this.yaw=Math.atan2(foe.p.x-this.p.x,foe.p.z-this.p.z)}
  }
  // vom Tisch oder Boden nehmen
  grab(){const G=this.G,i=G.loot.near(this.p,1.5);if(!i){if(this===G.me&&!G.demo){snd.p('quack');G.ui.toast('Nichts zum Werfen in der Nähe. Geh zu einem Tisch!','',1500)}return}this.pk=i;this.setSt('pick',.32);this.pkY=i.p.y;this.yaw=Math.atan2(i.p.x-this.p.x,i.p.z-this.p.z);this.hitDone=false}
  enter(d){this.setSt('in');this.inD=d;this.ld=0;this.p.y=6}
  power(foe){startPower(this,foe)}
  dodge(foe){let x=this.in.x,z=this.in.z;const l=Math.hypot(x,z);if(l<.2){x=-Math.sin(this.yaw);z=-Math.cos(this.yaw)}else{x/=l;z/=l}
    this.v.x=x*9.4;this.v.z=z*9.4;this.setSt('dodge',.36);this.inv=.27;this.cdD=.62;const c=Math.cos(this.yaw),s=Math.sin(this.yaw),f=z*c+x*s,r=x*c-z*s;
    this.kick(3);this.flip=Math.abs(f)>=Math.abs(r)?[3,f>0?1:-1]:[5,r>0?-1:1];this.dp=Math.abs(f)>=Math.abs(r)?(f>0?CLIPS.dodgeF:CLIPS.dodgeB):(r>0?CLIPS.dodgeL:CLIPS.dodgeR);snd.p('dodge');this.G.fx.dust(this.p,5,2.4);this.perf=false}
  // getroffen werden
  hurt(dmg,dx,dz,m,from,thrown){
    const G=this.G;if(this.inv>0||this.busyDown&&this.st!=='air'){if(this.st==='dodge'&&!this.perf){this.perf=true;G.perfect(this)}return 0}
    if(this.st==='ko'||this.st==='give'||this.st==='air'&&this.rh>=7)return 0; // nicht endlos in der Luft halten
    if(this.shT>0){this.shH=.12;snd.p('block');_v.set(this.p.x-dx*.6,1.15,this.p.z-dz*.6);G.fx.ring(_v,this.ch.d.glow,.1,1,.25);G.fx.sparks(_v,8,this.ch.d.glow,5);G.stop(.04);return -1}
    const front=Math.sin(this.yaw)*-dx+Math.cos(this.yaw)*-dz>-.2;
    _v.set(this.p.x-dx*.28,1.15*this.ch.r.h,this.p.z-dz*.28);
    if(this.st==='block'&&front){this.hp=Math.max(1,this.hp-dmg*.12);this.guard-=dmg*(m.gb?3.4:2.1);this.v.x+=dx*m.kb*.8;this.v.z+=dz*m.kb*.8;this.bump=.1;
      if(this.guard<=0){this.guard=60;this.setSt('hit',1.15);this.dizzy=1.15;this.pz=CLIPS.hit1;this.ch.setFace('ko');G.fx.word('OFFEN!',_v.clone().setY(2.1),'#fff','#8a3ffc',.9);snd.p('break');G.trauma(.4);G.noise(3)}
      else{snd.p('block');G.fx.sparks(_v,7,0x9fe0ff,5);G.fx.ring(_v,0x9fe0ff,.15,.8,.2);if(Math.random()<.35)G.fx.word('BLOCK',_v.clone().setY(1.9),'#fff','#2e7ff0',.7);G.stop(.045);G.trauma(.1);G.noise(1)}
      return -1}
    this.hp-=dmg;this.stats.taken++;this.flT=.09;this.shk=m.hs*1.2;this.guard=Math.min(100,this.guard+6);
    this.rh=(this.rh||0)+1;this.rhT=1.6;if(this.arm>0&&this.hp>0&&!m.big){G.fx.ring(_v,this.ch.d.glow,.1,.9,.2);return dmg}
    const launch=(m.up&&(!thrown||m.up>2))||this.hp<=0;
    this.v.x=dx*m.kb*(launch?1.15:1);this.v.z=dz*m.kb*(launch?1.15:1);this.ch.setFace('hurt');
    if(launch)G.loot.drop(this,dx*m.kb,dz*m.kb);
    if(launch||this.st==='air'){this.vy=this.hp<=0?6.4:m.up?m.up:2.8;this.setSt('air');this.kick(4);this.tw=this.vy>3.3?1:0;this.v0=this.vy;this.ch.air=!!this.tw;this.yaw=Math.atan2(-dx,-dz)}
    else{this.setSt('hit',m.st);this.kick(-3.2);this.hi=!this.hi;this.pz=this.hi?CLIPS.hit1:CLIPS.hit2}
    this.chain=0;return dmg}
  update(dt,foe){
    const G=this.G,I=this.in,p=this.p;this.t+=dt*(this.st==='atk'||this.st==='throw'?this.rate:1);
    if(this.rhT>0&&(this.rhT-=dt)<=0)this.rh=0;shield(this,dt);for(const k in this.cds)if(this.cds[k]>0)this.cds[k]-=dt;for(const k of['chT','cdD','cdT','inv','flT','coT','dizzy','shk'])if(this[k]>0)this[k]-=dt;
    if(this.coT<=0&&this.combo)this.combo=0;if(this.buf&&(this.buf.t-=dt)<=0)this.buf=null;
    if(this.st!=='block')this.guard=Math.min(100,this.guard+14*dt);
    this.vis=damp(this.vis,Math.max(0,this.hp),this.st==='hit'||this.st==='air'?1.5:6,dt);
    if(!this.ctl)this.act(foe);
    let tg,rate=18,drag=7;const an=this.an;
    switch(this.st){
      case'idle':case'block':{let l=Math.hypot(I.x,I.z);const bl=I.block&&!this.ctl;if(bl!==(this.st==='block')){this.st=bl?'block':'idle';if(bl)snd.p('whoosh',.5)}
        let sp=this.spd*(bl?.34:1)*Math.min(1,l);const k=1-Math.exp(-13*dt);const tx=l>.05?I.x/Math.max(1,l)*this.spd*(bl?.34:1):0,tz=l>.05?I.z/Math.max(1,l)*this.spd*(bl?.34:1):0;this.v.x+=(tx-this.v.x)*k;this.v.z+=(tz-this.v.z)*k;drag=0;
        if(!this.noFace)this.face(foe.p.x,foe.p.z,dt,14);else if(l>.1)this.yaw+=angDiff(this.yaw,Math.atan2(I.x,I.z))*(1-Math.exp(-14*dt));
        const vs=Math.hypot(this.v.x,this.v.z),c=Math.cos(this.yaw),s=Math.sin(this.yaw),f=vs>.1?(this.v.z*c+this.v.x*s)/vs:0,r=vs>.1?(this.v.x*c-this.v.z*s)/vs:0;
        const base=bl?CLIPS.block:this.stance||this.sta;
        if(vs>.5){tg=an.move(dt,f,r,vs,base,this.noFace?1:f>.8&&!bl?ss(3.2,4.6,vs)*.75:0);this.sT=(this.sT||0)+dt*vs;if(this.sT>1.25){this.sT=0;snd.p('step')}this.idT=0;this.taT=-1}else{tg=an.idle(dt,base,bl?.3:1,bl||this.ctl?0:this.hop);
          // kleine Angeberei, wenn gerade Ruhe ist oder der Gegner liegt
          if(!bl&&!this.ctl&&!this.stance){this.idT+=dt;const T=TAUNT[this.ch.d.style];if(this.taT<0&&this.idT>(foe.busyDown?.12:2.6)&&foe.st!=='ko'&&foe.st!=='give'){this.taT=0;this.ch.setFace('smug')}if(this.taT>=0){this.taT+=dt;if(this.taT>=T.d){this.taT=-1;this.idT=-3;an.wrap();this.ch.setFace('neutral')}else tg=sample(T,this.taT,an.tg)}}}
        rate=bl?28:16;if(this.ch.fn!=='neutral'&&this.ch.fn!=='happy'&&this.taT<0&&!this.ctl)this.ch.setFace(this.hp<this.max*.25?'scared':'neutral');
        if(this.bump>0){this.bump-=dt;tg[9]-=14;tg[12]-=10}break}
      case'atk':{tg=sample(this.clip,this.t,an.tg);rate=46;drag=this.t<this.clip.hit?1.5:9;
        if(this.t>this.clip.hit-.07&&this.t<this.clip.hit+.14)this.rib.push(this.ch.wp(this.clip.foot?'footR':this.clip.hand?'handL':'handR',_v),this.mv.big?2.2:1.3);
        if(!this.arc&&this.t>this.clip.hit-.06){this.arc=true;this.kick(this.mv.big?4.4:2);G.fx.swing(this,foe)}
        if(!this.hitDone&&this.t<this.clip.hit)this.face(foe.p.x,foe.p.z,dt,10);
        if(!this.hitDone&&this.t>=this.clip.hit){this.hitDone=true;this.strike(foe)}
        if(this.t>=this.clip.d){this.setSt('idle');this.ch.setFace('neutral')}break}
      case'throw':tg=sample(this.clip,this.t,an.tg);rate=40;drag=10;if(!this.hitDone&&this.t>=this.clip.hit){this.hitDone=true;G.throwItem(this,foe)}if(this.t>=this.clip.d)this.setSt('idle');break;
      case'pick':{const lo=this.pkY<.6;if(lo)an.tg.set(CLIPS.crouch);else{an.idle(dt,STAND);an.tg[9]+=20;an.tg[12]+=10}tg=an.tg;tg[20]=lo?-58:-72;tg[23]=-8;tg[22]=6;rate=30;drag=12;if(!this.hitDone&&this.t>.15){this.hitDone=true;const i=this.pk;if((i.st==='desk'||i.st==='floor')&&Math.hypot(i.p.x-this.p.x,i.p.z-this.p.z)<1.8){G.loot.take(i,this);snd.p(i.k==='bag'?'step':'paper',1.4)}}if(this.t>this.dur)this.setSt('idle');break}
      case'power':{const q=runPower(this,foe,dt);tg=q||sample(this.clip,this.t,an.tg);rate=40;drag=q?2.2:9;if(this.st==='power'&&this.t>this.dur){this.setSt('idle');this.ch.setFace('neutral')}break}
      case'dodge':{const u=clamp(this.t/(this.dur*.9)),[i,d]=this.flip,q=u*u*(3-2*u);an.tg.set(i===5?CLIPS.wheel:CLIPS.tuck);tg=an.tg;tg[i]=d*360*q;tg[1]=i===5?.05:d>0?-.42+Math.sin(u*PI)*.2:Math.sin(u*PI)*.6-.1;this.ch.air=true;rate=60;drag=4.6;if(this.hop&&Math.random()<dt*40)G.fx.glow(V(p.x,.9+tg[1],p.z),this.ch.d.glow,.5,.1,.25,.5)}if(this.t>this.dur)this.setSt('idle');break;
      case'hit':tg=this.pz;if(this.dizzy>0){an.tg.set(this.pz);tg=an.tg;tg[12]+=Math.sin(G.time*9)*14;tg[14]+=Math.cos(G.time*9)*14}rate=50;drag=6.5;if(this.t>this.dur){this.setSt('idle');this.ch.setFace('neutral')}break;
      case'air':{tg=CLIPS.fly;rate=22;if(this.tw){const a=clamp(this.t/(this.v0*2/17*.92));an.tg.set(CLIPS.fly);tg=an.tg;tg[3]=-62-360*(a*a*(3-2*a));tg[17]+=Math.sin(this.t*30)*20;tg[22]-=Math.sin(this.t*30)*20;tg[25]+=Math.sin(this.t*24)*24;tg[30]-=Math.sin(this.t*24)*24;rate=40}drag=.9;this.vy-=17*dt;p.y+=this.vy*dt;if(p.y<=0&&this.vy<0){p.y=0;if(this.tw){this.tw=0;this.ch.air=false;an.wrap();G.fx.crack(p,1)}this.kick(-5);snd.p('fall');G.fx.dust(p,9,3);G.trauma(.25);if(this.vy<-4.5&&!this.bnc){this.bnc=true;this.vy=2.2;this.v.multiplyScalar(.6)}else{this.bnc=false;this.vy=0;if(this.hp<=0)this.setSt('ko');else this.setSt('down',.55)}}break}
      case'down':tg=CLIPS.lie;rate=20;drag=8;if(this.t>this.dur){this.ld=0;this.setSt('up',.42);this.inv=.75}break;
      case'up':if(this.hop){tg=sample(CLIPS.kip,this.t,an.tg);rate=30;if(this.t>.36&&!this.ld){this.ld=1;this.kick(-3);G.fx.dust(p,4,2)}}else{tg=this.t<.2?CLIPS.up1:an.idle(dt,this.sta);rate=15}if(this.t>this.dur){this.setSt('idle');this.ch.setFace('neutral')}break;
      case'ko':tg=CLIPS.lie;rate=16;drag=6;if(this.t<.9){an.tg.set(CLIPS.lie);tg=an.tg;const k=Math.sin(this.t*26)*(1-this.t/.9);tg[25]-=40*Math.max(0,k);tg[28]+=50*Math.max(0,k);tg[30]-=40*Math.max(0,-k);tg[17]+=k*20}this.ch.setFace('ko');break;
      case'give':an.tg.set(CLIPS.give);tg=an.tg;tg[17]+=Math.sin(G.time*14)*5;tg[22]+=Math.sin(G.time*14)*5;tg[12]+=Math.sin(G.time*3)*5;rate=10;break;
      case'in':{const t=this.t-this.inD;if(t<0){p.y=6;tg=CLIPS.tuck;break}if(t<.42){const u=t/.42;p.y=3.6*(1-u*u);this.ch.air=true;an.tg.set(CLIPS.tuck);tg=an.tg;tg[3]=(1-u)*-430;rate=60}else{if(!this.ld){this.ld=1;this.ch.air=false;an.wrap();p.y=0;this.kick(-6.5);G.fx.crack(p,1.2,this.ch.d.glow);G.fx.dust(p,10,4);G.fx.elem(this.ch.d.id,V(p.x,.5,p.z),14);G.trauma(.4);snd.p('slam')}tg=t<.62?CLIPS.up1:sample(TAUNT[['swift','kick'].includes(this.ch.d.style)?'brawl':this.ch.d.style],Math.min(t-.62,1),an.tg);this.ch.setFace('angry');rate=16;if(t>1.25)this.setSt('idle')}break}
      case'pose':tg=this.ext?this.ext(dt,an)||an.cur:STAND;rate=this.extR??12;break;
    }
    if(drag){const k=Math.exp(-drag*dt);this.v.x*=k;this.v.z*=k}
    p.x+=this.v.x*dt;p.z+=this.v.z*dt;
    if(!this.ghost){const[sx,sz]=solids(p.x,p.z,.32);
      if((this.st==='air'||this.st==='hit')&&(Math.abs(sx-p.x)>.001||Math.abs(sz-p.z)>.001)){const f=Math.hypot(this.v.x,this.v.z);if(f>4){snd.p('slam');G.trauma(.35);G.noise(4);G.fx.dust({x:p.x,y:1,z:p.z},7,3);if(Math.abs(sx-p.x)>.001)this.v.x*=-.4;else this.v.z*=-.4}}
      p.x=sx;p.z=sz;
      if(!this.noProp){const f=Math.hypot(this.v.x,this.v.z),q=G.props.push(p.x,p.z,.27,this.v.x,this.v.z,this.st==='block'||this.st==='atk'||this.cpu&&this.st==='idle'?Math.min(f,4):f);if(q&&p.y<.7){p.x=q.x;p.z=q.z;if(f>4.5)this.v.multiplyScalar(q.kick?.9:.6)}}}
    an.to(tg,rate,dt);this.squash(dt);this.smear();this.pushPose()
  }
  // Comic-Trick: Faust oder Fuss wird im Moment des Schlags riesig
  smear(){const b=this.ch.b;let e=0;const c=this.clip;if(this.st==='atk'&&c){const q=this.t-c.hit;e=q<-.07||q>.13?0:q<0?1+q/.07:1-q/.13;e*=this.mv.big?.85:.5}const n=e>0?(c.foot?'footR':c.hand?'handL':'handR'):null;if(this.sm&&this.sm!==n)b[this.sm].scale.setScalar(1);this.sm=n;if(n)b[n].scale.setScalar(1+e)}
  pushPose(){const p=this.p,an=this.an;an.apply(!this.noAuto);this.ch.g.rotation.y=this.yaw;this.ch.body.position.set(this.shk>0?rnd(-.05,.05):0,0,this.shk>0?rnd(-.05,.05):0);
    this.ch.flash(this.flT>0?.85:0);this.blob.position.set(p.x,.013,p.z);this.blob.scale.setScalar(clamp(1-p.y*.25,.4,1))}
  strike(foe){const G=this.G,m=this.mv,dx=foe.p.x-this.p.x,dz=foe.p.z-this.p.z,d=Math.hypot(dx,dz)||.01;
    G.gang?.sweep(this,m,foe);if(G.phase!=='fight'&&!G.demo)return;
    const ok=d<m.r+.12&&(Math.sin(this.yaw)*dx+Math.cos(this.yaw)*dz)/d>.35&&foe.p.y<1.6;
    if(m.big&&this.mn==='smash'){const q={x:this.p.x+dx/d*.9,y:0,z:this.p.z+dz/d*.9};G.fx.dust(q,12,4.4);G.fx.crack(q,1.25,this.ch.d.glow);G.trauma(.35)}
    if(m.big&&!this.noProp){const s=Math.sin(this.yaw),c=Math.cos(this.yaw);for(const o of G.props.items){const ax=o.pos.x-this.p.x,az=o.pos.z-this.p.z,l=Math.hypot(ax,az)||.01;if(l<1.35&&(ax*s+az*c)/l>.45&&G.props.knock(o,ax/l,az/l,1.1))G.props.onHit?.(o,7)}}
    if(!ok){return}
    const sc=1+Math.min(this.combo,8)*.02;let dmg=m.d*this.pow*this.lm(this.kd)*sc*rnd(.94,1.06)*(this.dm??1);
    const r=foe.hurt(dmg,dx/d,dz/d,m,this);if(r>0){this.combo++;this.coT=1.5;this.maxCombo=Math.max(this.maxCombo,this.combo);this.stats.hits++;this.coD=this.combo===1?r:this.coD+r;
      const h=V(lerp(this.p.x,foe.p.x,.72),(this.mn==='knee'?.95:this.mn==='upper'?1.55:1.28)*foe.ch.r.h+foe.p.y*.8,lerp(this.p.z,foe.p.z,.72));G.onHit(this,foe,m,h,r)}
  }
  dispose(){if(this.hold){this.hold.st='gone';this.hold=null}this.G.film.drop(this);if(this.shM){this.G.scene.remove(this.shM);this.shM.material.dispose()}this.G.fx.unrib(this.rib);this.G.scene.remove(this.ch.g,this.blob);this.blob.geometry.dispose();this.blob.material.dispose();this.ch.dispose()}
}
// ---------- Computergegner ----------
const DIFF={leicht:{re:.16,bl:.32,dg:.18,ag:.85,dm:.88,sp:2.2,th:.3,ch:.6,pu:.25,ev:0,br:6,bc:8},mittel:{re:.08,bl:.56,dg:.34,ag:1.3,dm:1.15,sp:1.2,th:.38,ch:.84,pu:.6,ev:.25,br:4,bc:4.5},schwer:{re:.04,bl:.6,dg:.38,ag:1.75,dm:1.32,sp:.6,th:.42,ch:.96,pu:.9,ev:.45,br:3,bc:3}};
export const DIFFS=DIFF;
export class AI{
  // n = Form: waechst mit jedem Sieg des Spielers, sinkt nach Niederlagen
  constructor(f,level,n=0){this.f=f;const D=this.D={...DIFF[level]};D.re*=Math.max(.4,1-n*.08);D.bl=clamp(D.bl+n*.018,.1,.72);D.dg=clamp(D.dg+n*.012,.05,.27+.2*(1-D.bl));D.ag*=1+n*.05;D.dm*=1+n*.055;D.sp*=Math.max(.3,1-n*.08);D.ch=clamp(D.ch+n*.015,.3,.98);D.pu=clamp(D.pu+n*.05,.05,.97);D.ev=clamp(D.ev+(D.ev||n>2?n*.03:0),0,.6);f.dm=D.dm;this.mem={};this.blT=0;this.bcd=3;D.br=Math.max(2,Math.round(D.br-n*.25));D.bc*=Math.max(.45,1-n*.06);this.t=.8;this.mode='circle';this.sd=1;this.q=0;this.bl=0;this.spT=0;this.seen=null}
  burst(foe,d,ux,uz){const f=this.f,G=f.G,c=f.ch.d.glow,q=V(f.p.x,.1,f.p.z);f.p.y=0;f.vy=0;f.tw=0;f.bnc=false;f.setSt('idle');f.dizzy=0;f.inv=.35;f.arm=.9;for(let i=0;i<2;i++)G.fx.ring(q,i?c:0xffffff,.3,2.6+i,.35+i*.1,[-PI/2,0,0]);G.fx.elem(f.ch.d.id,V(f.p.x,1,f.p.z),22);G.fx.word('KONTER!',V(f.p.x,2.5,f.p.z),'#fff',f.ch.d.hex,1.2);G.trauma(.5);snd.p('bass');f.ch.setFace('angry');
    if(d<2.1&&foe.p.y<1){const r=foe.hurt(9*f.pow*(f.dm??1),ux,uz,{kb:5.5,st:.55,hs:.1,sh:.5,n:3,up:3.2,big:1},f);if(r>0){f.combo++;f.coT=1.5;G.onHit(f,foe,{big:1,hs:.1,sh:.5,n:3},V(foe.p.x-ux*.3,1.2,foe.p.z-uz*.3),r)}}
    this.mode='attack';this.t=1.5;this.re=null;this.bl=0}
  update(dt,foe){const f=this.f,D=this.D,I=f.in,dx=foe.p.x-f.p.x,dz=foe.p.z-f.p.z,d=Math.hypot(dx,dz)||.01,ux=dx/d,uz=dz/d;this.t-=dt;if(this.bl>0)this.bl-=dt;I.block=this.bl>0;
    if(foe.busyDown){if(D.pu>.5){if(this.mode!=='wait'){this.mode='wait';this.t=3}}else if(this.mode!=='back'){this.mode='back';this.t=rnd(.5,1)}}
    else if(this.mode==='wait'){this.mode='attack';this.t=1.5} // steht er auf, sofort nachsetzen
    // Konter: der andere hat zugeschlagen und steht offen da
    if(foe.st==='atk'&&foe.hitDone&&this.cn!==foe.clip){this.cn=foe.clip;if(d<2&&Math.random()<D.pu)this.pn=D.re*rnd(.3,.7)}
    if(foe.st!=='atk')this.cn=null;
    if((foe.st==='throw'||foe.st==='power'&&foe.pw==='brot')&&d<4&&this.mode!=='attack'&&Math.random()<dt*8*D.pu){this.mode='attack';this.t=1}
    if(this.pn>0&&(this.pn-=dt)<=0&&d<1.9&&f.st!=='atk'){this.bl=0;I.block=false;if(f.free){if(f.cpu)f.arm=.5;f.press('light');this.combo=3;this.mode='circle';this.t=.5}}
    // Serien-Schutz: nach ein paar Treffern am Stueck sprengt er sich frei
    this.bcd-=dt;if(f.arm>0)f.arm-=dt;
    if(f.cpu&&!f.G.demo&&this.bcd<=0&&f.rh>=D.br&&f.hp>0&&(f.st==='hit'||f.free||f.st==='air'&&f.p.y<1.5)){this.bcd=D.bc;f.rh=0;this.burst(foe,d,ux,uz)}
    // Block knacken: wer nur blockt, bekommt schwere Schlaege
    this.blT=foe.st==='block'?this.blT+dt:Math.max(0,this.blT-dt*2);
    if(this.blT>.45&&f.free&&this.bl<=0&&d<2.3&&Math.random()<dt*7*D.pu){f.press('heavy');this.blT=.1}
    // auf Angriff reagieren
    if(foe.st==='atk'&&foe.clip!==this.seen&&d<2.3){this.seen=foe.clip;const k=foe.mn,mm=this.mem[k]=(this.mem[k]||0)*.93+1,r=Math.random()-(D.pu>.4?Math.min(.16,mm*.02):0);if(r<D.bl)this.re={a:'bl',t:D.re*rnd(.25,.7)};else if(r<D.bl+D.dg)this.re={a:'dg',t:D.re*rnd(.2,.6)}}
    if(foe.st!=='atk')this.seen=null;
    if(this.re&&(this.re.t-=dt)<=0){if(this.re.a==='bl')this.bl=rnd(.35,.8);else{const s=Math.random()<.5?1:-1;I.x=-uz*s-ux*.3;I.z=ux*s-uz*.3;f.press('dodge')}this.re=null}
    if(f.st==='atk'&&this.combo>0&&f.hitDone&&!f.buf){if(Math.random()<D.ch){f.press(this.combo===1&&Math.random()<.35+D.pu*.45?'heavy':'light');this.combo--}else this.combo=0}
    if(f.cpu&&D.pu>.5&&(this.pwT=(this.pwT||0)-dt)<0){this.pwT=rnd(1.5,3.5);f.pw=pick(PIDS)}if(f.cdP<=0&&f.free&&this.bl<=0&&!foe.busyDown){const w={turbo:d>1.8&&d<5,ball:d>2.4,welle:d<2.1,schild:d<2.2&&foe.st==='atk',brot:f.hp<f.max*.75&&d>2}[f.pw];if(w&&Math.random()<dt*1.1*D.ag)f.press('power')}
    if(this.t<=0){const r=Math.random();
      if(d>2.6&&r<D.th*1.5&&f.hold){f.press('throw');this.t=rnd(.7,1.2)}
      else if(d>2.4&&r<D.th&&!f.hold&&f.G.loot.near(f.p,4)){this.mode='get';this.t=1.8}
      else if(r<.6*D.ag+.2){this.mode='attack';this.t=rnd(1,2)}
      else if(r<.9){this.mode='circle';this.sd=Math.random()<.5?1:-1;this.t=rnd(.5,1.2)/D.ag}
      else{this.mode='back';this.t=rnd(.35,.7)}}
    let x=0,z=0,way=false;
    if(this.mode==='attack'){if(d>1.3){x=ux;z=uz}else if(f.free&&this.bl<=0){const h=Math.random()<.24;f.press(h?'heavy':'light');this.combo=h?0:1+(Math.random()*3.2|0);this.mode='circle';this.t=rnd(.55,1.25)/D.ag+.3}}
    else if(this.mode==='circle'){x=-uz*this.sd*.6+ux*clamp(d-2.3,-1,1)*.7;z=ux*this.sd*.6+uz*clamp(d-2.3,-1,1)*.7}
    else if(this.mode==='get'){const i=f.hold?null:f.G.loot.near(f.p,4.2);if(!i||d<1.7){this.mode='circle';this.t=f.hold?.15:.3}else{const a=i.p.x-f.p.x,b=i.p.z-f.p.z,l=Math.hypot(a,b)||1;x=a/l;z=b/l;way=true;if(l<1.35&&f.free){f.press('throw');x=z=0}}}
    else if(this.mode==='wait'){const k=clamp((d-1.75)*2,-1,1);x=ux*k-uz*this.sd*.25;z=uz*k+ux*this.sd*.25}
    else{x=-ux*.8;z=-uz*.8}
    // klemmt er an einem Moebel? Dann aussen herum (zur naeheren Kante)
    if((this.kT=(this.kT||0)+dt)>.6){const w=Math.hypot(f.p.x-(this.kx??99),f.p.z-(this.kz??99));if(w<.22&&f.st==='idle'&&d>1.3&&this.mode==='attack'){const s=f.p.z>.1?1:-1;this.go=1;this.gz=f.p.z>4||f.p.z<-4?-s:s;this.gx=Math.abs(uz)>Math.abs(ux)?(f.p.x>0?-1:1):0}this.kT=0;this.kx=f.p.x;this.kz=f.p.z}
    if(this.go>0){this.go-=dt;x=this.gx||ux*.15;z=this.gx?uz*.15:this.gz}
    if(this.mode==='attack'&&d>1.05){const w=around(f.p.x,f.p.z,foe.p.x,foe.p.z);if(w){const a=w.x-f.p.x,b=w.z-f.p.z,l=Math.hypot(a,b)||1;x=a/l;z=b/l;way=true}}
    if(d<1.9&&f.free&&this.bl<=0&&this.mode!=='attack'&&Math.random()<dt*D.bl*1.3)this.bl=rnd(.3,.7);
    // zur Mitte ziehen, damit er nicht in der Ecke klebt
    if(!way&&Math.abs(f.p.x)>6&&Math.abs(foe.p.x)<6)x-=Math.sign(f.p.x)*.7;if(!way&&Math.abs(f.p.z)>2.9)z-=Math.sign(f.p.z)*.8;
    I.x=damp(I.x,x,10,dt);I.z=damp(I.z,z,10,dt);
    if(!foe.mob&&foe.hp<foe.max*.25&&!f.sp&&f.free&&!foe.busyDown){this.spT+=dt;if(this.spT>D.sp){this.spT=-99;this.f.G.special(f,foe)}}
  }
}
