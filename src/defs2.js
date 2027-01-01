import {THREE,M,P as Q} from './core.js';
const seq=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
const glasses=(b,P,h,hy,c,r=.095,t=.016)=>{for(const s of[-1,1])b.add('head',P.tor(r,t,6,20),c,s*(r+.006),hy+.04,h*1.0,-4,s*12,0);b.add('head',P.cyl(.012,.012,.04,5),c,0,hy+.045,h*1.05,0,0,90);b.sym('head',P.box(.014,.02,.2,.004),c,r*2+.02,hy+.05,h*.68,0,-22,0)};
export const DEFS2={
kick:{id:'kick',name:'Kick',role:'Der Fußballer',special:'Feuerschuss',desc:'Fallrückzieher mit brennendem Ball, mitten ins Ziel.',
  stat:{tempo:4,kraft:4,leben:2},glow:0xff5a1e,hex:'#ff3d22',style:'kick',win:'kick',body:{w:1.0,h:1.03,l:1.0,hr:.255,leg:1.06},
  col:{skin:0x8d5836,main:0xf03226},pants:{col:0xffffff,len:.4,bag:.028},socks:{col:0xf03226,from:.53},sleeve:{len:.3,col:0xffffff},shoe:{col:0x1c1a2e,sole:0xffe14a,lace:0xffe14a,s:1.12},face:{eye:'#5a3212',brow:'#1a1010',browW:13},
  dress(b,d,P){const h=.255,hy=b.hy,H=0x1f1820;b.add('head',P.sph(h*1.04,18,12),H,0,hy+.03,-.035,-22);
    for(let i=0;i<7;i++){const a=(-28+i*25)*Math.PI/180;b.add('head',P.sph(.082,9,7),i&1?0xff8a1e:0xffb02e,0,hy+.02+Math.cos(a)*h*1.1,Math.sin(-a)*h*1.05,0,0,0,.75,1.25,1)}
    b.torso([[.05,.18,.138],[.1,.172,.134]],0xffffff).torso([[.44,.18,.12],[.475,.12,.1]],0xffffff);
    b.add('chest',P.box(.035,.2,.02,.006),0xffffff,-.05,.02,.145,-3).add('chest',P.box(.1,.035,.02,.006),0xffffff,.045,.11,.14,-3).add('chest',P.box(.1,.035,.02,.006),0xffffff,.045,-.07,.143,-3).add('chest',P.box(.033,.2,.02,.006),0xffffff,.012,.02,.145,-3).add('chest',P.box(.033,.2,.02,.006),0xffffff,.08,.02,.145,-3);
    b.add('armL',P.cyl(.088,.086,.06,12),0xffe14a,0,-.1,0);b.both('shin',P.box(.11,.2,.03,.014),0xffffff,0,-.14,.075);
    for(const f of['footL','footR'])for(const s of[-1,1])for(const z of[-.06,.05,.15])b.add(f,P.cyl(.018,.014,.03,5),0xffe14a,s*.06,-.1,z)}},
bass:{id:'bass',name:'Bass',role:'Der DJ',special:'Bassdrop',desc:'Seine Schallwellen lassen Tische und Gegner schweben. Dann kommt der Drop.',
  stat:{tempo:2,kraft:4,leben:4},glow:0xa855ff,hex:'#a04dff',style:'brawl',win:'bass',body:{w:1.14,h:1.0,l:1.12,hr:.27},dyn:[[.12,.16,-.2],[-.12,.16,-.2]],
  col:{skin:0x6f452b,main:0x6a2fd0},pants:{col:0x262238,len:.97,bag:.045},sleeve:{len:.95,fat:.03},shoe:{col:0xffffff,sole:0xa04dff,cuff:0xffffff,lace:0xa04dff,s:1.2},face:{eye:'#3a2210',brow:'#140c0c',browW:13},
  dress(b,d,P){const h=.27,hy=b.hy,H=0x241a20;b.add('head',P.sph(h*1.05,18,12),H,0,hy+.04,-.04,-16);const r=seq(11);
    for(let i=0;i<11;i++){const a=i/10*3.6-1.8;b.add('head',P.cap(.038,.13,7),i%3===1?0xa04dff:H,Math.sin(a)*h*.72,hy+h*.95,-Math.cos(a)*h*.55+.05,Math.cos(a)*-50,0,-Math.sin(a)*58)}
    for(const[dn,s]of[['dyn0',1],['dyn1',-1]])for(let k=0;k<3;k++)b.add(dn,P.cap(.036,.26+r()*.06,7),k===1?0xa04dff:H,s*(k*.065-.03),-.12,-.02+k*.01,6,0,s*(6+k*5));
    // riesige Kopfhoerer
    b.add('head',P.tor(h*1.2,.034,8,24,Math.PI),0xffffff,0,hy+.02,-.01,0,0,0);b.sym('head',P.cyl(.13,.145,.1,18),0xffffff,h*1.13,hy,0,0,0,90).sym('head',P.cyl(.1,.1,.03,18),0x3df0ff,h*1.13+.06,hy,0,0,0,90).sym('head',P.cyl(.12,.12,.05,18),0x262238,h*.96,hy,0,0,0,90);
    b.add('chest',P.tor(.15,.06,8,18),0x5524b0,0,.19,-.04,66,0,0,1.15,1,1).add('chest',P.sph(.15,12,8),0x5524b0,0,.1,-.15,0,0,0,1.1,1,.6);
    b.add('chest',P.cyl(.1,.1,.025,20),0xffffff,0,.03,.16,86,0,0).add('chest',P.cyl(.075,.075,.03,20),0x262238,0,.03,.162,86,0,0).add('chest',P.cyl(.03,.03,.036,12),0x3df0ff,0,.03,.164,86,0,0);
    b.add('spine',P.box(.28,.1,.03,.02),0x5524b0,0,.0,.15);for(const s of[-.05,.05])b.add('chest',P.cyl(.01,.01,.16,5),0xffffff,s,.1,.155,8);
    b.both('shin',P.box(.02,.3,.03,.006),0x3df0ff,.1,-.1,0)}},
pixel:{id:'pixel',name:'Pixel',role:'Die Gamerin',special:'Game Over',desc:'Die Welt wird zu Blockgrafik. Dann fällt der Riesen-Pixelhammer.',
  stat:{tempo:4,kraft:2,leben:4},glow:0xff4fc0,hex:'#ff4fb4',style:'swift',win:'pixel',body:{w:.92,h:.9,l:.9,hr:.29},dyn:[[.26,.12,-.08],[-.26,.12,-.08]],
  col:{skin:0xffd9b8,main:0xff5fb8},pants:{col:0x2c2f6b,len:.97,bag:-.008},sleeve:{len:.98,fat:.035},shoe:{col:0x3df0ff,sole:0xffffff,cuff:0xffffff,lace:0xffffff,s:1.05},face:{eye:'#c02a90',brow:'#1f6f9a',lash:1},
  dress(b,d,P){const h=.29,hy=b.hy,c=[0x36d8f5,0x1fb0e0,0x6ff0ff];const r=seq(23);const B=.105;
    b.add('head',P.sph(h*1.06,16,12),c[1],0,hy+.02,-.06,-22);// Frisur aus Wuerfeln
    for(let x=-3;x<=3;x++)for(let y=-2;y<=3;y++)for(let z=-3;z<=3;z++){const X=x*B,Y=y*B+.03,Z=z*B-.02,d2=Math.hypot(X,Y,Z);if(d2>h*1.18||d2<h*.9)continue;if(Z>.1&&Y<.17)continue;if(Y<0&&Z>-.02)continue;b.add('head',P.box(B*1.02,B*1.02,B*1.02,.008),c[(r()*3)|0],X,hy+Y,Z)}
    for(const[dn,s]of[['dyn0',1],['dyn1',-1]])for(let k=0;k<4;k++)b.add(dn,P.box(.115-k*.01,.1,.115-k*.01,.008),k===3?0xff5fb8:c[k%3],s*.03,-.05-k*.1,0);
    b.add('head',P.tor(h*1.24,.026,6,22,Math.PI),0x2c2f6b,0,hy+.02,0);b.sym('head',P.box(.08,.19,.19,.02),0xff5fb8,h*1.16,hy,0).sym('head',P.box(.03,.1,.1,.01),0xffffff,h*1.16+.05,hy,0);
    b.sym('head',P.cone(.08,.16,4),0x2c2f6b,.17,hy+h*1.42,0,0,45,-12).sym('head',P.cone(.045,.1,4),0xff8fd0,.17,hy+h*1.4,.035,0,45,-12);b.add('head',P.cap(.012,.16,5),0x2c2f6b,.24,hy-.11,.17,60,-35,0).add('head',P.box(.05,.04,.04,.01),0xff5fb8,.16,hy-.14,.26);
    // Pixelherz
    const hp=['.X.X.','XXXXX','XXXXX','.XXX.','..X..'];hp.forEach((q,y)=>[...q].forEach((k,x)=>k==='X'&&b.add('chest',P.box(.036,.036,.02,.003),0xffffff,(x-2)*.036,.12-y*.036,.15,-3)));
    b.torso([[-.04,.2,.155],[.05,.196,.15],[.1,.18,.14]],0xff5fb8);b.add('spine',P.box(.24,.09,.03,.015),0xe03f98,0,.02,.15)}},
tusche:{id:'tusche',name:'Tusche',role:'Die Künstlerin',special:'Meisterwerk',desc:'Malt einen Drachen in die Luft. Und der wird lebendig.',
  stat:{tempo:3,kraft:3,leben:4},glow:0x19e0cc,hex:'#12c4b2',style:'wild',win:'tusche',body:{w:.92,h:1.0,l:.88,hr:.27},dyn:[[0,0,0],[0,0,0],[0,.1,0]],
  col:{skin:0xe8b184,main:0xffffff},pants:{col:0x1f1b2e,len:.97,bag:-.014},sleeve:{len:.62,col:0xffffff},shoe:{col:0xe8352e,sole:0xffffff,s:1.0},face:{eye:'#0f8f86',brow:'#1a1420',lash:1,warpaint(g){g.fillStyle='#19c9b6';g.beginPath();g.ellipse(-70,26,16,7,-.4,0,7);g.fill();g.fillStyle='#ff5a8a';g.beginPath();g.ellipse(-62,40,11,5,-.4,0,7);g.fill()}},
  dress(b,d,P){const h=.27,hy=b.hy,H=0x1b1626;b.add('head',P.sph(h*1.09,20,14),H,0,hy+.03,-.05,-14);b.sym('head',P.cap(.095,.17,9),H,h*.9,hy-.09,-.03,0,0,6).add('head',P.cap(.17,.14,10),H,0,hy-.06,-.17);for(let i=-2;i<=2;i++)b.add('head',P.cap(.05,.06,7),H,i*.088,hy+h*.62,h*.74-Math.abs(i)*.02,-22,0,0);
    b.add('head',P.sph(.3,20,12),0xe8352e,-.06,hy+h*.95,-.03,-10,0,16,1.08,.42,1.08).add('head',P.cap(.018,.05,6),0xc02018,-.1,hy+h*1.38,-.03,0,0,16);
    for(let k=0;k<4;k++)b.torso([[.1+k*.09,.17+k*.012,.136+k*.003],[.14+k*.09,.176+k*.012,.138+k*.003]],0x1f2a6b);for(const a of['armL','armR'])for(let k=0;k<3;k++)b.add(a,P.cyl(.088-k*.004,.086-k*.004,.03,12),0x1f2a6b,0,-.05-k*.09,0);
    // Malerschuerze mit Farbklecksen
    const A=0x12c4b2;b.skirt([[.13,.185,.145],[0,.205,.165],[-.17,.235,.19],[-.34,.27,.225]],A);b.add('chest',P.box(.25,.3,.03,.02),A,0,-.01,.14,4);b.sym('chest',P.box(.035,.24,.02,.006),A,.1,.2,.09,40);
    const cc=[0xffd21e,0xff5a8a,0xffffff,0xff8a2b,0x8a5cff],r=seq(5);for(let i=0;i<8;i++)b.add('chest',P.sph(.03+r()*.018,8,6),cc[i%5],(r()-.5)*.2,-.12+r()*.24,.152,0,0,0,1,1,.3);for(let i=0;i<6;i++){const a=(i-2.5)*.42;b.add('hips',P.sph(.036,8,6),cc[(i+2)%5],Math.sin(a)*.225,-.1-(i%3)*.07,Math.cos(a)*.2,0,0,0,1,1,.4)}
    // Riesenpinsel auf dem Ruecken
    b.add('chest',P.cyl(.026,.032,1.15,8),0xe9a558,0,.0,-.22,8,0,40).add('chest',P.cyl(.055,.045,.13,10),0xd8dbe8,-.41,.49,-.15,8,0,40).add('chest',P.cone(.085,.28,10),0x1b1626,-.54,.645,-.13,8,0,40).add('chest',P.cone(.05,.13,8),A,-.6,.72,-.12,8,0,40)}},
ollie:{id:'ollie',name:'Ollie',role:'Der Skater',special:'Kometen-Flip',desc:'Springt durch die Decke und kommt als Komet zurück.',
  stat:{tempo:5,kraft:3,leben:2},glow:0xffa01e,hex:'#ff8f1a',style:'kick',win:'ollie',body:{w:.96,h:1.0,l:.94,hr:.265},dyn:[[.15,.1,-.2],[-.15,.1,-.2]],
  col:{skin:0xf2c094,main:0xff8f1a},pants:{col:0x4a5a7a,len:.56,bag:.06},socks:{col:0xffffff,from:.78},sleeve:{len:.97,col:0xf4f0e6},shoe:{col:0x2c9e8f,sole:0xffffff,s:1.22},face:{eye:'#3f8f5a',brow:'#8a4a1a',freckle:1},
  dress(b,d,P){const h=.265,hy=b.hy,H=0xb5602a;b.add('head',P.sph(h*1.04,18,12),H,0,hy+.02,-.04,-18);for(const s of[-1,1]){b.add('head',P.cap(.055,.14,7),H,s*h*.88,hy-.07,-.02,0,0,s*10);b.add('head',P.cap(.045,.07,7),H,s*.1,hy+h*.66,h*.72,-40,0,s*50)}
    b.add('dyn0',P.cap(.07,.14,7),H,0,-.06,0,14,0,14).add('dyn1',P.cap(.07,.14,7),H,0,-.06,0,14,0,-14).add('head',P.cap(.075,.14,7),H,0,hy-.14,-.22,14);
    // Kappe verkehrt herum
    b.add('head',P.sph(h*1.12,20,12),0x2c9e8f,0,hy+.125,-.055,-12,0,0,1,.84,1).add('head',P.cyl(.17,.19,.03,18),0x23776c,0,hy+.1,-.28,-12,0,0,1,1,1).add('head',P.cyl(.03,.03,.03,8),0xffffff,0,hy+.085+h*.97,-.01).add('head',P.box(.12,.07,.02,.01),0xffffff,0,hy+h*.93,h*.74,-40);
    for(const s of['armL','armR'])b.add(s,P.cyl(.108,.118,.15,12),0xff8f1a,0,-.06,0);b.torso([[-.06,.2,.155],[.05,.192,.145],[.12,.178,.138]],0xff8f1a);
    b.add('chest',P.cyl(.09,.09,.02,18),0xffffff,0,.04,.15,86).add('chest',P.cone(.05,.1,3),0xff8f1a,0,.04,.163,0,0,0,1,1,.2);
    b.both('shin',P.sph(.1,10,8),0x22202e,0,-.03,.05,0,0,0,.95,1.05,.8).both('fore',P.sph(.075,10,8),0x22202e,0,.0,-.03,0,0,0,1,1.1,.9);
    board(b,P,'chest',0,.0,-.24,90,0,62)}},
brocken:{id:'brocken',name:'Brocken',role:'Der Kraftsportler',special:'Erdbeben',desc:'Ein Stampfer, und der Boden reißt wie eine Welle auf.',
  stat:{tempo:1,kraft:5,leben:5},glow:0xffb25a,hex:'#c9793a',style:'brawl',win:'brocken',body:{w:1.55,h:1.12,l:1.62,hr:.25,leg:.9,arm:1.05},hand:1.05,
  col:{skin:0xc98a5c,main:0x8a2f2a},pants:{col:0x3a3a4a,len:.5,bag:.02},shoe:{col:0x8a2f2a,sole:0xf0e6d6,s:1.3},torso:[[.03,.15,.17],[.12,.15,.17],[.22,.185,.19],[.34,.222,.205],[.42,.2,.17],[.47,.11,.1],[.5,.06,.06]],face:{eye:'#4a2f1a',brow:'#3a1f12',browW:18,cheek:0},
  dress(b,d,P){const h=.25,hy=b.hy;b.add('head',P.sph(h*1.03,18,12),0x3a2418,0,hy+.045,-.03,-20);b.add('head',P.box(.36,.1,.34,.04),0x3a2418,0,hy+h*.93,-.0);b.add('head',P.sph(h*.8,14,10),0xc98a5c,0,hy-h*.52,.035,0,0,0,1.18,.7,1.05);b.add('head',P.tor(h*1.05,.03,6,24),0xffffff,0,hy+h*.5,-.01,80);
    b.both('arm',P.sph(.155,12,9),0xc98a5c,.0,-.03,0).both('arm',P.sph(.13,10,8),0xc98a5c,0,-.16,.03);b.sym('chest',P.box(.1,.3,.05,.02),0x8a2f2a,.17,.14,.05,14);b.sym('chest',P.sph(.15,12,9),0x8a2f2a,.13,.06,.12,0,0,0,1.1,.85,.55);
    b.both('fore',P.cyl(.115,.11,.11,12),0xffffff,0,-.17,0);b.add('hips',P.box(.52,.1,.4,.03),0x6a4a2a,0,.06,0).add('hips',P.box(.15,.13,.05,.015),0xffd34a,0,.06,.2);
    // Hantel-Zeichen
    b.add('chest',P.cyl(.016,.016,.2,8),0xffffff,0,-.05,.215,0,0,90);b.sym('chest',P.cyl(.05,.05,.035,12),0xffffff,.07,-.05,.21,0,0,90)}},
formel:{id:'formel',name:'Formel',role:'Das Mathe-Genie',special:'Endergebnis',desc:'Leuchtende Zahlen kreisen den Gegner ein und explodieren.',
  stat:{tempo:3,kraft:5,leben:2},glow:0x3aa8ff,hex:'#2f8bff',style:'smart',win:'formel',body:{w:.84,h:1.13,l:.82,hr:.275,leg:1.06},
  col:{skin:0xc68a60,main:0xffffff},pants:{col:0x6b5a4a,len:.86,bag:.006},socks:{col:0xe8352e,from:.84},sleeve:{len:.92,col:0xffffff,fat:.006},shoe:{col:0x3a2418,sole:0x14101f,lace:0x14101f,s:1.0},face:{eye:'#2a6ad0',brow:'#1f1410',cheek:0},
  dress(b,d,P){const h=.275,hy=b.hy,H=0x2a1a12;b.add('head',P.sph(h*1.06,20,14),H,0,hy+.045,-.045,-18);b.add('head',P.sph(.2,14,10),H,.07,hy+h*.95,.06,10,0,-22,1.15,.55,1.15).add('head',P.cap(.07,.12,8),H,-.17,hy+h*.66,h*.56,10,0,46).add('head',P.cone(.04,.2,6),H,-.05,hy+h*1.28,-.1,-26,0,18).add('head',P.cone(.03,.15,6),H,.02,hy+h*1.27,-.12,-34,0,-8);
    glasses(b,P,h,hy,0x14101f,.1,.019);
    b.torso([[.03,.182,.14],[.12,.172,.137],[.24,.198,.147],[.34,.212,.15],[.38,.2,.145]],0x2f8bff);for(const s of[-1,1])b.add('chest',P.box(.05,.19,.03,.01),0x2f8bff,s*.1,.15,.11,10,0,s*18);
    for(let k=-2;k<=2;k++)b.add('spine',P.box(.05,.05,.02,.004),k&1?0xffd21e:0xffffff,k*.062,.13,.143,-2,k*6,45);
    b.add('chest',P.box(.05,.16,.025,.008),0xe8352e,0,.1,.145,6).add('chest',P.box(.06,.05,.035,.012),0xe8352e,0,.195,.125);b.sym('chest',P.box(.07,.05,.03,.01),0xffffff,.045,.215,.11,20,0,-28);
    b.add('hips',P.box(.35,.05,.27,.02),0x3a2418,0,.07,0);b.add('hips',P.box(.1,.15,.05,.012),0x22304f,.17,.0,.06,0,60,0).add('hips',P.box(.07,.04,.02,.004),0x9fffb0,.19,.04,.078,0,60,0);b.add('chest',P.cyl(.012,.012,.11,6),0xffd21e,-.12,.08,.15)}},
schatten:{id:'schatten',name:'Schatten',role:'Der Stille',special:'Nachtstunde',desc:'Sagt kein Wort. Teilt sich in acht Schattenkopien.',
  stat:{tempo:5,kraft:4,leben:1},glow:0x8f6bff,hex:'#6a4dff',style:'swift',win:'schatten',body:{w:.9,h:1.04,l:.86,hr:.255,leg:1.04},dyn:[[0,0,0],[0,0,0],[0,.1,0],[.06,.17,-.15]],dynR:[0,0,0,[.5,0,.1]],
  col:{skin:0xe6d9e8,main:0x2b2350},pants:{col:0x17132a,len:.98,bag:.0},sleeve:{len:.97,col:0x2b2350,fat:.012},glove:0x17132a,shoe:{col:0x17132a,sole:0x6a4dff,lace:0x6a4dff,s:1.0},face:{eye:'#7a3cff',brow:'#1a1430',white:'#efe6ff',cheek:0,browW:9,mask:1},
  dress(b,d,P){const h=.255,hy=b.hy,C=0x2b2350,C2=0x3a3070,H=0x0f0c1c;
    b.add('head',P.sph(h*1.17,20,14),C,0,hy+.04,-.065,-14).add('head',P.cone(.17,.3,10),C,0,hy+h*.95,-.25,-62).add('head',P.tor(h*1.02,.048,8,26),C2,0,hy+.035,.075,6,0,0,.98,1.08,1);
    for(const[x,y,z,a,l]of[[-.13,.09,.235,22,.26],[-.07,.14,.25,12,.26],[0,.17,.25,-4,.2],[.08,.17,.235,-20,.16]])b.add('head',P.cone(.052,l,6),H,x,hy+y-.02,z,172,0,a);
    b.skirt([[.14,.18,.145],[0,.2,.165],[-.2,.235,.2],[-.44,.29,.25],[-.62,.34,.3]],C);
    b.torso([[.1,.182,.145],[.24,.204,.15],[.37,.228,.155],[.45,.2,.135]],C);b.add('chest',P.box(.03,.4,.02,.008),0x6a4dff,0,.0,.15,4);
    b.add('chest',P.tor(.1,.055,8,18),0x6a4dff,0,.215,.0,82,0,0,1.15,1,1).add('dyn3',P.box(.1,.42,.022,.01),0x6a4dff,0,-.2,0).add('dyn3',P.box(.1,.05,.024,.01),0xffffff,0,-.36,0);
    b.add('hips',P.box(.37,.05,.3,.02),0x17132a,0,.1,0).add('hips',P.box(.07,.07,.03,.01),0xd8dbe8,0,.1,.15)}},
};
export function boardGeo(add,P){add(P.box(.24,.03,.66,.014),0xff5a8a,0,0,0);add(P.box(.235,.012,.5,.005),0x22202e,0,.018,0);add(P.box(.23,.03,.14,.013),0xff5a8a,0,.035,.37,-28);add(P.box(.23,.03,.14,.013),0xff5a8a,0,.035,-.37,28);for(const z of[-.22,.22]){add(P.box(.2,.03,.04,.008),0xc8ccd8,0,-.035,z);for(const s of[-1,1])add(P.cyl(.042,.042,.045,10),0xffe14a,s*.1,-.06,z,0,0,90)}}
function board(b,P,bone,x,y,z,rx,ry,rz){const base=M(x,y,z,rx,ry,rz),o=b.at(bone);boardGeo((g,c,px,py,pz,a=0,e=0,f=0)=>b.g.add(g,c,new THREE.Matrix4().makeTranslation(...o).multiply(base).multiply(M(px,py,pz,a,e,f)),{chest:2}[bone]),P)}
