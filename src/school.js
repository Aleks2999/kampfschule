// Die ganze Schule: Raster-Karte mit Gaengen, Raeumen, Tueren, Fenstern, Innenhof und Ausgaengen
import {THREE,V,GeoB,P,M,toon,ink,canvasTex,rnd,pick,clamp,lerp,damp,ss,angDiff,PI} from './core.js';
import {texPlane} from './world.js';import {Crowd,Planes} from './crowd.js';import {snd} from './audio.js';
import {Bodies,Loot} from './phys.js';
// Die Schule ist endlos: 4 verschiedene Trakte, die sich nach allen Seiten immer weiter fortsetzen
export const CS=1.5,MW=66,MH=44,SX=2,SZ=2,GW=MW*SX,GH=MH*SZ,PX=GW*CS,PZ=GH*CS;
const mod=(a,n)=>((a%n)+n)%n;
export const wx=c=>(c-32.5)*CS,wz=c=>(c-21.5)*CS,cx=x=>Math.round(x/CS+32.5),cz=z=>Math.round(z/CS+21.5);
// naechstes Abbild eines Punktes, von p aus gesehen
export const nx=(x,p)=>x+Math.round((p-x)/PX)*PX,nz=(z,p)=>z+Math.round((p-z)/PZ)*PZ;
const WALL=0,FL=1,DOOR=2,WIN=3,OUT=4,GATE=5,H=1.5,id=(x,z)=>mod(z,GH)*GW+mod(x,GW);
const b_=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const SLOT=[[8,19,21,26],[8,9,21,17],[8,28,21,34],[28,9,42,18],[28,25,42,34],[49,9,57,18],[49,25,57,34]];
const C1=['#f6c48c','#f0b77c'],C2=['#f7d79a','#f2cb86'],C3=['#cfe6c0','#c2dcb2'],C4=['#cfdcf2','#c2d0ea'],GRN=['#7fcf57','#76c44f'],ARTC=['#e9dcf7','#dccdf0'],ME=['#ffe7b8','#ffdca0'],GY=['#e9a04e','#e39745'],LI=['#a7d3c4','#9ac8b8'];
const SEC=[
 {w:[0x3fae97,0xffe0a0],f:['#bfe3ee','#e9f7fb'],r:[['class','8A',C1],['court','INNENHOF',GRN],['art','KUNST',ARTC],['mensa','MENSA',ME],['gym','TURNHALLE',GY],['lib','BÜCHEREI',LI],['class','7B',C2]]},
 {w:[0x8a6bd1,0xffd9e8],f:['#dccdf4','#f5eefc'],r:[['art','WERKEN',ME],['class','6C',C4],['class','9A',C1],['court','ATRIUM',GRN],['class','10B',C3],['class','5D',C2],['lib','LESERAUM',ARTC]]},
 {w:[0x3f86d6,0xe4f0ff],f:['#bcd4ee','#ecf4fb'],r:[['class','9C',C3],['art','KUNST 2',ARTC],['class','5A',C2],['gym','SPORTHALLE',GY],['mensa','CAFETERIA',LI],['class','CHEMIE',C4],['class','6A',C1]]},
 {w:[0xe07a3a,0xfff0c0],f:['#f4dcb8','#fdf4e4'],r:[['class','10A',C4],['court','GARTEN',GRN],['class','7D',C2],['class','AULA',C1],['court','SCHULHOF',GRN],['lib','MEDIATHEK',ME],['class','PHYSIK',C3]]}];
const each=(L)=>SEC.flatMap((_,s)=>L.map(q=>[q[0]+(s%SX)*MW,q[1]+(s/SX|0)*MH,...q.slice(2)]));
export const ROOMS=SEC.flatMap((S,s)=>S.r.map(([k,n,c],i)=>{const q=SLOT[i],X=(s%SX)*MW,Z=(s/SX|0)*MH;return{k,n,c,s,x:q[0]+X,z:q[1]+Z,X:q[2]+X,Z:q[3]+Z}}));
const DOORS=each([[22,23,0],[7,21,0],[14,8,1],[22,12,0],[7,12,0],[12,27,1],[22,31,0],[16,35,1],[27,13,0],[43,13,0],[34,19,1],[34,24,1],[27,30,0],[31,35,1],[43,28,0],[48,11,0],[53,19,1],[52,24,1],[48,30,0],[58,32,0]]),WINS=each([[10,18],[11,18],[14,18],[15,18],[18,18],[19,18],[7,30],[7,31],[30,8],[31,8],[39,8],[40,8],[58,13],[58,14],[51,35],[52,35],[55,35],[56,35],[18,27],[19,27]]),WAY=each([[24,6],[45,6],[24,21],[45,21],[24,37],[45,37],[5,20],[60,20],[35,21],[14,13],[35,13],[35,30],[53,13],[12,37],[14,31],[53,29]]);
const GDEF=SEC.flatMap((_,s)=>[{n:'HINTERHOF',x:55,z:3,h:1,ox:0,oz:-1},{n:'SPORTPLATZ',x:63,z:9,h:0,ox:1,oz:0},{n:'HAUPTTOR',x:53,z:40,h:1,ox:0,oz:1},{n:'FAHRRÄDER',x:2,z:37,h:0,ox:-1,oz:0}].map(e=>({...e,x:e.x+(s%SX)*MW,z:e.z+(s/SX|0)*MH})));
// Bauteile landen im passenden Stueck der Karte, damit nur die Naehe gezeichnet wird
const KW=33,KH=22,KX=GW/KW,KZ=GH/KH;
class Split{constructor(){this.b=Array.from({length:KX*KZ},()=>new GeoB())}
  add(g,c,m){const e=m.elements,x=mod(Math.floor(cx(e[12])),GW),z=mod(Math.floor(cz(e[14])),GH);this.b[(z/KH|0)*KX+(x/KW|0)].add(g,c,m);return this}}
export class School{
  constructor(){const g=this.g=new THREE.Group();g.visible=false;const T=this.T=new Uint8Array(GW*GH),K=this.K=new Uint8Array(GW*GH),R=(x,z,X,Z,t)=>{for(let j=z;j<=Z;j++)for(let i=x;i<=X;i++)T[id(i,j)]=t};
    SEC.forEach((_,s)=>{const a=(s%SX)*MW,b=(s/SX|0)*MH,Q=(x,z,X,Z,t)=>R(x+a,z+b,X+a,Z+b,t);Q(0,0,MW-1,MH-1,OUT);Q(2,3,63,40,WALL);for(const q of[[3,4,62,7],[3,36,62,39],[3,4,6,39],[59,4,62,39],[23,4,26,39],[44,4,47,39],[27,20,43,23],[48,20,58,23]])Q(...q,FL)});
    for(const r of ROOMS)R(r.x,r.z,r.X,r.Z,FL);for(const[x,z,h]of DOORS){T[id(x,z)]=DOOR;T[id(x+h,z+1-h)]=DOOR}for(const[x,z]of WINS)T[id(x,z)]=WIN;const GT=this.gates=GDEF.map(e=>({...e}));for(const e of GT){T[id(e.x,e.z)]=GATE;T[id(e.x+e.h,e.z+1-e.h)]=GATE}
    // Verbindungsgaenge von Trakt zu Trakt
    SEC.forEach((_,s)=>{const a=(s%SX)*MW,b=(s/SX|0)*MH;for(const[z,Z]of[[5,6],[20,22],[33,34]]){R(a+64,b+z-1,a+67,b+z-1,WALL);R(a+64,b+Z+1,a+67,b+Z+1,WALL);R(a+63,b+z,a+68,b+Z,FL)}for(const[x,X]of[[11,12],[24,25],[45,46]]){R(a+x-1,b+41,a+x-1,b+46,WALL);R(a+X+1,b+41,a+X+1,b+46,WALL);R(a+x,b+40,a+X,b+47,FL)}});
    for(let i=0;i<T.length;i++)K[i]=T[i]===FL?1:0;for(const r of ROOMS)for(let z=r.z;z<=r.Z;z++)for(let x=r.x;x<=r.X;x++)K[id(x,z)]=2;
    this.S=[];this.C=Array.from({length:GW*GH},()=>[]);this.B=new Uint8Array(GW*GH);this.pults=[];this.founts=[];
    this.bod=new Bodies(g,{desk:40,chair:60,long:8,art:10},o=>this.push(o.pos,.3,{y:o.pos.y}));this.loot=new Loot(g,34,i=>this.push(i.p,.12,{y:i.p.y}));
    const w=new Split(),f=new Split();this.fl=this.floor(g);this.walls(w);this.fill(f);
    // Glas
    const gl=new Split();for(const[x,z]of WINS){const h=this.hor(x,z);gl.add(P.plane(CS,.75),0xffffff,M(wx(x),1.05,wz(z),0,h?0:90,0))}const gm=new THREE.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false});
    this.ch=w.b.map((q,i)=>{const G=new THREE.Group();G.add(q.mesh({ink:.9,rimA:0}));if(f.b[i].cnt)G.add(f.b[i].mesh({ink:.85,rimA:.05}));if(gl.b[i].cnt)G.add(new THREE.Mesh(gl.b[i].build(),gm));g.add(G);return{g:G,x:wx((i%KX)*KW+KW/2-.5),z:wz((i/KX|0)*KH+KH/2-.5)}});
    this.doors();this.gateM();this.things();
    this.F=WAY.map(([x,z])=>this.field(x,z));this.GF=GT.map(e=>this.field(e.x-e.ox,e.z-e.oz,true));
    this.cr=new Crowd(g,46);this.pl=new Planes(g,24);this.mini=this.map2d();
    // Pfeil am Boden
    const sh=new THREE.Shape();sh.moveTo(0,.5);sh.lineTo(.34,0);sh.lineTo(.13,.06);sh.lineTo(.13,-.3);sh.lineTo(-.13,-.3);sh.lineTo(-.13,.06);sh.lineTo(-.34,0);sh.closePath();this.arrow=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:new THREE.Color(.02,.62,.16),transparent:true,opacity:1,depthWrite:false,side:THREE.DoubleSide}));this.arrow.renderOrder=4;{const o=new THREE.Shape(),q=[[0,.64],[.5,-.08],[.21,-.03],[.21,-.38],[-.21,-.38],[-.21,-.03],[-.5,-.08]];q.forEach((v,i)=>i?o.lineTo(v[0],v[1]):o.moveTo(v[0],v[1]));o.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(o),new THREE.MeshBasicMaterial({color:0x101522,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.position.z=-.01;m.renderOrder=3;this.arrow.add(m)}g.add(this.arrow);
    this.tc=new Int16Array(GW*GH);this.bod.wrap=o=>{const m=this.mp;if(!m)return;const dx=o.pos.x-m.x,dz=o.pos.z-m.z;if(o.state!=='stand'&&Math.hypot(nx(o.pos.x,m.x)-m.x,nz(o.pos.z,m.z)-m.z)>46){this.bod.home(o,nx(o.home.x,m.x)-o.home.x,nz(o.home.z,m.z)-o.home.z);return}if(Math.abs(dx)>PX/2)o.pos.x=nx(o.pos.x,m.x);if(Math.abs(dz)>PZ/2)o.pos.z=nz(o.pos.z,m.z)};
    this.loot.wrap=i=>{const m=this.mp;if(!m||i.st==='hand'||i.st==='desk')return;i.p.x=nx(i.p.x,m.x);i.p.z=nz(i.p.z,m.z);if(Math.hypot(i.p.x-m.x,i.p.z-m.z)>46){if(i.h){i.st='desk';i.b=i.h.b;i.ox=i.h.ox;i.oz=i.h.oz}else i.st='gone'}}}
  // alles an die naechste Stelle beim Spieler ruecken
  follow(p,L){this.mp=p;for(const c of this.ch){const x=nx(c.x,p.x),z=nz(c.z,p.z);c.g.position.set(x-c.x,0,z-c.z);c.g.visible=Math.abs(x-p.x)<KW*CS/2+19&&z-p.z<KH*CS/2+9&&z-p.z>-KH*CS/2-25}
    for(const c of this.fl){const x=nx(c.x,p.x),z=nz(c.z,p.z);c.m.position.set(x,0,z);c.m.visible=Math.abs(x-p.x)<MW*CS/2+19&&Math.abs(z-p.z)<MH*CS/2+25}this.gr.position.set(p.x,-.05,p.z);
    for(const e of this.gates){e.p.x=nx(e.p.x,p.x);e.p.z=nz(e.p.z,p.z);e.g.position.copy(e.p);e.g.visible=Math.abs(e.p.x-p.x)<22&&Math.abs(e.p.z-p.z)<26}
    for(const a of L){const x=nx(a.p.x,p.x)-a.p.x,z=nz(a.p.z,p.z)-a.p.z;if(x||z){a.p.x+=x;a.p.z+=z;if(a.lp){a.lp.x+=x;a.lp.z+=z}if(a.look?.x!==undefined){a.look.x+=x;a.look.z+=z}}}}
  // freier Platz in einem Ring um p; cor: nur im Gang
  spot(p,a,b,cor){for(let i=0;i<60;i++){const w=rnd(PI*2),r=rnd(a,b),x=cx(p.x+Math.cos(w)*r),z=cz(p.z+Math.sin(w)*r),c=id(x,z);if(!this.K[c]||cor&&this.K[c]!==1||this.B[c])continue;return{x:wx(x),z:wz(z)}}return null}
  way(p,mx=46){const c=this.cell(p);for(let i=0;i<50;i++){const f=rnd(this.F.length)|0,d=this.F[f][c];if(d>4&&d<mx)return f}return rnd(this.F.length)|0}
  seatOk(s){return s.b.state==='stand'&&(!s.c||s.c.state==='stand')}
  rightSeat(s,T){for(const o of[s.b,s.c])if(o&&o.state!=='stand'&&o.state!=='lift')this.bod.right(o,nx(o.home.x,o.pos.x),nz(o.home.z,o.pos.z),o.hq,T)}
  t(x,z){return this.T[id(x,z)]}
  solidT(x,z){const t=this.t(x,z);return t===WALL||t===WIN||t===DOOR||t===GATE}
  hor(x,z){return this.solidT(x-1,z)&&this.solidT(x+1,z)}
  box(x0,z0,x1,z1,o={}){const s={x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1),...o};s.mx=(s.x0+s.x1)/2;s.mz=(s.z0+s.z1)/2;this.S.push(s);for(let j=cz(s.z0-.45);j<=cz(s.z1+.45);j++)for(let i=cx(s.x0-.45);i<=cx(s.x1+.45);i++)this.C[id(i,j)].push(s);return s}
  walls(b){let pal;const seg=(x0,z0,x1,z1)=>{const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;this.box(x0,z0,x1,z1,{wall:1});b.add(b_(w+.04,.5,d+.04),pal[0],M(x,.25,z)).add(b_(w,H-.5,d),pal[1],M(x,(H+.5)/2,z)).add(b_(w+.12,.12,d+.12),0xffffff,M(x,H+.06,z)).add(b_(w+.08,.06,d+.08),0xffffff,M(x,.52,z))};
    const op=t=>t===DOOR||t===WIN||t===GATE,A=.22;
    for(const hz of[1,0])for(let j=0;j<(hz?GH:GW);j++){let s=-1;const L=hz?GW:GH,Q=hz?KW:KH,q=i=>hz?this.t(i,j):this.t(j,i),is=i=>q(i)===WALL&&(q(i-1)===WALL||op(q(i-1))||q(i+1)===WALL||op(q(i+1)));
      for(let i=0;i<=L;i++){const on=i<L&&is(i);if(s>=0&&(!on||i%Q===0)){const e=i-1,c=hz?wx:wz,a=op(q(s-1))||is(s-1)?c(s)-CS/2:c(s)-A,d=op(q(e+1))||is(e+1)?c(e)+CS/2:c(e)+A;if(d-a>.5){const o=hz?wz(j):wx(j),m=hz?[(s+e)>>1,j]:[j,(s+e)>>1];pal=SEC[(m[1]/MH|0)*SX+(m[0]/MW|0)].w;hz?seg(a,o-A,d,o+A):seg(o-A,a,o+A,d)}s=-1}if(on&&s<0)s=i}}
    for(const[x,z]of WINS){const h=this.hor(x,z),X=wx(x),Z=wz(z),w=h?CS:.4,d=h?.4:CS;this.box(X-w/2,Z-d/2,X+w/2,Z+d/2,{win:1,h,X,Z});b.add(b_(w,.6,d),0x3fae97,M(X,.3,Z)).add(b_(w+(h?0:.16),.08,d+(h?.16:0)),0xffffff,M(X,.64,Z)).add(b_(h?CS:.16,.08,h?.16:CS),0xffffff,M(X,1.46,Z));for(const s of[-1,1])b.add(b_(.1,.85,.1),0xffffff,M(X+(h?s*CS/2:0),1.05,Z+(h?0:s*CS/2)))}
    for(const[x,z,h]of DOORS){const X=wx(x)+h*CS/2,Z=wz(z)+(1-h)*CS/2;for(const s of[-1,1])b.add(b_(h?.16:.56,1.75,h?.56:.16),0xb9713a,M(X+h*s*(CS-.02),.88,Z+(1-h)*s*(CS-.02)))}}
  floor(g){const K=22,o=new THREE.Mesh(P.plane(160,120),toon({rimA:0,map:canvasTex(8,8,(c)=>{c.fillStyle='#86c94a';c.fillRect(0,0,8,8)})}));o.rotation.x=-PI/2;this.gr=o;g.add(o);return SEC.map((S,si)=>{const OX=(si%SX)*MW,OZ=(si/SX|0)*MH,tx=canvasTex(MW*K,MH*K,(c,w,h)=>{const cell=(x,z,a)=>{c.fillStyle=a;c.fillRect(x*K,z*K,K+.5,K+.5)};
      for(let z=0;z<MH;z++)for(let x=0;x<MW;x++){const t=this.T[id(x+OX,z+OZ)];if(t===OUT)cell(x,z,(x+z)&1?'#a9b4c6':'#a2adc0');else for(let a=0;a<2;a++)for(let b=0;b<2;b++){c.fillStyle=(a+b)&1?S.f[0]:S.f[1];c.fillRect((x+a/2)*K,(z+b/2)*K,K/2+.5,K/2+.5)}}
      // Laufstreifen in den Gaengen
      c.strokeStyle='#ffd21e';c.lineWidth=5;c.setLineDash([22,16]);for(const[x,z,X,Z]of[[3,6,63,6],[3,38,63,38],[5,4,5,40],[61,4,61,40],[25,4,25,40],[46,4,46,40],[27,22,59,22]]){c.beginPath();c.moveTo(x*K,z*K);c.lineTo(X*K,Z*K);c.stroke()}c.setLineDash([]);
      for(const R of ROOMS){if(R.s!==si)continue;const r={...R,x:R.x-OX,X:R.X-OX,z:R.z-OZ,Z:R.Z-OZ},x=r.x*K-K/2,z=r.z*K-K/2,W=(r.X-r.x+2)*K,Hh=(r.Z-r.z+2)*K;for(let j=r.z-1;j<=r.Z+1;j++)for(let i=r.x-1;i<=r.X+1;i++){c.save();c.beginPath();c.rect(x,z,W,Hh);c.clip();cell(i,j,r.c[(i+j)&1]);c.restore()}
        if(r.k==='gym'){c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(x+K*1.4,z+K*1.4,W-K*2.8,Hh-K*2.8);c.beginPath();c.arc(x+W/2,z+Hh/2,K*1.7,0,7);c.moveTo(x+W/2,z+K*1.4);c.lineTo(x+W/2,z+Hh-K*1.4);c.stroke();c.strokeStyle='#2e7ff0';for(const s of[0,1]){c.beginPath();c.arc(s?x+W-K*1.4:x+K*1.4,z+Hh/2,K*2.6,s?PI/2:-PI/2,s?PI*1.5:PI/2);c.stroke()}}
        if(r.k==='court'){c.fillStyle='#e8d6ae';c.fillRect(x,z+Hh/2-K*.9,W,K*1.8);c.fillRect(x+W/2-K*.9,z,K*1.8,Hh);c.beginPath();c.arc(x+W/2,z+Hh/2,K*2.5,0,7);c.fill();c.fillStyle='#5fb13f';for(let i=0;i<160;i++)c.fillRect(x+rnd(W),z+rnd(Hh),3,7)}
        if(r.k==='art')for(let i=0;i<26;i++){c.fillStyle=pick(['#ff5a4a','#2e9bf0','#ffc62e','#3ecf7a','#b06cf0']);c.beginPath();c.arc(x+rnd(W),z+rnd(Hh),rnd(3,11),0,7);c.fill()}
        c.save();c.globalAlpha=.5;c.fillStyle='#2b2450';c.font=`${K*1.5}px Bangers,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(r.n,x+W/2,z+Hh-K*1.1);c.restore()}
      c.fillStyle='#ffffffcc';c.font=`${K}px Bangers,sans-serif`;c.textAlign='center';for(const E of this.gates){const e={...E,x:E.x-OX,z:E.z-OZ};if(e.x<0||e.z<0||e.x>=MW||e.z>=MH)continue;c.save();c.translate((e.x+.5+e.h*.5-e.ox*2.6)*K,(e.z+.5+(1-e.h)*.5-e.oz*2.4)*K);c.fillStyle='#1f9c4c';c.fillText('AUSGANG',0,8);c.restore()}});
    tx.anisotropy=8;const m=new THREE.Mesh(P.plane(MW*CS,MH*CS),toon({map:tx,rimA:0}));m.rotation.x=-PI/2;m.receiveShadow=true;g.add(m);return{m,x:wx(OX+MW/2-.5),z:wz(OZ+MH/2-.5)}})}
  // Moebel; low = man kann drueberspringen
  put(x,z,w,d,h){const s=this.box(x-w/2,z-d/2,x+w/2,z+d/2,{low:h<.95,top:h});for(let j=cz(z-d/2+.1);j<=cz(z+d/2-.1);j++)for(let i=cx(x-w/2+.1);i<=cx(x+w/2-.1);i++){if(w>.7||d>.7)this.B[id(i,j)]=1}return s}
  fill(b){const LC=[0xff5a4a,0x2e9bf0,0xffc62e,0x3ecf7a,0xb06cf0,0xff8a2b];let n=0;this.seats=[];this.free=[];
    const B=this.bod,L=this.loot,IT=['pen','paper','case'],link=(s,o)=>{s.b=o;o.s=s;return o};
    // Schultisch mit Stuhl: kippt um, man kann sich setzen, darauf liegt etwas zum Werfen
    const desk=(x,z)=>{const o=link(this.put(x,z,1.25,.7,.75),B.add('desk',x,z,-PI/2)),c=B.add('chair',x,z+.66,-PI/2,LC[n%6]);L.on(IT[n%3],o,rnd(-.1,.1),rnd(-.35,.35));if(n%4===1)L.on(IT[(n>>2)%3],o,rnd(-.1,.1),n&8?.4:-.4);n++;this.seats.push({x,z:z+.62,yaw:PI,b:o,c})};
    const tree=(x,z,s=1)=>{this.put(x,z,.6,.6,2);b.add(P.cyl(.2*s,.28*s,1.3,8),0x8a5a33,M(x,.65,z));for(const[a,e,c,r]of[[0,2.1,0,.95],[-.6,1.7,.2,.7],[.6,1.75,-.2,.7]])b.add(P.ico(r*s,1),e>2?0x4fc257:0x36a34a,M(x+a*s,e*s,z+c))};
    for(const r of ROOMS){const x0=wx(r.x)-CS/2,x1=wx(r.X)+CS/2,z0=wz(r.z)-CS/2,z1=wz(r.Z)+CS/2,mx=(x0+x1)/2,mz=(z0+z1)/2;
      if(r.k==='class'){const ax=r.X-r.x>10?4:3,az=r.Z-r.z>8?3:2;for(let j=0;j<az;j++)for(let i=0;i<ax;i++)desk(mx+(i-(ax-1)/2)*3.3,z0+4.9+j*3.1);this.put(mx,z0+1.9,2.2,.8,.85);this.pults.push({x:mx,z:z0+1.75});L.put('sponge',mx-.1,.98,z0+1.9).keep=1;b.add(b_(2.2,.08,.8),0xc77f3f,M(mx,.84,z0+1.9)).add(b_(2,.76,.1),0xe9a558,M(mx,.42,z0+2.2)).add(P.sph(.1,8,6),0xe8362c,M(mx+.6,.98,z0+1.9)).add(b_(.3,.16,.22),0x3d8bff,M(mx-.5,.96,z0+1.9))}
      if(r.k==='mensa'){for(const[a,c]of[[-6,-2.2],[0,-2.2],[6,-2.2],[-6,3.2],[6,3.2]]){const x=mx+a,z=mz+c;const o=link(this.put(x,z,3.6,1,.75),B.add('long',x,z));this.put(x,z-.95,3.6,.35,.45);this.put(x,z+.95,3.6,.35,.45);for(const s of[-1,1])b.add(b_(3.6,.08,.35),0xff8a2b,M(x,.44,z+s*.95)).add(b_(3.2,.4,.08),0x3d63c9,M(x,.2,z+s*.95));for(const q of[-1.1,0,1.1])this.seats.push({x:x+q,z:z+.95,yaw:PI,b:o},{x:x+q,z:z-.95,yaw:0,b:o})}
        this.put(mx,z0+.9,9,.8,1);b.add(b_(9,.9,.8),0xe0603a,M(mx,.45,z0+.9)).add(b_(9.2,.08,.95),0xffffff,M(mx,.93,z0+.9));for(let i=0;i<5;i++)b.add(P.cyl(.32,.28,.24,12),0xb8c4d8,M(mx-3.4+i*1.7,1.05,z0+.9)).add(P.sph(.26,10,6),LC[i],M(mx-3.4+i*1.7,1.1,z0+.9,0,0,0,1,.5,1))}
      if(r.k==='gym'){this.put(mx-6,mz-4.2,2.4,1.4,.3);b.add(b_(2.4,.28,1.4),0x2e7ff0,M(mx-6,.14,mz-4.2)).add(b_(2.5,.05,1.5),0xffffff,M(mx-6,.16,mz-4.2));this.put(mx+5,mz-4.4,1.6,.9,.9);for(let k=0;k<3;k++)b.add(b_(1.6-k*.1,.27,.9-k*.1),0xe9a558,M(mx+5,.15+k*.29,mz-4.4));b.add(b_(1.5,.12,.8),0x8a5a33,M(mx+5,.94,mz-4.4));
        for(const s of[-1,1]){const x=s<0?x0+.5:x1-.5;this.put(x,mz,.4,.4,3);b.add(P.cyl(.07,.09,3,8),0x3d63c9,M(x,1.5,mz)).add(b_(.08,1,1.6),0xffffff,M(x-s*.35,2.8,mz)).add(b_(.1,.5,.7),0xff5a2a,M(x-s*.36,2.7,mz)).add(P.tor(.3,.035,6,16),0xff5a2a,M(x-s*.75,2.45,mz,90,0,0))}
        this.put(mx,mz+5.6,6,.5,.45);b.add(b_(6,.08,.5),0xe9a558,M(mx,.44,mz+5.6)).add(b_(.1,.4,.4),0x8a93ad,M(mx-2.4,.2,mz+5.6)).add(b_(.1,.4,.4),0x8a93ad,M(mx+2.4,.2,mz+5.6))}
      if(r.k==='lib'){for(const[a,c,w]of[[-2.6,-3.4,4.6],[3.6,-3.4,3.2],[2.6,.2,4.6],[-3.9,.2,2.8],[-2.6,3.8,4.6],[4,3.8,2.6]]){const x=mx+a,z=mz+c;this.put(x,z,w,.6,1.5);b.add(b_(w,1.4,.6),0xb9713a,M(x,.7,z));for(let y=0;y<2;y++)for(let q=-w/2+.15;q<w/2-.12;q+=.17){const hh=.34+((n*7)%5)*.035;b.add(b_(.13,hh,.66),LC[(n++*5)%6],M(x+q,.24+y*.62+hh/2,z))}}}
      if(r.k==='art'){for(const[a,c]of[[-7,-1],[-2.5,-1.2],[2.5,-1],[7,1.2]]){const x=mx+a,z=mz+c;const o=link(this.put(x,z,2.2,1.1,.75),B.add('art',x,z));for(const s of[-1,1]){const c=B.add('chair',x+s*.55,z+.86,-PI/2,LC[(n++)%6]);this.seats.push({x:x+s*.55,z:z+.82,yaw:PI,b:o,c});L.on(s<0?'pen':'paper',o,s*.8,s*.25)}}
        for(const[a,c]of[[-5,2.6],[.5,2.4],[9,-2.8]]){const x=mx+a,z=mz+c;this.put(x,z,.8,.6,1.4);for(const s of[-1,1])b.add(b_(.06,1.5,.06),0xb9713a,M(x+s*.28,.72,z,0,0,-s*8));b.add(b_(.9,.8,.05),0xffffff,M(x,1,z+.08,-8,0,0)).add(P.cyl(.2,.2,.03,12),LC[n++%6],M(x-.1,1.05,z+.12,82,0,0)).add(b_(.4,.12,.03),LC[n++%6],M(x+.1,.8,z+.15,-8,0,20))}}
      if(r.k==='court'){tree(x0+2.4,z0+2.2,1.1);tree(x1-2.4,z0+2.2);tree(x0+2.6,z1-2.4);tree(x1-2.6,z1-2.5,1.1);this.put(mx,mz,2.2,2.2,.6);b.add(P.cyl(1.25,1.35,.5,20),0xc9ccd8,M(mx,.25,mz)).add(P.cyl(1.08,1.08,.04,20),0x6fd0ff,M(mx,.5,mz)).add(P.cyl(.16,.24,.9,10),0xc9ccd8,M(mx,.6,mz)).add(P.cyl(.5,.2,.14,14),0xc9ccd8,M(mx,1.08,mz)).add(P.sph(.3,10,8),0xa8e6ff,M(mx,1.18,mz,0,0,0,1,.6,1));this.founts.push(V(mx,1.3,mz));
        for(const[a,c]of[[-5.8,0],[5.8,0]]){this.put(mx+a,mz+c+1.5,2,.5,.5);b.add(b_(2,.08,.5),0xe9a558,M(mx+a,.48,mz+c+1.5)).add(b_(.1,.46,.4),0x3d63c9,M(mx+a-.8,.23,mz+c+1.5)).add(b_(.1,.46,.4),0x3d63c9,M(mx+a+.8,.23,mz+c+1.5))}for(let k=0;k<16;k++){const a=k/16*PI*2;b.add(P.sph(.13,6,5),LC[k%6],M(mx+Math.cos(a)*1.65,.14,mz+Math.sin(a)*1.65))}}}
    // Spinde und Extras an den Gangwaenden (nur wo Wand ist)
    const lk=(x,z,dx,dz)=>{const X=wx(x)+dx*(CS/2+.05),Z=wz(z)+dz*(CS/2+.05);this.box(X-(dx?.25:.75),Z-(dx?.75:.25),X+(dx?.25:.75),Z+(dx?.75:.25),{wall:1});for(const k of[-.5,0,.5]){const c=LC[(n++)%6];b.add(b_(dx?.5:.47,1.38,dx?.47:.5),c,M(X+(dx?0:k),.72,Z+(dx?k:0)));if(dz>=0||dx)for(let q=0;q<3;q++)b.add(b_(dx?.02:.24,.03,dx?.24:.02),0x14101f,M(X+(dx?dx*.255:k),1.18-q*.08,Z+(dx?k:.255)))}};
    const cor=(x,z)=>this.K[id(x,z)]===1;
    for(let z=0;z<GH;z++)for(let x=0;x<GW;x++){if(!cor(x,z)||x%MW<3||x%MW>62||z%MH<4||z%MH>39)continue;const ok=(a,c)=>this.t(a,c)===WALL;const sd=((x*13+z*7)%11);
      if(ok(x,z-1)&&ok(x-1,z-1)&&ok(x+1,z-1)&&x%8<4&&sd!==3)lk(x,z-1,0,1);else if(ok(x-1,z)&&ok(x-1,z-1)&&ok(x-1,z+1)&&z%9<4)lk(x-1,z,1,0);else if(ok(x+1,z)&&ok(x+1,z-1)&&ok(x+1,z+1)&&z%9>4&&z%9<8)lk(x+1,z,-1,0);
      else if(ok(x,z-1)&&x%8===6&&cor(x+1,z)){const X=wx(x),Z=wz(z)-CS/2-.45;b.add(b_(1.3,.7,.06),0xffffff,M(X,1,Z)).add(b_(1.15,.56,.08),LC[n%6],M(X,1,Z)).add(P.ico(.16,0),LC[(n+2)%6],M(X-.3,1,Z+.04)).add(b_(.4,.06,.1),0xffffff,M(X+.25,1.08,Z)).add(b_(.3,.06,.1),0xffffff,M(X+.25,.95,Z));n++}}
    // Muelleimer und Pflanzen an Ecken
    for(const[x,z]of each([[27,20],[43,23],[3,4],[62,4],[3,39],[62,39],[26,36],[44,7],[58,20],[23,8]])){if(!cor(x,z))continue;const X=wx(x),Z=wz(z);b.add(P.cyl(.26,.2,.45,10),0xe0603a,M(X,.22,Z));for(let k=0;k<7;k++)b.add(P.sph(.15,6,5),k&1?0x3fae4f:0x2c8c48,M(X+Math.cos(k*2.4)*.2,.75+k*.1,Z+Math.sin(k*2.4)*.2,k*30,k*50,40,.7,1.9,.5));this.put(X,Z,.5,.5,1);this.B[id(x,z)]=1}
    // Draussen zwischen den Trakten: Baeume
    for(const[x,z]of each([[65,12],[65,16],[65,26],[65,30],[65,38],[17,43],[31,43],[38,43],[59,43]]))tree(wx(x)+.75,wz(z)+.75,1)}
  doors(){this.D=DOORS.map(([x,z,h])=>{const X=wx(x)+h*CS/2,Z=wz(z)+(1-h)*CS/2,o={X,Z,h,a:0,t:0,l:[]};for(const s of[-1,1]){const q=new THREE.Group();q.position.set(X+h*s*(CS-.1),0,Z+(1-h)*s*(CS-.1));const m=new GeoB().add(b_(h?CS-.12:.08,1.42,h?.08:CS-.12),0x3d8bd9,M(h?-s*(CS-.1)/2:0,.74,h?0:-s*(CS-.1)/2)).add(b_(h?.5:.1,.45,h?.1:.5),0xbfe8ff,M(h?-s*(CS-.1)/2:0,1.08,h?0:-s*(CS-.1)/2)).add(P.sph(.06,8,6),0xffd34a,M(h?-s*(CS-.35):.08,.75,h?.08:-s*(CS-.35))).mesh({ink:.85});q.add(m);this.g.add(q);o.l.push([q,s])}return o})}
  gateM(){const sg=t=>texPlane(3.2,.62,canvasTex(420,82,(c,w,h)=>{c.fillStyle=t[1];c.fillRect(0,0,w,h);c.strokeStyle='#14101f';c.lineWidth=8;c.strokeRect(0,0,w,h);c.fillStyle='#fff';c.font='58px Bangers,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t[0],w/2,h/2+4)}),{glow:.6});
    for(const e of this.gates){const X=wx(e.x)+e.h*CS/2,Z=wz(e.z)+(1-e.h)*CS/2,G=e.g=new THREE.Group();G.position.set(X,0,Z);e.p=V(X,0,Z);const fr=new GeoB();for(const s of[-1,1])fr.add(b_(.34,2.6,.34),0x2fa36f,M(e.h*s*(CS+.05),1.3,(1-e.h)*s*(CS+.05)));fr.add(b_(e.h?3.5:.3,.16,e.h?.3:3.5),0x2fa36f,M(0,2.55,0));G.add(fr.mesh({ink:.9}));
      e.on=sg([e.n,'#1f9c4c']);e.off=sg(['GESCHLOSSEN','#c8281f']);for(const s of[e.on,e.off]){s.position.set(0,2.95,.2);s.rotation.x=-.3;G.add(s)}
      const bar=new GeoB();for(let k=0;k<6;k++)for(const y of[.5,.95])bar.add(b_(e.h?.5:.12,.2,e.h?.12:.5),k&1?0xffffff:0xe8352e,M(e.h?-1.25+k*.5:0,y,e.h?0:-1.25+k*.5));bar.add(b_(.14,1.1,.14),0x8a93ad,M(e.h*-1.2,.55,(1-e.h)*-1.2)).add(b_(.14,1.1,.14),0x8a93ad,M(e.h*1.2,.55,(1-e.h)*1.2));e.bar=bar.mesh({ink:.9});G.add(e.bar);
      const gl=e.glow=new THREE.Mesh(P.cyl(1.3,1.3,5,20,true),new THREE.MeshBasicMaterial({map:canvasTex(4,64,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(120,255,150,0)');q.addColorStop(1,'rgba(120,255,150,.75)');c.fillStyle=q;c.fillRect(0,0,w,h)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));gl.position.y=2.5;G.add(gl);
      e.sol=this.box(X-(e.h?CS:.25),Z-(e.h?.25:CS),X+(e.h?CS:.25),Z+(e.h?.25:CS),{wall:1,gate:1});this.g.add(G);this.setGate(e,false)}}
  setGate(e,o){e.open=o;e.on.visible=e.glow.visible=o;e.off.visible=e.bar.visible=!o;e.sol.skip=o}
  things(){const mk=(b,n,o={})=>{const m=new THREE.InstancedMesh(b.build(),toon({rimA:.06,...o}),n),l=new THREE.InstancedMesh(m.geometry,ink(.9),n);l.instanceMatrix=m.instanceMatrix;m.castShadow=true;m.frustumCulled=l.frustumCulled=false;this.g.add(m,l);return m};
    this.im={bag:mk(new GeoB().add(P.box(.46,.5,.3,.1),0xff5a4a,M(0,.24,0,-14)).add(P.box(.36,.24,.12,.05),0xffc62e,M(0,.18,.17,-14)).add(P.tor(.07,.02,6,12),0x23264f,M(0,.5,-.05)),26),bucket:mk(new GeoB().add(P.cyl(.3,.22,.44,12),0x3d8bff,M(0,.24,0)).add(P.cyl(.27,.27,.02,12),0x9fe6ff,M(0,.43,0)).add(P.tor(.3,.028,6,16),0xffffff,M(0,.46,0,90,0,0)),14),sign:mk(new GeoB().add(b_(.5,.8,.04),0xffd21e,M(0,.38,.12,-14)).add(b_(.5,.8,.04),0xffd21e,M(0,.38,-.12,14)).add(b_(.2,.2,.03),0xe8352e,M(0,.45,.15,-14,0,45)),8),ball:mk(new GeoB().add(P.sph(.26,14,10),0xff8a2b).add(P.tor(.262,.012,5,24),0x3a1c10).add(P.tor(.262,.012,5,24),0x3a1c10,M(0,0,0,0,90,0)).add(P.tor(.262,.012,5,24),0x3a1c10,M(0,0,0,90,0,0)),7),star:mk(new GeoB().add(starGeo(),0xffd21e),24,{glow:.55})};
    this.pud=new THREE.InstancedMesh(new THREE.CircleGeometry(.85,20).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x8fe0ff,transparent:true,opacity:.6,depthWrite:false}),8);this.pud.frustumCulled=false;this.g.add(this.pud)}
  // ---- Wegsuche ----
  field(x,z,pl){const F=new Int16Array(GW*GH).fill(-1),Q=[id(x,z)];this.bfs(F,Q,pl);return F}
  bfs(F,Q,pl,mx=9999){F[Q[0]]=0;for(let h=0;h<Q.length;h++){const q=Q[h],d=F[q]+1;if(d>mx)break;for(let k=0;k<4;k++){const n=nb(q,k);if(F[n]>=0)continue;const t=this.T[n];if(t===WALL||t===OUT||t===GATE||(t===WIN&&!pl)||this.B[n])continue;F[n]=d;Q.push(n)}}}
  cell(p){return id(cx(p.x),cz(p.z))}
  near(F,p){const c=this.cell(p);if(F[c]>=0)return c;let b=-1,bd=99;const X=cx(p.x),Z=cz(p.z);for(let r=1;r<4&&b<0;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=id(X+i,Z+j);if(F[q]<0)continue;const d=Math.hypot(wx(X+i)-p.x,wz(Z+j)-p.z);if(d<bd){bd=d;b=q}}return b}
  // freie Sicht: die Strecke in kleinen Schritten abtasten
  clear(ax,az,bx,bz,r=.36){const d=Math.hypot(bx-ax,bz-az);if(d>30)return false;const n=Math.ceil(d/.35);for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;for(const s of this.C[id(cx(x),cz(z))]){if(s.skip||r<.15&&s.low)continue;const a=x-nx(s.mx,x)+s.mx,b=z-nz(s.mz,z)+s.mz;if(a>s.x0-r&&a<s.x1+r&&b>s.z0-r&&b<s.z1+r)return false}}return true}
  // naechster Punkt Richtung Ziel
  next(F,p,o,k=5){let c=this.near(F,p);if(c<0)return null;let b=c;for(let i=0;i<k;i++){let n=-1,d=F[c];for(let k=0;k<4;k++){const q=nb(c,k);if(F[q]>=0&&F[q]<d){d=F[q];n=q}}if(n<0)break;c=n;if(i===0||this.clear(p.x,p.z,nx(wx(c%GW),p.x),nz(wz(c/GW|0),p.z)))b=c;else break}o.x=nx(wx(b%GW),p.x);o.z=nz(wz(b/GW|0),p.z);return o}
  push(p,r,o={}){let hit=null;for(const s of this.C[id(cx(p.x),cz(p.z))]){if(s.skip||(o.y||0)>.55&&s.low||o.vault&&s.win)continue;const ex=nx(s.mx,p.x)-s.mx,ez=nz(s.mz,p.z)-s.mz,x0=s.x0+ex,x1=s.x1+ex,z0=s.z0+ez,z1=s.z1+ez,qx=clamp(p.x,x0,x1),qz=clamp(p.z,z0,z1),dx=p.x-qx,dz=p.z-qz,d2=dx*dx+dz*dz;if(d2>=r*r)continue;if(!hit||s.b||s.win)hit={win:s.win,h:s.h,X:s.X+ex,Z:s.Z+ez,b:s.b};
      if(d2>1e-7){const d=Math.sqrt(d2);p.x=qx+dx/d*r;p.z=qz+dz/d*r}else{const a=[p.x-x0,x1-p.x,p.z-z0,z1-p.z],m=Math.min(...a),i=a.indexOf(m);if(i===0)p.x=x0-r;else if(i===1)p.x=x1+r;else if(i===2)p.z=z0-r;else p.z=z1+r}}return hit}
  // ---- neuer Lauf ----
  build(start,diff){const q=this.start=start==='window'?{x:wx(14.5),z:wz(16.6)}:{x:wx(23.4),z:wz(23.5)};this.mp=q;this.ob=[];this.stars=[];this.balls=[];this.pl.clear();this.pt=0;this.bod.reset();const L=this.loot;L.k=L.k.filter(i=>i.h||i.keep);for(const i of L.k){if(i.h){i.st='desk';i.b=i.h.b;i.ox=i.h.ox;i.oz=i.h.oz}else i.st='floor';i.f=null}L.mark=null;
    for(const e of this.gates)this.setGate(e,false);for(const s of this.seats)s.occ=null;
    const N={leicht:[12,4,2],mittel:[18,8,5],schwer:[24,13,8]}[diff];for(const[k,n,r]of[['bag',N[0],.34],['bucket',N[1],.34],['pud',N[2],.75],['sign',N[2],.3]])for(let i=0;i<n;i++){const o={k,x:0,z:0,r,h:k==='sign'?.5:.4};if(this.place(o,q,8,44))this.ob.push(o)}
    for(let i=0;i<7;i++){const c=i<3?{x:q.x+5+i,z:q.z-3}:this.spot(q,12,44)||q;this.balls.push({p:V(c.x,.26,c.z),v:V(),i,rx:0,rz:0})}
    for(let i=0;i<24;i++){const c=this.spot(q,5,44);if(c)this.stars.push({x:c.x,z:c.z,i,on:true})}this.writeOb();
    this.cr.k.forEach((s,i)=>{s.on=true;s.base=i<16?'sit':i<26?'chat':'walk';s.seat=null;this.spawn(s,q,6,42)});
    for(const d of this.D){d.a=d.t=0}this.cr.show(true)}
  // Hindernis in einen Gang stellen
  place(o,p,a,b){for(let i=0;i<14;i++){const c=this.spot(p,a,b,1);if(!c)continue;const x=c.x+rnd(-.3,.3),z=c.z+rnd(-.3,.3);if(this.ob.some(q=>q!==o&&Math.hypot(q.x-x,q.z-z)<3))continue;o.x=x;o.z=z;o.ry=rnd(6);o.fall=o.gone=0;return true}return false}
  // Mitschueler neu in die Naehe setzen: so ist die endlose Schule immer voll
  spawn(s,p,a,b){s.spin=0;s.y=0;s.vy=0;s.v=0;s.look=0;s.cd=0;s.tt=rnd(1,6);s.p.y=0;if(s.seat){s.seat.occ=null;s.seat=null}
    if(s.base==='sit'){let c=null;for(let k=0;k<60&&!c;k++){const q=this.seats[rnd(this.seats.length)|0];if(q.occ||!this.seatOk(q))continue;const d=Math.hypot(nx(q.x,p.x)-p.x,nz(q.z,p.z)-p.z);if(d>a&&d<b)c=q}if(c&&rnd()<.9){c.occ=s;s.seat=c;s.p.set(nx(c.x,p.x),0,nz(c.z,p.z));s.yaw=s.y0=c.yaw;s.st='sit';return}s.st='idle';const q=this.spot(p,a,b)||p;s.p.set(q.x,0,q.z);s.y0=s.yaw=rnd(6);s.base='chat';s.was=1;return}
    const q=this.spot(p,a,b,s.base==='chat')||{x:p.x+b,z:p.z};s.p.set(q.x,0,q.z);s.st=s.base;
    if(s.base==='chat'){const m=this.cr.k[s.i-1];if(s.i&1&&m?.base==='chat'){s.p.set(m.p.x+1,0,m.p.z);s.yaw=-PI/2;m.yaw=m.y0=PI/2}else s.yaw=rnd(6);s.y0=s.yaw}else{s.f=this.way(s.p);s.sp=rnd(1.2,3.6);s.off=rnd(-.5,.5)}}
  writeOb(){const n={bag:0,bucket:0,sign:0};n.pud=0;const Z=new THREE.Matrix4().makeScale(0,0,0);for(const o of this.ob){if(o.gone)continue;const m=o.k==='pud'?this.pud:this.im[o.k];o.j=n[o.k]++;m.setMatrixAt(o.j,M(o.x,o.k==='pud'?.02:0,o.z,o.fall?-80:0,o.ry*57,0))}for(const k of['bag','bucket','sign'])for(let i=n[k];i<this.im[k].count;i++)this.im[k].setMatrixAt(i,Z);for(let i=n.pud;i<8;i++)this.pud.setMatrixAt(i,Z);for(const k of['bag','bucket','sign'])this.im[k].instanceMatrix.needsUpdate=true;this.pud.instanceMatrix.needsUpdate=true}
  // ---- Takt: Mitschueler, Flieger, Tueren, Baelle ----
  update(dt,G,me,T,time){const mp=me.p;this.bod.update(dt,mp);this.loot.update(dt,mp);
    // Nachschub: was weit weg ist, taucht vorn neu auf
    let ow=0;for(const o of this.ob){const x=nx(o.x,mp.x),z=nz(o.z,mp.z);if(x!==o.x||z!==o.z){o.x=x;o.z=z;ow=1}if(Math.hypot(x-mp.x,z-mp.z)>47&&this.place(o,mp,26,44))ow=1}if(ow)this.writeOb();
    for(const s of this.stars){s.x=nx(s.x,mp.x);s.z=nz(s.z,mp.z);if(Math.hypot(s.x-mp.x,s.z-mp.z)>47){const c=this.spot(mp,24,44);if(c){s.x=c.x;s.z=c.z;s.on=true}}}
    for(const b of this.balls){b.p.x=nx(b.p.x,mp.x);b.p.z=nz(b.p.z,mp.z);if(Math.hypot(b.p.x-mp.x,b.p.z-mp.z)>50){const c=this.spot(mp,26,44);if(c){b.p.set(c.x,.26,c.z);b.v.set(0,0,0)}}}
    const cr=this.cr,vis=(p,d=17)=>Math.abs(p.x-me.p.x)<d&&Math.abs(p.z-me.p.z)<d*.8;
    for(const s of cr.k){s.p.x=nx(s.p.x,mp.x);s.p.z=nz(s.p.z,mp.z);if(Math.hypot(s.p.x-mp.x,s.p.z-mp.z)>45){if(s.was){s.was=0;s.base='sit'}this.spawn(s,mp,25,42)}
      // Tisch weg? Dann springt das Kind auf
      if(s.seat&&!this.seatOk(s.seat)){s.seat.occ=null;s.seat=null;s.base='walk';s.f=this.way(s.p);s.sp=rnd(2,3.6);s.off=0;s.st='trip';s.tt=.7;s.vy=4;s.y=.01;s.spin=0;s.kx=rnd(-1,1);s.kz=3}
      const dx=s.p.x-me.p.x,dz=s.p.z-me.p.z,d=Math.hypot(dx,dz);s.tt-=dt;if(s.cd>0)s.cd-=dt;
      if(s.st==='trip'){s.y=Math.max(0,s.y+(s.vy-=14*dt)*dt);s.p.x+=s.kx*dt;s.p.z+=s.kz*dt;s.kx*=Math.exp(-4*dt);s.kz*=Math.exp(-4*dt);s.spin=(s.spin||0)*Math.exp(-3*dt);this.push(s.p,.28);if(s.tt<=0){s.st=s.base;s.spin=0}}
      else if(s.st==='aside'){s.y=Math.max(0,s.y+(s.vy-=16*dt)*dt);s.p.x+=s.kx*dt;s.p.z+=s.kz*dt;s.v=0;this.push(s.p,.28);if(s.y<=0){s.st='cheer';s.tt=rnd(1,2.2);s.yaw=Math.atan2(-dx,-dz)}}
      else if(s.st==='cheer'){s.v=0;s.yaw+=angDiff(s.yaw,Math.atan2(-dx,-dz))*(1-Math.exp(-6*dt));if(s.tt<=0){s.st=s.base;s.tt=rnd(2,6);if(s.base==='sit'){s.yaw=s.y0}}}
      else if(s.st==='throw'){s.tw=(s.tw||0)+dt*2.6;if(s.tw>.6&&!s.thr){s.thr=1;const h=s.p.y+1.35;this.pl.launch(s.p.x+Math.sin(s.yaw)*.3,h,s.p.z+Math.cos(s.yaw)*.3,s.yaw+rnd(-.25,.25));if(d<10)snd.p('dodge')}if(s.tw>=1){s.st=s.base;s.tt=rnd(2.5,7);if(s.base==='sit')s.yaw=s.y0}}
      else{if(s.base==='sit'||s.base==='chat')s.y0??=s.yaw;
        if(s.base==='walk'){const q=this.next(this.F[s.f],s.p,_n,2);if(!q||this.F[s.f][this.cell(s.p)]<2){s.f=this.way(s.p)}else{const ax=q.x+s.off-s.p.x,az=q.z+s.off-s.p.z,l=Math.hypot(ax,az)||1;s.v=damp(s.v,s.sp,4,dt);s.p.x+=ax/l*s.v*dt;s.p.z+=az/l*s.v*dt;s.yaw+=angDiff(s.yaw,Math.atan2(ax,az))*(1-Math.exp(-8*dt));this.push(s.p,.28)}}
        if(s.tt<=0&&vis(s.p)&&rnd()<.7){s.st='throw';s.tw=0;s.thr=0;s.v=0;s.yaw=Math.atan2(-dx,-dz)+rnd(-.9,.9)}else if(s.tt<=0)s.tt=rnd(1,4)}
      // ausweichen, anfeuern
      if(d<2.1&&me.run&&s.cd<=0&&s.st!=='trip'&&s.st!=='aside'&&me.jy<1){s.cd=3;if(s.base==='sit'){s.st='cheer';s.tt=2}else{const r=me.v.x*dz-me.v.z*dx>0?1:-1,l=Math.hypot(me.v.x,me.v.z)||1;s.st='aside';s.vy=4.4;s.y=.01;s.kx=-me.v.z/l*3*-r*-1;s.kz=me.v.x/l*3*r;const nx=s.kx*dx+s.kz*dz;if(nx<0){s.kx*=-1;s.kz*=-1}}
        if((this.wT||0)<time){this.wT=time+.7;G.fx.word(pick(['LAUF!','HEY!','WOW!','LOS, LOS!','HUCH!']),V(s.p.x,2.3,s.p.z),'#fff',pick(['#2e7ff0','#1fa85a','#8a3ffc','#ff8a2b']),.8)}}
      if(T&&s.st!=='trip'&&s.st!=='aside'&&s.base!=='sit'&&Math.hypot(s.p.x-T.p.x,s.p.z-T.p.z)<1){s.st='trip';s.tt=.9;s.vy=4.5;s.y=.01;s.spin=5;s.kx=(s.p.x-T.p.x)*4;s.kz=(s.p.z-T.p.z)*4;T.slow=Math.max(T.slow||0,.3);G.fx.papers({x:s.p.x,y:1.2,z:s.p.z},8,3)}}
    cr.draw(dt,me.p);this.pl.update(dt);
    // Tueren schwingen in Laufrichtung auf
    for(const d of this.D){{const x=nx(d.X,mp.x),z=nz(d.Z,mp.z);if(x!==d.X||z!==d.Z||d.n0){for(const[q]of d.l){q.position.x+=x-d.X;q.position.z+=z-d.Z}d.X=x;d.Z=z}const v=Math.abs(x-mp.x)<22&&Math.abs(z-mp.z)<22;for(const[q]of d.l)q.visible=v;if(!v){d.a=d.vl=0;d.op=0;continue}}let t=0;for(const[p,v]of[[me.p,me.v],[T?.p,T?.v]]){if(!p)continue;if(Math.abs(p.x-d.X)<(d.h?1.5:1.25)&&Math.abs(p.z-d.Z)<(d.h?1.25:1.5)){const s=d.h?Math.sign(v.z||1):Math.sign(v.x||1);if(!d.op){d.op=s;if(vis(p,12)){snd.p('door');G.trauma(.12)}}t=d.op}}if(!t){for(const s of cr.k)if(s.v>.5&&Math.abs(s.p.x-d.X)<1.3&&Math.abs(s.p.z-d.Z)<1.3){t=d.op=d.op||1;break}}if(!t&&Math.abs(d.a)<.1)d.op=0;
      d.vl=(d.vl||0)+((t*1.75-d.a)*(t?150:26)-(d.vl||0)*(t?14:5))*Math.min(dt,.03);d.a=clamp(d.a+d.vl*Math.min(dt,.03),-1.9,1.9);for(const[q,s]of d.l)q.rotation.y=d.h?d.a*s:-d.a*s}
    for(const b of this.balls){const dx=b.p.x-me.p.x,dz=b.p.z-me.p.z,d=Math.hypot(dx,dz);if(d<.62&&me.jy<.5&&me.run){const k=Math.hypot(me.v.x,me.v.z)*1.45+1;b.v.set(dx/d*k,3.4,dz/d*k);snd.p('fall')}
      b.v.y-=13*dt;b.p.addScaledVector(b.v,dt);if(b.p.y<.26){b.p.y=.26;b.v.y=Math.abs(b.v.y)>1.2?-b.v.y*.62:0}const k=Math.exp(-.7*dt);b.v.x*=k;b.v.z*=k;const ox=b.p.x,oz=b.p.z;if(this.push(b.p,.26)){if(Math.abs(b.p.x-ox)>1e-4)b.v.x*=-.7;if(Math.abs(b.p.z-oz)>1e-4)b.v.z*=-.7}b.rx+=b.v.z*dt*3;b.rz-=b.v.x*dt*3;this.im.ball.setMatrixAt(b.i,M(b.p.x,b.p.y,b.p.z,b.rx*57,0,b.rz*57))}this.im.ball.instanceMatrix.needsUpdate=true;
    for(const s of this.stars)this.im.star.setMatrixAt(s.i,M(s.x,.8+Math.sin(time*3+s.i)*.1,s.z,0,time*150+s.i*40,0,s.on?1:0));this.im.star.instanceMatrix.needsUpdate=true;
    for(const f of this.founts)if(rnd()<dt*26&&Math.hypot(nx(f.x,mp.x)-mp.x,nz(f.z,mp.z)-mp.z)<22)G.fx.N.spawn({x:nx(f.x,mp.x),y:f.y,z:nz(f.z,mp.z),vx:rnd(-1,1),vy:rnd(2,3),vz:rnd(-1,1),g:9,l:.6,s0:.09,s1:.03,c:0xbfefff,ty:7});
    for(const e of this.gates)if(e.open)e.glow.material.opacity=.75+.25*Math.sin(time*4)}
  map2d(){const c=document.createElement('canvas');c.width=GW*3;c.height=GH*3;const g=c.getContext('2d');for(let z=0;z<GH;z++)for(let x=0;x<GW;x++){const t=this.T[id(x,z)],r=this.K[id(x,z)]===2&&ROOMS.find(r=>x>=r.x&&x<=r.X&&z>=r.z&&z<=r.Z);g.fillStyle=t===OUT?'#9fb0c8':t===WALL?'#14101f':t===WIN?'#5fd0ff':r?r.c[0]:'#fff';g.fillRect(x*3,z*3,3,3)}return c}
  // Karte: Ausschnitt rund um den Spieler
  drawMap(cv,me,T,time){const g=cv.getContext('2d'),W=198,Hh=132,PW=GW*3,PH=GH*3;if(cv.width!==W){cv.width=W;cv.height=Hh}const ox=mod((me.p.x/CS+33)*3,PW)-W/2,oz=mod((me.p.z/CS+22)*3,PH)-Hh/2;for(const a of[-1,0,1])for(const b of[-1,0,1]){const x=a*PW-ox,z=b*PH-oz;if(x<W&&x+PW>0&&z<Hh&&z+PH>0)g.drawImage(this.mini,Math.round(x),Math.round(z))}
    const dot=(p,c,r)=>{const x=clamp(W/2+(p.x-me.p.x)/CS*3,7,W-7),z=clamp(Hh/2+(p.z-me.p.z)/CS*3,7,Hh-7);g.fillStyle='#14101f';g.beginPath();g.arc(x,z,r+1.8,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,7);g.fill()};
    for(const e of this.gates)if(e.open)dot(e.p,'#2fe06a',5.5+Math.sin(time*6)*1.6);dot(T.p,T.lost?'#ffb36b':'#ff3a2e',5);dot(me.p,'#ffe14a',5)}
}
const nb=(q,k)=>{const x=q%GW;return k===0?(x?q-1:q+GW-1):k===1?(x<GW-1?q+1:q-GW+1):k===2?(q>=GW?q-GW:q+GW*(GH-1)):(q<GW*(GH-1)?q+GW:q-GW*(GH-1))};
function starGeo(){const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*PI*2+PI/2,r=i&1?.11:.25;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1})}
const _n=V();
