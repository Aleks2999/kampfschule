// Filmreife Musik: alle Instrumente werden einmal berechnet (Klangproben) und dann nur noch abgespielt
import {clamp} from './core.js';
const SR=32000,TAU=Math.PI*2,A=n=>440*Math.pow(2,(n-69)/12);
let sd=7;const N=()=>{sd=(sd*16807)%2147483647;return sd/1073741823.5-1};
const buf=(d,f,st)=>{const n=d*SR|0,o=[new Float32Array(n)];if(st)o.push(new Float32Array(n));o.forEach((b,c)=>f(b,n,c));
  for(const b of o){const e=Math.min(400,n>>2);for(let i=0;i<e;i++)b[n-1-i]*=i/e}let m=.001;for(const b of o)for(const v of b)m=Math.max(m,Math.abs(v));for(const b of o)for(let i=0;i<n;i++)b[i]*=.9/m;return o};
// Filter mit Resonanz
const svf=()=>{let l=0,b=0;const f=(x,c,q=.7)=>{const k=2*Math.sin(Math.PI*Math.min(c,SR*.16)/SR);l+=k*b;const h=x-l-b/q;b+=k*h;f.b=b;f.h=h;return l};return f};
const saws=(b,n,f,det,vib=0)=>{const P=det.map(()=>N()*.5+.5);for(let i=0;i<n;i++){const w=vib?1+Math.sin(i/SR*TAU*5.4)*vib*Math.min(1,i/SR*2.5):1;let s=0;for(let k=0;k<det.length;k++){const q=P[k]+=f*det[k]*w/SR;s+=2*(q-Math.floor(q))-1}b[i]=s/det.length}};
// gezupfte Saite
const pluck=(b,n,f,damp,bright,g=1)=>{const L=SR/f,M=Math.ceil(L)+2,d=new Float32Array(M);let lp=0;for(let i=0;i<M;i++){lp+=(N()-lp)*bright;d[i]=lp}let w=0,pr=0;for(let i=0;i<n;i++){let r=w-L;while(r<0)r+=M;const j=r|0,u=r-j,x=d[j%M]*(1-u)+d[(j+1)%M]*u,y=(x*.5+pr*.5)*damp;pr=x;d[w]=y;b[i]+=y*g;w=(w+1)%M}};
const SPREAD=[[.994,1.0015,1.006,.9975,1.0035],[.9955,.999,1.0055,1.002,.9965]];
const I={
  kick:()=>buf(.34,(b,n)=>{let p=0;for(let i=0;i<n;i++){const t=i/SR;p+=(47+175*Math.exp(-t*38))/SR;b[i]=Math.tanh(Math.sin(p*TAU)*2.1*Math.exp(-t*8.5)+N()*.5*Math.exp(-t*420))}}),
  snare:()=>buf(.34,(b,n,c)=>{const f=svf();for(let i=0;i<n;i++){const t=i/SR,x=N();f(x,1900,.9);b[i]=Math.tanh((f.b*1.5+f.h*.35)*Math.exp(-t*17)*1.5+Math.sin(TAU*(188*t+6*(1-Math.exp(-t*60))))*Math.exp(-t*24)*.9+x*.13*Math.exp(-t*8))}},1),
  clap:()=>buf(.3,(b,n)=>{const f=svf();for(let i=0;i<n;i++){const t=i/SR;let e=0;for(const q of[0,.011,.023,.034])if(t>=q)e=Math.max(e,Math.exp(-(t-q)*(q>.03?19:170)));f(N(),1350,1.6);b[i]=f.b*e}},1),
  hat:()=>buf(.06,(b,n)=>{const f=svf();for(let i=0;i<n;i++){const t=i/SR;f(N()+Math.sign(Math.sin(t*TAU*5217))*.5,4900,.8);b[i]=f.h*Math.exp(-t*75)}}),
  ohat:()=>buf(.32,(b,n)=>{const f=svf();for(let i=0;i<n;i++){const t=i/SR;f(N()+Math.sign(Math.sin(t*TAU*5217))*.5+Math.sign(Math.sin(t*TAU*3911))*.3,4900,.8);b[i]=f.h*Math.exp(-t*11)}}),
  crash:()=>buf(1.9,(b,n)=>{const f=svf();for(let i=0;i<n;i++){const t=i/SR;let x=N();for(const q of[3120,4170,5410,6530])x+=Math.sign(Math.sin(t*TAU*q))*.16;f(x,3100,.7);b[i]=(f.h+f.b*.4)*(Math.exp(-t*2.5)+.6*Math.exp(-t*22))}},1),
  rev:()=>buf(1.6,(b,n)=>{const f=svf();for(let i=0;i<n;i++){const u=i/n;f(N(),900+4000*u*u,1.4);b[i]=(f.b+f.h*.3)*u*u*u}},1),
  boom:()=>buf(1.5,(b,n)=>{const f=svf();let p=0;for(let i=0;i<n;i++){const t=i/SR;p+=(31+85*Math.exp(-t*11))/SR;b[i]=Math.tanh(Math.sin(p*TAU)*2.2*Math.exp(-t*2.9))+f(N(),900*Math.exp(-t*5)+80)*1.3*Math.exp(-t*3.6)}},1),
  tick:()=>buf(.05,(b,n)=>{for(let i=0;i<n;i++){const t=i/SR;b[i]=(Math.sin(t*TAU*2300)+.5*Math.sin(t*TAU*3470))*Math.exp(-t*130)}}),
  tom:m=>buf(.42,(b,n)=>{let p=0;const f0=A(m);for(let i=0;i<n;i++){const t=i/SR;p+=f0*(1+.9*Math.exp(-t*24))/SR;b[i]=Math.tanh(Math.sin(p*TAU)*1.7*Math.exp(-t*8)+N()*.25*Math.exp(-t*60))}}),
  hey:m=>buf(.34,(b,n,c)=>{const F=[svf(),svf(),svf()],s=new Float32Array(n),q=new Float32Array(n);saws(s,n,A(m),[1,1.012,.987,1.5,1.49]);saws(q,n,A(m+12),[1.01,.99,1.02]);for(let i=0;i<n;i++){const t=i/SR,u=clamp(t/.22),x=s[i]*.7+q[i]*.5+N()*.35;F[0](x,530-190*u,5);F[1](x,1650+520*u,7);F[2](x,2650,6);b[i]=(F[0].b+F[1].b*.8+F[2].b*.35)*Math.min(1,t*55)*Math.exp(-Math.max(0,t-.11)*15)}},1),
  bass:m=>buf(.75,(b,n)=>{const f=svf(),a=A(m);saws(b,n,a,[1,1.004]);for(let i=0;i<n;i++){const t=i/SR;b[i]=Math.tanh((f(b[i],190+1700*Math.exp(-t*12),1.1)*1.5+Math.sin(t*TAU*a)*.75)*1.4)*Math.min(1,t*300)*Math.exp(-t*1.6)}}),
  up:m=>buf(.8,(b,n)=>{pluck(b,n,A(m),.995,.16);for(let i=0;i<n;i++)b[i]+=Math.sin(i/SR*TAU*A(m))*.35*Math.exp(-i/SR*4)}),
  // verzerrte Gitarre: Powerchord, offen und abgedaempft
  gtr:m=>buf(1.7,(b,n,c)=>{const k=c?1.0025:.9985;for(const[q,g]of[[0,1],[7,.8],[12,.55]])pluck(b,n,A(m+q)*k,.9985,.55,g);gt(b,n,9)},1),
  pm:m=>buf(.24,(b,n,c)=>{const k=c?1.002:.999;for(const[q,g]of[[0,1],[7,.7]])pluck(b,n,A(m+q)*k,.972,.5,g);gt(b,n,7);for(let i=0;i<n;i++)b[i]*=Math.exp(-i/SR*9)},1),
  lead:m=>buf(1.5,(b,n,c)=>{const f=svf();saws(b,n,A(m),SPREAD[c],.004);for(let i=0;i<n;i++){const t=i/SR;b[i]=f(b[i],1500+4200*Math.exp(-t*3.2),.9)*Math.min(1,t*160)}},1),
  brass:m=>buf(1.5,(b,n,c)=>{const f=svf();saws(b,n,A(m),c?[.998,1.003,1.0005]:[1.002,.997,.9995],.0025);for(let i=0;i<n;i++){const t=i/SR;b[i]=Math.tanh(f(b[i],380+3300*Math.min(1,t*16)*(.45+.55*Math.exp(-t*4)),1)*1.8)*Math.min(1,t*50)}},1),
  str:m=>buf(2.7,(b,n,c)=>{const f=svf();saws(b,n,A(m),SPREAD[c],.003);for(let i=0;i<n;i++){const t=i/SR;b[i]=f(b[i],2300,.7)*Math.min(1,t*7)}},1),
  spic:m=>buf(.26,(b,n,c)=>{const f=svf();saws(b,n,A(m),SPREAD[c].slice(0,3));for(let i=0;i<n;i++){const t=i/SR;b[i]=(f(b[i],3000,.8)+N()*.05*Math.exp(-t*40))*Math.min(1,t*110)*Math.exp(-t*14)}},1),
  plk:m=>buf(.9,(b,n)=>{const a=A(m);for(let i=0;i<n;i++){const t=i/SR;b[i]=Math.sin(t*TAU*a+Math.sin(t*TAU*a*2)*2.4*Math.exp(-t*13))*Math.exp(-t*5)+.25*Math.sin(t*TAU*a*4)*Math.exp(-t*16)}}),
  piz:m=>buf(.5,(b,n)=>{pluck(b,n,A(m),.985,.3);for(let i=0;i<n;i++)b[i]=b[i]*1.4+Math.sin(i/SR*TAU*A(m))*.5*Math.exp(-i/SR*14)})
};
function gt(b,n,g){const f=svf(),h=svf();let m=.001;for(const v of b)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++){h(b[i]/m,110,.8);b[i]=f(Math.tanh(h.h*g+.12),3900,1.15)}}
const DRUM=new Set(['kick','snare','clap','hat','ohat','crash','rev','boom','tick']);
// ---- Melodien: jede Figur hat ihre eigene (Tonleiter-Stufen, - haelt, . Pause) ----
export const MOT={theme:'a---a-b-c-----a-b---a---9-8-----',
  blitz:'8---7-8-a---8---c-b-a-8-a-------',toxi:'5-5-6-5-3---5---8-7-5-6-5-------',kick:'8--8--a-8---5---8--8--b-a-------',bass:'8-----a-8-----c-b---a---8-------',pixel:'8-a-c-f-c-a-8-a-b-9-b-d-c-------',
  tusche:'c-----b-a-----8-9---a---7-------',ollie:'5-8-.-8-a-8-.---5-8-.-b-a-8-----',brocken:'8---8---a---8---6---5---3-------',formel:'8-9-a-c-a-9-8-5-7-8-9-b-9-------',schatten:'c---------b-8---6---------5-----'};
const MI=[0,2,3,5,7,8,10],MA=[0,2,4,5,7,9,11];
const P1=[[0,0],[8,1],[3,1],[10,1]],P2=[[5,0],[8,1],[0,0],[7,1]],P3=[[8,1],[10,1],[0,0],[0,0]],P4=[[0,0],[10,1],[8,1],[7,1]];
const R='................',K4='x...x...x...x...',BB='....x.......x...';
// Abschnitt: b Takte, p Akkorde, k/s/h Schlagzeug, B Bass, g Gitarre (m kurz, X lang), br Blaeser, st Streicher, ar Streicher-Lauf, m Melodie, mi Instrument, he Chor
const SONG={
  menu:{bpm:104,key:45,S:[
    {b:4,p:P1,k:'x..x..x.x..x....',s:BB,h:'x.x.x.x.x.x.x.xo',B:'0..0..7.0..0.5.7',pl:'..x...x...x...x.',st:1},
    {b:8,p:P1,k:'x..x..x.x..x..x.',s:BB,cl:BB,h:'xxx.x.x.xxx.x.xo',B:'0..0..7.0..0.5.7',pl:'..x...x...x...x.',st:1,m:'theme',mi:'lead'},
    {b:4,p:P2,k:'x.....x.x.......',s:BB,h:'x.x.x.x.x.x.x.x.',B:'0...0...0...0.7.',ar:1,st:1,he:'............x...'},
    {b:8,p:P4,k:'x..x..x.x..x..x.',s:BB,cl:BB,h:'xxxxx.xxxxx.x.xo',B:'0.00..7.0..0.5.7',pl:'..x...x...x...x.',g:'X.......X.......',gv:.5,m:'theme',mi:'brass',he:'......x.......x.'}]},
  fight:{bpm:150,key:40,S:[
    {b:3,p:[[0,0],[0,0],[7,1]],intro:1,to:'x..x..x.x..x..xx',B:'0.......0.......',st:1,ar:1,br:'x...............'},
    {b:8,p:P1,k:'x...x...x..x..x.',s:BB,h:'x.x.x.x.x.x.x.xo',B:'0.00.00.0.00.00.',g:'m.mmm.mmX..mm.mm',m:'me',mi:'lead'},
    {b:8,p:P2,k:'x..x....x.x.....',s:BB,cl:BB,h:'xxx.xxx.xxx.xxxo',B:'0.0.0.0.0.0.0.7.',g:'X.....X.X.......',st:1,br:'x.....x.........',m:'foe',mi:'brass'},
    {b:4,p:P3,k:'x.........x.....',s:'........x.......',h:'x.x.x.x.x.x.x.x.',B:'0.......0.......',ar:1,st:1,pl:'x..x..x...x..x..',he:'..............x.'},
    {b:8,p:P4,k:'x...x...x...x.x.',s:BB,cl:BB,h:'xoxoxoxoxoxoxoxo',B:'0000000000000000',g:'X...X...X...X.mm',ar:1,br:'x.......x..x....',m:'theme',mi:'lead',he:'....x.......x...'},
    {b:8,p:P1,k:'x..x..x.x..x..x.',s:BB,h:'xxx.xxx.xxx.xxxo',B:'0..00..00..0.5.7',g:'X..mX..mX..m.mmm',st:1,m:'me',mi:'brass'}]},
  spec:{bpm:120,key:40,S:[
    {b:4,p:[[0,0],[8,1],[10,1],[7,1]],intro:1,to:'x..x..x.x..x..xx',ar:2,st:1,br:'x...............',B:'0.......0.......',m:'me',mi:'brass'},
    {b:8,p:P4,k:K4,s:BB,cl:BB,h:'xoxoxoxoxoxoxoxo',B:'0000000000000000',g:'X...X...X...X.mm',ar:1,br:'x.......x..x....',m:'me',mi:'lead',he:'....x.......x...'}]},
  sneak:{bpm:96,key:45,S:[
    {b:4,p:[[0,0],[0,0],[11,0],[0,0]],ti:'x...x...x...x...',B2:'0...3...5...3.2.',pz:'1---3---5-----4-3---2---1-------'},
    {b:4,p:[[0,0],[8,1],[5,0],[7,1]],ti:'x.x.x.x.x.x.x.x.',B2:'0...7...0...7.5.',pz:'8---7---5---6-5-3---2---1-------',st:1,h:'........x.......'}]},
  chase:{bpm:172,key:40,S:[
    {b:8,p:P4,k:'x.........x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',B:'0.00.00.0.00.00.',ar:1,g:'X.......X.....mm',m:'me',mi:'lead'},
    {b:8,p:P1,k:'x.x.......x..x..',s:'....x..x.x..x...',h:'xxxxxxxxxxxxxxxx',B:'0070030700700530',ar:1,br:'x.....x...x.....',he:'............x...',m:'theme',mi:'brass'}]},
  yard:{bpm:118,key:48,maj:1,S:[
    {b:8,p:[[0,1],[5,1],[7,1],[0,1]],k:K4,s:BB,cl:BB,h:'..o...o...o...o.',B:'0...7...0...7.5.',pl:'..x..x....x..x..',st:1,m:'me',mi:'plk'},
    {b:8,p:[[9,0],[5,1],[0,1],[7,1]],k:K4,s:BB,cl:BB,h:'x.o.x.o.x.o.x.o.',B:'0..0..7.0..0..7.',pl:'..x..x....x..x..',st:1,m:'me',mi:'brass',he:'............x...'}]},
  win:{bpm:132,key:43,maj:1,S:[
    {b:4,p:[[0,1],[5,1],[9,0],[7,1]],fan:1,k:'x...x...x...x...',s:'....x.......x.xx',cl:BB,h:'x.x.x.x.x.x.x.x.',B:'0..0..0.0..0..0.',g:'X.......X.......',st:1,br:'x.....x.........',m:'me',mi:'brass',he:'....x.......x...'},
    {b:8,p:[[0,1],[7,1],[9,0],[5,1]],k:'x..x..x.x..x....',s:BB,h:'x.x.x.x.x.x.x.xo',B:'0..0..7.0..0..7.',pl:'..x...x...x...x.',st:1,m:'me',mi:'plk'}]},
  lose:{bpm:76,key:45,S:[
    {b:4,p:[[0,0],[8,1],[5,0],[7,1]],B2:'0.......7.......',st:1,m:'me',mi:'plk'},{b:4,p:P1,B2:'0.......7...0...',k:'x.........x.....',s:'........x.......',h:'x...x...x...x...',st:1,m:'theme',mi:'plk'}]}
};
export class Music{
  constructor(c,out,rev){this.c=c;this.q={};this.mus=null;this.me='blitz';this.foe='toxi';this.E=.5;this.up=0;this.keep={};
    const G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};this.f=c.createBiquadFilter();this.f.type='lowpass';this.f.frequency.value=15500;const ls=c.createBiquadFilter(),hs=c.createBiquadFilter();ls.type='lowshelf';ls.frequency.value=150;ls.gain.value=-5;hs.type='peaking';hs.frequency.value=1900;hs.Q.value=.5;hs.gain.value=5;this.f.connect(ls);ls.connect(hs);hs.connect(out);if(rev){const s=G(.17,rev);this.f.connect(s)}
    this.all=G(1,this.f);this.dr=G(.9,this.all);this.m=G(1,this.all);
    // Echo fuer die Melodie
    this.ec=G(.24,this.m);const d=this.dl=c.createDelay(1.2),fb=G(.34,d);d.delayTime.value=.3;this.es=G(1,d);d.connect(fb);d.connect(this.ec);
    this.todo=[];for(const k in I)if(DRUM.has(k))this.todo.push([k,0]);for(const k of['bass','pm','gtr'])for(let n=36;n<=52;n+=4)this.todo.push([k,n]);for(const k of['lead','brass'])for(let n=60;n<=84;n+=4)this.todo.push([k,n]);for(let n=52;n<=72;n+=4)this.todo.push(['str',n]);for(let n=60;n<=80;n+=4)this.todo.push(['spic',n],['plk',n])}
  // eine Probe pro Bild vorberechnen, damit nichts ruckelt
  warm(){const t=this.todo.shift();if(t)this.smp(...t)}
  smp(k,n){const id=k+n;if(this.q[id])return this.q[id];const d=I[k](n),b=this.c.createBuffer(d.length,d[0].length,SR);d.forEach((x,i)=>b.copyToChannel(x,i));return this.q[id]=b}
  // Ton spielen: at = Zeit, d = Laenge, v = Lautstaerke, p = links/rechts
  n(k,n,at,d=0,v=.3,p=0,ec=0){const c=this.c,s=c.createBufferSource(),g=c.createGain(),dr=DRUM.has(k)||k==='tom';let b=0;if(!DRUM.has(k)){b=Math.round(n/4)*4;s.playbackRate.value=Math.pow(2,(n-b)/12)}s.buffer=this.smp(k,b);g.gain.setValueAtTime(v,at);if(d){g.gain.setValueAtTime(v,at+d);g.gain.setTargetAtTime(0,at+d,.035)}
    let o=g;s.connect(g);if(p&&c.createStereoPanner){o=c.createStereoPanner();o.pan.value=p;g.connect(o)}o.connect(dr?this.dr:this.m);if(ec)o.connect(this.es);s.start(at);if(d)s.stop(at+d+.25)}
  play(n,o={}){if(this.mus===n&&!o.re)return;if(this.mus==='fight')this.keep.fight=1;this.mus=n;this.sec=o.sec||0;this.bar=0;this.st=0;this.nt=0;this.beats=0;this.hit=0;this.up=0;const S=SONG[n];if(!S)return;this.bpm=o.bpm||S.bpm;this.bars0=o.bars||0;this.gap=o.gap||0;this.dl.delayTime.value=Math.min(1.1,60/this.bpm*.75)}
  // Uebergang: sofort in den naechsten Teil springen
  jump(sec){this.sec=sec;this.bar=this.st=0;this.nt=0}
  get beat(){const t=this.c.currentTime;return this.mus&&this.nt?this.beats-(this.nt-t)*this.bpm/60:0}
  tick(ahead=.18,now=this.c.currentTime){const S=SONG[this.mus];if(!S)return;if(!this.nt||this.nt<now-.25)this.nt=now+.03;const sp=15/this.bpm;
    while(this.nt<now+ahead){const X=S.S[this.sec%S.S.length],bars=this.sec===0&&this.bars0||X.b;this.step(S,X,bars,this.nt,sp);this.nt+=sp;this.beats+=.25;if(++this.st>15){this.st=0;if(++this.bar>=bars){this.bar=0;if(this.sec===0&&this.gap)this.nt+=this.gap;this.sec++;if(this.sec>=S.S.length)this.sec=S.S[0].intro||S.S[0].fan?1:0}}}}
  step(S,X,bars,at,sp){const i=this.st,bar=this.bar,E=this.E,key=S.key+this.up,c=X.p[bar%X.p.length],rt=key+c[0],lo=rt>46?rt-12:rt,sc=S.maj?MA:MI,tr=c[1]?[0,4,7]:[0,3,7],last=bar===bars-1,hm=.94+Math.random()*.12,x=(p,ch='x')=>p&&p[i]===ch;
    const T=(k,n,d,v,p,e)=>this.n(k,n,at,d,v,p,e);
    // Anfang und Ende eines Teils: Becken, Wucht, Anlauf
    if(i===0&&bar===0&&(X.k||X.to)){T('crash',0,0,.3);T('boom',0,0,X.fan||X.intro||E>.6?.42:.22)}
    if(last&&i===Math.max(0,16-Math.round(1.6/sp/1))||last&&i===0&&1.6/sp>16)T('rev',0,0,.32);
    const fill=last&&i>=8&&X.k&&bars>3;
    if(fill){if(!(i&1)||i>11)T('tom',[52,52,48,48,45,45,40,40][i-8],0,.5+(i-8)*.03,(i-12)*.1);if(i===8||i===12)T('kick',0,0,.8)}
    else{if(x(X.k)){T('kick',0,0,.68);const g=this.m.gain;g.setValueAtTime(.56,at);g.linearRampToValueAtTime(1,at+Math.min(.2,sp*2.2))}if(x(X.s))T('snare',0,0,.58*hm);if(x(X.cl)&&E>.35)T('clap',0,0,.34*hm)}
    const h=X.h?.[i];if(h&&h!=='.'&&(E>.4||!(i&1)))T(h==='o'&&E>.45?'ohat':'hat',0,0,(i%4===2?.2:i&1?.1:.15)*hm,.22);
    if(x(X.to)){const u=bar/bars;T('tom',i&3?45:40,0,.5+.3*u,i%3*.25-.25);if(!(i&7))T('boom',0,0,.35)}if(X.intro&&last&&i>7)T('snare',0,0,.12+(i-8)*.05);
    if(x(X.ti))T('tick',0,0,.16,i&4?.3:-.3);
    const b=X.B?.[i];if(b&&b!=='.')T('bass',lo+ +b-(lo>43?12:0),sp*(X.B[i+1]==='.'?1.7:.85),.34);const b2=X.B2?.[i];if(b2&&b2!=='.')T('up',lo+ +b2,sp*3.6,.5);
    const g=X.g?.[i];if(g&&g!=='.'){const v=(X.gv||1)*(g==='X'?.34:.3)*(E>.3?1:.6);if(g==='X'){let n=1;while(i+n<16&&X.g[i+n]==='.')n++;T('gtr',lo,sp*n*.94,v)}else T('pm',lo,0,v)}
    const V=q=>{let n=rt+q;while(n<key+12)n+=12;while(n>key+24)n-=12;return n}; // enge Lage
    if(X.st&&i===0)for(let j=0;j<3;j++)T('str',V(tr[j]),sp*15.6,.17+(X.intro?.06:0),(j-1)*.4);
    if(X.ar&&(X.ar>1||E>.35||X.intro)){const q=[0,2,1,2,3,2,1,2][i%8],n=V(tr[0])+(q===3?12:tr[q])+(X.ar>1?bar*2%5:0);T('spic',n,0,(i%4?.22:.3)*(X.intro?.7+bar*.2:1),i&1?.35:-.35)}
    if(x(X.br)){for(let j=0;j<3;j++)T('brass',V(tr[j]),sp*(X.intro?7:2.6),.2,(j-1)*.3);T('brass',lo+12,sp*(X.intro?7:2.6),.17)}
    if(x(X.pl))for(let j=0;j<3;j++)T('plk',V(tr[j])+(j?0:12),sp*1.5,.12,(j-1)*.45);
    if(x(X.he)&&(E>.5||this.mus!=='fight')){T('hey',52+this.up%12,0,.2,-.35);T('hey',57,0,.17,.35)}
    // Melodie: auf betonten Zeiten immer ein Ton aus dem Akkord
    const mel=(str,k,v,oct)=>{const j=(bar%2)*16+i,ch=str[j];if(ch==='-'||ch==='.'||!ch)return;let n=1;while(j+n<32&&str[j+n]==='-')n++;let d=parseInt(ch,16)-1,q=sc[d%7]+12*(d/7|0);if(i%8===0){let bs=q,bd=9;for(const t of tr)for(let o=-1;o<4;o++){const y=c[0]+t+o*12,e=Math.abs(y-q);if(e<bd){bd=e;bs=y}}q=bs}
      let m=key+oct+q;while(m>86)m-=12;T(k,m,Math.min(1.35,sp*n*.92),v,0,1);if(k==='lead'&&E>.7)T('brass',m-12,Math.min(1.35,sp*n*.92),v*.5,.25)};
    if(X.m){const id=X.m==='me'?this.me:X.m==='foe'?this.foe:X.m;mel(MOT[id]||MOT.theme,X.mi,{lead:.36,brass:.38,plk:.36}[X.mi],X.mi==='plk'?12:S.key>43?12:24)}
    if(X.pz)mel(X.pz,'piz',.42,12)}
  // kleine Toene zu Treffern, passend zur Tonart
  ping(i){if(!this.mus)return;const S=SONG[this.mus];if(!S)return;const q=[0,3,5,7,10,12,15,17,19,22][Math.min(9,i)];this.n('plk',S.key+this.up+36+q,this.c.currentTime,.2,.13,0,1)}
  // Auftritts-Klang einer Figur: Blaeser-Schlag mit ihren ersten Toenen
  sting(id,at=this.c.currentTime){const s=MOT[id];if(!s)return;const ds=[...s].filter(c=>!'-.'.includes(c)).slice(0,4);ds.forEach((c,j)=>{const d=parseInt(c,16)-1;this.n('brass',64+this.up+MI[d%7]+12*(d/7|0)-(d>9?12:0),at+j*.1,j===3?.7:.09,.26,0,1)})}
}
