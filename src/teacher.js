import {THREE,V,G as U,clamp,lerp,damp,rnd,pick,PI,D2R,ss,angDiff,easeOut} from './core.js';
import {Char} from './chars.js';import {NPC} from './npc.js';import {Anim,CLIPS,STAND,GUARD,Po,sample} from './anim.js';
import {SPOT} from './world.js';import {snd} from './audio.js';import {Yard} from './hall.js';import {School,wx,wz,nx,nz} from './school.js';import {DEFS} from './defs.js';
const s=o=>Po(o,STAND),HIPS=s({hr:[0,0,0],ch:[-4,0,0],hd:[8,0,0],aL:[-6,0,46],eL:[-88,70],aR:[-6,0,46],eR:[-88,70],lL:[0,0,8],lR:[0,0,8]}),
 POINT=s({hr:[4,10,0],ch:[10,24,0],hd:[-4,-30,0],aR:[-90,0,4],eR:[-2],aL:[-6,0,46],eL:[-88,70],lL:[-16,0,6],kL:16,lR:[8,0,8]}),
 CATCH=s({hr:[14,0,0],ch:[14,0,0],hd:[-14,0,0],aL:[-94,0,6],eL:[-10],aR:[-94,0,6],eR:[-10],lL:[-30,0,8],kL:34,lR:[16,0,8],kR:20}),FIST=s({ch:[-8,0,0],hd:[-6,0,0],aR:[-150,0,20],eR:[-50],aL:[-6,0,46],eL:[-88,70]}),LIFT=s({hr:[22,0,0],ch:[26,0,0],hd:[-20,0,0],aL:[-62,0,12],eL:[-14],aR:[-62,0,12],eR:[-14],lL:[-40,0,12],kL:52,lR:[-34,0,12],kR:48}),SAD=Po({hd:[24,0,0],ch:[14,0,0]},CLIPS.sit);
const RG=6.2,HA=27*D2R;
class Npc{constructor(G,id){this.ch=new Char(NPC[id]);this.an=new Anim(this.ch);this.p=this.ch.g.position;this.yaw=0;this.tg=STAND;G.scene.add(this.ch.g);this.blob=G.fx.blob(.6);this.hide()}
  hide(){this.ch.g.visible=this.blob.visible=false}show(){this.ch.g.visible=this.blob.visible=true}
  upd(dt,sp=0,run=0,base=STAND){const t=sp>.3?this.an.move(dt,1,0,sp,base,run):this.an.idle(dt,base,.5);if(sp>.3&&!run){t[28]+=10;t[33]+=10}this.an.to(t,14,dt);this.an.apply();this.ch.g.rotation.y=this.yaw;this.blob.position.set(this.p.x,.014,this.p.z);this.ch.dyn(dt)}
  go(x,z,sp,dt){const dx=x-this.p.x,dz=z-this.p.z,d=Math.hypot(dx,dz);if(d<.08)return true;const k=Math.min(d,sp*dt)/d;this.p.x+=dx*k;this.p.z+=dz*k;this.yaw+=angDiff(this.yaw,Math.atan2(dx,dz))*(1-Math.exp(-9*dt));return d<.12}}
export class Story{
  constructor(G){this.G=G;this.T=new Npc(G,'lehrerin');this.J=[0,1].map(()=>new Npc(G,'hausmeister'));
    // Wischmopp
    this.hall=new School();this.yard=new Yard(G.room.sky);G.scene.add(this.hall.g,this.yard.g);
    for(const j of this.J){const m=new THREE.Group();const q=this.mop();m.add(q);j.ch.b.handR.add(m)}
    // Lichtkegel: Boden-Faecher + leuchtender Strahl
    const n=28,p=[0,0,0],c=[1,1,1,.62],ix=[];for(let i=0;i<=n;i++){const a=-HA+i/n*HA*2;p.push(Math.sin(a)*RG,0,Math.cos(a)*RG);c.push(1,1,1,.16);if(i<n)ix.push(0,i+1,i+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);
    this.fan=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,color:0xffe14a}));this.fan.renderOrder=3;this.fan.visible=false;G.scene.add(this.fan);
    const e=[];for(let i=0;i<=n;i++){const a=-HA+i/n*HA*2;e.push(Math.sin(a)*RG,.03,Math.cos(a)*RG)}this.edge=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,.03,0,...e,0,.03,0],3)),new THREE.LineBasicMaterial({color:0xfff6c0}));this.fan.add(this.edge);
    const k=new THREE.ConeGeometry(Math.tan(HA)*RG*.98,RG,24,1,true);k.translate(0,-RG/2,0);k.rotateX(-PI/2);this.beam=new THREE.Mesh(k,new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.09,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));this.beam.position.y=1.6;this.beam.rotation.x=.16;this.beam.scale.set(1,.3,1);this.fan.add(this.beam);
    // Zielmarken
    this.marks=[...G.props.seats.map(s=>['seat',0,0,'HINSETZEN',0x7fd6ff,s]),['pult',-5.1,.9,'HINTERS LEHRERPULT',0xb8f09a],['closet',SPOT.closet.x+.1,-3.9,'IN DEN SCHRANK',0xb8f09a],['window',-5.2,-4.3,'AUS DEM FENSTER',0xffb36b],['door',6.95,1.7,'DURCH DIE TÜR',0xffb36b]].map(([id,x,z,t,col,s])=>{const m=new THREE.Mesh(new THREE.RingGeometry(s?.34:.48,s?.45:.62,28),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(1.3),transparent:true,opacity:.95,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,.03,z);m.renderOrder=4;m.visible=false;G.scene.add(m);return{id,x,z,t,m,s}});
    this.el=G.ui.el.say;this.visits=0}
  mop(){const g=new THREE.Group(),{GeoB,P,M}=this.G.K;const b=new GeoB().add(P.cyl(.02,.02,1.5,6),0xe9a558,M(0,-.1,0)).add(P.box(.34,.05,.1,.02),0x3d63c9,M(0,-.85,0));for(let i=0;i<7;i++)b.add(P.cap(.035,.14,5),0xfff6e0,M(-.14+i*.047,-.94,rnd(-.03,.03)));const m=b.mesh({});m.rotation.x=1.2;m.position.set(0,-.1,.1);g.add(m);return g}
  say(t,loud,ms=1700,who){this.who=who;this.el.textContent=t;this.el.className='on'+(loud?' loud':'');this.sT=ms/1000;snd.p('talk',loud?2:1)}
  place(){if(this.sT>0){const v=(this.who||this.T).ch.wp('head').add(_v.set(0,.62,0)).project(this.G.cam);const w=(this.el.offsetWidth/2+12)/innerWidth*100;this.el.style.left=clamp(v.x*50+50,Math.max(w,this.G.phase==='hall'?40:14),Math.min(86,100-w))+'%';this.el.style.top=clamp(50-v.y*50,16,80)+'%'}}
  reset(){this.T.hide();for(const j of this.J)j.hide();this.fan.visible=false;for(const m of this.marks)m.m.visible=false;this.el.className='';this.sT=0;this.lift=this.fl=this.hs=this.gs=null;this.cT=0;this.hall.g.visible=this.yard.g.visible=false;this.G.room.g.visible=this.G.propG.visible=true;this.G.room.doorT=0;this.G.room.closT=0;this.st=null;this.hid=null;this.visits=0;this.G.ui.act('');for(const c of this.fans||[]){this.G.scene.remove(c.ch.g);c.ch.dispose()}this.fans=null;const S=this.G.sun;S.position.set(-5,9,5);S.target.position.set(0,0,0);this.hidG(false)}
  hidG(h){if(this.G.me){this.G.me.ch.g.visible=!h;this.G.me.blob.visible=!h}}
  // ===== 1. Alarm: 3 Sekunden =====
  alarm(){const G=this.G,{me,foe}=G;G.phase='alarm';this.t=0;this.dur=3.1;this.st='alarm';this.hid=null;this.step=0;this.kn=0;this.t0=G.time;G.dropProjectiles();for(const f of[me,foe])G.loot.drop(f);this.fs=null;this.lift=this.fl=null;G.ui.show('stealth');snd.p('alarm');snd.music('sneak');G.ui.big('LEHRERIN!','al',950);
    for(const f of[me,foe]){f.setSt('idle');f.ctl=f.noFace=true;f.stance=STAND;f.buf=null;f.vy=0;f.p.y=0;f.in.x=f.in.z=0;f.combo=0;f.shT=0;if(f.shM)f.shM.visible=false;f.ch.setFace('scared');f.spd0??=f.spd;f.noProp=true}me.spd=Math.max(5.7,me.spd0*1.3);foe.spd=6.4;me.in.block=foe.in.block=false;this.foeSit=false;
    for(const m of this.marks)m.m.visible=true;this.T.hide();this.seatM()}
  // Platz-Ringe folgen den Tischen, auch wenn sie umgefallen sind
  seatM(){const P=this.G.props;for(const m of this.marks){if(!m.s)continue;const d=m.s.d.pos;m.ok=P.ok(m.s);m.off=m.s===this.fs&&(this.foeSit||this.fl);if(m.ok){m.x=d.x+.58;m.z=d.z+(d.z<0?1:-1)}else{m.x=clamp(d.x,-7.2,7.2);m.z=clamp(d.z,-4.6,4.6)}m.t=m.ok?'HINSETZEN':'TISCH AUFSTELLEN';m.m.position.set(m.x,.03,m.z)}}
  near(){const p=this.G.me.p;if(this.hid||this.lift)return null;let b=null,bd=1.15;for(const m of this.marks){if(m.off)continue;if(m.id==='door'&&this.st!=='alarm'&&this.T.p.x>4.6)continue;const d=Math.hypot(p.x-m.x,p.z-m.z);if(d<bd){bd=d;b=m}}return b}
  act(){const G=this.G,me=G.me;if(G.phase!=='alarm'&&G.phase!=='teacher'||this.st==='seen'||this.lift)return;
    if(this.hid){if(this.hid==='seat'||this.climb)return;this.out();return}
    const m=this.near();if(!m)return;
    if(m.id==='seat'){if(m.s===this.fs)this.fs=null;this.gs=m.s;if(m.ok)this.sitMe();else{G.props.stand(m.s,.6);this.lift={t:0};me.yaw=Math.atan2(m.s.d.pos.x-me.p.x,m.s.d.pos.z-me.p.z);this.hold(me,LIFT);snd.p('dodge')}}
    else if(m.id==='pult'){this.hid='pult';this.pt={x:me.p.x,z:me.p.z,t:0};me.ghost=true;this.hold(me,CLIPS.crouch);snd.p('dodge');this.cT=.3}
    else if(m.id==='closet'){this.hid='closet';G.room.closT=1.7;snd.p('door');me.p.set(m.x,0,-4.3);me.yaw=0;this.hold(me,CLIPS.crouch);this.cT=.32}
    else if(m.id==='window'){this.hid='window';this.climb=.0001;this.hold(me,CLIPS.jump);snd.p('dodge')}
    else if(m.id==='door'){this.toHall(this.st==='alarm'?7.2:15,this.st!=='alarm')}}
  hold(f,pose){f.v.set(0,0,0);f.st='pose';f.extR=18;f.ext=(dt,an)=>{an.tg.set(pose);an.tg[9]+=Math.sin(this.G.time*3)*1.5;return an.tg}}
  sitMe(){const me=this.G.me;this.hid='seat';this.sit(me,this.gs);me.ch.setFace('innocent');snd.p('clatter')}
  sit(f,s){const d=s.d.pos;f.p.set(d.x+.58,0,d.z);f.yaw=-PI/2;f.ghost=true;this.hold(f,CLIPS.sit)}
  out(){const G=this.G,me=G.me;if(this.hid==='closet'){G.room.closT=1.4;setTimeout(()=>G.room.closT=0,420);me.p.set(6.7,0,-3.8);this.hidG(false);snd.p('door')}else{me.p.set(-5.1,0,1.5);this.hidG(false)}this.cT=0;this.hid=null;me.st='idle';me.ghost=false;me.ch.setFace('scared')}
  run(rdt,dt){const G=this.G,{me,foe,T}=this.G&&{me:this.G.me,foe:this.G.foe,T:this.T};this.t+=dt;
    const d=G.inp.dir;me.in.x=this.hid||this.lift?0:d.x;me.in.z=this.hid||this.lift?0:d.z;this.seatM();
    if(this.lift&&(this.lift.t+=dt)>.62&&this.st!=='seen'){this.lift=null;this.sitMe()}
    if(this.hid==='pult'&&this.pt){const q=this.pt,u=ss(0,1,q.t+=dt/.3);me.p.set(lerp(q.x,SPOT.pult.x-.1,u),0,lerp(q.z,SPOT.pult.z,u));me.yaw=-PI/2;if(u>=1)this.pt=null}
    // Gegner rennt auf seinen Platz
    if(!this.foeSit){const P=G.props;if(!this.fs){let b=1e9;for(const m of this.marks)if(m.s&&m.s!==this.gs){const c=Math.hypot(m.x-foe.p.x,m.z-foe.p.z)+(m.ok?0:2.5)+(m.s.i?0:3);if(c<b){b=c;this.fs=m.s}}}
      const m=this.marks.find(q=>q.s===this.fs),dx=m.x-foe.p.x,dz=m.z-foe.p.z,l=Math.hypot(dx,dz)||1,late=this.t>2.7||this.st!=='alarm';foe.in.x=this.fl?0:dx/l;foe.in.z=this.fl?0:dz/l;
      if(this.fl){if((this.fl.t+=dt)>this.fl.T){this.fl=null;this.foeSit=true;this.sit(foe,this.fs);foe.ch.setFace('innocent')}}
      else if(l<.4||late){if(P.ok(this.fs)){this.foeSit=true;this.sit(foe,this.fs);foe.ch.setFace('innocent')}else{const T=late?.3:.5;P.stand(this.fs,T);this.fl={t:0,T:T+.02};foe.yaw=Math.atan2(dx,dz);this.hold(foe,LIFT)}}}
    me.update(dt,foe);foe.update(dt,me);me.ch.dyn(dt);foe.ch.dyn(dt);
    if(this.cT>0&&(this.cT-=dt)<=0){if(this.hid==='closet')G.room.closT=0;this.hidG(true)}
    if(this.climb){this.climb+=dt;const k=clamp(this.climb/.75);me.p.set(-5.2,Math.sin(k*PI*.62)*1.5,lerp(-4.3,-6.6,k));me.yaw=PI;if(k>=1){const q=this.st==='alarm';this.climb=0;this.hid=null;this.toHall(q?15:10,q,'window')}}
    for(const m of this.marks){m.m.visible=!this.hid&&!this.lift&&!m.off&&!(m.id==='door'&&this.st!=='alarm'&&T.p.x>4.6)&&this.st!=='seen'&&this.st!=='leave';m.m.scale.setScalar(1+.1*Math.sin(G.time*7))}
    const nr=this.near();G.ui.act(this.climb||this.st==='seen'?'':this.hid?(this.hid==='seat'?'':'Rauskommen'):nr?nr.t:'');
    if(this.st==='alarm'){const u=this.t/this.dur;G.ui.count(Math.max(0,this.dur-this.t));
      if((this.step-=dt)<=0){this.step=lerp(.46,.3,u);snd.p('foot',.35+u*.9);G.trauma(.05+u*.1)}
      if(this.t>1.5&&this.kn===0||this.t>2.35&&this.kn===1){this.kn++;snd.p('knob')}
      G.room.knob.rotation.x=this.t>1.5?Math.abs(Math.sin((this.t-1.5)*6))*.7:0;
      if(this.t>=this.dur)this.enter()}
    else this.teach(dt);
    if(G.phase!=="alarm"&&G.phase!=="teacher")return;
    G.stealthCam(rdt,this.hid==='seat'&&this.st!=='alarm');if(this.sT>0&&(this.sT-=rdt)<=0)this.el.className='';this.place()}
  // ===== 2. Lehrerin im Raum =====
  enter(){const G=this.G,T=this.T;G.phase='teacher';G.ui.count(-1);this.st='enter';this.t=0;this.visits++;T.show();T.p.set(9.2,0,1.7);T.yaw=-PI/2;T.ch.setFace('angry');G.room.doorT=1.9;G.room.knob.rotation.x=0;snd.p('door');this.fan.visible=true;this.base=T.yaw;this.pi=0;this.lk=0}
  seen(){const p=this.G.me.p,T=this.T;if(this.hid==='seat'||this.hid==='pult'||this.hid==='closet')return false;if(this.climb>.4)return false;const dx=p.x-T.p.x,dz=p.z-T.p.z,d=Math.hypot(dx,dz);if(T.p.x>7.6)return false;if(d<.85)return true;return d<RG+.1&&Math.abs(angDiff(this.look,Math.atan2(dx,dz)))<HA+.02}
  teach(dt){const G=this.G,T=this.T,me=G.me;let sp=0;const sweep=(w,r)=>{T.yaw=this.base+Math.sin(this.lk*r)*w};
    if(this.st==='enter'){sp=2.6;if(T.go(6.3,1.7,sp,dt)){const mess=G.props.seats.filter(s=>s.d.tipped).length;this.st='look';this.base=-PI/2-.25;this.lk=0;this.say(mess>1&&this.hid==='seat'?'Wer hat die Tische umgeworfen?!':this.hid==='seat'?pick(['Was ist hier los?','Ich habe doch was gehört!']):'Wer fehlt denn da?!')}}
    else if(this.st==='look'){this.lk+=dt;sweep(.95,1.9);if(this.hid==='seat'){if(this.lk>2.4&&!this.ok){this.ok=1;this.say(pick(['Hm. Alles brav.','Na gut. Weiter so.','Dann war es wohl der Wind.']),0,1500)}if(this.lk>3.3){this.ok=0;this.st='leave';snd.p('step')}}
      else if(this.lk>2.2){this.st='walk';this.path=[[2.6,1.5],[-1.2,1.2],[-3.9,1.9],[-3.4,-1.9],[1.4,-1.8],[4.6,-1.4]];this.pi=0;this.say('Ich finde dich schon!')}}
    else if(this.st==='walk'){sp=2.15;const q=this.path[this.pi];if(T.go(q[0],q[1],sp,dt)){this.st='stop';this.lk=0;this.base=this.pi===2?-PI/2:this.pi===3?-PI*.9:this.pi===5?PI*.8:T.yaw;if(this.hid&&this.hid!=='seat'&&Math.hypot(T.p.x-me.p.x,T.p.z-me.p.z)<3.4)this.say(pick(['Hmmm …','Komisch.','War da was?']),0,1100)}}
    else if(this.st==='stop'){this.lk+=dt;const w=Math.sin(Math.min(1,this.lk/.3)*PI/2);T.yaw+=angDiff(T.yaw,this.base+Math.sin(this.lk*3.1)*.75*w)*(1-Math.exp(-8*dt));if(this.hid==='seat'){this.st='look';this.lk=1.6;this.base=Math.atan2(me.p.x-T.p.x,me.p.z-T.p.z);this.say('Ach, da sitzt du ja.')}else if(this.lk>1.25){this.pi++;this.st=this.pi>=this.path.length?'leave':'walk';if(this.st==='leave')this.say('Ich komme wieder!')}}
    else if(this.st==='leave'){sp=2.7;this.fan.visible=T.p.x<7.3;if(this.lv===undefined)this.lv=T.p.z>.9&&T.p.x>5?1:0;if(!this.lv){if(T.go(6.2,1.7,sp,dt))this.lv=1}else if(T.go(9.6,1.7,sp,dt)){this.lv=undefined;this.gone();return}}
    else if(this.st==='seen'){this.lk+=dt;T.yaw+=angDiff(T.yaw,Math.atan2(me.p.x-T.p.x,me.p.z-T.p.z))*(1-Math.exp(-16*dt));if(this.lk>1.05){this.toHall(5.6,false,true);return}}
    if(sp)G.props.push(T.p.x,T.p.z,.3,Math.sin(T.yaw)*sp*1.3,Math.cos(T.yaw)*sp*1.3,3);
    const hp=T.ch.fn;T.upd(dt,sp,0,this.st==='seen'?POINT:sp?STAND:HIPS);
    this.look=T.yaw;this.fan.position.set(T.p.x,.035,T.p.z);this.fan.rotation.y=T.yaw;const red=this.st==='seen';this.fan.material.color.set(red?0xff4a3a:0xffe14a);this.beam.material.color.set(red?0xff6a5a:0xfff0a0);
    if(!red&&this.st!=='leave'&&this.seen()){this.st='seen';this.lk=0;this.say('HIERGEBLIEBEN!',1,1300);snd.p('alarm');G.trauma(.5);G.fx.word('!',T.ch.wp('head').add(_v.set(0,1,0)),'#fff','#e8352e',1.2);me.ch.setFace('scared');me.st='pose';this.hold(me,CLIPS.hit1)}}
  gone(){const G=this.G;this.T.hide();G.room.doorT=0;snd.p('slam');this.fan.visible=false;for(const m of this.marks)m.m.visible=false;G.ui.act('');this.hidG(false);
    const{me,foe}=G;if(this.hid==='closet')me.p.set(6.3,0,-3.4);else if(this.hid==='pult')me.p.set(-4.8,0,1.2);else if(this.hid==='seat')this.up(me,this.gs);if(this.fs)this.up(foe,this.fs);this.hid=this.gs=this.fs=this.lift=this.fl=this.pt=null;this.cT=0;G.sc.unseen++;
    for(const f of[me,foe]){f.ctl=f.noFace=f.ghost=f.noProp=false;f.stance=null;f.spd=f.spd0;f.setSt('idle');f.ch.setFace('neutral');f.p.y=0;f.v.set(0,0,0)}
    G.noiseV=0;G.noiseK=(G.noiseK??1)*.72;G.phase='fight';G.ui.show('hud');G.ui.toast('Sie ist weg. Weiter geht’s!');snd.music('fight');if(G.ai){G.ai.t=1;G.ai.mode='circle'}this.st=null}
  up(f,s){const d=s.d.pos,b=d.z<0?1:-1;f.p.set(clamp(d.x+.55,-6.4,6.4),0,d.z+b*1.35)}
  // ===== 3. Flucht durch den Flur =====
  toHall(gap,quiet,via){const G=this.G,me=G.me,H=this.hall,win=via==='window';G.ui.act('');G.ui.count(-1);this.reset2();G.phase='hall';this.quiet=quiet;this.ht=0;this.st='run';G.room.g.visible=G.propG.visible=false;H.g.visible=true;H.build(win?'window':'door',G.sv.diff);
    this.J.forEach((j,i)=>{j.show();j.ch.setFace('neutral');j.p.set(wx(i?45:24),0,wz(i?21:37));j.f=H.way(j.p)});
    G.foe.ch.g.visible=G.foe.blob.visible=false;me.p.set(H.start.x,0,H.start.z);me.yaw=win?PI:PI/2;me.v.set(0,0,0);me.st='pose';me.ghost=true;me.jy=0;me.jv=0;me.trip=0;me.sg=.6;me.slip=0;me.va=null;me.run=false;me.ls=null;me.hold=null;this.hidG(false);me.an.cur.set(STAND);me.ch.setFace('scared');
    const T=this.T;T.show();T.ch.setFace('angry');T.p.set(wx(win?19.5:20.6),0,wz(23.5));T.yaw=PI/2;T.wait=gap/6.4;T.stun=T.slow=T.sk=T.rs=0;T.lost=false;T.v=V();T.lp=V();this.fT=0;this.gp=gap;this.lead=V();this.shT=0;this.hs=null;this.hid=null;this.ex=-1;this.rt=0;this.nx={leicht:28,mittel:34,schwer:40}[G.sv.diff];this.ms=0;
    G.ui.show('run');G.ui.big(quiet?'LEISE RAUS!':'LAUF!','go',900);G.ui.loot(null,null);G.ui.st(0);G.ui.run(0);snd.p('bell');snd.music('chase');G.camSnap=true;G.fx.clear();G.post.u.flashA.value=.8;setTimeout(()=>{if(this.st==='run')G.ui.toast('Die Schule ist endlos. Wie weit kommst du?','',2600)},900)}
  reset2(){this.fan.visible=false;for(const m of this.marks)m.m.visible=false;this.el.className='';this.sT=0}
  jump(){const me=this.G.me;if(this.hs)return this.hallAct();if(this.G.phase==='hall'&&this.st==='run'&&me.jy<=0&&me.trip<=0&&!me.va){me.jv=6.1;me.jy=.001;me.kick(4);me.fl=rnd()<.35?1:0;snd.p('dodge');this.G.fx.dust(me.p,5,2)}}
  // ---- Nehmen und Werfen im Lauf: nur was auf Tischen oder am Boden liegt ----
  hallNear(){const H=this.hall,p=this.G.me.p;let b=H.loot.near(p,1.9),d=b?Math.hypot(b.p.x-p.x,b.p.z-p.z):1.8;for(const o of H.ob){if(o.k!=='bag'||o.gone)continue;const q=Math.hypot(o.x-p.x,o.z-p.z);if(q<d){d=q;b=o}}for(const o of H.pl.k){if(!o.on||!o.gr)continue;const q=Math.hypot(o.p.x-p.x,o.p.z-p.z);if(q<d){d=q;b={k:'paper',pl:o,p:o.p}}}return b}
  hallThrow(){const G=this.G,me=G.me,T=this.T,L=this.hall.loot;if(G.phase!=='hall'||this.st!=='run'||me.trip>0||this.hs)return;
    if(!me.hold){const n=this.hallNear();if(!n){snd.p('quack');G.ui.toast('Nimm erst etwas vom Tisch oder Boden!','',1300);return}let i=n;if(n.pl){n.pl.on=false;i=L.add('paper')}else if(!n.p){n.gone=1;this.hall.writeOb();i=L.add('bag')}L.take(i,me);me.thr=.28;me.low=n.p?n.p.y<.6:1;snd.p(i.k==='bag'?'step':'paper',1.5);G.fx.word(ITEM[i.k],V(me.p.x,2.4,me.p.z),'#fff','#2e9bf0',.7);return}
    const i=me.hold,s=V(me.p.x,1.5+me.jy,me.p.z),dx=T.p.x-me.p.x,dz=T.p.z-me.p.z,d=Math.hypot(dx,dz)||1,see=d<16&&T.wait<=0,v=i.k==='bag'?12:15;me.hold=null;me.thr=.3;me.low=0;L.fly(i,s,see?V(dx/d*v,.6,dz/d*v):V(Math.sin(me.yaw)*v,1.6,Math.cos(me.yaw)*v),see?T.p:null);snd.p('throw')}
  // ---- Hinsetzen oder verstecken im Lauf ----
  seatNear(){const H=this.hall,p=this.G.me.p;let b=null,bd=1.7;for(const s of H.seats){if(s.occ)continue;const x=nx(s.x,p.x),z=nz(s.z,p.z);let d=Math.hypot(x-p.x,z-p.z);if(s.b.state!=='stand')d=Math.min(d,Math.hypot(s.b.pos.x-p.x,s.b.pos.z-p.z)+.2);if(d<bd){bd=d;b={s,x,z,up:!H.seatOk(s)}}}
    for(const q of H.pults){const x=nx(q.x,p.x),z=nz(q.z,p.z),d=Math.hypot(x-p.x,z-p.z)-.5;if(d<bd){bd=d;b={p:q,x,z}}}return b}
  hallAct(){const G=this.G,me=G.me,H=this.hall,T=this.T;if(this.st!=='run'||me.trip>0||me.va)return;
    if(this.hs){const h=this.hs;if(h.t<.4)return;this.hs=null;this.hidG(false);me.an.cur.set(CLIPS.crouch);me.p.y=0;if(h.p)me.p.z=h.z-1.05;else me.p.z=h.z+Math.cos(h.s.yaw+PI)*.55;me.sg=.5;me.ch.setFace('scared');if(T.lost){const near=Math.hypot(T.p.x-me.p.x,T.p.z-me.p.z)<9&&H.clear(T.p.x,T.p.z,me.p.x,me.p.z,.1);T.rs=near?.25:2.6}snd.p('step',2);return}
    const n=this.seatNear();if(!n)return this.jump();me.v.set(0,0,0);me.jy=me.jv=0;me.p.y=0;me.fa=0;me.an.wrap();this.hs={...n,t:0,x0:me.p.x,z0:me.p.z,L:n.up?.62:.16,seen:null};if(n.up){H.rightSeat(n.s,.6);me.yaw=Math.atan2(n.x-me.p.x,n.z-me.p.z)}snd.p(n.p?'dodge':'clatter')}
  hiding(rdt,dt){const G=this.G,me=G.me,T=this.T,H=this.hall,h=this.hs,an=me.an;h.t+=dt;me.run=false;me.v.set(0,0,0);me.ln=0;
    if(h.p){const u=ss(0,1,h.t/.28);me.p.set(lerp(h.x0,h.x,u),0,lerp(h.z0,h.z,u));me.yaw=PI;an.to(CLIPS.crouch,24,dt);if(h.t>.28)this.hidG(true)}
    else if(h.t<h.L){an.to(h.up?LIFT:CLIPS.crouch,20,dt)}else{me.p.set(h.x,0,h.z);me.yaw=h.s.yaw;an.to(CLIPS.sit,20,dt);if(h.f===undefined){h.f=1;me.ch.setFace('innocent')}}
    me.squash(dt);me.pushPose();me.ch.dyn(dt);
    if(h.seen===null&&h.t>h.L+.15){const d=Math.hypot(T.p.x-me.p.x,T.p.z-me.p.z);h.seen=T.wait<=0&&T.stun<=0&&!T.lost&&d<8.5&&H.clear(T.p.x,T.p.z,me.p.x,me.p.z,.05);if(h.seen){this.say('DICH SEH ICH DOCH!',1,1300);snd.p('alarm')}else{T.lost=true;T.lt=0;T.f=-1;T.rs=0;T.look={x:me.p.x+rnd(-2,2),z:me.p.z};G.sc.unseen=Math.min(5,G.sc.unseen+1);G.ui.toast(h.p?'Versteckt! Niemand sieht dich.':'Sitz still … sie erkennt dich nicht!','',2200)}}
    if(T.lost&&!h.ok&&T.lt>3&&Math.hypot(T.p.x-me.p.x,T.p.z-me.p.z)>11){h.ok=1;G.ui.toast('Die Luft ist rein. Steh auf!','spc',2000)}}
  runHall(rdt,dt){const G=this.G,me=G.me,T=this.T,H=this.hall,U=G.post.u;U.flashA.value=damp(U.flashA.value,0,6,rdt);this.ht+=dt;const time=G.time,sc=G.sc;H.follow(me.p,[T,...this.J]);
    const base=6.5+me.ch.d.stat.tempo*.16,tsp=base*{leicht:.93,mittel:1,schwer:1.05}[G.sv.diff]*(1+Math.min(.1,sc.m/6000));
    if(this.st==='run'){const d=G.inp.dir,l=Math.hypot(d.x,d.z),k=l>1?1/l:1;for(const q of['trip','sg','slip','thr'])if(me[q]>0)me[q]-=dt;
      if(this.hs)this.hiding(rdt,dt);else{
      if(me.va){const a=me.va;a.t+=dt/.5;const u=clamp(a.t);me.p.x=lerp(a.x0,a.x1,u);me.p.z=lerp(a.z0,a.z1,u);me.jy=Math.sin(u*PI)*.55+.55*Math.min(1,Math.min(u,1-u)*5);if(u>=1){me.va=null;me.jy=0;G.fx.dust(me.p,7,3);snd.p('step',2);me.v.set((a.x1-a.x0)*1.9,0,(a.z1-a.z0)*1.9)}}
      else{const sp=base*(me.trip>0?.25:1),r=me.slip>0?1.6:me.jy>0?4:11;me.v.x=damp(me.v.x,d.x*k*sp,r,dt);me.v.z=damp(me.v.z,d.z*k*sp,r,dt);me.p.x+=me.v.x*dt;me.p.z+=me.v.z*dt;
        if(me.jy>0){me.jv-=17.5*dt;me.jy+=me.jv*dt;if(me.jy<=0){me.jy=0;snd.p('step',2);G.fx.dust(me.p,6,2.4);me.kick(-4)}}
        const vx=me.v.x,vz=me.v.z,vl=Math.hypot(vx,vz),hit=H.push(me.p,.32,{y:me.jy});
        if(hit?.win&&me.trip<=0){const h=hit.h,t=h?vz:vx;if(Math.abs(t)>2.2){const s=Math.sign(t);me.va={t:0,x0:me.p.x,z0:me.p.z,x1:h?clamp(me.p.x,hit.X-.4,hit.X+.4):hit.X+s*1.15,z1:h?hit.Z+s*1.15:clamp(me.p.z,hit.Z-.4,hit.Z+.4)};me.jy=.05;snd.p('dodge');G.fx.word('HOPP!',V(hit.X,2.4,hit.Z),'#fff','#2e9bf0',.9);this.vau=(this.vau||0)+1}}
        else if(hit?.b&&vl>3&&me.jy<.5)this.topple(hit.b,vx/vl,vz/vl,vl);
        else if(vl>.5&&me.jy<.5){const q=H.bod.push(me.p.x,me.p.z,.26,vx,vz,vl);if(q){me.p.x=q.x;me.p.z=q.z;if(q.kick)me.v.multiplyScalar(Math.exp(-3*dt));else if(!q.bl)snd.p('clatter')}}}
      const vv=Math.hypot(me.v.x,me.v.z);me.run=vv>2;me.p.y=me.jy;if(vv>1&&me.trip<=0){this.rt+=dt;sc.m+=Math.min(vv,9)*dt;G.ui.run(Math.floor(sc.m))}if(vv>.6){const ty=Math.atan2(me.v.x,me.v.z),df=angDiff(me.yaw,ty);me.ln=damp(me.ln||0,clamp(-df*26,-24,24),9,dt);me.yaw+=df*(1-Math.exp(-15*dt))}else me.ln=damp(me.ln||0,0,9,dt);
      const an=me.an;let tg;if(me.va)tg=CLIPS.vault;else if(me.jy>0){tg=CLIPS.jump;if(me.fl){an.tg.set(CLIPS.tuck);tg=an.tg;me.fa=(me.fa||0)+dt*560;tg[3]=Math.min(360,me.fa)}}else if(me.trip>0)tg=CLIPS.trip;else if(vv>.7)tg=an.move(dt,1,0,vv*.72,STAND,1);else tg=an.idle(dt,STAND,1.4);if(me.jy<=0){if(me.fa)an.wrap();me.fa=0}
      if(tg!==CLIPS.trip&&!me.va&&!me.fl)tg===an.tg&&(tg[5]+=me.ln);if(me.thr>0&&tg===an.tg){tg[20]=me.low?-50:-90;tg[23]=-6;tg[22]=10;if(me.low)tg[9]+=34}me.ch.air=me.fl&&me.jy>0;an.to(tg,me.jy>0||me.trip>0?22:20,dt);me.squash(dt);me.pushPose();me.ch.dyn(dt);
      me.stp=(me.stp||0)+dt*vv;if(me.stp>1.9&&me.jy<=0){me.stp=0;snd.p('step',1.6);G.fx.dust({x:me.p.x-me.v.x*.05,y:0,z:me.p.z-me.v.z*.05},1,.9)}
      // Hindernisse
      if(me.sg<=0&&!me.va)for(const o of H.ob){if(o.fall||o.gone||Math.abs(o.x-me.p.x)>1.2||Math.hypot(me.p.x-o.x,me.p.z-o.z)>o.r+.22||vv<1.5)continue;if(o.k==='pud'){if(me.jy<=.05&&!(me.slip>0)){me.slip=.75;G.fx.drops(me.p,9,0x8fe0ff,3,.12);snd.p('slosh',.5)}continue}if(me.jy>o.h)continue;o.fall=1;H.writeOb();this.trip(o);break}
      if(me.sg<=0)for(const j of this.J)if(Math.hypot(j.p.x-me.p.x,j.p.z-me.p.z)<.72&&me.jy<1){this.trip({k:'jan'});j.ch.setFace('angry');G.fx.word('HEY!',V(j.p.x,2.5,j.p.z),'#fff','#2c5aa8',1)}
      for(const s of H.stars)if(s.on&&Math.hypot(s.x-me.p.x,s.z-me.p.z)<.85){s.on=false;sc.stars++;G.ui.st(sc.stars);snd.p('perfect');G.fx.sparks(V(s.x,1,s.z),14,0xffd91a,5);G.fx.ring(V(s.x,.9,s.z),0xffe14a,.2,1.3,.3)}
      const nl=me.hold?null:this.hallNear();H.loot.mark=nl?.pl||nl&&!nl.p?{p:{x:nl.p?.x??nl.x,y:nl.p?.y??.3,z:nl.p?.z??nl.z}}:nl;G.ui.loot(me.hold,nl)}
      // Geworfenes trifft die Lehrerin
      if(T.wait<=0)for(const i of H.loot.k)if(i.st==='fly'&&!i.hit&&i.p.y<2.5&&Math.hypot(i.p.x-T.p.x,i.p.z-T.p.z)<.7){i.hit=1;i.tgt=null;i.v.multiplyScalar(-.2);i.v.y=2;i.st='fall';const h=V(T.p.x,2,T.p.z);T.stun={paper:.9,pen:1,sponge:1,case:1.5,bag:2.3}[i.k];sc.planes++;G.gain('throw',1);G.stop(.06);G.trauma(.3);snd.p(i.k);G.fx.hit(h,1,0xffffff);if(i.k!=='pen')G.fx.papers(h,10,3);G.fx.word(i.k==='bag'?'RUMMS!':'TREFFER!',V(T.p.x,2.9,T.p.z),'#ffe14a','#e8352e',1.1);this.say(pick(['SO EINE FRECHHEIT!','WER WAR DAS?!','MEINE BRILLE!']),1,1300)}
      for(const q of H.pl.k){if(!q.on||q.gr)continue;if(T.wait<=0&&q.p.y<2.3&&q.hit!==1&&Math.hypot(q.p.x-T.p.x,q.p.z-T.p.z)<.65){q.hit=1;q.s=1;q.v.y=-1;snd.p('paper');T.slow=.7}
        else if(!this.hs&&q.hit!==2&&q.p.y<1.9+me.jy&&q.p.y>me.jy&&Math.hypot(q.p.x-me.p.x,q.p.z-me.p.z)<.45){q.hit=2;q.s=1;G.fx.word('PIEKS!',V(me.p.x,2.3,me.p.z),'#fff','#2e9bf0',.7);snd.p('paper')}}
      {const n=this.hs?null:this.seatNear();G.ui.act(this.hs?(this.hs.t>.4?(this.hs.p?'Rauskommen':'Aufstehen'):''):n?(n.p?'HINTERS LEHRERPULT':n.up?'TISCH AUFSTELLEN':'HINSETZEN'):'')}
      // Lehrerin sucht sich selbst den Weg
      if((this.fT-=dt)<=0){this.fT=.18;H.tc.fill(-1);H.bfs(H.tc,[H.cell(me.p)],false,70)}
      let run=0;const pd=H.tc[H.near(H.tc,T.p)]??70;for(const q of['slow','stun'])if(T[q]>0)T[q]-=dt;
      if(T.lost){T.lt+=dt;if(!this.hs&&(T.rs-=dt)<=0){T.lost=false;this.say(pick(['DA DRÜBEN!','HAB DICH GESEHEN!']),1,1300);snd.p('alarm')}}
      if(!T.lost&&T.wait<=0&&(pd>26||pd<0)){const q=this.behind(19,25);if(q){T.p.set(q.x,0,q.z);T.v.set(0,0,0);T.lp.copy(T.p)}}
      if(T.wait>0){T.wait-=dt;T.ch.g.visible=T.blob.visible=T.wait<=.05;if(T.wait<=0){{/* sie kommt da heraus, wo du losgerannt bist */const o=H.start,a=nx(o.x,me.p.x),b=nz(o.z,me.p.z),q=Math.hypot(a-me.p.x,b-me.p.z)>7.5?{x:a,z:b}:this.behind(10,16);if(q){T.p.set(q.x,0,q.z);T.v.set(0,0,0);T.lp.copy(T.p)}}this.say(pick(['STEHEN BLEIBEN!','SOFORT HIERHER!']),1,1400);snd.p('alarm')}}
      else if(T.stun<=0){let sp=tsp*(pd>16?1.4:pd>10?1.22:pd>6?1.07:1)*(T.slow>0?.55:1)*Math.min(1,.5+this.ht*.2),q;
        if(T.lost){if(T.lt<2.6&&Math.hypot(T.look.x-T.p.x,T.look.z-T.p.z)>2.2&&T.f<0){sp=3.6;q=H.next(H.tc,T.p,_w,2)}else{if(T.f<0){T.f=H.way(T.p,26);T.hm=1.1;this.say(pick(['Wo steckt das Kind?','Hmmm …','Eben war hier noch wer!']),0,1500)}T.hm-=dt;sp=T.hm>0?0:2.7;const F=H.F[T.f];if(F[H.cell(T.p)]<2){T.f=H.way(T.p,26);T.hm=.9}q=H.next(F,T.p,_w,2)}q??=me.p}
        else q=H.clear(T.p.x,T.p.z,me.p.x,me.p.z,.3)?me.p:H.next(H.tc,T.p,_w)||me.p;
        const ax=q.x-T.p.x,az=q.z-T.p.z,al=Math.hypot(ax,az)||1;if(H.T[H.cell(T.p)]===2)sp*=.62;
        T.v.x=damp(T.v.x,ax/al*sp,7,dt);T.v.z=damp(T.v.z,az/al*sp,7,dt);T.p.x+=T.v.x*dt;T.p.z+=T.v.z*dt;const tv=Math.hypot(T.v.x,T.v.z),ht=H.push(T.p,.3);if(ht?.b&&tv>3&&!T.lost){this.topple(ht.b,T.v.x/tv,T.v.z/tv,tv,1);T.slow=Math.max(T.slow,.5)}const kb=tv>1&&H.bod.push(T.p.x,T.p.z,.3,T.v.x,T.v.z,tv);if(kb?.kick)T.slow=Math.max(T.slow,.25);
        if(tv>.3)T.yaw+=angDiff(T.yaw,Math.atan2(T.v.x,T.v.z))*(1-Math.exp(-10*dt));run=sp>4?1:0;T.sp=tv;
        if((T.sk+=dt)>.7){if(sp>1&&Math.hypot(T.p.x-T.lp.x,T.p.z-T.lp.z)<.5){const q=H.next(T.lost&&T.f>=0?H.F[T.f]:H.tc,T.p,_w,1);if(q)T.p.set(q.x,0,q.z)}T.lp.copy(T.p);T.sk=0}}
      if(T.stun>0){T.an.to(FIST,12,dt);T.an.apply();T.ch.g.rotation.y=T.yaw+Math.sin(time*18)*.2;T.ch.dyn(dt)}else T.upd(dt,run?5.2:T.wait>0?0:T.sp>.4?T.sp:0,run,T.lost?HIPS:STAND);
      const gp=this.gp=T.wait>0?9:Math.hypot(T.p.x-me.p.x,T.p.z-me.p.z);if((this.tf=(this.tf||0)+dt)>.27){this.tf=0;if(run)snd.p('foot',clamp(1.1-gp/12,.08,1))}
      U.vig.value=lerp(.72,.25,ss(1.2,5.5,gp));U.spd.value=damp(U.spd.value,gp<3&&!this.hs?.32:0,5,rdt);
      // Endlos: ab und zu geht in der Naehe ein Ausgang auf. Raus oder weiterrennen?
      const DG=i=>{const F=H.GF[i],c=H.near(F,me.p);return c<0?-1:F[c]};
      if(this.ex<0&&this.rt>this.nx&&!this.hs){let b=-1,bs=99;H.gates.forEach((e,i)=>{const D=DG(i);if(D<44||D>75)return;const s=Math.abs(D-54);if(s<bs){bs=s;b=i}});if(b>=0){this.ex=b;H.setGate(H.gates[b],true);snd.p('ready');G.ui.toast('Ein Ausgang ist offen! Folge dem Pfeil oder renn weiter!','spc',2800)}}
      H.arrow.visible=false;if(this.ex>=0){const e=H.gates[this.ex],D=DG(this.ex);if(D>88||D<0){H.setGate(e,false);this.ex=-1;this.nx=this.rt+20}
        else{const o=(me.p.x-e.p.x)*e.ox+(me.p.z-e.p.z)*e.oz;if(o>.35&&Math.hypot(me.p.x-e.p.x,me.p.z-e.p.z)<3){U.spd.value=0;H.loot.mark=null;me.hold=null;return this.escape('door')}
          H.arrow.visible=!this.hs;const q=H.next(H.GF[this.ex],me.p,_w,6)||e.p,a=D<5?Math.atan2(e.p.x-me.p.x,e.p.z-me.p.z):Math.atan2(q.x-me.p.x,q.z-me.p.z);H.arrow.position.set(me.p.x+Math.sin(a)*1.6,.07,me.p.z+Math.cos(a)*1.6);H.arrow.rotation.set(-PI/2,0,a+PI);H.arrow.scale.setScalar(1+.12*Math.sin(time*8))}}
      if(Math.floor(sc.m/250)>this.ms){this.ms=Math.floor(sc.m/250);snd.p('perfect');G.ui.big(this.ms*250+' m!','go',800)}
      if((this.mT=(this.mT||0)+rdt)>.06){this.mT=0;H.drawMap(G.ui.el.mini,me,T,time)}
      if(T.wait<=0&&T.stun<=0&&!me.va&&!T.lost&&gp<(this.hs?this.hs.p?1.9:1.25:.85)&&(!this.hs||this.hs.seen)){if(this.hs?.p){this.hidG(false);me.p.z-=.9}this.hs=null;G.ui.act('');this.caught()}}
    else if(this.st==='grab'){H.loot.mark=null;H.arrow.visible=false;U.spd.value=damp(U.spd.value,0,8,rdt);this.gt+=rdt;T.yaw=Math.atan2(me.p.x-T.p.x,me.p.z-T.p.z);T.ch.g.rotation.y=T.yaw;T.an.to(CATCH,18,dt);T.an.apply();me.an.to(CLIPS.fly,10,dt);me.p.y=damp(me.p.y,.25,8,dt);me.an.apply(false);me.ch.g.rotation.y=me.yaw;me.ch.dyn(dt);if(this.gt>1.15){me.hold=null;return this.detention()}}
    for(const j of this.J){if(Math.hypot(j.p.x-me.p.x,j.p.z-me.p.z)>46){const q=H.spot(me.p,24,40,1);if(q){j.p.set(q.x,0,q.z);j.f=H.way(j.p)}}const q=H.next(H.F[j.f],j.p,_w,2);if(!q||H.F[j.f][H.cell(j.p)]<2){j.f=H.way(j.p);continue}j.go(q.x,q.z,1.7,dt);H.push(j.p,.3);const t=j.an.move(dt,1,0,1.7,STAND,0);t[20]=-52+Math.sin(time*9)*14;t[23]=-20;t[15]=-46+Math.sin(time*9)*14;t[18]=-30;t[9]=14;j.an.to(t,12,dt);j.an.apply();j.ch.g.rotation.y=j.yaw;j.blob.position.set(j.p.x,.014,j.p.z)}
    H.update(dt,G,me,T.wait>0?null:T,time);
    const S=G.sun;S.position.set(me.p.x-5,11,me.p.z+6);S.target.position.set(me.p.x,0,me.p.z-1);S.target.updateMatrixWorld();
    const L=this.lead;L.x=damp(L.x,me.v.x*.34,2.2,rdt);L.z=damp(L.z,me.v.z*.3,2.2,rdt);const c=this.hs?.45:ss(6,2,this.gp??9),g=this.st==='grab'?1:0;G.camTo([me.p.x+L.x*.55,lerp(9.6,7.9,c)-g*3.6,me.p.z+L.z*.6+lerp(7.8,6.4,c)-g*1.6],[me.p.x+L.x,.7,me.p.z+L.z-.5],44,rdt,8);if(this.sT>0&&(this.sT-=rdt)<=0)this.el.className='';this.place()}
  // Platz hinter dem Spieler: sie soll nie ploetzlich von vorn kommen
  behind(a,b){const H=this.hall,me=this.G.me;let r=null,bs=1e9;for(let i=0;i<14;i++){const q=H.spot(me.p,a,b);if(!q)continue;const dx=q.x-me.p.x,dz=q.z-me.p.z,w=H.tc[H.near(H.tc,q)]??-1;if(w<0)continue;const s=(dx*me.v.x+dz*me.v.z)/Math.hypot(dx,dz)+Math.abs(w*1.5-(a+b)/2)*.12;if(s<bs){bs=s;r=q}}return r}
  topple(o,x,z,v,t){const G=this.G,me=G.me;if(!this.hall.bod.knock(o,x,z,clamp(v/7,.7,1.3)))return;snd.p('desk');snd.p('clatter');G.trauma(.3);if(!t){me.v.multiplyScalar(.5);me.kick(-3);this.tip=(this.tip||0)+1;G.fx.word(pick(['RUMMS!','KRACH!','KIPP!']),V(o.pos.x,2.1,o.pos.z),'#ffe14a','#e8352e',.9)}}
  trip(o){const G=this.G,me=G.me;me.trip=.5;me.kick(-4);me.sg=1.3;me.jy=0;me.jv=0;G.stop(.07);G.trauma(.5);snd.p('clatter');const h=V(me.p.x+me.v.x*.05,1,me.p.z+me.v.z*.05);if(o.k==='bag')G.fx.papers(h,12,3.5);G.fx.hit(h,1,0xffe14a);G.fx.word(pick(['RUMMS!','KLONK!','AUTSCH!']),h.clone().setY(2.3),'#ffe14a','#e8352e',1);if(o.k==='bucket')G.fx.drops(h,18,0x8fe0ff,5,.14);me.ch.setFace('hurt');setTimeout(()=>me.ch.setFace('scared'),500)}
  caught(){const G=this.G;this.st='grab';this.gt=0;G.stop(.12);G.trauma(.7);snd.p('heavy');snd.music(null);this.say('HAB ICH DICH!',1,1200);G.me.ch.setFace('scared');G.fx.word('ERWISCHT!',V(G.me.p.x,2.7,G.me.p.z),'#fff','#e8352e',1.5)}
  // ===== 4. Enden =====
  escape(via){const G=this.G,me=G.me;this.reset2();G.ui.act('');G.ui.count(-1);G.phase='yard';this.st='yard';this.t=0;this.via=via;const dt=G.time-this.t0;G.sc.esc=600;if(this.quiet)G.sc.unseen++;G.win=true;G.end='esc';
    G.room.g.visible=G.propG.visible=false;this.hall.g.visible=false;this.yard.g.visible=true;for(const j of this.J)j.hide();this.T.hide();G.foe.ch.g.visible=G.foe.blob.visible=false;this.hidG(false);me.st='pose';me.ghost=true;me.ext=null;me.p.set(0,0,-9);me.yaw=0;me.ch.setFace('happy');G.post.u.flashA.value=1;G.post.u.vig.value=.25;G.camSnap=true;snd.p('bell');snd.music('yard');
    const S=G.sun;S.position.set(-5,10,6);S.target.position.set(0,0,-3);S.target.updateMatrixWorld();G.ui.show('run2');G.ui.big('ENTKOMMEN!','go',1500);
    this.fans=Object.keys(DEFS).filter(i=>i!==me.ch.d.id&&i!==G.foe.ch.d.id).slice(0,3).map((id,i)=>{const ch=new Char(id),an=new Anim(ch);ch.g.position.set([-3.4,3.1,4.4][i],0,[-3.2,-3.6,-2.2][i]);ch.g.rotation.y=[.9,-.8,-1][i];ch.setFace('happy');G.scene.add(ch.g);return{ch,an,o:i*1.3}})}
  runYard(rdt,dt){const G=this.G,me=G.me,T=this.T;this.t+=dt;const t=this.t;const z=lerp(-9,.2,easeOut(t/1.7)),sp=(z-me.p.z)/Math.max(dt,.001);me.p.z=z;me.p.x=lerp(0,1.1,ss(.3,1.5,t));
    if(t<1.55){const g=me.an.move(dt,1,0,clamp(sp*.7,1,6),STAND,1);me.an.to(g,18,dt)}else{me.wt=(me.wt||0)+dt;me.an.to(sample(G.WIN[me.ch.d.id],me.wt,me.an.tg),12,dt)}me.yaw=0;me.pushPose();me.ch.dyn(dt);
    if(this.via==='door'&&t>1.5){if(!T.ch.g.visible){T.show();T.p.set(-.9,0,-9.2);T.yaw=0;this.say('DAS GIBT EIN NACHSPIEL!',1,1700)}T.an.idle(dt);const q=T.an.tg;q.set(FIST);q[20]+=Math.sin(t*16)*16;T.an.to(q,14,dt);T.an.apply();T.ch.g.rotation.y=0;T.blob.position.set(-.9,.014,-9.2)}
    for(const f of this.fans||[]){const q=f.an.idle(dt,STAND);const h=Math.abs(Math.sin(t*6+f.o));q[1]=h*.22;q[15]=-160+h*20;q[20]=-160+h*20;q[17]=q[22]=22;f.an.to(q,14,dt);f.an.apply(false);f.ch.dyn(dt)}
    const a=ss(1,3.5,t);G.camTo([lerp(1.6,-.9,a),lerp(1.0,1.5,a),lerp(4.6,4.7,a)],[lerp(0,this.end?1:.2,a),1.35,lerp(me.p.z,0,.7)],48,rdt,6);G.post.u.flashA.value=damp(G.post.u.flashA.value,0,4,rdt);if(this.sT>0&&(this.sT-=rdt)<=0)this.el.className='';this.place();
    if(t>4.4&&G.phase==='yard')G.result()}
  detention(){const G=this.G,me=G.me,T=this.T;this.reset2();G.phase='detention';this.t=0;this.st='det';G.win=false;G.end='caught';this.hall.g.visible=false;for(const j of this.J)j.hide();G.room.g.visible=G.propG.visible=true;G.props.reset();for(const o of G.props.items)o.hide=o.pos.z>3;for(const i of G.loot.k)if(i.p.z>3)i.st='gone';
    me.st='pose';this.sit(me,G.props.seats[0]);me.ext=(dt,an)=>{an.tg.set(SAD);an.tg[12]+=Math.sin(G.time*1.4)*5;return an.tg};me.ch.setFace('hurt');me.an.cur.set(SAD);me.p.y=0;me.pushPose();T.show();T.p.set(-4.3,0,-2.3);T.yaw=1.9;T.an.cur.set(HIPS);G.post.u.flashA.value=.9;G.post.u.vig.value=.4;G.camSnap=true;G.sun.position.set(-5,9,5);G.sun.target.position.set(0,0,0);G.sun.target.updateMatrixWorld();G.ui.show('run2');G.ui.big('NACHSITZEN!','al',1600);snd.p('slam')}
  runDet(rdt,dt){const G=this.G,me=G.me,T=this.T;this.t+=dt;me.noProp=true;me.update(dt,G.foe);me.ch.dyn(dt);if(this.t>.7&&!this.d1){this.d1=1;this.say('100 mal abschreiben!',1,2000)}T.upd(dt,0,0,this.t>.6&&this.t<2.4?POINT:HIPS);G.post.u.flashA.value=damp(G.post.u.flashA.value,0,5,rdt);
    const a=ss(0,4,this.t),r=G.phase==='result'?1:0;G.camTo([lerp(-1.2,-1.9,a)+r*1.3,1.9,lerp(1.6,.9,a)+r*1.6],[-2.9+r*1.5,1.15,-3.4],46,rdt,5);if(this.sT>0&&(this.sT-=rdt)<=0)this.el.className='';this.place();if(this.t>3.4&&G.phase==='detention'){this.d1=0;G.result()}}
}
const _v=V();
const _w=V(),ITEM={paper:'PAPIER!',pen:'STIFT!',case:'MÄPPCHEN!',bag:'RUCKSACK!',sponge:'SCHWAMM!'};
