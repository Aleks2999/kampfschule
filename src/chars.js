import {THREE,GeoB,P,M,rings,toon,ink,canvasTex,V,D2R,PI,clamp,lerp,damp,ss} from './core.js';
import {DEFS} from './defs.js';import {EX,DYN} from './extra.js';
for(const k in DYN){const a=DEFS[k].dyn??=[];for(let i=0;i<4;i++)if(DYN[k][i])a[i]=DYN[k][i]}
export const BN=['hips','spine','chest','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR','dyn0','dyn1','dyn2','dyn3'];
const BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
const PAR=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14,3,3,0,2];
const geoCache={};

// Koerpermasse: w=Breite, h=Hoehe, hr=Kopf, l=Dicke der Arme/Beine
export function rig(d){
  const {w=1,h=1,l=1,hr=.27,leg=1,arm=1}=d.body,o={};
  const La=.36*leg*h,Lb=.35*leg*h,ank=.1;
  const hy=La+Lb+ank+.02;
  o.La=La;o.Lb=Lb;o.ank=ank;o.Ua=.265*arm*h;o.Ub=.25*arm*h;o.hr=hr;o.w=w;o.l=l;o.h=h;
  const dd=d.dyn||[];
  o.pos=[[0,hy,0],[0,.1*h,0],[0,.2*h,0],[0,.26*h,0],
   [.235*w,.16*h,0],[0,-o.Ua,0],[0,-o.Ub,0],[-.235*w,.16*h,0],[0,-o.Ua,0],[0,-o.Ub,0],
   [.105*w,-.02,0],[0,-La,0],[0,-Lb,0],[-.105*w,-.02,0],[0,-La,0],[0,-Lb,0],
   ...[0,1,2,3].map(i=>dd[i]||[0,0,0])];
  o.wp=[];o.pos.forEach((p,i)=>{const q=PAR[i]<0?[0,0,0]:o.wp[PAR[i]];o.wp.push([p[0]+q[0],p[1]+q[1],p[2]+q[2]])});
  return o;
}
class Build{
  constructor(d){this.d=d;this.r=rig(d);this.g=new GeoB()}
  at(bone){return this.r.wp[BI[bone]]}
  add(bone,geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy,sz){const b=this.at(bone);this.g.add(geo,col,new THREE.Matrix4().makeTranslation(...b).multiply(M(x,y,z,rx,ry,rz,sx,sy,sz)),BI[bone]);return this}
  both(bone,geo,col,x,y,z,rx=0,ry=0,rz=0,sx,sy,sz){this.add(bone+'L',geo,col,x,y,z,rx,ry,rz,sx,sy,sz);return this.add(bone+'R',geo,col,-x,y,z,rx,-ry,-rz,sx,sy,sz)}
  sym(bone,geo,col,x,y,z,rx=0,ry=0,rz=0,sx,sy,sz){this.add(bone,geo,col,x,y,z,rx,ry,rz,sx,sy,sz);return this.add(bone,geo,col,-x,y,z,rx,-ry,-rz,sx,sy,sz)}
  // Schlauch entlang Oberarm+Unterarm (oder Bein). t 0..1 ueber die ganze Laenge
  limb(A,Bn,rf,t0,t1,col,n=9,sq){const a=this.at(A),b=this.at(Bn),L1=a[1]-b[1],L=A[0]==='a'?this.r.Ua+this.r.Ub:this.r.La+this.r.Lb,R=[];
    for(let i=0;i<=n;i++){const t=lerp(t0,t1,i/n);R.push({x:a[0],y:a[1]-t*L,z:a[2],rx:rf(Math.max(t,0))*(t<.1?Math.sqrt(Math.max(.02,1-Math.pow((.1-t)/(.1-t0+.001),2)*(t0<0?1:0))):1),sq})}
    const ia=BI[A],ib=BI[Bn];
    this.g.add(rings(R,10),col,null,0,v=>[ia,ib,ss(-.07,.07,a[1]-v.y-L1)]);return this}
  arms(rf,t0,t1,c){return this.limb('armL','foreL',rf,t0,t1,c).limb('armR','foreR',rf,t0,t1,c)}
  legs(rf,t0,t1,c,sq){return this.limb('legL','shinL',rf,t0,t1,c,9,sq).limb('legR','shinR',rf,t0,t1,c,9,sq)}
  // Rumpf: Profil [Hoehe ueber Huefte, Breite, Tiefe]
  torso(pr,col,o={}){const H=this.at('hips')[1],S=this.at('spine')[1],C=this.at('chest')[1];
    const R=pr.map(p=>({y:H+p[0]*this.r.h,rx:p[1]*this.r.w,rz:p[2]*lerp(1,this.r.w,.6),z:p[3]??0,sq:o.sq??.85}));
    this.g.add(rings(R,o.seg??16,o.caps??true),col,null,0,v=>v.y<S?[0,1,ss(H-.02,S,v.y)*.5]:[1,2,ss(S-.03,C,v.y)]);return this}
  // haengende Teile (Rock, Mantel) an Dyn-Knochen 2
  skirt(pr,col,split=true){const H=this.at('hips')[1];const R=pr.map(p=>({y:H+p[0]*this.r.h,rx:p[1]*this.r.w,rz:p[2],z:p[3]??0,sq:.9}));
    const top=H+pr[0][0]*this.r.h,bot=H+pr[pr.length-1][0]*this.r.h;
    this.g.add(rings(R,18,false),col,null,0,v=>[0,v.x>0?10:13,ss(top,bot-.05,v.y)*.62*Math.min(1,Math.abs(v.x)/.08+.35)]);
    this.g.add(rings(R.map(r=>({...r,rx:r.rx*.96,rz:r.rz*.96})).reverse().map(r=>r),18,false),new THREE.Color(col).multiplyScalar(.6),M(0,0,0,0,0,0,1,1,1),0,v=>[0,v.x>0?10:13,ss(top,bot-.05,v.y)*.62*Math.min(1,Math.abs(v.x)/.08+.35)]);return this}
}
function defaultBody(b,d){
  const c=d.col,l=b.r.l,hr=b.r.hr;
  // Beine
  const bag=d.pants?.bag??0;
  b.legs(t=>(lerp(.098,.066,t)+Math.sin(t*PI)*.008)*l,d.pants?Math.max(.16,d.pants.len-.12):0,1,c.skin);
  if(d.pants){const pl=d.pants.len;b.legs(t=>(lerp(.118,.088,t/pl*.9)+bag*(.25+.75*Math.min(1,t/pl)))*l,-.03,pl,d.pants.col)}
  if(d.socks)b.legs(t=>(.082+.01*Math.sin((t-.6)*8))*l,d.socks.from,1,d.socks.col);
  // Schuhe (gross = Comic)
  const sh=d.shoe??{},ss_=(sh.s??1)*1.06,dk=(c,k=.78)=>new THREE.Color(c).multiplyScalar(k);
  for(const s of['L','R']){const f='foot'+s;
    b.add(f,P.sph(.1,12,8),sh.col??0xffffff,0,-.005,.045,0,0,0,.95*ss_,.78*ss_,1.55*ss_);
    b.add(f,P.box(.185*ss_,.05,.31*ss_,.024),sh.sole??0xffffff,0,-.075,.045);
    b.add(f,P.cyl(.072*l,.085*l,.09,10),sh.cuff??sh.col??0xffffff,0,.045,-.015);
    // Zehenkappe, Zunge, Schnuersenkel, Streifen, Ferse
    b.add(f,P.box(.19*ss_,.016,.318*ss_,.007),new THREE.Color(d.glow).multiplyScalar(.95),0,-.062,.045);
    b.add(f,P.box(.07,.1,.03,.012),sh.lace??0xffffff,0,.075*ss_,.05,-26);
    for(let k=0;k<3;k++)b.add(f,P.box(.105*ss_,.018,.022,.008),sh.lace??0xffffff,0,(.072-k*.012)*ss_,.075+k*.032,24);
    for(const q of[-1,1])b.add(f,P.box(.012,.03,.13*ss_,.005),d.glow,q*.093*ss_,-.005,.03,-22);
    b.add(f,P.box(.06,.07,.02,.008),d.glow,0,.02,-.105*ss_)}
  // Huefte + Rumpf
  b.torso([[-.13,.02,.02],[-.1,.13,.11],[-.02,.172,.125],[.06,.165,.12],[.09,.155,.115]],d.pants?.col??c.main);
  const T=d.torso??[[.03,.178,.135],[.12,.165,.13],[.24,.19,.14],[.36,.215,.145],[.43,.19,.125],[.48,.1,.085],[.5,.05,.05]];
  b.torso(T,c.main);
  b.add('chest',P.cyl(.062*l,.07*l,.12,10),dk(c.skin,.8),0,.21*b.r.h,0);
  // Saeume an Hose und Aermeln
  const hem=(A,B2,t,r,col)=>{const LL=A[0]==='a'?b.r.Ua+b.r.Ub:b.r.La+b.r.Lb,L1=A[0]==='a'?b.r.Ua:b.r.La;for(const s of['L','R']){const y=t*LL,lo=y>L1;b.add((lo?B2:A)+s,P.tor(r,.014*Math.max(1,l*.9),6,16),col,0,-(lo?y-L1:y),0,90)}};
  if(d.pants&&d.pants.len<.9)hem('leg','shin',d.pants.len-.01,(.088+bag*.98)*l+.002,dk(d.pants.col,.72));
  if(d.sleeve)hem('arm','fore',d.sleeve.len-.01,(.072+(d.sleeve.fat??0))*l+.002,dk(d.sleeve.col??c.main,.74));
  // Arme + Haende
  b.arms(t=>(lerp(.072,.05,t)+(t<.25?.01:0))*l,-.05,1,c.skin);
  if(d.sleeve){const sl=d.sleeve.len,f=d.sleeve.fat??0;b.arms(t=>(lerp(.094,.072,t)+f*t/sl)*l,-.1,sl,d.sleeve.col??c.main);}
  else for(const s of['L','R'])b.add('arm'+s,P.sph(.095*l,12,8),c.main,0,0,0);
  const hc=d.glove??c.skin,hs=(d.hand??1)*Math.sqrt(l)*1.17;
  for(const[s,m]of[['L',1],['R',-1]]){const f='hand'+s;
    b.add(f,P.sph(.088,12,9),hc,0,-.055,.005,0,0,0,.92*hs,1.0*hs,1.02*hs);
    for(let k=0;k<4;k++)b.add(f,P.cap(.024*hs,.03*hs,6),hc,m*-.01,-.115*hs,(-.045+k*.032)*hs,0,0,m*-14);
    b.add(f,P.cap(.026*hs,.04*hs,6),hc,m*-.045*hs,-.06*hs,.07*hs,55,0,m*-10)}
  // Kopf
  const hy=hr*.93;b.hy=hy;
  b.add('head',P.sph(hr,26,20),c.skin,0,hy,0,0,0,0,1,1.06,.97);
  b.sym('head',P.sph(hr*.21,10,8),c.skin,hr*.98,hy-.02,-.01,0,0,0,.55,1,.8);b.sym('head',P.sph(hr*.12,8,6),dk(c.skin,.72),hr*1.07,hy-.02,.02,0,0,0,.4,1,.8);
  b.add('head',P.sph(hr*.115,10,8),d.col.nose??new THREE.Color(c.skin).lerp(new THREE.Color(0xd8603a),.22),0,hy-hr*.16,hr*.99,0,0,0,1,.85,.9);
}
// --- Gesichter: 8 Ausdruecke in einer Textur ---
export const FACE={neutral:0,angry:1,hurt:2,ko:3,happy:4,innocent:5,scared:6,smug:7,grit:10,wow:11};
function faceTex(d){
  const f=d.face||{},S=256,eye=f.eye??'#3a2a1a',brow=f.brow??'#2a1a10',bw=f.browW??11,K='#1a1020';
  return canvasTex(S*4,S*3,g=>{
    for(let i=0;i<12;i++){
      g.save();g.translate((i%4)*S+S/2,(i>>2)*S+S/2+10);g.scale(1.16,1.2);g.lineCap=g.lineJoin='round';
      const ex=44,ey=-14;
      const E=(s,rx,ry,pr,px=0,py=0,lid=0)=>{g.save();g.translate(s*ex,ey);
        g.beginPath();g.ellipse(0,0,rx,ry,0,0,7);g.fillStyle=f.white??'#fff';g.fill();g.save();g.clip();
        {const q=g.createLinearGradient(0,py-pr*1.2,0,py+pr*1.2),c=new THREE.Color(eye),h=m=>'#'+c.clone().lerp(new THREE.Color(m<0?0:0xffffff),Math.abs(m)).getHexString();q.addColorStop(0,h(-.45));q.addColorStop(.5,h(0));q.addColorStop(1,h(.5));g.fillStyle=q}pr*=1.12;g.beginPath();g.ellipse(px,py,pr,pr*1.18,0,0,7);g.fill();g.lineWidth=3;g.strokeStyle=K;g.stroke();
        g.fillStyle=K;g.beginPath();g.ellipse(px,py,pr*.55,pr*.68,0,0,7);g.fill();
        g.fillStyle='#fff';g.beginPath();g.ellipse(px-pr*.34,py-pr*.5,pr*.4,pr*.34,-.5,0,7);g.fill();g.beginPath();g.arc(px+pr*.4,py+pr*.5,pr*.17,0,7);g.fill();g.fillStyle='rgba(40,20,70,.20)';g.fillRect(-60,-ry,120,ry*.5);
        if(lid){g.fillStyle=f.lid??'#00000055';g.fillRect(-60,-60,120,60-ry+lid)}
        g.restore();g.lineWidth=6;g.strokeStyle=K;g.beginPath();g.ellipse(0,0,rx,ry,0,0,7);g.stroke();
        if(f.lash){g.lineWidth=7;g.beginPath();g.ellipse(0,0,rx+2,ry+2,0,s>0?-1.9:-2.9,s>0?-.25:-1.25);g.stroke();g.beginPath();g.moveTo(s*rx*.85,-ry*.55);g.lineTo(s*(rx+15),-ry*.95);g.stroke()}
        g.restore()};
      const B=(s,dy,tilt,c=0)=>{const a=[s*(ex-27),ey-40+dy+tilt],m=[s*ex,ey-52+dy-c],b=[s*(ex+30),ey-41+dy-tilt*.6];g.fillStyle=brow;g.strokeStyle=brow;g.lineWidth=3;g.beginPath();g.moveTo(a[0],a[1]-bw*.62);g.quadraticCurveTo(m[0],m[1]-bw*.5,b[0],b[1]);g.quadraticCurveTo(m[0],m[1]+bw*.75,a[0],a[1]+bw*.62);g.closePath();g.fill();g.stroke()};
      const mouth=(w,h,y,teeth=true)=>{g.beginPath();g.moveTo(-w,y);g.quadraticCurveTo(0,y-h*.16,w,y);g.quadraticCurveTo(w*.9,y+h,0,y+h);g.quadraticCurveTo(-w*.9,y+h,-w,y);g.fillStyle='#7a1526';g.fill();g.save();g.clip();if(teeth){g.fillStyle='#fff';g.fillRect(-w,y-10,w*2,10+h*.25)}g.fillStyle='#ff7183';g.beginPath();g.ellipse(0,y+h*1.05,w*.6,h*.42,0,0,7);g.fill();g.restore();g.lineWidth=6;g.strokeStyle=K;g.stroke()};
      const line=(pts,w=7)=>{g.strokeStyle=K;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);g.quadraticCurveTo(...pts[1],...pts[2]);g.stroke()};
      const r=f.er??1;
      if(f.cheek!==0){g.fillStyle='rgba(255,90,90,.20)';for(const s of[-1,1]){g.beginPath();g.ellipse(s*66,30,18,11,0,0,7);g.fill()}}
      if(f.freckle){g.fillStyle='rgba(150,70,30,.55)';for(const s of[-1,1])for(const[a,b]of[[50,24],[62,30],[72,22]]){g.beginPath();g.arc(s*a,b,3.2,0,7);g.fill()}}
      if(f.warpaint)f.warpaint(g,K);
      if(i===0){for(const s of[-1,1]){E(s,23*r,27*r,15,-s*2,2);B(s,2,9)}line([[-20,58],[4,66],[26,52]])}
      if(i===1){for(const s of[-1,1]){E(s,25*r,23*r,12,-s*5,3);B(s,12,20)}mouth(34,38,42)}
      if(i===2){for(const s of[-1,1]){g.strokeStyle=K;g.lineWidth=9;g.beginPath();g.moveTo(s*(ex+22),ey-18);g.lineTo(s*(ex-18),ey);g.lineTo(s*(ex+22),ey+18);g.stroke();B(s,-2,-10)}mouth(24,34,46,false)}
      if(i===3){for(const s of[-1,1]){g.strokeStyle=K;g.lineWidth=7;g.beginPath();for(let a=0;a<15;a+=.3)g.lineTo(s*ex+Math.cos(a)*a*1.7,ey+Math.sin(a)*a*1.7);g.stroke();B(s,-6,-12)}
        line([[-26,60],[-8,44],[2,60]]);line([[2,60],[14,74],[28,56]]);g.fillStyle='#ff7183';g.beginPath();g.ellipse(14,74,10,15,-.2,0,7);g.fill();g.lineWidth=5;g.stroke()}
      if(i===4){for(const s of[-1,1]){g.strokeStyle=K;g.lineWidth=10;g.beginPath();g.arc(s*ex,ey+10,22,PI*1.1,PI*1.9);g.stroke();B(s,-8,-2,6)}mouth(40,42,36)}
      if(i===5){for(const s of[-1,1]){E(s,27*r,32*r,22,s*6,-10);B(s,-16,-12,6)}line([[-16,58],[0,68],[16,58]]);g.lineWidth=5;g.beginPath();g.moveTo(-26,54);g.lineTo(-20,60);g.moveTo(26,54);g.lineTo(20,60);g.stroke()}
      if(i===6){for(const s of[-1,1]){E(s,29*r,34*r,8,0,0);B(s,-18,-14)}g.beginPath();g.moveTo(-34,62);for(let k=1;k<=6;k++)g.lineTo(-34+k*11.3,62+(k%2?-10:6));g.lineWidth=8;g.strokeStyle=K;g.stroke();g.fillStyle='#8fdcff';g.beginPath();g.ellipse(84,-30,7,12,0,0,7);g.fill();g.lineWidth=3;g.stroke()}
      if(i===7){for(const s of[-1,1]){E(s,24*r,17*r,13,s>0?-6:6,-1);B(s,s>0?-14:10,s>0?-2:10)}line([[-22,56],[14,70],[34,42]],8)}
      // 8/9 Blinzeln, 10 Zaehne zusammenbeissen, 11 Staunen
      if(i===8||i===9){for(const s of[-1,1]){g.strokeStyle=K;g.lineWidth=8;g.beginPath();g.moveTo(s*(ex-23),ey+4);g.quadraticCurveTo(s*ex,ey+17,s*(ex+24),ey+2);g.stroke();if(f.lash){g.beginPath();g.moveTo(s*(ex+18),ey+6);g.lineTo(s*(ex+32),ey+14);g.stroke()}B(s,i===9?12:4,i===9?20:9)}if(i===8)line([[-20,58],[4,66],[26,52]]);else mouth(34,38,42)}
      if(i===10){for(const s of[-1,1]){E(s,25*r,20*r,10,-s*5,3);B(s,15,23)}g.beginPath();g.roundRect(-36,42,72,28,11);g.fillStyle='#fff';g.fill();g.lineWidth=6;g.strokeStyle=K;g.stroke();g.lineWidth=3.5;g.beginPath();for(const x of[-20,-7,7,20]){g.moveTo(x,43);g.lineTo(x,69)}g.moveTo(-35,56);g.lineTo(35,56);g.stroke()}
      if(i===11){for(const s of[-1,1]){E(s,28*r,32*r,14,0,0);B(s,-18,-4,8)}g.beginPath();g.ellipse(0,62,17,22,0,0,7);g.fillStyle='#7a1526';g.fill();g.lineWidth=6;g.strokeStyle=K;g.stroke();g.fillStyle='#ff7183';g.beginPath();g.ellipse(0,74,10,7,0,0,7);g.fill()}
      if(f.mask){g.fillStyle='#1c1636';g.beginPath();g.moveTo(-130,14);g.quadraticCurveTo(0,30,130,14);g.lineTo(130,140);g.lineTo(-130,140);g.closePath();g.fill();g.lineWidth=7;g.strokeStyle='#6a4dff';g.beginPath();g.moveTo(-130,14);g.quadraticCurveTo(0,30,130,14);g.stroke();g.lineWidth=4;g.strokeStyle='#3a3070';for(const y of[50,72]){g.beginPath();g.moveTo(-60,y-4);g.quadraticCurveTo(0,y+8,60,y-4);g.stroke()}}
      g.restore();
    }
  });
}
export function makeGeo(d){
  const gk=d.gk||d.id;if(geoCache[gk])return geoCache[gk];
  const b=new Build(d);if(!d.noBase)defaultBody(b,d);d.dress(b,d,P);EX[d.id]?.(b,d,P);
  const g=b.g.build(true),hr=b.r.hr;
  // gemalter Farbverlauf: unten dunkler, oben heller; Haare und Kopf mit Glanzband
  {const c=g.attributes.color,p=g.attributes.position,q=g.attributes.skinIndex,n=g.attributes.normal,H=b.r.wp[3][1],hy=H+hr*.93;for(let i=0;i<c.count;i++){const y=p.getY(i);let k=.84+.2*ss(0,H*1.05,y);const head=q.getX(i)===3||q.getX(i)>15;if(head){const r=Math.hypot(p.getX(i),y-hy,p.getZ(i))/hr;if(r>1.035)k*=.86+.22*ss(-.2,.9,n.getY(i))}else k*=.9+.12*ss(-.7,.6,n.getY(i));if(Math.max(c.getX(i),c.getY(i),c.getZ(i))>1.02)continue;c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}}
  const fg=new THREE.SphereGeometry(hr*1.012,24,18,PI/2-.98,1.96,PI/2-.86,1.78);fg.scale(1,1.06,.97);fg.translate(0,hr*.93,0);
  if(d.recol){const c=g.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,...d.recol(c.getX(i),c.getY(i),c.getZ(i)))}
  return geoCache[gk]={g,fg,r:b.r,tex:faceTex(d)};
}
export class Char{
  constructor(id,o={}){
    const d=typeof id==='string'?DEFS[id]:id;this.d=d;const q=makeGeo(d);this.r=q.r;
    this.g=new THREE.Group();this.body=new THREE.Group();this.g.add(this.body);
    this.bones=BN.map((n,i)=>{const b=new THREE.Bone();b.name=n;b.position.set(...q.r.pos[i]);return b});
    PAR.forEach((p,i)=>{if(p<0)this.body.add(this.bones[i]);else this.bones[p].add(this.bones[i])});
    this.b=Object.fromEntries(BN.map((n,i)=>[n,this.bones[i]]));
    this.body.updateMatrixWorld(true);
    const sk=new THREE.Skeleton(this.bones);
    this.mat=toon({rim:d.glow,keep:1,rimA:.1});this.ink=ink(1.15);
    this.mesh=new THREE.SkinnedMesh(q.g,this.mat);this.line=new THREE.SkinnedMesh(q.g,this.ink);
    for(const m of[this.mesh,this.line]){m.frustumCulled=false;this.body.add(m);m.bind(sk,new THREE.Matrix4())}
    this.mesh.castShadow=!o.noShadow;this.mesh.receiveShadow=false;
    this.tex=q.tex.clone();this.tex.repeat.set(.25,1/3);this.bl=1+Math.random()*3;this.air=false;
    this.fmat=toon({map:this.tex,transparent:true,offset:4,keep:1,rimA:0});
    this.face=new THREE.Mesh(q.fg,this.fmat);this.face.renderOrder=2;this.b.head.add(this.face);
    this.setFace('neutral');
    if(d.extra)d.extra(this);
    this.dv=[0,1,2,3].map(()=>({x:0,z:0,vx:0,vz:0}));this.lp=V();this.ly=0;this.first=true;
  }
  setFace(n){if(this.fn===n)return;this.fn=n;this.fi=FACE[n]??0;this.cell(this.fi)}
  cell(i){this.ci=i;this.tex.offset.set((i%4)*.25,1-((i>>2)+1)/3)}
  flash(a,c=0xffffff){for(const m of[this.mat,this.fmat]){m.userData.u.uFlashA.value=a;m.userData.u.uFlash.value.set(c)}}
  set rim(v){this.mat.userData.u.uRimA.value=v}
  // Pose-Array auf Knochen legen (Grad)
  pose(p,auto=true){
    const b=this.b,R=this.r,s=(n,x,y,z)=>b[n].rotation.set(x*D2R,y*D2R,z*D2R,'YXZ');
    s('hips',p[3],p[4],p[5]);s('spine',p[6],p[7],p[8]);s('chest',p[9],p[10],p[11]);s('head',p[12],p[13],p[14]);
    s('armL',p[15],p[16],p[17]);b.foreL.rotation.set(p[18]*D2R,p[19]*D2R,0,'YXZ');
    s('armR',p[20],-p[21],-p[22]);b.foreR.rotation.set(p[23]*D2R,-p[24]*D2R,0,'YXZ');
    s('legL',p[25],p[26],p[27]);b.shinL.rotation.x=p[28]*D2R;b.footL.rotation.x=p[29]*D2R;
    s('legR',p[30],-p[31],-p[32]);b.shinR.rotation.x=p[33]*D2R;b.footR.rotation.x=p[34]*D2R;
    const c=a=>Math.cos(a*D2R),dL=c(p[25])*c(p[27])*R.La+c(p[25]+p[28])*c(p[27])*R.Lb,dR=c(p[30])*c(p[32])*R.La+c(p[30]+p[33])*c(p[32])*R.Lb;
    if(this.air)auto=false;let base=auto?Math.max(dL,dR)+R.ank+.02:R.pos[0][1];if(auto)base=lerp(base,.17*R.l,ss(48,86,Math.abs(p[3])));
    b.hips.position.set(p[0],base+p[1],p[2]);
  }
  // Haare, Baender, Mantel schwingen nach
  dyn(dt){
    // Blinzeln
    if((this.bl-=dt)<0){this.bl=Math.random()<.2?.16:1.6+Math.random()*3;this.bt=.1}if(this.bt>0){this.bt-=dt;const c=this.bt>0?{0:8,5:8,1:9,7:9}[this.fi]??this.fi:this.fi;if(c!==this.ci)this.cell(c)}
    const g=this.g,wx=g.position.x,wy=g.position.y,wz=g.position.z;
    if(this.first||dt<=0){this.lp.set(wx,wy,wz);this.ly=g.rotation.y;this.first=false;if(dt<=0)return}
    const vx=clamp((wx-this.lp.x)/dt,-12,12),vz=clamp((wz-this.lp.z)/dt,-12,12),vy=clamp((wy-this.lp.y)/dt,-12,12),c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);
    const f=vz*c+vx*s,r=vx*c-vz*s,yr=clamp(angd(this.ly,g.rotation.y)/dt,-10,10);this.lp.set(wx,wy,wz);this.ly=g.rotation.y;
    const hx=this.b.hips.rotation.x+this.b.chest.rotation.x*.6;dt=Math.min(dt,.033);
    const ch=this.b.chest.rotation;const cv=(ch.y-(this.cy??ch.y))/Math.max(dt,.001);this.cy=ch.y;
    this.dv.forEach((v,i)=>{const k=(this.d.dynK||[90,90,120,90])[i],tx=f*.1+vy*.05-(i===2?hx*.5:0),tz=-r*.08-(yr+clamp(cv,-12,12)*.6)*.05;
      v.vx+=((tx-v.x)*k-v.vx*9)*dt;v.vz+=((tz-v.z)*k-v.vz*9)*dt;v.x=clamp(v.x+v.vx*dt,-1.3,1.3);v.z=clamp(v.z+v.vz*dt,-1,1);
      const b=this.bones[16+i],b0=(this.d.dynR||[])[i]||[0,0,0];b.rotation.set(b0[0]+v.x,b0[1],b0[2]+v.z)});
  }
  wp(bone,o=V()){return this.b[bone].getWorldPosition(o)}
  dispose(){this.mesh.skeleton.dispose();this.mat.dispose();this.ink.dispose();this.fmat.dispose();this.tex.dispose()}
}
const angd=(a,b)=>{let d=(b-a)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return d};
