import {BEAT} from './anim.js';
// Mitschueler: viele Figuren mit wenigen Zeichenaufrufen (jedes Koerperteil einmal, vielfach gezeichnet)
import {THREE,V,GeoB,P,M,toon,ink,rnd,pick,clamp,lerp,damp,angDiff,PI} from './core.js';
const SK=[0xf6cfa8,0xe8ae7e,0xc98a5a,0x9a6238,0x6e4326],HA=[0x2a1c16,0x5a3418,0x8a5526,0xe8b84a,0xc8502a,0x1c1a28,0xf07aa8,0x3a8fd8],SH=[0xff5a4a,0x2e9bf0,0xffc62e,0x3ecf7a,0xb06cf0,0xff8a2b,0xffffff,0xf06cae,0x27c4c4],PA=[0x2f4272,0x3a3a4a,0x6a4a34,0x24506a,0x5a6a8a,0x402a52];
const W=0xffffff,_m=new THREE.Matrix4(),_r=new THREE.Matrix4(),_h=new THREE.Matrix4(),_c=new THREE.Color(),_e=new THREE.Euler(),_q=new THREE.Quaternion(),_p=V(),_s=V();
const mat=(x,y,z,rx=0,ry=0,rz=0,s=1,sy=s)=>new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),_s.set(s,sy,s));
function parts(){
  const t=new GeoB().add(P.cap(.155,.2,10),W,M(0,.2,0,0,0,0,1.06,1,.78)).add(P.cyl(.17,.185,.1,12),0xdddddd,M(0,.02,0,0,0,0,1,1,.78)).add(P.tor(.075,.022,5,10),0xe6e6e6,M(0,.43,0,90,0,0)).add(P.box(.13,.1,.02,.01),0xbdbdbd,M(.03,.16,.125)).add(P.sph(.085,8,6),W,M(.17,.34,0)).add(P.sph(.085,8,6),W,M(-.17,.34,0));
  const l=new GeoB().add(P.cap(.07,.36,8),W,M(0,-.24,0)).add(P.cyl(.082,.088,.07,8),0xdcdcdc,M(0,-.46,0));
  const s=new GeoB().add(P.sph(.085,8,6),W,M(0,-.54,.05,0,0,0,1,.72,1.5)).add(P.box(.16,.045,.27,.02),0xf4f4f4,M(0,-.6,.05));
  const a=new GeoB().add(P.cap(.047,.34,8),W,M(0,-.2,0)).add(P.sph(.068,8,6),W,M(0,-.43,.01));
  const h=new GeoB().add(P.sph(.235,14,10),W,M(0,.2,0,0,0,0,1,1.04,.96)).add(P.sph(.045,6,5),0xf0f0f0,M(.23,.18,0)).add(P.sph(.045,6,5),0xf0f0f0,M(-.23,.18,0)).add(P.sph(.03,6,5),0xffc8b0,M(0,.16,.23)).add(P.cyl(.05,.055,.1,8),W,M(0,-.02,0));
  const ey=new GeoB();for(const x of[-.085,.085])ey.add(P.sph(.055,8,6),W,M(x,.235,.198,0,0,0,.85,1.1,.4)).add(P.sph(.03,6,5),0x1a1020,M(x*.95,.23,.216,0,0,0,.9,1.1,.5)).add(P.box(.085,.02,.02,.008),0x2a1a16,M(x,.315,.205,0,0,x>0?-8:8));
  ey.add(P.sph(.05,10,6),0x8a2030,M(0,.085,.205,0,0,0,1.1,.55,.4));
  const H=[new GeoB().add(P.sph(.25,12,8),W,M(0,.245,-.03,-22,0,0,1,1,1)),new GeoB().add(P.sph(.252,12,8),W,M(0,.24,-.035,-24)),new GeoB().add(P.sph(.245,12,8),W,M(0,.25,-.03,-26))];
  // Haube nur oben/hinten: Kugel nach hinten versetzt, Pony und Extras
  for(let i=-2;i<=2;i++)H[0].add(P.cone(.06,.16,6),W,M(i*.085,.44-Math.abs(i)*.02,.09,38,0,-i*14));
  H[1].add(P.cap(.075,.3,8),W,M(.2,.1,-.07,0,0,10)).add(P.cap(.075,.3,8),W,M(-.2,.1,-.07,0,0,-10)).add(P.cap(.16,.16,10),W,M(0,.12,-.14));for(let i=-1;i<=1;i++)H[1].add(P.sph(.075,8,6),W,M(i*.1,.385,.14,0,0,0,1.1,.7,.8));
  H[2].add(P.sph(.1,10,8),W,M(0,.52,-.12)).add(P.cap(.055,.24,8),W,M(0,.34,-.3,35,0,0)).add(P.sph(.07,8,6),W,M(.1,.39,.13)).add(P.sph(.07,8,6),W,M(-.06,.4,.14));
  const cap=new GeoB().add(P.sph(.258,16,8),W,M(0,.275,-.015,-8,0,0,1,.82,1)).add(P.cyl(.16,.18,.025,14),0xd8d8d8,M(0,.31,.2,8,0,0,1,1,1.05)).add(P.sph(.025,6,5),0xd8d8d8,M(0,.49,-.02));
  const b=new GeoB().add(P.box(.27,.34,.15,.06),W,M(0,.22,-.2)).add(P.box(.2,.15,.08,.03),0xcccccc,M(0,.15,-.29)).add(P.tor(.05,.014,5,10),0x888888,M(0,.41,-.19));
  return{t,l,s,a,h,ey,h0:H[0],h1:H[1],h2:H[2],cap,b}}
let PG=null;
export class Crowd{
  constructor(par,n){this.n=n;this.g=new THREE.Group();par.add(this.g);PG??=Object.fromEntries(Object.entries(parts()).map(([k,b])=>[k,b.build()]));this.im={};
    for(const k in PG){const c=n*('lsa'.includes(k)?2:1),m=new THREE.InstancedMesh(PG[k],toon({rimA:.08}),c),o=new THREE.InstancedMesh(PG[k],ink(.95),c);m.castShadow='tlh'.includes(k);m.frustumCulled=o.frustumCulled=false;o.instanceMatrix=m.instanceMatrix;if(k==='ey')o.visible=false;m.setColorAt(0,_c.set(W));this.g.add(m,o);this.im[k]={m,o}}
    this.k=Array.from({length:n},(_,i)=>{const o={i,p:V(),yaw:rnd(6),v:0,st:'idle',t:rnd(5),ph:rnd(6),s:rnd(.9,1.02),hs:i%4===3?'cap':'h'+(i%3),bag:rnd()<.55,y:0,vy:0,fl:0,on:true,seed:rnd(9),sq:0};
      const sk=pick(SK);o.sk=sk;this.col('h',i,sk);this.col('a',i*2,sk);this.col('a',i*2+1,sk);this.col('ey',i,W);this.col('t',i,pick(SH));const pa=pick(PA);this.col('l',i*2,pa);this.col('l',i*2+1,pa);const sc=pick(SH);this.col('s',i*2,sc);this.col('s',i*2+1,sc);this.col('b',i,pick(SH));const hc=pick(HA);for(const k of['h0','h1','h2'])this.col(k,i,hc);this.col('cap',i,pick(SH));return o})}
  col(k,i,c){(this.cl??={})[k+i]=new THREE.Color(c)}
  put(k,ci,m){const I=this.im[k],j=this.ct[k]++;I.m.setMatrixAt(j,m);I.m.setColorAt(j,this.cl[k+ci])}
  // Haltung: a = Arme hoch 0..1, Sitz, Stolpern, Werfen
  draw(dt,c){const I=this.im;this.ct={};for(const k in I)this.ct[k]=0;
    for(const o of this.k){const i=o.i;if(!o.on||c&&(Math.abs(o.p.x-c.x)>17||o.p.z-c.z>8||o.p.z-c.z<-16)){o.ph+=dt*6;o.t+=dt;continue}
      o.t+=dt;const run=clamp(o.v/5),w=o.v>.25;o.ph+=dt*(w?5+o.v*2.1:0);const sn=Math.sin(o.ph),sit=o.st==='sit',ch=o.st==='cheer',th=o.st==='throw',tp=o.st==='trip';
      const hop=ch?Math.abs(Math.sin(BEAT.v*PI+(o.i&1)*PI/2))*.24:w?Math.abs(Math.cos(o.ph))*.05*(1+run):0,br=Math.sin(o.t*3+o.seed)*.02;
      const hy=sit?.42:.62,tilt=tp?-.9:sit?.05:w?.12+run*.2:0,sq=1+(ch?Math.sin(o.t*14+o.seed*2)*.05:br);
      const rx=o.rx||0,pu=o.st==='punch',ki=o.st==='kick',hi=o.st==='hit',fl=o.st==='fly',gd=o.st==='guard',pn=o.st==='panic',tu=o.tw||0,ht=tu<.45?-tu/.45*.3:tu<.65?.45:.45*(1-(tu-.65)/.35);
      _r.copy(mat(o.p.x,o.p.y+o.y+hop+(fl?.7*(1-Math.cos(rx))*Math.min(1,o.y+o.p.y):0),o.p.z,rx,o.yaw+(o.spin||0),0,o.s));
      const T=_r.clone().multiply(mat(0,hy,0,pu?ht:ki?-ht*.8:hi?-.35:gd?tilt+.12:tilt,w?sn*.12:Math.sin(o.t*1.3+o.seed)*.08,ch?Math.sin(o.t*7+o.seed)*.1:0,1,sq));
      this.put('t',i,T);if(o.bag&&!sit)this.put('b',i,T);
      const Hh=T.clone().multiply(mat(0,.46,.0,-tilt*.7+(ch?-.18:0)+(sit?.16:0),(o.look||0)+(w?-sn*.1:Math.sin(o.t*.9+o.seed*3)*.25),Math.sin(o.t*2.1+o.seed)*.05));this.put('h',i,Hh);this.put('ey',i,Hh);this.put(o.hs,i,Hh);
      for(let j=0;j<2;j++){const s=j?-1:1,A=w?sn*s*(.5+run*.55):0,lx=sit?-1.5:tp?-.5+j*.6:-A;const L=_r.clone().multiply(mat(s*.085,hy,0,ki&&j===o.pj?(tu<.45?tu*1.2:tu<.65?-1.55:-1.55*(1-(tu-.65)/.35)):fl?Math.sin(o.t*22+j*3)*.9:lx,0,s*.04));this.put('l',i*2+j,L);this.put('s',i*2+j,L);
        let ax=A*1.1,az=s*.16;if(ch){ax=-2.8+Math.sin(o.t*14+o.seed+j)*.3;az=s*.3}else if(tp){ax=-2;az=s*.9}else if(sit){ax=-.95;az=s*-.1}else if(o.st==='chat'&&j===(o.i&1)){ax=-.9+Math.sin(o.t*4+o.seed)*.4;az=s*.35}
        if(gd||pu||ki){ax=(j?-1.75:-1.05)+Math.sin(o.t*8+o.seed+j*2)*.2;az=s*-.3;if(pu&&j===o.pj){ax=tu<.45?-1.3+tu*4:tu<.65?-1.7:-1.5;az=0}}else if(hi){ax=-.7;az=s*.8}else if(fl||pn){ax=-2.7+Math.sin(o.t*20+j*2+o.seed)*.5;az=s*.5}else if(o.st==='down'){ax=-2.2+j*.9;az=s*.7}
        if(th&&j){const u=o.tw||0;ax=u<.55?lerp(-.3,-3.3,u/.55):lerp(-3.3,-.6,(u-.55)/.45)}
        this.put('a',i*2+j,T.clone().multiply(mat(s*.2,.35,0,ax,0,az)))}}
    for(const k in I){const q=I[k];q.m.count=q.o.count=this.ct[k];q.m.visible=this.ct[k]>0;q.o.visible=q.m.visible&&k!=='ey';q.m.instanceMatrix.needsUpdate=true;q.m.instanceColor.needsUpdate=true}}
  show(v){this.g.visible=v}
}
// ---------- Papierflieger ----------
function planeGeo(){const g=new THREE.BufferGeometry(),a=[0,0,.34],L=[-.24,.05,-.2],R=[.24,.05,-.2],c1=[-.035,.02,-.22],c2=[.035,.02,-.22],k=[0,-.1,-.2];
  g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...c1,...L,...a,...R,...c2,...a,...k,...c1,...a,...c2,...k],3));g.computeVertexNormals();return g}
export class Planes{
  constructor(par,n=22){this.n=n;const G=new GeoB().add(planeGeo(),0xffffff).build();this.m=new THREE.InstancedMesh(G,toon({side:THREE.DoubleSide,glow:.35,rimA:0}),n);const ik=new THREE.MeshBasicMaterial({color:0x14101f,wireframe:true});this.o=new THREE.InstancedMesh(G,ik,n);this.o.instanceMatrix=this.m.instanceMatrix;for(const q of[this.m,this.o]){q.frustumCulled=false;par.add(q)}this.m.castShadow=true;this.k=Array.from({length:n},()=>({on:false,p:V(),v:V(),t:0,r:0}));this.i=0;
    for(let i=0;i<n;i++)this.m.setColorAt(i,_c.set(pick([0xffffff,0xfff2b8,0xcdeaff,0xffd6e6,0xd8ffd0])))}
  clear(){for(const k of this.k)k.on=false}
  launch(x,y,z,yaw,o={}){const k=this.k[this.i=(this.i+1)%this.n],s=o.sp??rnd(4.6,7);Object.assign(k,{on:true,gr:0,t:0,mine:0,tgt:null,c:rnd(-.7,.7),lift:rnd(.2,1.1),life:rnd(3,5.5),r:0,hit:0},o);k.p.set(x,y,z);k.v.set(Math.sin(yaw)*s,o.vy??rnd(.6,1.6),Math.cos(yaw)*s);k.yaw=yaw;k.s=s;return k}
  update(dt){const Z=new THREE.Matrix4().makeScale(0,0,0);this.k.forEach((k,i)=>{if(!k.on){this.m.setMatrixAt(i,Z);return}k.t+=dt;
      if(!k.gr){if(k.tgt){const a=Math.atan2(k.tgt.x-k.p.x,k.tgt.z-k.p.z);k.yaw+=angDiff(k.yaw,a)*(1-Math.exp(-7*dt));k.v.y=damp(k.v.y,(1.5-k.p.y)*2.4,6,dt)}else{k.yaw+=k.c*dt*(1+.5*Math.sin(k.t*2));k.v.y+=(Math.sin(k.t*2.4+k.lift*5)*1.5-.62-k.t*.22)*dt}
        k.p.x+=Math.sin(k.yaw)*k.s*dt;k.p.z+=Math.cos(k.yaw)*k.s*dt;k.p.y+=k.v.y*dt;k.r=damp(k.r,clamp(-k.c*.9,-.8,.8),3,dt);
        if(k.p.y<.06){k.p.y=.06;k.gr=1;k.t=0;k.r=.3}if(k.t>9)k.on=false}
      else if(k.t>16)k.on=false;
      this.m.setMatrixAt(i,mat(k.p.x,k.p.y,k.p.z,k.gr?0:-Math.atan2(k.v.y,k.s),k.yaw,k.r,1.5))});this.m.instanceMatrix.needsUpdate=true}
}
// ---------- Zuschauer draussen an den Klassenfenstern ----------
export class Fans{
  constructor(par,xs,z){this.g=new THREE.Group();par.add(this.g);this.cr=new Crowd(this.g,xs.length);this.pl=new Planes(this.g,6);this.z=z;this.ex=0;this.cr.k.forEach((s,i)=>{s.p.set(xs[i],.5,z-rnd(.1,.5));s.bag=false;s.hx=xs[i];s.base='idle';s.ot=rnd(-1,2);s.up=0;s.pt=rnd(4,14)})}
  cheer(t){this.ex=Math.max(this.ex,t)}
  update(dt,G){if(!this.g.visible||!this.g.parent.visible)return;this.ex=Math.max(0,this.ex-dt);const m=G.me&&G.foe?(G.me.p.x+G.foe.p.x)/2:0;
    for(const s of this.cr.k){s.ot-=dt;if(s.ot<0){s.ot=rnd(3,9);s.want=rnd()<.8?1:0}s.up=damp(s.up,s.want||this.ex>0?1:0,5,dt);s.p.y=lerp(-.6,.55,s.up);const a=Math.atan2(m-s.p.x,-this.z+.4);s.yaw=damp(s.yaw>3?0:s.yaw,clamp(a,-.8,.8),4,dt);
      if(s.st==='throw'){s.tw+=dt*2.6;if(s.tw>.6&&!s.thr){s.thr=1;if(Math.abs(s.p.x+5.2)<1)this.pl.launch(s.p.x,1.9,this.z+.5,rnd(.1,.9),{sp:5,vy:.7,c:rnd(-.2,.2)})}if(s.tw>=1)s.st='idle'}else{s.st=this.ex>0?'cheer':'idle';if((s.pt-=dt)<0){s.pt=rnd(7,16);s.st='throw';s.tw=0;s.thr=0}}}
    this.cr.draw(dt);this.pl.update(dt)}
}
