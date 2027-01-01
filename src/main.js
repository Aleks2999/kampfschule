import {THREE,V,G as U,clamp,lerp,damp,rnd,pick,PI,D2R,ss,easeOut} from './core.js';
import {Char} from './chars.js';import {DEFS} from './defs.js';import {Classroom,Props,ROOM,SPOT} from './world.js';
import {FX,Stars} from './fx.js';import {Post} from './post.js';import {snd} from './audio.js';
import {Fighter,AI,ITEMS,itemMesh,DIFFS,MV} from './fight.js';import {Cine,Title} from './cine.js';import {SPECIALS} from './specials.js';
import {UI,Input} from './ui.js';import {CLIPS,GUARD,STAND,sample,Po} from './anim.js';import {WIN} from './wins.js';import {POW,PIDS,HOME} from './powers.js';import {ATK,GR,BASE,SKIN2,TASK,HERO,MAXL,lvl,base,frac,mul,pow,spd,TPX} from './skills.js';import {Film} from './film.js';import {BEAT} from './anim.js';import {Bodies} from './phys.js';import {Story} from './teacher.js';import {GeoB,P,M} from './core.js';
const $=s=>document.querySelector(s),IDS=BASE,SKINS=[...BASE,...Object.keys(SKIN2)];
const SAVE='pausenhof-v1';
class Game{
  constructor(){
    this.sv={best:0,bf:{},diff:'mittel',last:'blitz',mute:false,fo:{},tp:3,spc:'blitz'};try{Object.assign(this.sv,JSON.parse(localStorage.getItem(SAVE)||'{}'))}catch{}
    // alte Spielstaende: Uebung der Kraefte aller Figuren zusammenzaehlen
    if(!this.sv.xp){const X=this.sv.xp={};for(const a of Object.values(this.sv.tr||{}))for(const p in a)X[p]=(X[p]||0)+a[p]*9;if(DEFS[this.sv.last])this.sv.spc=this.sv.last}delete this.sv.tr;delete this.sv.pw;if(!ATK['s_'+this.sv.spc])this.sv.spc='blitz';
    this.sv.ct??={};
    if(!DEFS[this.sv.last]||!this.has(this.sv.last))this.sv.last='blitz';
    this.test=location.hash==='#test';this.ui=new UI();this.cv=$('#cv');
    const r=this.r=new THREE.WebGLRenderer({canvas:this.cv,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:this.test});r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.info.autoReset=false;
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x9fd6f5);this.cam=new THREE.PerspectiveCamera(42,1.7,.15,120);
    this.sun=new THREE.DirectionalLight(0xfff0d8,2.35);this.sun.position.set(-5,9,5);this.sun.castShadow=true;const s=this.sun.shadow;s.camera.left=-10;s.camera.right=10;s.camera.top=8;s.camera.bottom=-8;s.camera.near=1;s.camera.far=24;s.bias=-.0006;s.normalBias=.03;
    this.scene.add(this.sun,this.sun.target,new THREE.HemisphereLight(0xffffff,0x8a78b8,1.3));
    this.post=new Post(r);this.fx=new FX(this.scene);this.film=new Film(this);this.title=new Title(this.post);this.stars=new Stars(this.scene);
    this.room=new Classroom();this.scene.add(this.room.g);this.propG=new THREE.Group();this.scene.add(this.propG);this.props=new Props(this.propG);this.loot=this.props.loot;
    this.props.onHit=()=>{snd.p('desk');this.noise(6);this.trauma(.22)};this.props.onBounce=()=>snd.p('clatter');
    this.K={GeoB,P,M};this.fans=new Fans(this.room.g,[-5.3,-3.1,-2.4,-.2,.6,2.7,3.5],-5.95);this.WIN=WIN;this.story=new Story(this);this.gang=new Gang(this);
    this.time=0;this.tr=0;this.stopT=0;this.slow=1;this.slowT=0;this.proj=[];this.cp=V(0,3,9);this.cl=V(0,1,0);this.cf=42;this.phase='boot';this.noiseV=0;this.camK=0;
    this.inp=new Input((a,e)=>this.press(a,e));
    addEventListener('pointerdown',()=>{if(this.phase==='cine'&&this.qte)this.press('dodge',{})});this.coarse=this.ui.touch;this.q=-1;this.setQ(this.test?(+(new URLSearchParams(location.search).get('q')??1)):this.coarse?2:3);
    addEventListener('resize',()=>this.resize());addEventListener('orientationchange',()=>setTimeout(()=>this.resize(),250));document.addEventListener('visibilitychange',()=>{if(document.hidden){if(this.phase!=='pause')this.pause(true);snd.c?.suspend?.()}else snd.c?.resume?.()});
    snd.mute=this.sv.mute;this.bind();this.me=this.foe=null;this.goTitle();
    this.last=performance.now();this.ft=[];if(!this.test)requestAnimationFrame(t=>this.loop(t));
  }
  save(){try{localStorage.setItem(SAVE,JSON.stringify(this.sv))}catch{}}
  bestT(){this.ui.text('tbest',this.sv.best?'Bestwert: '+this.sv.best.toLocaleString('de-DE'):'')}
  // ---- Form des Gegners: nach Siegen staerker, nach Niederlagen etwas schwaecher ----
  form(){return clamp((this.sv.fo??={})[this.sv.diff]??0,-3,10)}
  formUp(){const n=this.form(),w=['ko','gave'].includes(this.end)?1:this.end==='lost'?-1:0,m=clamp(n+w,-3,10);this.sv.fo[this.sv.diff]=m;return m-n}
  // ---- Kraefte ----
  // al = Stufe einer Attacke, gain = Uebung durch Benutzen, buy = Trainingspunkt ausgeben
  al(k){return lvl(this.sv.xp[k]||0)}
  sum(){return Object.keys(ATK).reduce((s,k)=>s+this.al(k),0)}
  has(id){const t=TASK[id];return!t||t.v(this)>=t.n}
  tq(id){const t=TASK[id],b=t.b||0;return clamp((t.v(this)-b)/(t.n-b),0,1)}
  at(id){const t=TASK[id],f=v=>v.toLocaleString('de-DE');return f(Math.min(t.n,Math.floor(t.v(this))))+' / '+f(t.n)}
  // nach jedem Kampf: Zaehler fuer die Skin-Aufgaben erhoehen, neue Skins melden
  tasks(){const s=this.sc,C=this.sv.ct,h=SKINS.filter(i=>this.has(i)),a=(k,v)=>C[k]=(C[k]||0)+(v||0);a('win',['ko','gave'].includes(this.end)?1:0);a('hit',(s.hit||0)+s.planes);a('sp',s.special);a('hid',s.unseen);a('m',Math.floor(s.m));a('tip',Bodies.n);a('perf',s.perf);C.combo=Math.max(C.combo||0,s.combo);Bodies.n=0;return SKINS.filter(i=>!h.includes(i)&&this.has(i))}
  skinLi(n){const pic=i=>`<img src="${this.ui.el.cards.querySelector(`[data-id=${i}] canvas`).toDataURL()}" alt="" style="background:${DEFS[i].hex}">`;let x=n.length?`<li class="nsk">${n.map(pic).join('')}<span>${n.length>1?n.length+' neue Skins!':'Neuer Skin: '+DEFS[n[0]].name+'!'}</span></li>`:'';const q=SKINS.filter(i=>!this.has(i)).sort((a,b)=>this.tq(b)-this.tq(a))[0];if(q)x+=`<li class="nx"><span>Nächster Skin ${DEFS[q].name}: ${TASK[q].t}</span><b>${this.at(q)}</b></li>`;return x}
  lvls(f){for(const k in ATK){const l=this.al(k);if(ATK[k].g===0)f.ls[k]=mul(l);if(ATK[k].g===1)f.pls[k]=pow(l)}f.pl=f.pls[f.pw]||1}
  gain(k,x){if(this.demo||!ATK[k]||!x&&this.phase!=='fight')return;const X=this.sv.xp,l=this.al(k),h=SKINS.map(i=>this.has(i));X[k]=Math.min(base(MAXL),(X[k]||0)+(x||ATK[k].x*(this.trn?.25:1)));const n=this.al(k);
    if(n>l){if(this.me?.ls)this.lvls(this.me);if(!x){const u=this.ups.find(q=>q[0]===ATK[k].n);u?u[1]=n:this.ups.push([ATK[k].n,n]);this.ui.toast(`${ATK[k].n}: Stufe ${n}!`,'spc',1900)}snd.p('ready');SKINS.forEach((i,j)=>{if(!h[j]&&this.has(i)){this.ui.toast(`Neuer Skin: ${DEFS[i].name}!`,'spc',2600);if(this.ups)this.ups.push(['Neuer Skin: '+DEFS[i].name,0])}})}
    if(n>l||x||!((this.gn=(this.gn||0)+1)%12))this.save()}
  onPower(f){if(f===this.me)this.gain(f.pw)}
  // Special-Auswahl und Kurzinfo
  spcT(){const E=this.ui.el,s=this.sv.spc,k='s_'+s;E.pows.innerHTML=IDS.map(i=>`<button class="pw" data-p="${i}" style="--c:${DEFS[i].hex}" aria-pressed="${i===s}"><span>${DEFS[i].special}</span><em>${this.al('s_'+i)}</em><u style="--q:${frac(this.sv.xp['s_'+i]||0)}"></u></button>`).join('');
    E.isp.textContent=`„${DEFS[s].special}“ Stufe ${this.al(k)}`;E.idesc.textContent=DEFS[s].desc;const t=this.sum();E.slev.style.setProperty('--v',t/180*5);E.slt.textContent=t+' / 180';E.btrain.innerHTML=`Training <b>★ ${this.sv.tp}</b>`;
    for(const b of E.pows.children)b.addEventListener('click',()=>{snd.init();snd.p('ui');this.sv.spc=b.dataset.p;this.save();this.spcT()});for(const c of E.cards.children){const o=this.has(c.dataset.id);c.classList.toggle('lock',!o);c.style.setProperty('--q',o?1:this.tq(c.dataset.id))}}
  trainT(){const E=this.ui.el,tp=this.sv.tp;E.ttp.textContent=tp;E.tlist.innerHTML=GR.map((n,g)=>`<h3>${n}</h3>`+Object.entries(ATK).filter(([,a])=>a.g===g).map(([k,a])=>{const x=this.sv.xp[k]||0,l=lvl(x);return`<div class="tr" style="--c:${a.id?DEFS[a.id].hex:g?'#b06cf0':'#ff8a2b'}"><span>${a.n}</span><b>${l}</b><i style="--l:${l};--q:${frac(x)}"></i><button data-t="${k}" ${!tp||l>=MAXL?'disabled':''} aria-label="${a.n} trainieren">${l>=MAXL?'MAX':'+'}</button></div>`}).join('')).join('');
    for(const b of E.tlist.querySelectorAll('button'))b.addEventListener('click',()=>{if(this.sv.tp<1)return;this.sv.tp--;snd.init();snd.p('blip');const y=E.tbox.scrollTop;this.gain(b.dataset.t,TPX);this.trainT();E.tbox.scrollTop=y})}
  // ---- Qualitaet ----
  setQ(q){q=clamp(q,0,3);if(q===this.q)return;this.q=q;this.post.q=q>=3?2:q>=2?1:0;this.fx.k=[.45,.65,.85,1][q];const sh=q>0,sz=q>=3?2048:1024;if(this.r.shadowMap.enabled!==sh){this.r.shadowMap.enabled=sh;this.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}this.sun.castShadow=sh;if(this.sun.shadow.mapSize.x!==sz){this.sun.shadow.mapSize.set(sz,sz);this.sun.shadow.map?.dispose();this.sun.shadow.map=null}this.resize()}
  resize(){const tall=this.phase==='replay';let w=innerWidth,h=innerHeight;if(tall){const a=9/16;if(w/h>a)w=Math.round(h*a);else h=Math.round(w/a)}
    const st=this.cv.style;st.width=w+'px';st.height=h+'px';st.left=(innerWidth-w)/2+'px';st.top=(innerHeight-h)/2+'px';
    const mx=[.7,1,1.35,2][this.q],pr=this.test?(window.__pr||1):Math.min(devicePixelRatio||1,mx);this.r.setPixelRatio(1);this.r.setSize(Math.max(2,w*pr|0),Math.max(2,h*pr|0),false);this.post.size(Math.max(2,w*pr|0),Math.max(2,h*pr|0));this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
  auto(ms){if(this.phase==='pause'||ms>250)return;this.ft.push(ms);if(this.ft.length<80)return;this.ft.sort((a,b)=>a-b);const m=this.ft[40];this.ft=[];const lim=this.coarse?27:19.5;if(m>lim&&this.q>0)this.setQ(this.q-1)}
  loop(t){requestAnimationFrame(t=>this.loop(t));const ms=t-this.last;this.last=t;this.auto(ms);snd.tick();this.step(Math.min(.05,ms/1000));this.render()}
  render(){this.r.info.reset();this.post.render(this.scene,this.cam)}
  // ---- Hilfen fuer Kampf ----
  trauma(x){this.tr=Math.min(1,this.tr+x)}
  stop(x){this.stopT=Math.max(this.stopT,x)}
  slowmo(k,t){this.slow=k;this.slowT=t}
  noise(n){if(this.phase!=='fight'||this.demo||this.trn)return;if(this.gang.on)n*=.4;this.noiseV=clamp(this.noiseV+n*(this.noiseK??1),0,100)}
  perfect(f){this.slowmo(.3,.45);snd.p('perfect');this.fx.word('KNAPP!',V(f.p.x,2.3,f.p.z),'#fff','#1fb8a6',.8);if(f===this.me&&!this.demo)this.sc.perf++}
  onHit(a,b,m,h,dmg){if(a===this.me&&a.st==='atk')this.gain(a.kd);this.fx.hit(h,m.big,a.ch.d.glow);const hx=b.p.x-a.p.x,hz=b.p.z-a.p.z,hl=Math.hypot(hx,hz)||1;this.fx.burst(h,m.big?2.3:1.05,a.ch.d.glow);this.fx.elem(a.ch.d.id,h,m.big?18:7,hx/hl,hz/hl);if(m.big){this.imp=1;this.impP=h.clone();this.fans?.cheer(2.2)}else if(a.combo>2)this.fans?.cheer(1);this.stop(m.hs*1.15);this.trauma(m.sh);snd.p(m.big?'heavy':'light');if(a===this.me&&!this.demo&&!m.big)snd.ping(a.combo);if(m.big)this.rollV=(rnd()<.5?-1:1)*95;this.noise(m.n);if(m.big)this.fov=-5;
    if(m.big)this.fx.word(pick(['KRACH!','WUMMS!','BÄMM!','ZACK!']),V(h.x,h.y+.75,h.z),'#ffe14a',a.ch.d.hex==='#ffc400'?'#e8352e':a.ch.d.hex,1.15);else if(rnd()<.4)this.fx.word(pick(['PATSCH','ZACK','PENG','POW']),V(h.x+rnd(-.3,.3),h.y+.6,h.z),'#fff','#ff8a2b',.65);
    if(a===this.me&&!this.demo)this.sc.combo=Math.max(this.sc.combo,a.combo);
    if(b.mob)return;
    if(b.hp<=0){if(this.demo||this.trn){b.hp=b.max*.6;a.hp=a.max}else this.ko(a,b)}
    else if(b.cpu&&!this.demo&&!this.trn&&!b.gTry&&b.hp<b.max*.14){b.gTry=true;if(rnd()<.4)this.giveUp(b,a)}}
  blast(p,pw){for(const o of this.props.items){const dx=o.pos.x-p.x,dz=o.pos.z-p.z,d=Math.hypot(dx,dz)||1;if(d<7)this.props.knock(o,dx/d,dz/d,pw*clamp(1.3-d/8,.4,1.2))}}
  throwItem(f,foe){const it=f.hold;if(!it)return;const k=it.k,I=ITEMS[k];f.hold=null;it.st='gone';it.f=null;f.cdT=.45;const m=itemMesh(k);this.scene.add(m);const s=f.ch.wp('handR');const dx=foe.p.x+foe.v.x*.18-s.x,dz=foe.p.z+foe.v.z*.18-s.z,d=Math.hypot(dx,dz)||1,t=d/I.v;m.position.copy(s);this.proj.push({k,it,I,m,f,foe,v:V(dx/d*I.v,(1.15+foe.p.y*.6-s.y)/t+I.g*t/2,dz/d*I.v),t:0,hit:false});snd.p('throw');this.fx.ring(s,0xffffff,.05,.4,.15)}
  land(p){if(p.it&&p.it.st==='gone'){p.it.st='fall';p.it.p.copy(p.m.position);p.it.v.set(p.v.x*.5,0,p.v.z*.5)}}
  dropProjectiles(){for(const p of this.proj){this.scene.remove(p.m);this.land(p)}this.proj.length=0}
  updProj(dt){for(let i=this.proj.length-1;i>=0;i--){const p=this.proj[i],m=p.m,I=p.I;p.t+=dt;p.v.y-=I.g*(p.hit?2.2:1)*dt;m.position.addScaledVector(p.v,dt);if(!p.rest){m.rotation.x+=dt*9;m.rotation.y+=dt*6}
      if(!p.hit){const e=p.foe,dx=e.p.x-m.position.x,dz=e.p.z-m.position.z,d=Math.hypot(dx,dz);
        if(d<.42+I.r&&m.position.y>e.p.y&&m.position.y<e.p.y+2){const l=Math.hypot(p.v.x,p.v.z)||1,hp=m.position.clone();
          const hv=p.k==='bag'||p.k==='ball',mv={kb:hv?5:1.8,st:p.k==='sponge'?.55:.3,hs:hv?.11:.05,sh:hv?.5:.16,n:I.noise,up:hv?3.4:0,big:hv};
          const r=e.hurt(I.d*p.f.pow*(p.k==='ball'?1:p.f.lm('throw'))*(p.f.dm??1),p.v.x/l,p.v.z/l,mv,p.f,true);if(r){p.hit=true;p.v.multiplyScalar(-.25);p.v.y=2.5;snd.p(p.k);if(p.k==='paper')this.fx.papers(hp,5,2.5);if(p.k==='sponge')for(let j=0;j<9;j++)this.fx.N.spawn({x:hp.x,y:hp.y,z:hp.z,vx:rnd(-2,2),vy:rnd(-.5,2),vz:rnd(-2,2),drag:3,l:rnd(.5,.9),s0:.12,s1:.3,c:0xffffff,ty:2,a:.9});
            if(r>0){if(p.f===this.me&&p.k!=='ball'){this.gain('throw');this.sc.hit=(this.sc.hit||0)+1}p.f.combo++;p.f.coT=1.5;this.onHit(p.f,e,mv,hp,r)}}}}
      const X=ROOM.x-.1,Z=ROOM.z-.1;if(Math.abs(m.position.x)>X){m.position.x=clamp(m.position.x,-X,X);p.v.x*=-.4;if(!p.hit){p.hit=true;snd.p(p.k==='bag'?'fall':'paper')}}if(Math.abs(m.position.z)>Z){m.position.z=clamp(m.position.z,-Z,Z);p.v.z*=-.4;p.hit=true}
      if(m.position.y<I.r*.7){m.position.y=I.r*.7;if(p.v.y<-2)p.v.y*=-.35;else{p.v.y=0;p.rest=true}p.v.x*=.7;p.v.z*=.7;p.hit=true}
      if(p.k==='ball'){if(p.hit){const q=m.position.clone();this.fx.ring(q,p.f.ch.d.glow,.1,1.8,.3);this.fx.sparks(q,20,p.f.ch.d.glow,7);snd.p('zap');this.scene.remove(m);this.proj.splice(i,1);continue}this.fx.A.spawn({x:m.position.x,y:m.position.y,z:m.position.z,l:.3,s0:.3,s1:.03,c:p.f.ch.d.glow,b:1.3,ty:0})}if(p.it&&p.hit&&(p.rest||p.t>1.5)){this.scene.remove(m);this.proj.splice(i,1);this.land(p);continue}if(p.t>4){m.scale.multiplyScalar(Math.exp(-8*dt));if(p.t>4.6){this.scene.remove(m);this.proj.splice(i,1)}}}}
  // ---- Specials ----
  special(a,b){if(this.phase!=='fight'||a.sp||b.hp<=0||b.st==='give')return;if(!this.demo&&!this.trn&&b.hp>=b.max*.25)return;a.sp=true;if(a===this.me)this.gain('s_'+a.spc);this.cineBy=a;this.play(a,b,()=>this.cineEnd(a,b));if(a===this.me)this.sc.special=1}
  play(a,b,done,o){this.phase0=this.phase;this.phase='cine';this.stars.hide();this.cineDone=done;this.film.el.className='';for(const f of[a,b])for(const k of['handL','handR','footR'])f.ch.b[k].scale.setScalar(1);this.gang.cr.show(false);this.gang.ring.visible=this.gang.arr.visible=false;this.cine=new Cine(this,a,b,o);{const c=this.cine,T=c.S.hit/c.rk,n=Math.max(2,Math.round(T/1.5));snd.who(c.sid,b.ch.d.id);snd.music('spec',{re:1,bpm:n*240/T,bars:n,gap:.42})}this.ui.show(o?.scr||'cine');this.qte=null;if(!o&&a.cpu&&!this.demo){const h=this.cine.S.hit,w={leicht:.42,mittel:.3,schwer:.21}[this.sv.diff];this.qte={h,w,s:0}}else if(!o&&!this.demo&&a===this.me&&this.ai)this.cine.ev0=rnd()<this.ai.D.ev}
  cineHit(c){if(!this.qte){if(!this.demo&&this.phase0==='fight'&&c.ev0)c.evaded=true;return}if(this.qte.s===1)c.evaded=true;this.ui.el.qte.className=''}
  updCine(rdt){const c=this.cine;c.update(rdt);const q=this.qte;
    if(q&&!c.hitDone){const d=q.h-c.t,e=this.ui.el;if(d<1.15&&q.s===0){const open=d<q.w&&d>0;e.qte.className='on'+(open?' go':'');e.qring.style.transform=`scale(${1+Math.max(0,d-q.w*.45)*2.6})`}}
    if(c.over){this.cine=null;c.end();this.phase=this.phase0;this.endC=c;this.cineDone(c)}}
  cineEnd(a,b){const c=this.endC,ev=c.evaded;snd.who(this.me.ch.d.id,this.foe.ch.d.id);snd.music('fight',{re:1,sec:4});if(this.gang.st)this.gang.cr.show(true);a.p.set(clamp(c.X(c.A.x),-6.8,6.8),0,clamp(c.A.z,-3,3));b.p.set(clamp(c.X(c.B.x),-6.9,6.9),0,c.B.z);for(const f of[a,b]){f.v.set(0,0,0);f.vy=0;f.noAuto=false;f.buf=null}a.yaw=Math.atan2(b.p.x-a.p.x,b.p.z-a.p.z);b.yaw=Math.atan2(a.p.x-b.p.x,a.p.z-b.p.z);a.setSt('idle');a.ch.setFace('happy');
    this.ui.show('hud');this.camSnap=true;if(!this.trn)this.noiseV=clamp(this.noiseV+(ev?25:45),0,100);
    if(ev){b.setSt('idle');this.fx.word('AUSGEWICHEN!',V(b.p.x,2.4,b.p.z),'#fff','#1fb8a6',1.3);snd.p('perfect');if(b===this.me)this.sc.evade=1;a.setSt('hit',1.4);a.dizzy=1.4;a.pz=CLIPS.hit1;return}
    this.gang.boom(a);b.hp-=b.max*(a.cpu?.22:spd(this.al('s_'+a.spc)));if(this.trn){a.sp=false;if(b.hp<b.max*.3)b.hp=b.max}b.vis=Math.max(b.vis*.9,0);b.an.cur.set(CLIPS.lie);b.ch.setFace('ko');
    if(b.hp<=0){b.hp=0;b.setSt('ko');this.ko(a,b,true)}else{b.setSt('down',.7)}}
  // ---- Phasen ----
  bind(){const on=(id,f)=>this.ui.el[id].addEventListener('click',()=>{snd.init();f()});const E=this.ui.el;
    on('bstart',()=>{snd.p('uigo');this.goSelect()});on('bhelp',()=>{snd.p('ui');document.body.classList.add('help')});on('bhelpx',()=>{snd.p('ui');document.body.classList.remove('help')});
    on('bfight',()=>{snd.p('uigo');this.startFight()});on('bback',()=>{snd.p('ui');this.goTitle()});on('bprev',()=>this.preview());
    on('bagain',()=>{snd.p('uigo');this.startFight()});on('bchange',()=>{snd.p('ui');this.goSelect()});on('breplay',()=>this.goReplay());
    on('bpause',()=>this.pause());on('bresume',()=>this.pause(false));on('bgive',()=>{this.pause(false);if(this.phase==='hall')this.story.caught();else if(this.phase!=='fight')this.story.detention();else if(this.trn)this.goSelect();else this.surrender()});on('bquit',()=>{this.pause(false);this.trn?this.goSelect():this.goTitle()});on('btrain',()=>{snd.p('ui');this.trainT();E.train.className='on'});on('btx',()=>{snd.p('ui');E.train.className='';this.choose(this.sel||this.sv.last)});on('broom',()=>{snd.p('uigo');E.train.className='';this.startFight({trn:1})});on('bswap',()=>this.press('swap'));
    E.pk.innerHTML=PIDS.map((p,i)=>`<button data-i="p${i+1}" aria-label="${POW[p].n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">${POW[p].i}</svg><small>${i+1}</small></button>`).join('');for(const b of E.pk.children)b.addEventListener('pointerdown',e=>{e.preventDefault();snd.init();this.press(b.dataset.i,e)});
    on('brx',()=>this.endReplay());on('bra',()=>this.goReplay());on('bopp',()=>{const L=[null,...IDS];this.opp=L[(L.indexOf(this.opp??null)+1)%L.length];snd.p('ui');this.oppT()});
    for(const b of document.querySelectorAll('.bmute'))b.addEventListener('click',()=>{snd.init();this.mute()});
    for(const b of document.querySelectorAll('[data-d]'))b.addEventListener('click',()=>{snd.init();snd.p('ui');this.sv.diff=b.dataset.d;this.save();this.diffT()});
    E.cards.innerHTML=SKINS.map(i=>`<button class="card" data-id="${i}" style="--c:${DEFS[i].hex}"><canvas width="160" height="160"></canvas><i class="lk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fff" stroke-width="3"/><rect x="4" y="10.5" width="16" height="11" rx="2.5" fill="#ffd91a" stroke="#1a1426" stroke-width="2"/></svg><u></u></i><span>${DEFS[i].name}</span></button>`).join('');
    for(const b of document.querySelectorAll('.card'))b.addEventListener('click',()=>{snd.init();snd.p('ui');this.choose(b.dataset.id)});
    this.diffT();this.oppT();this.muteT();this.portraits()}
  mute(){this.sv.mute=!snd.mute;snd.setMute(this.sv.mute);this.save();this.muteT()}
  muteT(){for(const b of document.querySelectorAll('.bmute'))b.textContent=this.sv.mute?'Ton aus':'Ton an'}
  diffT(){for(const b of document.querySelectorAll('[data-d]'))b.setAttribute('aria-pressed',b.dataset.d===this.sv.diff)}
  oppT(){this.ui.el.bopp.textContent='Gegner: '+(this.opp?DEFS[this.opp].name:'Zufall')}
  portraits(){ // kleine Bilder der Figuren fuer die Auswahl
    const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1,.5,20),L=new THREE.DirectionalLight(0xfff0d8,2.35);L.position.set(-3,4,6);s.add(L,new THREE.HemisphereLight(0xffffff,0x8a78b8,1.3));const rt=new THREE.WebGLRenderTarget(160,160,{samples:4});rt.texture.colorSpace=THREE.SRGBColorSpace;const px=new Uint8Array(160*160*4);
    for(const id of SKINS){const ch=new Char(id,{noShadow:1});ch.pose(GUARD);ch.setFace('smug');ch.g.rotation.y=.35;s.add(ch.g);ch.g.updateMatrixWorld(true);const h=ch.wp('head');c.position.set(.1,h.y+.3,3.1*ch.r.hr/.27);c.lookAt(.04,h.y+.16,0);this.r.setRenderTarget(rt);this.r.setClearColor(new THREE.Color(DEFS[id].hex),0);this.r.clear();this.r.render(s,c);this.r.readRenderTargetPixels(rt,0,0,160,160,px);
      const im=new ImageData(160,160);for(let y=0;y<160;y++)im.data.set(px.subarray((159-y)*640,(160-y)*640),y*640);document.querySelector(`.card[data-id=${id}] canvas`).getContext('2d').putImageData(im,0,0);s.remove(ch.g);ch.dispose()}
    this.r.setRenderTarget(null);rt.dispose()}
  clearF(){this.gang.clear();this.story.reset();this.cine?.end();this.cine=null;for(const f of[this.me,this.foe])f?.dispose();this.me=this.foe=null;this.ai=this.ai2=null;this.dropProjectiles();this.stars.hide();this.fx.clear();this.stopT=0;this.slow=1;this.slowT=0;this.post.reset();U.dark.value=0}
  spawn(a,b,cpuA){const mk=(id,c,x)=>{const ch=new Char(id);this.scene.add(ch.g);const hero=!c&&!cpuA,f=new Fighter(this,ch,c,hero?HERO:null);if(hero){f.hero=true;f.spc=this.sv.spc;f.ls={};f.pls={};this.me=f;this.lvls(f)}f.p.set(x,0,.3);f.yaw=x<0?PI/2:-PI/2;f.an.cur.set(GUARD);f.pushPose();return f};this.me=mk(a,cpuA,-1.9);this.foe=mk(b,true,1.9)}
  newSc(){Bodies.n=0;this.sc={combo:0,special:0,evade:0,perf:0,unseen:0,win:0,stars:0,planes:0,esc:0,m:0}}
  goTitle(){this.trn=false;document.body.classList.remove('trn');if(this.room?.apron)this.room.apron.visible=false;this.ui.big('');this.clearF();this.demo=true;this.newSc();this.props.reset();const a=pick(IDS),b=pick(IDS.filter(i=>i!==a));this.spawn(a,b,true);this.ai=new AI(this.foe,'mittel');this.ai2=new AI(this.me,'mittel');this.phase='fight';this.ui.show('title');this.bestT();snd.music('menu');this.camSnap=true}
  goSelect(){this.trn=false;document.body.classList.remove('trn');this.clearF();this.demo=false;this.props.reset();this.phase='select';this.ui.show('select');snd.music('menu');this.choose(this.sv.last)}
  choose(id){const own=this.has(id);this.sel=id;if(own){this.sv.last=id;this.save()}else snd.p('quack');this.spcT();const d=DEFS[id];if(this.show){this.scene.remove(this.show.g,this.showB);this.show.dispose()}this.show=new Char(id);this.scene.add(this.show.g);this.showB??=this.fx.blob(.6);this.scene.add(this.showB);this.showT=0;this.showA=null;
    const E=this.ui.el;E.select.classList.toggle('lkd',!own);E.bfight.disabled=!own;E.bfight.textContent=own?'Kämpfen':'Gesperrt';E.irole.innerHTML=own?'Skin: '+d.name+', '+d.role:`<b>${d.name} freischalten</b>${TASK[id].t}<em>${this.at(id)}</em>`;E.info.style.setProperty('--c',d.hex);E.ibest.textContent=this.sv.bf[id]?'Bestwert: '+this.sv.bf[id].toLocaleString('de-DE'):'Noch nicht gespielt';E.ibest.textContent+=`, Skins: ${SKINS.filter(i=>this.has(i)).length} von ${SKINS.length}`;
    for(const b of document.querySelectorAll('.card')){const on=b.dataset.id===id;b.setAttribute('aria-pressed',on);if(on)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}}
  hideShow(){if(this.show){this.scene.remove(this.show.g,this.showB);this.show.dispose();this.show=null}}
  preview(){this.ui.el.train.className='';const id=this.sv.last;this.hideShow();this.spawn(id,pick(IDS.filter(i=>i!==id)),false);snd.music(null);this.play(this.me,this.foe,()=>{this.clearF();this.goSelect()},{dir:1,scr:'preview'})}
  startFight(o={}){this.trn=!!o.trn;if(this.room?.apron)this.room.apron.visible=false;this.hideShow();this.clearF();this.demo=false;this.newSc();this.props.reset();const a=this.sv.last,b=this.opp&&this.opp!==a?this.opp:pick(IDS.filter(i=>i!==a));this.spawn(a,b,false);this.pair=[a,b];this.ups=[];this.me.pw='turbo';this.foe.pl={leicht:2,mittel:3,schwer:5}[this.sv.diff];this.ai=this.trn?null:new AI(this.foe,this.sv.diff,this.form());document.body.classList.toggle('trn',this.trn);this.noiseV=0;this.noiseK=1;this.fightT=0;this.ui.c={};const E=this.ui.el;E.pname.textContent='Du';E.fname.textContent=DEFS[b].name;E.pbar.style.setProperty('--c',DEFS[a].hex);E.fbar.style.setProperty('--c',DEFS[b].hex);E.combo.className='';
    snd.who(DEFS[a].id,b);snd.music('fight',{re:1,sec:this.trn?1:0});this.koC=0;this.ui.show('hud');this.phase='intro';this.iT=0;this.film.start();this.camSnap=true;if(!this.film.on)this.ui.big(this.trn?'Trainings<br>raum':`Du <i>gegen</i> ${DEFS[b].name}`,'vs',1250);if(this.trn)setTimeout(()=>this.trn&&this.ui.toast('Alle Attacken sind frei. Übe, so viel du willst!','',3200),1500)}
  ko(a,b,cin){if(this.phase==='end')return;this.phase='end';this.ui.show('fin');this.endT=0;this.win=a===this.me;this.end=this.win?'ko':'lost';this.winner=a;this.loser=b;this.fans?.cheer(6);snd.music(null);if(!cin){this.koC=1;this.ui.show('intro');b.flT=.02;this.film.kk=-1;this.slowmo(.2,1.5);this.koM=.2;this.fx.crack(b.p,1.7,a.ch.d.glow);snd.p('ko');this.trauma(.8);this.ui.big('K.O.!','ko',1500)}else this.endT=.9;this.ai=null;a.buf=null;a.in={x:0,z:0}}
  giveUp(b,a){this.phase='end';this.ui.show('fin');this.endT=.4;this.win=!!b.cpu;this.end=b.cpu?'gave':'igave';this.winner=a;this.loser=b;b.setSt('give');b.hp=Math.max(1,b.hp);b.ch.setFace('scared');a.in={x:0,z:0};this.ui.big('Aufgegeben!','gv',1400);snd.p('quack')}
  surrender(){if((this.phase==='fight'||this.phase==='intro')&&!this.demo&&this.me.hp>0)this.giveUp(this.me,this.foe)}
  pause(on){if(on===undefined)on=this.phase!=='pause';if(on){if(!['fight','intro','alarm','teacher','hall'].includes(this.phase)||this.demo)return;this.ph1=this.phase;this.scr1=document.body.dataset.scr;this.phase='pause';this.ui.show('pause');snd.duck(true)}else if(this.phase==='pause'){this.phase=this.ph1;this.ui.show(this.scr1);snd.duck(false)}}
  score(){const s=this.sc,L=[],add=(n,v)=>{if(v)L.push([n,Math.round(v)])};const k={leicht:1,mittel:1.5,schwer:2}[this.sv.diff];
    if(this.win&&this.end!=='esc'){add(this.end==='gave'?'Sieg (Gegner gab auf)':'Sieg durch K.O.',1000);add('Restleben',this.me.hp/this.me.max*800)}
    add(`Beste Kombo (${s.combo} Treffer)`,s.combo>1?s.combo*60:0);add('Special eingesetzt',s.special*400);add('Aus der Clique umgehauen ×'+s.mobs,(s.mobs||0)*40);add('Ganze Clique besiegt',s.gang?500:0);add('Special ausgewichen',s.evade*500);add('Knapp ausgewichen ×'+s.perf,s.perf*40);add('Unentdeckt geblieben',s.unseen*300);add('Flucht',s.esc);add(`Gerannt: ${Math.floor(s.m)} m`,Math.floor(s.m)*2);add('Sterne gesammelt ×'+s.stars,s.stars*50);add('Lehrerin getroffen ×'+s.planes,s.planes*100);
    let t=L.reduce((a,b)=>a+b[1],0);if(k>1&&t){L.push([`Stufe ${this.sv.diff} ×${String(k).replace('.',',')}`,null]);t=Math.round(t*k)}return{L,t}}
  result(){this.phase='result';const fo=this.formUp();this.ui.big('');const{L,t}=this.score(),E=this.ui.el,id=this.pair[0];const nb=t>this.sv.best;if(nb)this.sv.best=t;const mr=Math.floor(this.sc.m),nr=mr>(this.sv.run||0);if(nr)this.sv.run=mr;const tp=['ko','gave'].includes(this.end)?{leicht:2,mittel:4,schwer:6}[this.sv.diff]:this.end==='esc'?3:1;this.sv.tp+=tp;const nsk=this.tasks();this.sv.bf[id]=Math.max(this.sv.bf[id]||0,t);this.save();
    const H={ko:['Gewonnen!','Der Pausenhof spricht schon darüber.'],gave:['Gewonnen!','Dein Gegner hat aufgegeben.'],lost:['Verloren','Sterne gucken zählt leider nicht.'],igave:['Aufgegeben','Morgen ist auch noch Pause.'],esc:['Entkommen!','Du bist auf dem Pausenhof. Niemand hat was gesehen.'],caught:['Nachsitzen!','Heute um 14 Uhr. Bring einen Stift mit.']}[this.end];
    if(this.end==='esc'&&!this.sc.unseen)H[1]='Du warst schneller als die Lehrerin!';if(fo)H[1]+=fo>0?` Gegner-Stärke steigt: ${this.form()+4}`:` Gegner-Stärke sinkt: ${this.form()+4}`;if(mr)H[1]+=nr?` Neuer Lauf-Rekord: ${mr} m!`:` ${mr} m gerannt, Rekord ${this.sv.run} m.`;E.rhead.textContent=H[0];E.rsub.textContent=H[1];E.res.className='pap '+(['ko','gave','esc'].includes(this.end)?'good':'bad');const upx=this.ups.map(([n,l])=>`<li class="up"><span>${n}</span><b>${l?'Stufe '+l:'neu'}</b></li>`).join('');E.rlist.innerHTML=this.skinLi(nsk)+`<li class="up"><span>Trainingspunkte</span><b>+${tp}</b></li>`+upx+(L.map(([a,b])=>`<li><span>${a}</span><b>${b===null?'':'+'+b.toLocaleString('de-DE')}</b></li>`).join('')||'<li><span>Diesmal leider keine Punkte</span><b></b></li>');E.rtot.textContent=t.toLocaleString('de-DE');E.rbest.textContent=nb?'Neuer Bestwert!':'Bestwert: '+this.sv.best.toLocaleString('de-DE');E.rbest.classList.toggle('new',nb);
    this.ui.show('result');if(nsk.length)setTimeout(()=>snd.p('ready'),900);if(this.end==='esc')snd.p('win');else if(this.end==='caught'){snd.p('lose');snd.music('lose')}else snd.music(['ko','gave'].includes(this.end)?'win':'lose')}
  goReplay(){this.ui.big('');const a=this.pair?.[0]||this.sv.last,b=this.pair?.[1]||IDS.find(i=>i!==a);this.clearF();this.hideShow();this.props.reset();this.demo=false;this.spawn(a,b,false);this.phase='replay';this.resize();snd.music(null);document.body.classList.add('tall');
    this.cineWait=.7;this.play(this.me,this.foe,()=>{this.clearF();this.spawn(a,b,false);this.phase='rdone';snd.music('menu');this.ui.show('rdone')},{dir:1,scr:'replay'})}
  endReplay(){document.body.classList.remove('tall');this.clearF();this.phase='rx';this.resize();const a=this.pair[0];this.spawn(a,this.pair[1],false);this.phase='result';this.ui.show('result');this.winner=this.me;this.loser=null;this.foe.p.x=99;this.me.p.set(0,0,.5);this.endT=3;this.me.st='idle';this.startWin(this.me);snd.music('menu')}
  startWin(f){for(const o of this.props.items)if(o.pos.z>f.p.z+.2&&Math.abs(o.pos.x-f.p.x)<3.4){o.hide=true;this.props.write(o)}f.v.set(0,0,0);f.st='pose';f.wt=0;f.ch.setFace(f===this.winner&&(this.win||f.cpu)?'happy':'smug');const w=WIN[f.ch.d.id];f.extR=12;f.ext=(dt,an)=>{f.wt+=dt;return sample(w,f.wt,an.tg)}}
  press(a,e){
    if(a==='mute')return this.mute();
    if(this.phase==='intro'&&a!=='pause'&&this.film.skip())return;
    if(this.phase==='alarm'||this.phase==='teacher'){if(a==='act'||a==='light'||a==='throw')return this.story.act();if(a!=='pause')return}
    if(this.phase==='hall'&&(a==='dodge'||a==='light'))return this.story.jump();if(this.phase==='hall'&&a==='act')return this.story.hallAct();
    if(this.phase==='hall'&&a==='throw')return this.story.hallThrow();
    if(this.ui.el.train.className){if(a==='pause')this.ui.el.train.className='';return}if(document.body.classList.contains('help')){if(a==='pause'||a==='ok')document.body.classList.remove('help');return}
    if(a==='pause'){if(this.phase==='cine'&&document.body.dataset.scr!=='cine')return;return this.pause()}
    if(a==='ok'&&e.target.tagName!=='BUTTON'){if(this.phase==='select')this.ui.el.bfight.click();else if(this.phase==='result')this.ui.el.bagain.click();else if(this.demo)this.ui.el.bstart.click();return}
    if(this.phase==='cine'&&this.qte&&a==='dodge'&&this.qte.s===0&&!this.cine.hitDone){const d=this.qte.h-this.cine.t;if(d<1.15){this.qte.s=d<this.qte.w?1:-1;const q=this.ui.el.qte;q.className='on '+(this.qte.s>0?'ok':'no');snd.p(this.qte.s>0?'perfect':'quack')}return}
    if(this.phase!=='fight'||this.demo)return;
    if(a==='swap'){if(this.me.sp)return;const i=(IDS.indexOf(this.me.spc)+1)%IDS.length;this.me.spc=this.sv.spc=IDS[i];this.save();snd.p('ui');return}
    if(a==='special')return this.special(this.me,this.foe);
    if(['light','heavy','dodge','throw','power','p1','p2','p3','p4','p5'].includes(a))this.me.press(a)}
  // ---- Takt ----
  step(rdt){this.time+=rdt;this.fx.rdt=rdt;U.time.value=this.time;if(this.phase==='pause')return;BEAT.v=snd.beat(this.time);
    {const u=this.post.u,F=this.phase==='fight'&&!this.demo&&!this.trn,m=this.me,f=this.foe,lo=m&&f?Math.min(m.hp/m.max,f.hp/f.max):1,fin=F&&lo<.25;if(F)snd.mood(clamp(.4+Math.min(8,m.combo)*.04+(this.gang.on?.4:0)+(1-lo)*.45),fin);this.moo=damp(this.moo||0,fin?1:0,1.6,rdt);u.mood.value=this.phase==='cine'?0:this.moo;this.sun.color.setHex(0xfff0d8).lerp(_sc,this.moo*.7)}
    if(this.slowT>0){this.slowT-=rdt;if(this.slowT<=0)this.slow=1}this.slowC=damp(this.slowC??1,this.slow,this.slow<1?40:7,rdt);
    let dt=rdt*this.slowC;if(this.stopT>0){this.stopT-=rdt;dt=rdt*.05}
    // Treffer-Wucht: kurzer Zoom-Blitz, beim K.O. ein Comic-Standbild
    {const q=this.post.u;if(this.imp>0&&this.phase!=='cine'&&this.phase!=='hall'){this.imp=Math.max(0,this.imp-rdt*5.5);const i=this.imp;q.rad.value=i>.05?i*i*.55:0;q.spd.value=i>.25?i*.5:0;if(this.impP){const p=_v.copy(this.impP).project(this.cam);q.ctr.value.set(clamp(p.x*.5+.5,0,1),clamp(p.y*.5+.5,0,1))}}
      if(this.koM>0){this.koM-=rdt;const on=this.koM>0;q.man.value=on?1:0;q.inv.value=this.koM>.14?1:0;q.manC.value.set(this.winner?.ch.d.glow??0xffe14a);if(on)this.winner?.ch.flash(1,0x030108);else{this.winner?.ch.flash(0);q.inv.value=0}}}
    this.fans?.update(rdt,this);
    this.room.update(rdt,this.time);this.title.update(rdt);this.tr=Math.max(0,this.tr-rdt*1.9);this.fov=damp(this.fov||0,0,7,rdt);
    if(this.phase==='cine'){this.updCine(rdt);if(this.cine)dt=this.cine.fxdt;this.film.focus(rdt);this.film.update(dt);this.loot.mark=null;this.props.update(dt);this.loot.update(dt);this.signT();this.fx.update(dt,this.cam);return}
    const{me,foe}=this,ph=this.phase,St=this.story;
    if(ph==='alarm'||ph==='teacher'||ph==='hall'||ph==='yard'||ph==='detention'||(ph==='result'&&St.st)){
      if(ph==='alarm'||ph==='teacher'){St.run(rdt,dt);if(this.phase!=='hall')this.gang.update(dt,rdt)}else if(ph==='hall')St.runHall(rdt,dt);else if(St.st==='yard')St.runYard(rdt,dt);else St.runDet(rdt,dt);
      this.stars.hide();if(ph!=='hall'){this.loot.mark=null;this.props.update(dt);this.loot.update(dt);this.signT()}this.fx.update(dt,this.cam);return}
    if(this.phase==='select'){this.showT+=rdt;const s=this.show,t=this.showT;s.g.position.set(.9,0,.6);s.g.rotation.y=-.35+t*.55;s.an??=Object.assign(new (me?.an.constructor||AnimC)(s));const c=WIN[s.d.id];s.an.to(t<1.5?sample(c,t,s.an.tg):s.an.idle(rdt),14,rdt);s.setFace(t<1.5?'happy':'smug');s.an.apply();s.dyn(rdt);this.showB.position.set(.9,.013,.6);
      this.camTo([.1,1.55,5.6],[.1,1.12,.6],36,rdt,6)}
    else if(me){
      if(this.phase==='intro'){this.iT+=rdt;const IL=this.film.L;if(this.iT>IL-.4&&!this.go){this.go=1;this.ui.big('LOS!','go',650);snd.p('bell')}if(this.iT>IL){this.phase='fight';this.go=0;if(this.film.on)this.ui.show('hud');this.film.el.className='';this.post.u.bars.value=0}}
      if(this.phase==='fight'){if(this.demo)this.ai2.update(dt,foe);else{const d=this.inp.dir,c=Math.cos(this.cy||0),s=Math.sin(this.cy||0);me.in.x=d.x*c+d.z*s;me.in.z=d.z*c-d.x*s;me.in.block=this.inp.block;this.fightT+=dt}
        this.ai?.update(dt,this.gang.foeTarget());if(!this.demo){if(this.trn){if(foe.hp<foe.max*.3)foe.hp=foe.max;foe.in.x=foe.in.z=0}if(this.noiseV>=100&&me.hp>0&&foe.hp>0&&!['give'].includes(foe.st)){this.noiseV=100;this.ui.noise(100);this.gang.alarm();return this.story.alarm()}this.noiseV=Math.max(0,this.noiseV-rdt*.8);this.ui.noise(this.noiseV)}}
      const od=(this.fr=(this.fr||0)+1)&1;const tg=this.phase==='fight'?this.gang.target():foe;if(od)me.update(dt,tg);if(foe.p.x<50)foe.update(dt,this.phase==='fight'?this.gang.foeTarget():me);if(!od)me.update(dt,tg);this.gang.update(dt,rdt);
      // Figuren schieben sich auseinander
      if(!me.busyDown&&!foe.busyDown||this.phase==='fight'){const dx=foe.p.x-me.p.x,dz=foe.p.z-me.p.z,d=Math.hypot(dx,dz)||.01,R=.72;if(d<R&&me.p.y<1&&foe.p.y<1&&!['down','ko'].includes(me.st)&&!['down','ko'].includes(foe.st)){const k=(R-d)/2/d;me.p.x-=dx*k;me.p.z-=dz*k;foe.p.x+=dx*k;foe.p.z+=dz*k}}
      if(this.phase==='end')this.updEnd(rdt);
      me.ch.dyn(dt);foe.ch.dyn(dt);this.updProj(dt);
      const lo=this.loser;if(lo&&lo.st==='ko'&&this.phase!=='fight'){const h=lo.ch.wp('head');this.stars.show(h.add(_v.set(0,.5,0)))}else if([me,foe].some(f=>f.dizzy>.2)){const f=me.dizzy>.2?me:foe;this.stars.show(f.ch.wp('head').add(_v.set(0,.75,0)))}else if(this.phase==='fight')this.stars.hide();
      this.fightCam(rdt);if(!this.demo&&['fight','end','intro'].includes(this.phase)){this.ui.hud(this)}
    }
    this.film.focus(rdt);this.film.update(dt);this.stars.update(rdt);this.nearL=me&&!me.hold&&this.phase==='fight'&&!this.demo?this.loot.near(me.p,1.5):null;this.loot.mark=this.nearL;this.props.update(dt);this.loot.update(dt);this.signT();this.fx.update(dt,this.cam)}
  // das Schild MEIN PLATZ klebt auf deinem Tisch
  signT(){const o=this.props.seats[0].d,m=this.room.sign;m.visible=!o.hide;m.position.set(-.05,.381,.25).applyQuaternion(o.q).add(o.pos);m.quaternion.copy(o.q).multiply(SQ)}
  updEnd(rdt){this.endT+=rdt;const w=this.winner;if(this.endT>1.7&&w.st!=='pose'&&(w.st==='idle'||this.endT>2.3)){w.noFace=true;this.startWin(w);w.yaw=.15;this.camSnap=true;snd.music(this.win?'win':'lose')}if(this.endT>4.6&&this.phase==='end')this.result()}
  camTo(p,l,f,dt,r){if(this.camSnap)this.camCut=true;const k=this.camSnap?1:1-Math.exp(-r*dt);this.camSnap=false;this.rollV=(this.rollV||0)+(-(this.rollA||0)*260-(this.rollV||0)*19)*dt;this.rollA=(this.rollA||0)+this.rollV*dt;this.cp.lerp(_v.set(...p),k);this.cl.lerp(_v.set(...l),k);this.cf=lerp(this.cf,f,k);const c=this.cam,t=this.tr*this.tr;c.position.copy(this.cp).add(_v.set(rnd(-1,1)*t*.2,rnd(-1,1)*t*.2,rnd(-1,1)*t*.1));c.up.set(0,1,0);c.lookAt(this.cl);c.rotateZ(rnd(-1,1)*t*.03+((this.roll||0)+this.rollA)*D2R);this.roll=0;c.fov=this.cf+(this.fov||0);c.updateProjectionMatrix()}
  stealthCam(dt,close){const p=this.me.p;if(close){const b=p.z<0?1:-1,x=clamp(p.x,-4.2,3.4);return this.camTo([x-2.75,1.7,p.z+b*2.85],[x+1.9,1,p.z+b],52,dt,4)}const x=this.phase==='teacher'?(p.x+this.story.T.p.x)*.24:p.x*.42+.4;this.camTo([x,6.9,8.9],[x*1.1,.2,-.9],50,dt,4)}
  fightCam(dt){const a=this.me,b=this.foe;if(this.phase==='intro'&&this.film.intro(dt)||this.phase==='end'&&this.film.ko(dt))return;
    if((this.phase==='end'||this.phase==='result')&&this.winner?.st==='pose'){if(this.room?.apron)this.room.apron.visible=true;const w=this.winner.p,t=this.winner.wt,q=Math.sin(t*.35)*.5;const lo=this.loser;const s=lo?Math.sign(lo.p.x-w.x)||1:0;return this.camTo([w.x+Math.sin(q)*3.4-s*.4,1.05,w.z+3.6],[w.x+(this.phase==='result'?.9:s*.35),1.15,w.z],40,dt,3.5)}
    const mx=(a.p.x+b.p.x)/2,mz=(a.p.z+b.p.z)/2,d=Math.hypot(a.p.x-b.p.x,(a.p.z-b.p.z)*1.2),asp=this.cam.aspect;let D=clamp(3.9+d*.72,4.9,10.5)*clamp(1.75/asp,1,1.35);if(this.slowC<.6)D*=.78;this.zo=damp(this.zo||0,this.demo?0:Math.min(8,Math.max(a.combo,b.combo))*.02,3,dt);D*=1-this.zo;
    if(this.demo)D*=1.25;const gg=this.gang;if(this.room.apron)this.room.apron.visible=!!gg.st||mz>1.2;if(gg.cam>.12)return gg.side?this.camTo([1.9,2.3,4.3],[6.6,.95,1.5],46,dt,9):this.camTo([-1.6,2.3,1.2],[-4.9,1.1,-3.9],48,dt,9);this.gk=damp(this.gk||0,gg.on?1:0,2.5,dt);D*=1+this.gk*.3;
    const ax=b.p.x-a.p.x,az=b.p.z-a.p.z;if(Math.abs(ax)>.5)this.side=Math.sign(ax);const yt=this.demo?0:clamp(Math.atan2(-az*(this.side||1),Math.abs(ax)+.4)*.62,-.62,.62)*(1-this.gk*.6);this.cy=this.camSnap?yt:damp(this.cy||0,yt,2.2,dt);
    const hy=Math.max(a.p.y,b.p.y);this.ws=1;const up=this.demo?D*.05:0;this.camTo([clamp(clamp(mx*.92,-5.2+this.gk*1.6,5.2-this.gk*1.6)+(this.demo?Math.sin(this.time*.2)*1.2:0)+Math.sin(this.cy)*D,-7.3,7.3),1.55+D*(.17+this.gk*.3),mz+Math.cos(this.cy)*D],[lerp(mx,clamp(mx*.8,-3.9,3.9),this.gk)-(this.demo?clamp(asp-1,0,1)*D*.3:0),1.02+hy*.35+up,mz-.1],40,dt,7)}
}
const SQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI/2,0,-.2)),_v=V(),_sc=new THREE.Color(0xffa060);
import {Gang} from './gang.js';
import {Anim as AnimC} from './anim.js';import {Fans} from './crowd.js';
document.fonts.load('40px Bangers').catch(()=>{}).then(()=>{window.__g=new Game();document.body.classList.add('ready')});
