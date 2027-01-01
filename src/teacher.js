import {THREE,V,G as U,clamp,lerp,damp,rnd,pick,PI,D2R,ss,angDiff,easeOut} from './core.js';
import {Char} from './chars.js';import {NPC} from './npc.js';import {Anim,CLIPS,STAND,GUARD,Po,sample} from './anim.js';
import {SPOT} from './world.js';import {snd} from './audio.js';import {Hall,Yard,HALL} from './hall.js';import {DEFS} from './defs.js';
const s=o=>Po(o,STAND),HIPS=s({hr:[0,0,0],ch:[-4,0,0],hd:[8,0,0],aL:[-6,0,46],eL:[-88,70],aR:[-6,0,46],eR:[-88,70],lL:[0,0,8],lR:[0,0,8]}),
 POINT=s({hr:[4,10,0],ch:[10,24,0],hd:[-4,-30,0],aR:[-90,0,4],eR:[-2],aL:[-6,0,46],eL:[-88,70],lL:[-16,0,6],kL:16,lR:[8,0,8]}),
 CATCH=s({hr:[14,0,0],ch:[14,0,0],hd:[-14,0,0],aL:[-94,0,6],eL:[-10],aR:[-94,0,6],eR:[-10],lL:[-30,0,8],kL:34,lR:[16,0,8],kR:20}),FIST=s({ch:[-8,0,0],hd:[-6,0,0],aR:[-150,0,20],eR:[-50],aL:[-6,0,46],eL:[-88,70]}),SAD=Po({hd:[24,0,0],ch:[14,0,0]},CLIPS.sit);
const RG=6.2,HA=27*D2R;
class Npc{constructor(G,id){this.ch=new Char(NPC[id]);this.an=new Anim(this.ch);this.p=this.ch.g.position;this.yaw=0;this.tg=STAND;G.scene.add(this.ch.g);this.blob=G.fx.blob(.6);this.hide()}
  hide(){this.ch.g.visible=this.blob.visible=false}show(){this.ch.g.visible=this.blob.visible=true}
  upd(dt,sp=0,run=0,base=STAND){const t=sp>.3?this.an.move(dt,1,0,sp,base,run):this.an.idle(dt,base,.5);if(sp>.3&&!run){t[28]+=10;t[33]+=10}this.an.to(t,14,dt);this.an.apply();this.ch.g.rotation.y=this.yaw;this.blob.position.set(this.p.x,.014,this.p.z);this.ch.dyn(dt)}
  go(x,z,sp,dt){const dx=x-this.p.x,dz=z-this.p.z,d=Math.hypot(dx,dz);if(d<.08)return true;const k=Math.min(d,sp*dt)/d;this.p.x+=dx*k;this.p.z+=dz*k;this.yaw+=angDiff(this.yaw,Math.atan2(dx,dz))*(1-Math.exp(-9*dt));return d<.12}}
export class Story{
  constructor(G){this.G=G;this.T=new Npc(G,'lehrerin');this.J=[0,1,2].map(()=>new Npc(G,'hausmeister'));
    // Wischmopp
    this.hall=new Hall();this.yard=new Yard(G.room.sky);G.scene.add(this.hall.g,this.yard.g);
    for(const j of this.J){const m=new THREE.Group();const q=this.mop();m.add(q);j.ch.b.handR.add(m)}
    // Lichtkegel: Boden-Faecher + leuchtender Strahl
    const n=28,p=[0,0,0],c=[1,1,1,.62],ix=[];for(let i=0;i<=n;i++){const a=-HA+i/n*HA*2;p.push(Math.sin(a)*RG,0,Math.cos(a)*RG);c.push(1,1,1,.16);if(i<n)ix.push(0,i+1,i+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);
    this.fan=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,color:0xffe14a}));this.fan.renderOrder=3;this.fan.visible=false;G.scene.add(this.fan);
    const e=[];for(let i=0;i<=n;i++){const a=-HA+i/n*HA*2;e.push(Math.sin(a)*RG,.03,Math.cos(a)*RG)}this.edge=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,.03,0,...e,0,.03,0],3)),new THREE.LineBasicMaterial({color:0xfff6c0}));this.fan.add(this.edge);
    const k=new THREE.ConeGeometry(Math.tan(HA)*RG*.98,RG,24,1,true);k.translate(0,-RG/2,0);k.rotateX(-PI/2);this.beam=new THREE.Mesh(k,new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.09,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));this.beam.position.y=1.6;this.beam.rotation.x=.16;this.beam.scale.set(1,.3,1);this.fan.add(this.beam);
    // Zielmarken
    this.marks=[['seat',SPOT.mySeat.x,-2.75,'HINSETZEN',0x7fd6ff],['pult',-5.1,.9,'UNTER DEN TISCH',0xb8f09a],['closet',SPOT.closet.x+.1,-3.9,'IN DEN SCHRANK',0xb8f09a],['window',-5.2,-4.3,'AUS DEM FENSTER',0xffb36b],['door',6.95,1.7,'DURCH DIE TÜR',0xffb36b]].map(([id,x,z,t,col])=>{const m=new THREE.Mesh(new THREE.RingGeometry(.48,.62,28),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(1.3),transparent:true,opacity:.95,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,.03,z);m.renderOrder=4;m.visible=false;G.scene.add(m);return{id,x,z,t,m}});
    this.el=G.ui.el.say;this.visits=0}
  mop(){const g=new THREE.Group(),{GeoB,P,M}=this.G.K;const b=new GeoB().add(P.cyl(.02,.02,1.5,6),0xe9a558,M(0,-.1,0)).add(P.box(.34,.05,.1,.02),0x3d63c9,M(0,-.85,0));for(let i=0;i<7;i++)b.add(P.cap(.035,.14,5),0xfff6e0,M(-.14+i*.047,-.94,rnd(-.03,.03)));const m=b.mesh({});m.rotation.x=1.2;m.position.set(0,-.1,.1);g.add(m);return g}
  say(t,loud,ms=1700){this.el.textContent=t;this.el.className='on'+(loud?' loud':'');this.sT=ms/1000;snd.p('talk',loud?2:1)}
  place(){if(this.sT>0){const v=this.T.ch.wp('head').add(_v.set(0,.62,0)).project(this.G.cam);this.el.style.left=clamp(v.x*50+50,14,86)+'%';this.el.style.top=clamp(50-v.y*50,16,80)+'%'}}
  reset(){this.T.hide();for(const j of this.J)j.hide();this.fan.visible=false;for(const m of this.marks)m.m.visible=false;this.el.className='';this.sT=0;this.hall.g.visible=this.yard.g.visible=false;this.G.room.g.visible=this.G.propG.visible=true;this.G.room.doorT=0;this.G.room.closT=0;this.st=null;this.hid=null;this.visits=0;this.G.ui.act('');for(const c of this.fans||[]){this.G.scene.remove(c.ch.g);c.ch.dispose()}this.fans=null;const S=this.G.sun;S.position.set(-5,9,5);S.target.position.set(0,0,0);this.hidG(false)}
  hidG(h){if(this.G.me){this.G.me.ch.g.visible=!h;this.G.me.blob.visible=!h}}
  // ===== 1. Alarm: 3 Sekunden =====
  alarm(){const G=this.G,{me,foe}=G;G.phase='alarm';this.t=0;this.dur=3.1;this.st='alarm';this.hid=null;this.step=0;this.kn=0;this.t0=G.time;G.dropProjectiles();G.ui.show('stealth');snd.p('alarm');snd.music('sneak');G.ui.big('LEHRERIN!','al',950);
    for(const f of[me,foe]){f.setSt('idle');f.ctl=f.noFace=true;f.stance=STAND;f.buf=null;f.vy=0;f.p.y=0;f.in.x=f.in.z=0;f.combo=0;f.shT=0;if(f.shM)f.shM.visible=false;f.ch.setFace('scared');f.spd0??=f.spd;f.noProp=true}me.spd=Math.max(5.7,me.spd0*1.3);foe.spd=6.4;me.in.block=foe.in.block=false;this.foeSit=false;
    for(const m of this.marks)m.m.visible=true;this.T.hide()}
  near(){const p=this.G.me.p;if(this.hid)return null;let b=null,bd=1.15;for(const m of this.marks){if(m.id==='door'&&this.st!=='alarm'&&this.T.p.x>4.6)continue;const d=Math.hypot(p.x-m.x,p.z-m.z);if(d<bd){bd=d;b=m}}return b}
  act(){const G=this.G,me=G.me;if(G.phase!=='alarm'&&G.phase!=='teacher'||this.st==='seen')return;
    if(this.hid){if(this.hid==='seat'||this.climb)return;this.out();return}
    const m=this.near();if(!m)return;
    if(m.id==='seat'){this.hid='seat';this.sit(me,SPOT.mySeat.x+.08);me.ch.setFace('innocent');snd.p('clatter')}
    else if(m.id==='pult'){this.hid='pult';me.p.set(SPOT.pult.x-.05,0,SPOT.pult.z);me.yaw=PI/2;this.hold(me,CLIPS.crouch);snd.p('dodge')}
    else if(m.id==='closet'){this.hid='closet';G.room.closT=1.7;snd.p('door');me.p.set(m.x,0,-4.3);me.yaw=0;this.hold(me,CLIPS.crouch);this.cT=.32}
    else if(m.id==='window'){this.hid='window';this.climb=.0001;this.hold(me,CLIPS.jump);snd.p('dodge')}
    else if(m.id==='door'){this.toHall(this.st==='alarm'?7.2:15,this.st!=='alarm')}}
  hold(f,pose){f.v.set(0,0,0);f.st='pose';f.extR=18;f.ext=(dt,an)=>{an.tg.set(pose);an.tg[9]+=Math.sin(this.G.time*3)*1.5;return an.tg}}
  sit(f,x){f.p.set(x,.0,-3.75);f.yaw=-PI/2;f.ghost=true;this.hold(f,CLIPS.sit)}
  out(){const G=this.G,me=G.me;if(this.hid==='closet'){G.room.closT=1.4;setTimeout(()=>G.room.closT=0,420);me.p.set(6.7,0,-3.8);this.hidG(false);snd.p('door')}else me.p.set(-5.1,0,1.5);this.hid=null;me.st='idle';me.ghost=false;me.ch.setFace('scared')}
  run(rdt,dt){const G=this.G,{me,foe,T}=this.G&&{me:this.G.me,foe:this.G.foe,T:this.T};this.t+=dt;
    const d=G.inp.dir;me.in.x=this.hid?0:d.x;me.in.z=this.hid?0:d.z;
    // Gegner rennt auf seinen Platz
    if(!this.foeSit){const dx=SPOT.opSeat.x+.1-foe.p.x,dz=-3.0-foe.p.z,l=Math.hypot(dx,dz);foe.in.x=dx/l;foe.in.z=dz/l;if(l<.35||this.t>2.9&&this.st==='alarm'){this.foeSit=true;this.sit(foe,SPOT.opSeat.x+.1);foe.ch.setFace('innocent')}}
    me.update(dt,foe);foe.update(dt,me);me.ch.dyn(dt);foe.ch.dyn(dt);
    if(this.cT>0&&(this.cT-=dt)<=0){G.room.closT=0;this.hidG(true)}
    if(this.climb){this.climb+=dt;const k=clamp(this.climb/.75);me.p.set(-5.2,Math.sin(k*PI*.62)*1.5,lerp(-4.3,-6.6,k));me.yaw=PI;if(k>=1){this.climb=0;this.escape('window')}}
    for(const m of this.marks){m.m.visible=!this.hid&&!(m.id==='door'&&this.st!=='alarm'&&T.p.x>4.6)&&this.st!=='seen'&&this.st!=='leave';m.m.scale.setScalar(1+.1*Math.sin(G.time*7))}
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
    if(this.st==='enter'){sp=2.6;if(T.go(6.3,1.7,sp,dt)){this.st='look';this.base=-PI/2-.25;this.lk=0;this.say(this.hid==='seat'?pick(['Was ist hier los?','Ich habe doch was gehört!']):'Wer fehlt denn da?!')}}
    else if(this.st==='look'){this.lk+=dt;sweep(.95,1.9);if(this.hid==='seat'){if(this.lk>2.4&&!this.ok){this.ok=1;this.say(pick(['Hm. Alles brav.','Na gut. Weiter so.','Dann war es wohl der Wind.']),0,1500)}if(this.lk>3.3){this.ok=0;this.st='leave';snd.p('step')}}
      else if(this.lk>2.2){this.st='walk';this.path=[[2.6,1.5],[-1.2,1.2],[-3.9,1.9],[-3.4,-1.9],[1.4,-1.8],[4.6,-1.4]];this.pi=0;this.say('Ich finde dich schon!')}}
    else if(this.st==='walk'){sp=2.15;const q=this.path[this.pi];if(T.go(q[0],q[1],sp,dt)){this.st='stop';this.lk=0;this.base=this.pi===2?-PI/2:this.pi===3?-PI*.9:this.pi===5?PI*.8:T.yaw;if(this.hid&&this.hid!=='seat'&&Math.hypot(T.p.x-me.p.x,T.p.z-me.p.z)<3.4)this.say(pick(['Hmmm …','Komisch.','War da was?']),0,1100)}}
    else if(this.st==='stop'){this.lk+=dt;const w=Math.sin(Math.min(1,this.lk/.3)*PI/2);T.yaw+=angDiff(T.yaw,this.base+Math.sin(this.lk*3.1)*.75*w)*(1-Math.exp(-8*dt));if(this.hid==='seat'){this.st='look';this.lk=1.6;this.base=Math.atan2(me.p.x-T.p.x,me.p.z-T.p.z);this.say('Ach, da sitzt du ja.')}else if(this.lk>1.25){this.pi++;this.st=this.pi>=this.path.length?'leave':'walk';if(this.st==='leave')this.say('Ich komme wieder!')}}
    else if(this.st==='leave'){sp=2.7;this.fan.visible=T.p.x<7.3;if(this.lv===undefined)this.lv=T.p.z>.9&&T.p.x>5?1:0;if(!this.lv){if(T.go(6.2,1.7,sp,dt))this.lv=1}else if(T.go(9.6,1.7,sp,dt)){this.lv=undefined;this.gone();return}}
    else if(this.st==='seen'){this.lk+=dt;T.yaw+=angDiff(T.yaw,Math.atan2(me.p.x-T.p.x,me.p.z-T.p.z))*(1-Math.exp(-16*dt));if(this.lk>1.05){this.toHall(5.6,false,true);return}}
    const hp=T.ch.fn;T.upd(dt,sp,0,this.st==='seen'?POINT:sp?STAND:HIPS);
    this.look=T.yaw;this.fan.position.set(T.p.x,.035,T.p.z);this.fan.rotation.y=T.yaw;const red=this.st==='seen';this.fan.material.color.set(red?0xff4a3a:0xffe14a);this.beam.material.color.set(red?0xff6a5a:0xfff0a0);
    if(!red&&this.st!=='leave'&&this.seen()){this.st='seen';this.lk=0;this.say('HIERGEBLIEBEN!',1,1300);snd.p('alarm');G.trauma(.5);G.fx.word('!',T.ch.wp('head').add(_v.set(0,1,0)),'#fff','#e8352e',1.2);me.ch.setFace('scared');me.st='pose';this.hold(me,CLIPS.hit1)}}
  gone(){const G=this.G;this.T.hide();G.room.doorT=0;snd.p('slam');this.fan.visible=false;for(const m of this.marks)m.m.visible=false;G.ui.act('');this.hidG(false);
    const{me,foe}=G;if(this.hid==='closet')me.p.set(6.3,0,-3.4);else if(this.hid==='pult')me.p.set(-4.8,0,1.2);else if(this.hid==='seat')me.p.set(-1.4,0,-2.4);foe.p.set(3.6,0,-2.3);this.hid=null;G.sc.unseen++;
    for(const f of[me,foe]){f.ctl=f.noFace=f.ghost=f.noProp=false;f.stance=null;f.spd=f.spd0;f.setSt('idle');f.ch.setFace('neutral');f.p.y=0;f.v.set(0,0,0)}
    G.noiseV=0;G.noiseK=(G.noiseK??1)*.72;G.phase='fight';G.ui.show('hud');G.ui.toast('Sie ist weg. Weiter geht’s!');snd.music('fight');if(G.ai){G.ai.t=1;G.ai.mode='circle'}this.st=null}
  // ===== 3. Flucht durch den Flur =====
  toHall(gap,quiet,caughtLook){const G=this.G,me=G.me;G.ui.act('');G.ui.count(-1);this.reset2();G.phase='hall';this.quiet=quiet;this.gap=gap;this.ht=0;this.st='run';G.room.g.visible=G.propG.visible=false;this.hall.g.visible=true;this.hall.build(G.sv.diff);
    this.J.forEach((j,i)=>{const q=this.hall.jan[i];if(q){j.show();j.q=q;j.p.set(q.x,0,q.z)}else j.hide()});
    G.foe.ch.g.visible=G.foe.blob.visible=false;me.p.set(0,0,2);me.yaw=PI;me.v.set(0,0,0);me.st='pose';me.ghost=true;me.y=0;me.jy=0;me.jv=0;me.trip=0;me.sg=0;this.hidG(false);me.an.cur.set(STAND);this.vz=3;me.ch.setFace('scared');this.T.show();this.T.ch.setFace('angry');this.T.p.set(0,0,2+gap);this.T.yaw=PI;
    G.ui.show('run');G.ui.big(quiet?'LEISE RAUS!':'LAUF!','go',800);snd.p('bell');snd.music('chase');G.camSnap=true;G.fx.clear();G.post.u.flashA.value=.8;this.near2=false}
  reset2(){this.fan.visible=false;for(const m of this.marks)m.m.visible=false;this.el.className='';this.sT=0}
  jump(){const me=this.G.me;if(this.G.phase==='hall'&&this.st==='run'&&me.jy<=0&&me.trip<=0){me.jv=5.9;me.jy=.001;snd.p('dodge')}}
  runHall(rdt,dt){const G=this.G,me=G.me,T=this.T,L=HALL.L;G.post.u.flashA.value=damp(G.post.u.flashA.value,0,6,rdt);this.ht+=dt;
    const base=8.0+me.ch.d.stat.tempo*.16,tsp=base+{leicht:-.28,mittel:.02,schwer:.2}[G.sv.diff];
    if(this.st==='run'){const x=G.inp.dir.x;if(me.trip>0)me.trip-=dt;if(me.sg>0)me.sg-=dt;this.vz=damp(this.vz,me.trip>0?base*.34:base,me.trip>0?12:5,dt);
      me.v.x=damp(me.v.x,x*(me.slip>0?2.2:5.4)*(me.trip>0?.4:1),me.slip>0?2.5:14,dt);if(me.slip>0)me.slip-=dt;me.p.x=clamp(me.p.x+me.v.x*dt,-HALL.w+.45,HALL.w-.45);me.p.z-=this.vz*dt;
      if(me.jy>0){me.jv-=17.5*dt;me.jy+=me.jv*dt;if(me.jy<=0){me.jy=0;snd.p('step',2);G.fx.dust(me.p,4,2)}}me.p.y=me.jy;
      me.yaw=PI-me.v.x*.075;const an=me.an;let tg=me.jy>0?CLIPS.jump:me.trip>0?CLIPS.trip:an.move(dt,1,0,this.vz*.62,STAND,1);an.to(tg,me.jy>0||me.trip>0?20:18,dt);me.pushPose();me.ch.dyn(dt);
      me.stp=(me.stp||0)+dt*this.vz;if(me.stp>2&&me.jy<=0){me.stp=0;snd.p('step',1.6);if(rnd()<.5)G.fx.dust({x:me.p.x,y:0,z:me.p.z+.3},1,.8)}
      // Hindernisse
      if(me.sg<=0){for(const o of this.hall.ob){if(Math.abs(o.z-me.p.z)>1.2||o.hit||o.k==='sign'&&me.jy>.5)continue;const dx=me.p.x-o.x,dz=me.p.z-o.z;if(Math.hypot(dx,dz)<o.r+.24){if(o.slip){if(me.jy<=.05&&!(me.slip>0)){me.slip=.8;this.vz*=.8;G.fx.drops(me.p,7,0x8fe0ff,3,.1);snd.p('slosh',.5)}continue}if((o.low)&&me.jy>.42)continue;o.hit=true;this.trip(o)}}
        for(const j of this.J)if(j.ch.g.visible&&Math.abs(j.p.z-me.p.z)<.7&&Math.abs(j.p.x-me.p.x)<.75&&me.jy<1.2){this.trip({k:'jan',x:j.p.x,z:j.p.z});j.ch.setFace('angry');G.fx.word('HEY!',V(j.p.x,2.5,j.p.z),'#fff','#2c5aa8',1)}}
      T.p.z-=Math.min(tsp,this.quiet&&this.ht<1?0:99)*dt;T.p.x=damp(T.p.x,me.p.x,2.2,dt);T.yaw=PI;if(this.ht<.9&&!this.quiet&&!this.sd){this.sd=1;this.say('STEHEN BLEIBEN!',1,1400)}T.upd(dt,5.2,1);
      if((this.tf=(this.tf||0)+dt)>.27){this.tf=0;const gp=T.p.z-me.p.z;snd.p('foot',clamp(1.1-gp/12,.1,1))}
      const gp=T.p.z-me.p.z;this.gp=gp;G.post.u.vig.value=lerp(.7,.25,ss(1.2,5,gp));
      G.ui.track(clamp(-me.p.z/L),clamp(-T.p.z/L,-.06,1),gp<3.2);
      if(gp<.95)this.caught();else if(me.p.z<-L-2.6)this.escape('door')}
    else if(this.st==='grab'){this.gt+=rdt;T.an.to(CATCH,18,dt);T.an.apply();me.an.to(CLIPS.fly,10,dt);me.p.y=damp(me.p.y,.25,8,dt);me.an.apply(false);me.ch.g.rotation.y=me.yaw;me.ch.dyn(dt);if(this.gt>1.15)this.detention()}
    for(const j of this.J)if(j.ch.g.visible){const q=j.q;q.t+=dt*q.sp*.6;const ox=j.p.x;j.p.x=Math.sin(q.t)*1.75;const v=Math.cos(q.t);j.yaw+=angDiff(j.yaw,v>0?PI/2:-PI/2)*(1-Math.exp(-8*dt));const t=j.an.move(dt,1,0,1.6*Math.abs(v),STAND,0);t[20]=-52+Math.sin(q.t*9)*14;t[23]=-20;t[15]=-46+Math.sin(q.t*9)*14;t[18]=-30;t[9]=14;j.an.to(t,12,dt);j.an.apply();j.ch.g.rotation.y=j.yaw;j.blob.position.set(j.p.x,.014,j.p.z)}
    const S=G.sun;S.position.set(me.p.x-3,9,me.p.z+5);S.target.position.set(0,0,me.p.z-3);S.target.updateMatrixWorld();
    const close=ss(6,2,this.gp??9);G.camTo([me.p.x*.55+close*(me.p.x>0?-1.7:1.7),3.1+close*.75,me.p.z+5.9+close*.8],[me.p.x*.75,.9,me.p.z-3.8],56,rdt,12);if(this.sT>0&&(this.sT-=rdt)<=0)this.el.className='';this.place()}
  trip(o){const G=this.G,me=G.me;me.trip=.62;me.sg=1.25;me.jy=0;me.jv=0;G.stop(.07);G.trauma(.5);snd.p(o.k==='locker'?'desk':'clatter');const h=V(me.p.x,1,me.p.z-.3);G.fx.hit(h,1,0xffe14a);G.fx.word(pick(['RUMMS!','KLONK!','AUTSCH!']),h.clone().setY(2.3),'#ffe14a','#e8352e',1);if(o.low){G.fx.drops(h,18,0x8fe0ff,5,.14);o.m.rotation.x=-1.4;o.m.position.z-=.6}me.ch.setFace('hurt');setTimeout(()=>me.ch.setFace('scared'),500)}
  caught(){const G=this.G;this.st='grab';this.gt=0;G.stop(.12);G.trauma(.7);snd.p('heavy');snd.music(null);this.say('HAB ICH DICH!',1,1200);G.me.ch.setFace('scared');G.fx.word('ERWISCHT!',V(G.me.p.x,2.7,G.me.p.z),'#fff','#e8352e',1.5)}
  // ===== 4. Enden =====
  escape(via){const G=this.G,me=G.me;this.reset2();G.ui.act('');G.ui.count(-1);G.phase='yard';this.st='yard';this.t=0;this.via=via;const dt=G.time-this.t0;G.sc.esc=600;G.sc.escT=Math.max(0,Math.round((34-dt)*16/10)*10);if(via==='window'||this.quiet)G.sc.unseen++;G.win=true;G.end='esc';
    G.room.g.visible=G.propG.visible=false;this.hall.g.visible=false;this.yard.g.visible=true;for(const j of this.J)j.hide();this.T.hide();G.foe.ch.g.visible=G.foe.blob.visible=false;this.hidG(false);me.st='pose';me.ghost=true;me.ext=null;me.p.set(0,0,-9);me.yaw=0;me.ch.setFace('happy');G.post.u.flashA.value=1;G.post.u.vig.value=.25;G.camSnap=true;snd.p('bell');snd.music('yard');
    const S=G.sun;S.position.set(-5,10,6);S.target.position.set(0,0,-3);S.target.updateMatrixWorld();G.ui.show('run2');G.ui.big('ENTKOMMEN!','go',1500);
    this.fans=Object.keys(DEFS).filter(i=>i!==me.ch.d.id&&i!==G.foe.ch.d.id).slice(0,3).map((id,i)=>{const ch=new Char(id),an=new Anim(ch);ch.g.position.set([-3.4,3.1,4.4][i],0,[-3.2,-3.6,-2.2][i]);ch.g.rotation.y=[.9,-.8,-1][i];ch.setFace('happy');G.scene.add(ch.g);return{ch,an,o:i*1.3}})}
  runYard(rdt,dt){const G=this.G,me=G.me,T=this.T;this.t+=dt;const t=this.t;const z=lerp(-9,.2,easeOut(t/1.7)),sp=(z-me.p.z)/Math.max(dt,.001);me.p.z=z;me.p.x=lerp(0,1.1,ss(.3,1.5,t));
    if(t<1.55){const g=me.an.move(dt,1,0,clamp(sp*.7,1,6),STAND,1);me.an.to(g,18,dt)}else{me.wt=(me.wt||0)+dt;me.an.to(sample(G.WIN[me.ch.d.id],me.wt,me.an.tg),12,dt)}me.yaw=0;me.pushPose();me.ch.dyn(dt);
    if(this.via==='door'&&t>1.5){if(!T.ch.g.visible){T.show();T.p.set(-.9,0,-9.2);T.yaw=0;this.say('DAS GIBT EIN NACHSPIEL!',1,1700)}T.an.idle(dt);const q=T.an.tg;q.set(FIST);q[20]+=Math.sin(t*16)*16;T.an.to(q,14,dt);T.an.apply();T.ch.g.rotation.y=0;T.blob.position.set(-.9,.014,-9.2)}
    for(const f of this.fans||[]){const q=f.an.idle(dt,STAND);const h=Math.abs(Math.sin(t*6+f.o));q[1]=h*.22;q[15]=-160+h*20;q[20]=-160+h*20;q[17]=q[22]=22;f.an.to(q,14,dt);f.an.apply(false);f.ch.dyn(dt)}
    const a=ss(1,3.5,t);G.camTo([lerp(1.6,-.9,a),lerp(1.0,1.5,a),lerp(4.6,4.7,a)],[lerp(0,this.end?1:.2,a),1.35,lerp(me.p.z,0,.7)],48,rdt,6);G.post.u.flashA.value=damp(G.post.u.flashA.value,0,4,rdt);if(this.sT>0&&(this.sT-=rdt)<=0)this.el.className='';this.place();
    if(t>4.4&&G.phase==='yard')G.result()}
  detention(){const G=this.G,me=G.me,T=this.T;this.reset2();G.phase='detention';this.t=0;this.st='det';G.win=false;G.end='caught';this.hall.g.visible=false;for(const j of this.J)j.hide();G.room.g.visible=G.propG.visible=true;G.props.reset();for(const o of G.props.items)if(o.pos.z>3||!o.own){o.hide=o.pos.z>3;G.props.write(o)}
    me.st='pose';this.sit(me,SPOT.mySeat.x+.08);me.ext=(dt,an)=>{an.tg.set(SAD);an.tg[12]+=Math.sin(G.time*1.4)*5;return an.tg};me.ch.setFace('hurt');me.an.cur.set(SAD);me.p.y=0;me.pushPose();T.show();T.p.set(-4.3,0,-2.3);T.yaw=1.9;T.an.cur.set(HIPS);G.post.u.flashA.value=.9;G.post.u.vig.value=.4;G.camSnap=true;G.sun.position.set(-5,9,5);G.sun.target.position.set(0,0,0);G.sun.target.updateMatrixWorld();G.ui.show('run2');G.ui.big('NACHSITZEN!','al',1600);snd.p('slam')}
  runDet(rdt,dt){const G=this.G,me=G.me,T=this.T;this.t+=dt;me.noProp=true;me.update(dt,G.foe);me.ch.dyn(dt);if(this.t>.7&&!this.d1){this.d1=1;this.say('100 mal abschreiben!',1,2000)}T.upd(dt,0,0,this.t>.6&&this.t<2.4?POINT:HIPS);G.post.u.flashA.value=damp(G.post.u.flashA.value,0,5,rdt);
    const a=ss(0,4,this.t),r=G.phase==='result'?1:0;G.camTo([lerp(-1.2,-1.9,a)+r*1.3,1.9,lerp(1.6,.9,a)+r*1.6],[-2.9+r*1.5,1.15,-3.4],46,rdt,5);if(this.sT>0&&(this.sT-=rdt)<=0)this.el.className='';this.place();if(this.t>3.4&&G.phase==='detention'){this.d1=0;G.result()}}
}
const _v=V();
