import {PI,D2R} from './core.js';
// Erwachsene: Lehrerin Frau Donnerkeil und Hausmeister Herr Feudel
export const NPC={
lehrerin:{id:'lehrerin',name:'Frau Donnerkeil',stat:{tempo:3,kraft:5,leben:5},glow:0xffe9a0,hex:'#ffe9a0',body:{w:1.0,h:1.12,l:.92,hr:.27,leg:1.02},dyn:[[0,0,0],[0,0,0],[0,.1,0]],
  col:{skin:0xf0bd96,main:0xa8284f},pants:{col:0x2b2440,len:1,bag:-.02},sleeve:{len:.93,col:0xa8284f,fat:.008},shoe:{col:0x2b2440,sole:0x14101f,lace:0x2b2440,s:.92},
  face:{eye:'#5a3a8a',brow:'#4a3e5e',browW:14,lash:1,cheek:0},
  dress(b,d,P){const h=.27,hy=b.hy,H=0x8d86a6,H2=0x6f6888;
    b.add('head',P.sph(h*1.07,20,14),H,0,hy+.05,-.05,-14,0,0,1,1,1).add('head',P.sph(.15,14,10),H,0,hy+h*1.18,-.05).add('head',P.tor(.1,.03,6,14),H2,0,hy+h*.98,-.05,90,0,0);
    b.sym('head',P.sph(.085,10,8),H,.15,hy+h*.72,h*.5,0,0,0,1.1,.7,1);b.add('head',P.cyl(.012,.012,.42,5),0xffd34a,.05,hy+h*1.2,-.05,0,0,62);
    for(const s of[-1,1])b.add('head',P.tor(.088,.014,6,20),0x14101f,s*.098,hy+.035,h*1.0,-4,s*12,0,1.05,.95,1);b.add('head',P.cyl(.01,.01,.05,5),0x14101f,0,hy+.04,h*1.04,0,0,90);
    b.skirt([[.12,.172,.13],[0,.205,.16],[-.2,.225,.185],[-.5,.265,.225]],0x3a4f7a);
    b.torso([[.1,.172,.135],[.24,.2,.148],[.38,.225,.15],[.45,.19,.13],[.485,.1,.09]],0xa8284f);b.add('chest',P.box(.13,.34,.03,.012),0xfff4dc,0,.0,.135,4);b.add('chest',P.sph(.03,8,6),0xffd34a,0,.17,.15);
    for(let i=0;i<9;i++){const a=(i/8-.5)*2.4;b.add('chest',P.sph(.02,6,5),0xffffff,Math.sin(a)*.12,.14-Math.cos(a)*.03,.1+Math.cos(a)*.045)}
    b.add('handR',P.box(.05,.72,.014,.005),0xffd21e,0,-.38,.06,-12)}},
hausmeister:{id:'hausmeister',name:'Herr Feudel',stat:{tempo:1,kraft:4,leben:5},glow:0x9fd0ff,hex:'#9fd0ff',body:{w:1.28,h:1.02,l:1.15,hr:.27,leg:.92},
  col:{skin:0xe8ae86,main:0x8fb6d8},pants:{col:0x2c5aa8,len:.97,bag:.03},sleeve:{len:.55,col:0x8fb6d8,fat:.02},glove:0xffc62e,shoe:{col:0x5a3d22,sole:0x2a1c10,s:1.1},
  face:{eye:'#4a6a3a',brow:'#8a8078',browW:16,cheek:1},
  dress(b,d,P){const h=.27,hy=b.hy;b.torso([[-.06,.2,.17],[.06,.235,.22],[.16,.235,.225],[.26,.21,.17],[.32,.17,.15]],0x2c5aa8);b.sym('chest',P.box(.06,.34,.03,.01),0x2c5aa8,.1,.06,.13,-6);b.sym('chest',P.cyl(.02,.02,.02,8),0xffd34a,.1,-.03,.17,90,0,0);b.add('chest',P.box(.16,.11,.03,.01),0x3f74cc,0,-.05,.165,-8);
    b.add('head',P.sph(h*1.05,18,12,),0x9a9088,0,hy+.02,-.05,-20,0,0,1,1,1).add('head',P.sph(h*1.1,18,10),0x2c5aa8,0,hy+.1,-.01,0,0,0,1,.82,1).add('head',P.cyl(.2,.22,.025,16),0x23477f,0,hy+.13,.2,8,0,0,1,1,1);
    b.sym('head',P.cap(.038,.12,8),0x9a9088,.065,hy-.095,h*.98,0,0,68)}},
};
export const ALLNPC=NPC;
