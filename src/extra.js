// Zusatz-Ausruestung: macht jede Figur unverwechselbar (Umhaenge, Schals, Leuchtteile)
import {THREE,PI} from './core.js';
const GL=(c,k=2.1)=>new THREE.Color(c).multiplyScalar(k);
// wehendes Tuch, haengt an Knochen nach unten; zackiges Ende
function cloth(b,bone,col,w0,w1,len,o={}){const n=o.n??4,sh=new THREE.Shape();sh.moveTo(-w0/2,0);sh.lineTo(-w1/2,-len);for(let i=0;i<n;i++){const x=-w1/2+w1*(i+.5)/n,x2=-w1/2+w1*(i+1)/n;sh.lineTo(x,-len-(o.cut??.06)*(i&1?1.4:1));sh.lineTo(x2,-len+(i===n-1?0:.02))}sh.lineTo(w0/2,0);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:.014,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1});const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)+x*x*(o.curve??1.1))}g.computeVertexNormals();b.add(bone,g,col,o.x??0,o.y??0,o.z??0,o.rx??0,o.ry??0,o.rz??0)}
const boltG=(s)=>{const sh=new THREE.Shape();[[.02,.13],[-.07,-.01],[-.01,-.01],[-.035,-.13],[.07,.03],[.01,.03],[.05,.13]].forEach((p,i)=>i?sh.lineTo(p[0]*s,p[1]*s):sh.moveTo(p[0]*s,p[1]*s));return new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false})};
export const DYN={blitz:[,,,[0,.17,-.13]],kick:[[0,.3,-.24],[0,.3,-.24]],brocken:[[.05,.22,-.25],[-.05,.22,-.25]],formel:[,,,[0,.17,-.15]],pixel:[,,[0,.03,-.14]],schatten:[,,,[.06,.17,-.15]],ollie:[,,[0,.02,-.14]],toxi:[,,[0,.12,0]]};
export const EX={
blitz(b,d,P){const R=0xff4a2e,Y=0xffe45c;b.add('chest',P.tor(.1,.05,8,18),R,0,.2,0,82,0,0,1.1,1,1).add('chest',P.sph(.055,10,8),R,0,.19,-.13);
  cloth(b,'dyn3',R,.1,.17,.56,{x:.05,rz:9,n:2});cloth(b,'dyn3',0xd93a22,.1,.15,.44,{x:-.05,rz:-10,n:2,z:.02});b.add('dyn3',P.box(.17,.05,.03,.006),Y,.14,-.48,.01,0,0,9).add('dyn3',P.box(.14,.045,.03,.006),Y,-.12,-.37,.03,0,0,-10);
  b.add('chest',boltG(1.5),GL(0xfff27a,1.7),0,.035,.152,-3);
  for(const s of['foreL','foreR']){b.add(s,P.cyl(.066,.062,.13,12),0x23264f,0,-.13,0);b.add(s,P.tor(.066,.011,6,14),GL(Y,1.5),0,-.1,0,90).add(s,P.tor(.064,.011,6,14),GL(Y,1.5),0,-.16,0,90)}
  b.both('leg',P.box(.014,.26,.035,.005),GL(Y,1.4),.112,-.12,0,0,0,2);b.both('shin',P.sph(.075,10,8),0x23264f,0,0,.035,0,0,0,.95,1,.7).both('shin',boltG(.5),GL(Y,1.5),0,0,.088)},
toxi(b,d,P){const G=0x7be03a;b.add('chest',P.cyl(.12,.12,.34,14),GL(0x6dff2a,1.35),0,.02,-.25).add('chest',P.cyl(.135,.135,.06,14),0x2a2440,0,.2,-.25).add('chest',P.cyl(.135,.135,.06,14),0x2a2440,0,-.16,-.25).add('chest',P.sph(.05,8,6),0xff5ec4,0,.26,-.25);for(const y of[-.06,.05,.13])b.add('chest',P.tor(.122,.008,5,16),0x2a2440,0,y,-.25,90);
  for(const s of[-1,1]){b.add('chest',P.tor(.13,.018,6,14,PI),0x2a2440,s*.13,.16,-.14,10,s*70,0);b.add('chest',P.box(.03,.36,.02,.006),0x2a2440,s*.15,.02,.13,2,s*12,s*-3)}
  b.both('arm',P.sph(.115,12,8),G,0,.01,0,0,0,0,1,.7,1);b.add('hips',P.box(.4,.05,.33,.02),0x2a2440,0,.09,0);for(const[x,c]of[[-.13,0x6dff2a],[0,0xff5ec4],[.13,0x5fe0ff]])b.add('hips',P.cyl(.026,.026,.1,8),GL(c,1.5),x,.07,.185-Math.abs(x)*.25).add('hips',P.cyl(.018,.018,.03,8),0xffffff,x,.13,.185-Math.abs(x)*.25);},
kick(b,d,P){const h=.255,hy=b.hy,Y=0xffb02e;for(let i=0;i<8;i++){const a=(-34+i*24)*PI/180;b.add('head',P.cone(.075,.25-Math.abs(i-3)*.014,7),i&1?GL(0xff5a1e,1.5):GL(0xffc23a,1.35),0,hy+.03+Math.cos(a)*h*1.38,Math.sin(-a)*h*1.32,-a*57-18)}
  b.add('head',P.tor(h*1.04,.024,6,26),0xffffff,0,hy+h*.36,-.005,84,0,0,1,1,1.5);for(const[q,s]of[['dyn0',1],['dyn1',-1]])cloth(b,q,0xffffff,.05,.07,.26,{rz:s*14,n:1,cut:.03,curve:0});
  for(let i=0;i<9;i++){const a=i/9*PI*2;b.add('spine',P.cone(.045,.15+(i%2)*.05,5),i&1?0xffb02e:0xffe14a,Math.sin(a)*.168,.02,Math.cos(a)*.132)}
  b.both('leg',P.box(.014,.25,.05,.005),0xf03226,.135,-.11,0);b.both('shin',P.cyl(.093,.09,.035,12),0xffe14a,0,-.03,0).both('shin',P.box(.1,.19,.03,.012),GL(0xffb02e,1.2),0,-.15,.085);
  for(const s of['foreL','foreR'])b.add(s,P.cyl(.064,.06,.07,12),0xffffff,0,-.17,0);b.sym('armL',P.box(.01,.01,.01,.001),0xffe14a,0,-.1,0)},
bass(b,d,P){const C=0x3df0ff,A=0xffc93a;b.add('chest',P.box(.42,.46,.18,.05),0x262238,0,.02,-.27);for(const[y,r]of[[.13,.085],[-.08,.12]])b.add('chest',P.cyl(r,r,.03,18),0xffffff,0,y,-.365,90).add('chest',P.cyl(r*.8,r*.8,.04,18),0x14101f,0,y,-.367,90).add('chest',P.sph(r*.38,10,8),GL(C,1.5),0,y,-.385,0,0,0,1,1,.5);for(const s of[-1,1])b.add('chest',P.box(.06,.4,.03,.012),0x262238,s*.16,.04,.135,3,s*10,0);
  b.add('chest',P.tor(.13,.018,6,22),GL(A,1.15),0,.13,.1,38,0,0,1,1.25,1).add('chest',P.cyl(.045,.045,.02,14),GL(A,1.2),0,-.02,.195,84);
  for(let i=-3;i<=3;i++)if(i)b.add('spine',P.box(.026,.05+((i*i*5)%4)*.022,.015,.003),GL(i&1?C:0xff4fd0,1.5),i*.036,.02+((i*i*5)%4)*.011,.172);
  b.both('fore',P.tor(.1,.014,6,16),GL(C,1.4),0,-.16,0,90);b.both('arm',P.sph(.14,12,8),0x8a4df0,.02,.0,0,0,0,0,1,.72,1);b.both('shin',P.sph(.115,10,8),0x3a3458,0,.02,.05,0,0,0,1,1,.7)},
pixel(b,d,P){const h=.29,hy=b.hy,C=0x3df0ff,K=0xff5fb8;b.add('head',P.box(.46,.11,.05,.015),0x2c2f6b,0,hy+h*.64,h*.93,-32).add('head',P.box(.4,.065,.05,.01),GL(C,1.5),0,hy+h*.645,h*.955,-32);
  let y=0,z=0;for(let k=0;k<8;k++){const s=.095-k*.004;b.add('dyn2',P.box(s,s,s,.006),k>5?GL(K,1.3):k&1?0x36d8f5:0x1fb0e0,0,y,z);y+=k<2?-.03:.075;z-=k<4?.085:.03}
  b.both('fore',P.box(.14,.1,.14,.02),0x2c2f6b,0,-.1,0).both('fore',P.box(.145,.025,.145,.006),GL(C,1.5),0,-.1,0);b.both('leg',P.box(.014,.3,.035,.004),GL(C,1.3),.092,-.17,0);b.both('shin',P.box(.014,.26,.035,.004),GL(C,1.3),.082,-.14,0);
  b.add('hips',P.box(.36,.06,.28,.02),0x2c2f6b,0,.05,0).add('hips',P.box(.15,.09,.05,.025),0xffffff,.12,.03,.14,0,30,0);b.add('hips',P.box(.05,.015,.02,.003),0x2c2f6b,.1,.035,.172,0,30,0).add('hips',P.sph(.014,6,5),K,.16,.04,.145);
  b.both('arm',P.box(.15,.09,.17,.02),0x36d8f5,.03,.055,0)},
tusche(b,d,P){const cc=[0xffd21e,0xff4f8a,0x19e0cc,0x8a5cff,0xff8a2b];b.add('chest',P.tor(.1,.045,8,18),0xff4f8a,0,.205,.0,80,0,0,1.1,1,1);cloth(b,'dyn2',0xff4f8a,.1,.16,.5,{x:.07,y:.42,z:-.17,rz:10,n:2});
  for(const[s,c]of[['foreL',0x19e0cc],['foreR',0xff4f8a]]){b.add(s,P.cyl(.066,.064,.05,12),c,0,-.18,0);for(let i=0;i<5;i++)b.add(s,P.sph(.022,6,5),cc[i],Math.cos(i*1.3)*.056,-.13+(i%2)*.04,Math.sin(i*1.3)*.056,0,0,0,1,1,.6)}
  for(let i=0;i<5;i++){b.add('handL',P.sph(.026,7,5),GL(0x19e0cc,1.2),(i-2)*.03,-.13,.05);b.add('handR',P.sph(.026,7,5),GL(0xff4f8a,1.2),(i-2)*.03,-.13,.05)}
  b.add('hips',P.cyl(.13,.13,.025,18),0xe9a558,-.25,.0,.02,0,0,78);for(let i=0;i<5;i++)b.add('hips',P.sph(.027,7,5),GL(cc[i],1.15),-.268,Math.cos(i*1.25)*.08,.02+Math.sin(i*1.25)*.08,0,0,0,.6,1,1);
  b.add('chest',P.cone(.1,.3,10),GL(0x19e0cc,1.25),-.575,.69,-.125,8,0,40);b.sym('head',P.sph(.032,8,6),GL(0xffd21e,1.1),.27,b.hy-.12,.03);b.both('shin',P.cyl(.075,.074,.03,12),0xffd21e,0,-.1,0).both('shin',P.cyl(.073,.072,.03,12),0xff4f8a,0,-.16,0)},
ollie(b,d,P){const h=.265,hy=b.hy;b.add('head',P.tor(h*1.12,.02,6,26),0x14101f,0,hy+h*.55,-.02,74);b.sym('head',P.cyl(.08,.088,.05,14),0x14101f,.085,hy+h*.68,h*.88,62,12,0).sym('head',P.cyl(.064,.064,.06,14),GL(0xffc23a,1.3),.086,hy+h*.69,h*.9,62,12,0);
  // Karohemd um die Huefte
  b.skirt([[.13,.19,.15],[.04,.215,.172],[-.06,.225,.182]],0xe8352e);b.add('hips',P.box(.1,.08,.07,.02),0xc2261f,0,.06,.19);for(const s of[-1,1])cloth(b,'hips',0xe8352e,.06,.09,.2,{x:s*.05,y:.05,z:.2,rz:s*16,n:1,curve:0});cloth(b,'dyn2',0xe8352e,.3,.38,.3,{y:.06,z:-.05,n:3,curve:-.6});for(const x of[-.1,0,.1])b.add('dyn2',P.box(.025,.3,.02,.004),0x23264f,x,-.1,-.05);b.add('dyn2',P.box(.34,.025,.02,.004),0x23264f,0,-.12,-.052);
  b.both('shin',P.box(.1,.1,.03,.02),0x6a6a80,0,-.03,.125);b.both('fore',P.box(.09,.09,.03,.02),0x6a6a80,0,0,-.1);b.both('fore',P.cyl(.072,.07,.05,12),0x2c9e8f,0,-.18,0);
  for(const z of[-.22,.22])for(const s of[-1,1])b.add('chest',P.sph(.03,8,6),GL(0xffc23a,1.6),.06*s+z*.88,.0+z*.47,-.315,0,0,0);b.add('chest',P.tor(.1,.01,5,16),0xd8dbe8,0,.16,.07,40)},
brocken(b,d,P){const S=[0x9c8f88,0x7f736d,0xb5a79e];for(const[s,m]of[['armL',1],['armR',-1]]){b.add(s,P.ico(.19,1),S[0],m*.02,.05,0,20,30,m*-18,1.05,.72,1.05).add(s,P.ico(.11,0),S[1],m*.08,.15,.03,40,10,0).add(s,P.ico(.085,0),S[2],m*-.03,.17,-.05,10,70,0).add(s,P.cone(.05,.13,5),GL(0xffb25a,1.4),m*.07,.22,-.04,0,0,m*-24)}
  b.add('hips',P.box(.2,.17,.06,.03),GL(0xffcf3a,1.05),0,.06,.215).add('hips',P.ico(.055,0),GL(0xff5a2a,1.5),0,.06,.25);b.sym('hips',P.cyl(.06,.06,.04,8),0xffcf3a,.17,.06,.19,78,20,0);
  for(const s of['foreL','foreR'])for(let k=0;k<3;k++)b.add(s,P.tor(.112-k*.003,.014,6,14),0xe9ddc8,0,-.07-k*.05,0,90,k*4);
  for(const[q,s]of[['dyn0',1],['dyn1',-1]])cloth(b,q,0xffffff,.05,.08,.3,{rz:s*12,n:1,curve:0});b.both('shin',P.cyl(.125,.12,.12,12),S[1],0,-.1,0).both('shin',P.ico(.09,0),S[0],0,.02,.09);b.add('head',P.box(.1,.05,.05,.02),GL(0xffb25a,1.3),0,b.hy+.13,.262)},
formel(b,d,P){const h=.275,hy=b.hy,B=0x2f8bff,C=0x8fe0ff;b.add('chest',P.tor(.115,.03,8,18),0x1d3f8f,0,.19,-.01,78,0,0,1.15,1,1);cloth(b,'dyn3',0x1d3f8f,.3,.5,.72,{n:5,z:-.01,curve:.7});cloth(b,'dyn3',B,.26,.43,.66,{n:5,z:.018,curve:.7});for(const[x,y]of[[-.07,-.3],[.07,-.3],[0,-.5]])b.add('dyn3',P.box(.07,.018,.02,.004),GL(C,1.5),x,y,-.02);b.add('dyn3',P.box(.018,.07,.02,.004),GL(C,1.5),-.07,-.3,-.02);b.sym('chest',P.cyl(.034,.034,.02,12),GL(0xffd34a,1.1),.13,.19,.1,80);
  // Rechen-Handschuh
  b.add('foreL',P.cyl(.082,.076,.17,10),0x22304f,0,-.11,0).add('foreL',P.box(.1,.13,.03,.01),GL(0x3aa8ff,1.4),0,-.11,.078);for(let i=0;i<6;i++)b.add('foreL',P.box(.02,.02,.014,.003),0xffffff,-.027+(i%3)*.027,-.135+(i>2?.03:0),.097);b.add('foreR',P.cyl(.07,.066,.04,12),B,0,-.17,0);
  for(const s of[-1,1])b.add('head',P.tor(.1,.009,6,22),GL(0x3aa8ff,1.6),s*.106,hy+.04,h*1.03+.004,-4,s*12,0);b.add('head',P.cap(.03,.14,6),GL(0x3aa8ff,1.1),.0,hy+h*1.16,h*.34,62,0,-50).add('head',P.cap(.024,.12,6),GL(0x3aa8ff,1.1),.1,hy+h*1.2,h*.16,66,0,-44)},
schatten(b,d,P){const h=.255,hy=b.hy,K=0x6a4dff,G=GL(0x8f6bff,1.7);// Maske, Schal, Schulterklingen
  cloth(b,'dyn3',K,.1,.16,.72,{x:-.08,rz:-9,n:2});cloth(b,'dyn3',0x4a34c8,.1,.15,.6,{x:.05,rz:10,n:2,z:.02});b.add('chest',P.tor(.13,.05,8,18),K,0,.2,.0,80,0,0,1.1,1,1);
  b.both('arm',P.cone(.1,.24,5),0x3a3070,.05,.09,0,0,0,-38).both('arm',P.cone(.04,.12,5),G,.13,.17,0,0,0,-38);for(const s of[-1,1])b.add('chest',P.box(.035,.44,.02,.006),0x17132a,0,.02,.158,4,0,s*36);b.add('chest',P.ico(.045,0),G,0,.03,.172);
  for(const s of['foreL','foreR'])for(let k=0;k<3;k++)b.add(s,P.tor(.062,.011,5,12),k===1?G:0x3a3070,0,-.1-k*.04,0,90,k*6);}
};
