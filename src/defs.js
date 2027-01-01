import {THREE,rings,PI,rnd,D2R} from './core.js';
import {DEFS2} from './defs2.js';
// Kleine deterministische Zufallsfolge, damit Frisuren immer gleich aussehen
const seq=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export const DEFS={
blitz:{id:'blitz',name:'Blitz',role:'Der Sprinter',special:'Schallmauer',desc:'Rast als Lichtspur durch den Raum und trifft von allen Seiten.',
  stat:{tempo:5,kraft:2,leben:3},glow:0xffd91a,hex:'#ffc400',style:'box',win:'blitz',
  body:{w:.94,h:1.02,l:.9,hr:.265,leg:1.08},dyn:[[0,.27,-.25],[0,.27,-.25]],dynR:[[.5,0,.16],[.7,0,-.2]],
  col:{skin:0xd99660,main:0xffc81e},pants:{col:0x23264f,len:.42,bag:.018},socks:{col:0xffffff,from:.72},sleeve:{len:.3,col:0x23264f},
  shoe:{col:0xff4a2e,sole:0xffffff,s:1.08},face:{eye:'#2f7fd8',brow:'#6b3d12'},
  dress(b,d,P){const h=.265,hy=b.hy,H=0xffe45c,H2=0xf7a91a;
    b.add('head',P.sph(h*1.06,20,14),H,0,hy+.035,-.035,-18,0,0,1,1,1);
    const r=seq(7);// nach hinten geblasene Stacheln
    for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){const a=-10-i*26+r()*8,x=j*.085*(1-i*.05);
      const R=h*.98,th=a*D2R,y=Math.cos(th)*R,z=Math.sin(th)*R;
      if(i===0&&Math.abs(j)>1)continue;
      b.add('head',P.cone(.092,.34+r()*.12+(i<3?.1:0),7),(i+j)&1?H:H2,x,hy+.07+y*.92,z*.92-.08,a-40+r()*10,0,-j*13)}
    for(let j=-1;j<=1;j++)b.add('head',P.cone(.075,.27,7),H,j*.11,hy+h*.95,h*.55,26,0,-j*30);
    b.add('head',P.tor(h*1.045,.026,6,28),0xff4a2e,0,hy+h*.38,-.005,84,0,0,1,1,1.35);
    b.add('dyn0',P.box(.05,.3,.014,.006),0xff4a2e,0,-.15,0).add('dyn1',P.box(.05,.24,.014,.006),0xff4a2e,0,-.12,0);
    bolt(b,'chest',0xffffff,0x23264f,.135,1);
    b.torso([[.445,.172,.118],[.47,.13,.1],[.49,.09,.075]],0x23264f);
    b.add('handL',P.cyl(.064,.06,.05,10),0xff4a2e,0,.02,0).add('handR',P.cyl(.064,.06,.05,10),0xff4a2e,0,.02,0);
    for(const s of[-1,1])for(const f of['footL','footR'])b.add(f,P.box(.02,.05,.13,.008),0xffe45c,s*.1,-.005,.03,0,0,0);
  }},
toxi:{id:'toxi',name:'Toxi',role:'Die Chemikerin',special:'Reaktion X',desc:'Mischt ein Gebräu. Eine riesige Schleimwelle flutet den Raum.',
  stat:{tempo:3,kraft:4,leben:3},glow:0x6dff2a,hex:'#5bd11f',style:'wild',win:'toxi',
  body:{w:.9,h:.96,l:.86,hr:.28},dyn:[[.27,.38,-.03],[-.27,.38,-.03],[0,.12,0]],dynR:[[0,0,.35],[0,0,-.35]],
  col:{skin:0xf3c7a4,main:0x4b2f6b},pants:{col:0x3a3350,len:.97,bag:-.012},sleeve:{len:.86,col:0xe6ebf7,fat:.02},glove:0x7be03a,hand:1.08,
  shoe:{col:0x7be03a,sole:0x2a2440,cuff:0x7be03a,s:1.02,lace:0x2a2440},face:{eye:'#39a81e',brow:'#1f7a2a',lash:1,freckle:1},
  dress(b,d,P){const h=.28,hy=b.hy,H=0x35c94a,H2=0x1f9c3c;
    b.add('head',P.sph(h*1.07,20,14),H,0,hy+.045,-.045,-16,0,0,1,1,1);
    for(const[x,z,rz,l]of[[-.13,.2,34,.2],[-.04,.24,14,.22],[.06,.24,-16,.2],[.15,.19,-38,.2]])b.add('head',P.cone(.07,l,6),H,x,hy+h*.72,z,150,0,rz);
    // zwei wilde Zoepfe
    for(const[dn,s]of[['dyn0',1],['dyn1',-1]]){b.add(dn,P.tor(.05,.022,6,12),0xff5ec4,0,0,0,90,0,0);
      for(const[x,y,r]of[[.03,-.1,.085],[.05,-.22,.1],[.045,-.34,.085]])b.add(dn,P.ico(r,1),y<-.2&&y>-.3?H2:H,s*x,y,0,0,20,0,1,1.1,1);
      b.add(dn,P.cone(.07,.18,6),H2,s*.05,-.46,0,180,0,s*10)}
    // Schutzbrille auf der Stirn
    b.add('head',P.tor(h*1.08,.022,6,26),0x2a2440,0,hy+h*.5,-.01,76,0,0);
    b.sym('head',P.cyl(.082,.09,.06,14),0x2a2440,.088,hy+h*.72,h*.83,52,12,0).sym('head',P.cyl(.066,.066,.07,14),0x9dff5e,.09,hy+h*.735,h*.845,52,12,0);
    // Laborkittel
    b.torso([[.1,.19,.15],[.24,.205,.155],[.37,.232,.158],[.44,.205,.14],[.475,.13,.11]],0xe6ebf7);
    b.skirt([[.13,.188,.15],[0,.215,.17],[-.16,.25,.2],[-.36,.3,.245]],0xe6ebf7);
    b.add('chest',P.box(.1,.34,.03,.012),0x4b2f6b,0,.02,.135,4).sym('chest',P.box(.085,.19,.03,.012),0xffffff,.075,.1,.142,4,0,-20);
    b.add('chest',P.box(.075,.085,.02,.01),0xdfe6f5,-.115,.01,.15,0,-14,0).add('chest',P.cyl(.014,.014,.09,6),0x7be03a,-.105,.06,.158).add('chest',P.cyl(.014,.014,.09,6),0xff5ec4,-.135,.055,.15);
    b.both('hand',P.cyl(.08,.07,.07,10),0x7be03a,0,.03,0);
  }},
...DEFS2};
function bolt(b,bone,col,edge,z,s){const sh=new THREE.Shape();[[.02,.13],[-.07,-.01],[-.01,-.01],[-.035,-.13],[.07,.03],[.01,.03],[.05,.13]].forEach((p,i)=>i?sh.lineTo(p[0]*s,p[1]*s):sh.moveTo(p[0]*s,p[1]*s));
  const g=new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false});b.add(bone,g,col,0,.035,z,-3)}
