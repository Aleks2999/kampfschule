import {clamp,rnd,pick} from './core.js';import {Music} from './music.js';
// Alle Klaenge werden live erzeugt, keine Dateien
class Snd{
  constructor(){this.ok=false;this.mute=false;this.mus=null;this.vol=1}
  init(){if(this.ok){if(this.c.state!=='running')this.c.resume?.().catch?.(()=>{});return}try{const c=this.c=new (window.AudioContext||window.webkitAudioContext)();this.ok=true;
    this.out=c.createGain();this.out.gain.value=this.mute?0:.8;const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=6;k.attack.value=.002;k.release.value=.15;this.out.connect(k);const lg=c.createGain(),lim=c.createWaveShaper(),cv=new Float32Array(1025);lg.gain.value=.5;for(let i=0;i<1025;i++)cv[i]=Math.tanh((i/512-1)*2)*.95;lim.curve=cv;k.connect(lg);lg.connect(lim);lim.connect(c.destination);
    this.sfx=c.createGain();this.sfx.connect(this.out);this.mg=c.createGain();this.mg.gain.value=.42;this.mf=c.createBiquadFilter();this.mf.type='lowpass';this.mf.frequency.value=16000;this.mg.connect(this.mf);this.mf.connect(this.out);
    const n=c.sampleRate*1.5|0,b=this.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    const rl=c.sampleRate*1.6|0,rb=c.createBuffer(2,rl,c.sampleRate);for(let ch=0;ch<2;ch++){const e=rb.getChannelData(ch);for(let i=0;i<rl;i++)e[i]=(Math.random()*2-1)*Math.pow(1-i/rl,3.2)}this.rev=c.createConvolver();this.rev.buffer=rb;const rg=c.createGain();rg.gain.value=.5;this.rev.connect(rg);rg.connect(this.out);
    this.M=new Music(c,this.mg,this.rev);if(this.mw)this.who(...this.mw);
    const ws=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;ws[i]=Math.tanh(x*3)}this.ws=ws;c.resume?.();
  }catch(e){this.ok=false}}
  setMute(m){this.mute=m;if(this.ok)this.out.gain.setTargetAtTime(m?0:.8,this.c.currentTime,.03)}
  env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d)}
  // Ton: f0->f1
  t(f0,f1,d,v=.3,ty='sine',o={}){if(!this.ok)return;const c=this.c,t=c.currentTime+(o.at||0),s=c.createOscillator(),g=c.createGain();s.type=ty;s.frequency.setValueAtTime(Math.max(1,f0),t);s.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d*(o.fd||1));this.env(g,t,o.a||.004,v,d);let n=s;if(o.dist){const w=c.createWaveShaper();w.curve=this.ws;n.connect(w);n=w}if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;n.connect(f);n=f}n.connect(g);g.connect(o.to||this.sfx);if(o.rev)g.connect(this.rev);s.start(t);s.stop(t+d+(o.a||0)+.05)}
  // Rauschen: Filter f0->f1
  n(f0,f1,d,v=.3,ty='bandpass',q=1,o={}){if(!this.ok)return;const c=this.c,t=c.currentTime+(o.at||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;f.type=ty;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);this.env(g,t,o.a||.002,v,d);s.connect(f);f.connect(g);g.connect(o.to||this.sfx);if(o.rev)g.connect(this.rev);s.start(t,Math.random());s.stop(t+d+(o.a||0)+.05)}
  p(name,x=1){if(!this.ok||this.mute)return;const r=rnd(.93,1.07);this['_'+name]?.(r,x)}
  _light(r){this.t(190*r,62,.13,.75,'sine');this.n(2400*r,500,.07,.55,'bandpass',.8);this.n(5200,2500,.03,.3,'highpass',.5);this.t(95*r,50,.1,.4,'triangle')}
  _heavy(r){this.t(150*r,34,.34,1.1,'sine');this.t(240*r,48,.12,.5,'square',{lp:900});this.n(1500*r,160,.2,.85,'lowpass',1);this.n(4200,1300,.06,.5,'bandpass',.7);this.n(600,90,.4,.3,'lowpass',1,{rev:1})}
  _whoosh(r,x){this.n(500*r,2100*r,.13,.16*x,'bandpass',1.4,{a:.05})}
  _bigwhoosh(r){this.n(260,2600*r,.5,.4,'bandpass',1.2,{a:.25,rev:1})}
  _block(r){this.t(420*r,210,.09,.35,'square',{lp:1500});this.n(900*r,300,.1,.5,'bandpass',2);this.t(120,70,.1,.4)}
  _break(r){this.n(3000,300,.35,.7,'bandpass',.8,{rev:1});for(let i=0;i<5;i++)this.t(1800*rnd(.6,1.6),700,.12,.14,'triangle',{at:i*.025})}
  _dodge(r){this.n(900*r,3600*r,.16,.28,'bandpass',2,{a:.04})}
  _perfect(){this.t(880,1760,.25,.2,'triangle',{rev:1});this.t(1320,2640,.3,.14,'sine',{at:.05,rev:1})}
  _step(r,x){this.t(150*r,60,.05,.1*x,'sine');this.n(1200*r,500,.03,.05*x)}
  _throw(r){this.n(700*r,1800,.14,.26,'bandpass',1.5,{a:.03})}
  _paper(r){this.n(3800*r,1800,.09,.45,'bandpass',1.2);this.n(5000,3000,.06,.2,'highpass',.7,{at:.05})}
  _sponge(r){this.n(700*r,200,.16,.7,'lowpass',2);this.t(300*r,120,.12,.35,'sine')}
  _pen(r){this.t(900*r,500,.05,.3,'square',{lp:4000});this._paper(r)}
  _case(r){this._sponge(r);this._clatter(r)}
  _bag(r){this._heavy(r);this.n(2200,800,.12,.3,'bandpass',3,{at:.05})}
  _desk(r){this.t(130*r,60,.16,.6,'triangle');this.n(700*r,200,.14,.55,'bandpass',1.4);for(const k of[1,2.31,3.7])this.t(330*k*r,300*k*r,.25/k,.13,'square',{lp:3000,rev:1})}
  _clatter(r){for(let i=0;i<3;i++){this.n(1100*rnd(.7,1.4),400,.07,.4/(i+1),'bandpass',2,{at:i*.07});this.t(420*rnd(.8,1.4),360,.09,.12/(i+1),'square',{at:i*.07,lp:2500})}}
  _fall(r){this.t(100*r,36,.3,.9);this.n(500,100,.25,.6,'lowpass')}
  _ready(){[523,659,784,1047].forEach((f,i)=>this.t(f,f,.22,.2,'sawtooth',{at:i*.06,lp:3200,rev:1}))}
  _ui(r){this.t(660*r,880,.07,.16,'triangle')}
  _uigo(){this.t(440,880,.1,.2,'square',{lp:2400});this.t(880,1320,.16,.2,'triangle',{at:.07,rev:1})}
  _bell(){for(let i=0;i<16;i++)for(const f of[1870,2410,3120])this.t(f,f*.995,.09,.07,'square',{at:i*.055,rev:1})}
  _ko(){this._heavy(1);this.t(700,70,1.0,.35,'sawtooth',{lp:1800,rev:1});this.n(3000,100,1.1,.35,'lowpass',1,{rev:1})}
  _win(){[[0,523],[.13,659],[.26,784],[.39,1047],[.62,880],[.75,1047]].forEach(([a,f])=>{this.t(f,f,.3,.2,'sawtooth',{at:a,lp:2800,rev:1});this.t(f/2,f/2,.3,.18,'square',{at:a,lp:1200})})}
  _lose(){[[0,392],[.25,370],[.5,349],[.75,262]].forEach(([a,f],i)=>this.t(f,f*(i===3?.94:.985),i===3?.9:.26,.24,'sawtooth',{at:a,lp:1400,rev:1}))}
  _foot(r,x){this.t(110*r,45,.12,.8*x,'sine',{rev:1});this.n(1700*r,600,.04,.4*x,'bandpass',2,{rev:1})}
  _knob(){this.n(2600,1500,.05,.4,'bandpass',5);this.t(900,500,.06,.2,'square',{lp:3000});this.n(1800,2600,.07,.35,'bandpass',6,{at:.14});this.t(300,340,.2,.1,'sawtooth',{at:.1,lp:900})}
  _door(){for(let i=0;i<9;i++)this.t(240+i*16,250+i*17,.05,.12,'sawtooth',{at:i*.045,lp:1400});this.n(400,120,.2,.5,'lowpass',1,{at:.02})}
  _slam(){this.t(120,40,.25,1,'sine',{rev:1});this.n(900,150,.2,.8,'lowpass',1,{rev:1})}
  // Lehrerin "redet": Fantasiesprache
  _talk(r,x){let a=0;for(let i=0;i<(x>1?7:5);i++){const f=pick([310,350,390,430,280])*(x>1?1.25:1),d=rnd(.07,.14);this.t(f,f*rnd(.8,1.25),d,.2*Math.min(x,1.6),'sawtooth',{at:a,lp:x>1?2600:1300,dist:x>1});a+=d+.03}}
  _alarm(){for(const a of[0,.16,.32]){this.t(880,1180,.12,.3,'square',{at:a,lp:3000,rev:1})}}
  _quack(r){this.t(300*r,160,.16,.4,'sawtooth',{lp:1100});}
  _charge(r,x){this.t(70,420*x,1.0,.3,'sawtooth',{lp:1400,a:.5,rev:1});this.n(300,5000,1.0,.28,'bandpass',1.4,{a:.7})}
  _rise(r,x){this.t(110*x,880*x,1.4,.2,'sawtooth',{lp:2200,a:.9,rev:1});this.n(400,7000,1.4,.25,'bandpass',2,{a:1.1})}
  _boom(){this.t(130,24,1.5,1.3,'sine',{rev:1});this.t(75,28,1.0,.8,'triangle',{dist:1,lp:500});this.n(2600,60,1.3,1,'lowpass',.8,{rev:1});this.n(7000,1800,.14,.7,'highpass',.5)}
  _title(r){this.t(90,45,.6,.9,'sine',{rev:1});this.n(1600,200,.4,.55,'bandpass',.8,{rev:1});for(const f of[196,294,392])this.t(f,f,.7,.13,'sawtooth',{lp:2400,rev:1})}
  _slowmo(){this.t(420,60,.7,.32,'sine',{rev:1});this.n(3000,150,.7,.26,'lowpass',1,{rev:1})}
  _zap(r){this.t(1900*r,140,.13,.28,'sawtooth',{lp:5000});this.n(6000,1500,.1,.4,'highpass',1)}
  _bubble(r){this.t(240*r,720*r,.1,.22,'sine')}
  _slosh(r){this.n(260*r,900,.9,.6,'lowpass',3,{a:.35,rev:1});this.n(900,260,.8,.35,'bandpass',2,{at:.3,a:.2})}
  _glass(){for(let i=0;i<7;i++)this.t(rnd(2200,5200),rnd(1800,4000),.16,.1,'triangle',{at:rnd(.08),rev:1});this.n(6000,3000,.12,.4,'highpass')}
  _fire(r){this.n(500,1400*r,.9,.6,'bandpass',.7,{a:.3,rev:1});this.t(80,140,.8,.3,'sawtooth',{lp:300})}
  _scratch(r){this.n(900,3600,.1,.4,'bandpass',6);this.n(3600,700,.14,.4,'bandpass',6,{at:.11})}
  _bass(r,x){this.t(62*x,38*x,.42,1.0,'sine');this.t(124*x,70*x,.2,.35,'square',{lp:420,dist:1})}
  _blip(r,x){this.t(520*x,520*x,.07,.22,'square',{lp:5000});this.t(780*x,780*x,.09,.18,'square',{at:.06,lp:5000})}
  _brush(r){this.n(1400*r,3200*r,.24,.34,'bandpass',1.2,{a:.1,rev:1})}
  _roar(){this.t(150,52,1.3,.6,'sawtooth',{dist:1,lp:900,a:.12,rev:1});this.t(97,40,1.3,.5,'square',{dist:1,lp:600,a:.1});this.n(700,200,1.2,.4,'bandpass',1,{a:.1,rev:1})}
  _crack(r){this.n(1400*r,120,.28,.8,'lowpass',2,{rev:1});this.t(90*r,30,.3,.6,'triangle')}
  _tick(r,x){this.t(1320*x,1320*x,.05,.22,'square',{lp:4200,rev:1})}
  _whisper(r){this.n(1800*r,3200,.35,.28,'bandpass',4,{a:.15,rev:1})}
  _slash(r){this.n(5200*r,900,.14,.5,'bandpass',1.6,{rev:1});this.t(1400*r,300,.1,.16,'triangle')}
  duck(on){if(!this.ok)return;const t=this.c.currentTime;this.mf.frequency.setTargetAtTime(on?240:16000,t,.12);this.mg.gain.setTargetAtTime(on?.18:.42,t,.15)}
  // --- Musik (siehe music.js) ---
  music(n,o){this.want=n;this.wo=o;if(this.ok&&this.M)this.M.play(n,o)}
  who(a,b){this.mw=[a,b];if(this.M){this.M.me=a;this.M.foe=b}}
  // Stimmung: e = Energie 0..1, fin = Entscheidung (Musik geht hoeher)
  mood(e,fin){const M=this.M;if(!M)return;M.E+=(e-M.E)*.05;if(M.mus==='fight'&&fin&&!M.up){M.up=2;M.jump(4)}}
  beat(t){return this.ok&&this.M?.mus&&this.c.state==='running'?this.M.beat:t*2}
  ping(i){if(this.ok&&!this.mute)this.M.ping(i)}
  sting(id){if(this.ok&&!this.mute)this.M.sting(id)}
  tick(){if(!this.ok||this.c.state!=='running')return;const M=this.M;if(M.mus!==(this.want??null))M.play(this.want,this.wo);M.warm();M.tick()}
}
export const snd=new Snd();
