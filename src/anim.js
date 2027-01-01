import {clamp,lerp,easeOut,easeIn,easeIO,back,PI} from './core.js';
// Pose: kurze Schreibweise in Grad. Arme/Beine: [vor(-)/zurueck(+), drehen, nach aussen]
const L={hp:[0,3],hr:[3,3],sp:[6,3],ch:[9,3],hd:[12,3],aL:[15,3],eL:[18,2],aR:[20,3],eR:[23,2],lL:[25,3],kL:[28,1],fL:[29,1],lR:[30,3],kR:[33,1],fR:[34,1]};
export const NP=35;
export function Po(o,base){const a=base?Float32Array.from(base):new Float32Array(NP);for(const k in o){const[i,n]=L[k],v=o[k];if(n===1)a[i]=v;else for(let j=0;j<v.length;j++)a[i+j]=v[j]}return a}
export const STAND=Po({aL:[4,0,9],eL:[-14],aR:[4,0,9],eR:[-14],lL:[0,0,5],lR:[0,0,5]});
export const GUARD=Po({hp:[0,-.01,0],hr:[6,-28,0],ch:[8,0,0],hd:[-8,24,0],aL:[-58,10,14],eL:[-82,-20],aR:[-38,10,18],eR:[-112,-30],lL:[-26,0,9],kL:36,fL:-10,lR:[20,15,10],kR:30,fR:-28});
const g=o=>Po(o,GUARD),s=o=>Po(o,STAND);
const C={};
export const CLIPS=C;
const E={o:easeOut,i:easeIn,io:easeIO,b:back,l:t=>t,s:t=>t>=1?1:0};
// Clip: [Zeit, Pose, Uebergang]
C.jab={k:[[0,GUARD],[.07,g({ch:[6,-30,0],aR:[10,0,25],eR:[-120],hd:[-4,40,0]}),'o'],[.12,g({hr:[8,20,0],ch:[10,42,0],hd:[-6,-50,0],aR:[-92,0,4],eR:[-4],aL:[-40,0,24],eL:[-120],lL:[-38,0,8],kL:48,lR:[30,0,8],kR:14}),'o'],[.2,g({hr:[8,20,0],ch:[10,38,0],hd:[-6,-46,0],aR:[-88,0,4],eR:[-8]}),'l'],[.3,GUARD,'io']],hit:.1,d:.3};
C.cross={k:[[0,GUARD],[.06,g({ch:[6,30,0],aL:[10,0,25],eL:[-120],hd:[-4,-20,0]}),'o'],[.12,g({hr:[10,-45,0],ch:[10,-45,0],hd:[-6,70,0],aL:[-94,0,2],eL:[-4],aR:[-30,0,26],eR:[-120],lL:[-44,0,8],kL:55,lR:[36,0,8],kR:10}),'o'],[.21,g({hr:[10,-42,0],ch:[10,-40,0],hd:[-6,66,0],aL:[-90,0,2],eL:[-8]}),'l'],[.32,GUARD,'io']],hit:.1,d:.32};
C.hook={k:[[0,GUARD],[.1,g({hr:[4,-50,0],ch:[6,-40,6],hd:[-4,50,0],aR:[-20,0,80],eR:[-70]}),'o'],[.17,g({hr:[6,42,0],ch:[8,58,-6],hd:[-4,-60,0],aR:[-84,-50,40],eR:[-50],lL:[-30,0,16],kL:44,lR:[28,0,12],kR:20}),'o'],[.28,g({hr:[6,55,0],ch:[8,66,-6],hd:[-4,-66,0],aR:[-80,-70,30],eR:[-60]}),'o'],[.42,GUARD,'io']],hit:.15,d:.42};
C.kick={k:[[0,GUARD],[.1,g({hr:[0,10,8],lR:[-50,0,20],kR:110,aL:[-20,0,50],aR:[-10,0,50],eL:[-60],eR:[-60]}),'o'],[.17,g({hr:[-22,80,10],ch:[6,-20,0],hd:[0,-50,0],lR:[-60,40,75],kR:6,fR:30,lL:[0,0,4],kL:14,aL:[20,0,60],aR:[30,0,70],eL:[-50],eR:[-40]}),'o'],[.28,g({hr:[-20,92,10],ch:[6,-20,0],hd:[0,-60,0],lR:[-55,40,78],kR:10,fR:30,lL:[0,0,4],kL:14,aL:[20,0,60],aR:[30,0,70],eL:[-50],eR:[-40]}),'l'],[.44,GUARD,'io']],hit:.15,d:.44,foot:1};
C.knee={k:[[0,GUARD],[.08,g({hr:[14,0,0],aL:[-110,0,10],aR:[-110,0,10],eL:[-30],eR:[-30]}),'o'],[.15,g({hr:[-14,10,0],ch:[20,0,0],lR:[-105,0,0],kR:115,fR:20,lL:[6,0,2],kL:4,aL:[-30,0,20],aR:[-30,0,20],eL:[-70],eR:[-70]}),'o'],[.24,g({hr:[-12,10,0],ch:[18,0,0],lR:[-100,0,0],kR:112,lL:[6,0,2],kL:4,aL:[-30,0,20],aR:[-30,0,20]}),'l'],[.36,GUARD,'io']],hit:.13,d:.36,foot:1};
C.upper={k:[[0,GUARD],[.16,g({hp:[0,0,0],hr:[24,-46,0],ch:[20,-30,0],hd:[-30,50,0],aR:[30,0,20],eR:[-70],lL:[-62,0,12],kL:88,lR:[-20,0,14],kR:84}),'o'],[.2,g({hr:[24,-50,0],ch:[20,-32,0],hd:[-30,50,0],aR:[36,0,22],eR:[-70],lL:[-62,0,12],kL:88,lR:[-20,0,14],kR:84}),'l'],[.27,g({hp:[0,.18,0],hr:[-10,40,0],ch:[-16,30,0],hd:[-10,-30,0],aR:[-165,0,6],eR:[-22],aL:[10,0,30],eL:[-70],lL:[10,0,6],kL:6,fL:34,lR:[6,0,6],kR:30,fR:34}),'o'],[.4,g({hp:[0,.1,0],hr:[-10,46,0],ch:[-16,34,0],hd:[-10,-34,0],aR:[-168,0,6],eR:[-16],aL:[10,0,30],eL:[-70],lL:[10,0,6],kL:6,lR:[6,0,6],kR:30}),'o'],[.58,GUARD,'io']],hit:.25,d:.58};
C.smash={k:[[0,GUARD],[.2,g({hp:[0,.12,0],hr:[-18,0,0],ch:[-26,0,0],hd:[10,0,0],aL:[-195,0,10],aR:[-195,0,10],eL:[-30],eR:[-30],lL:[-10,0,8],kL:20,lR:[14,0,8],kR:40}),'o'],[.25,g({hp:[0,.14,0],hr:[-20,0,0],ch:[-28,0,0],hd:[10,0,0],aL:[-200,0,10],aR:[-200,0,10],eL:[-30],eR:[-30],lL:[-10,0,8],kL:20,lR:[14,0,8],kR:40}),'l'],[.32,g({hr:[38,0,0],ch:[34,0,0],hd:[-40,0,0],aL:[-70,0,2],aR:[-70,0,2],eL:[-8],eR:[-8],lL:[-70,0,12],kL:72,lR:[10,0,12],kR:40}),'i'],[.48,g({hr:[40,0,0],ch:[34,0,0],hd:[-44,0,0],aL:[-64,0,2],aR:[-64,0,2],eL:[-8],eR:[-8],lL:[-72,0,12],kL:76,lR:[10,0,12],kR:42}),'l'],[.68,GUARD,'io']],hit:.3,d:.68};
C.spin={k:[[0,GUARD],[.15,g({hr:[6,-80,0],ch:[6,-30,0],hd:[0,70,0],aL:[-20,0,40],aR:[-20,0,40],lL:[-30,0,10],kL:60,lR:[0,0,12],kR:50}),'o'],[.27,g({hp:[0,.16,0],hr:[-14,190,-20],ch:[0,20,0],hd:[0,60,0],lR:[10,0,95],kR:4,fR:20,lL:[0,0,4],kL:20,aL:[10,0,80],aR:[20,0,60],eL:[-30],eR:[-30]}),'o'],[.38,g({hp:[0,.06,0],hr:[-10,250,-10],ch:[0,10,0],hd:[0,40,0],lR:[0,0,70],kR:20,lL:[0,0,4],kL:24,aL:[10,0,70],aR:[20,0,50]}),'o'],[.6,g({hr:[6,332,0]}),'io']],hit:.24,d:.6,foot:1};
C.throw={k:[[0,GUARD],[.13,g({hr:[0,-50,0],ch:[-8,-40,0],hd:[0,70,0],aR:[-120,0,60],eR:[-100],aL:[-70,0,10],eL:[-20]}),'o'],[.2,g({hr:[14,30,0],ch:[22,40,0],hd:[-14,-50,0],aR:[-80,0,0],eR:[-6],aL:[10,0,30],lL:[-44,0,8],kL:50,lR:[30,0,8],kR:20}),'o'],[.42,GUARD,'io']],hit:.17,d:.42};
C.block=Po({hr:[14,-10,0],ch:[16,0,0],hd:[10,8,0],aL:[-72,-24,-6],eL:[-118,-20],aR:[-72,-24,-6],eR:[-118,-20],lL:[-44,0,12],kL:62,fL:-18,lR:[6,0,12],kR:52,fR:-30});
C.hit1=g({hr:[-16,20,0],ch:[-26,30,10],hd:[-30,30,14],aL:[10,0,50],eL:[-40],aR:[20,0,50],eR:[-30],lL:[-30,0,10],kL:20,lR:[10,0,10],kR:40});
C.hit2=g({hr:[18,-20,0],ch:[36,-26,-8],hd:[20,-26,-12],aL:[-10,0,40],eL:[-60],aR:[-20,0,40],eR:[-60],lL:[-40,0,10],kL:60,lR:[0,0,10],kR:50});
C.fly=Po({hr:[-62,0,0],ch:[16,0,0],hd:[30,0,0],aL:[-60,0,50],eL:[-20],aR:[-60,0,50],eR:[-20],lL:[-46,0,14],kL:20,lR:[-26,0,14],kR:40});
C.lie=Po({hp:[0,.0,0],hr:[-90,0,0],ch:[-4,0,0],hd:[6,20,0],aL:[-10,0,82],eL:[-24],aR:[-6,0,70],eR:[-10],lL:[-6,0,18],kL:14,lR:[-2,0,16],kR:4});
C.up1=Po({hr:[30,0,0],ch:[30,0,0],hd:[-10,0,0],aL:[-60,0,14],eL:[-10],aR:[-60,0,14],eR:[-10],lL:[-110,0,14],kL:130,fL:-10,lR:[-40,0,14],kR:130});
C.dodgeF=Po({hr:[36,0,0],ch:[24,0,0],hd:[-34,0,0],aL:[30,0,30],eL:[-60],aR:[30,0,30],eR:[-60],lL:[-74,0,8],kL:84,lR:[36,0,8],kR:56});
C.dodgeB=Po({hr:[-18,0,0],ch:[-20,0,0],hd:[24,0,0],aL:[-60,0,40],eL:[-40],aR:[-60,0,40],eR:[-40],lL:[-52,0,8],kL:30,lR:[10,0,10],kR:76});
C.dodgeL=Po({hr:[14,0,-34],ch:[14,0,-20],hd:[-10,0,26],aL:[-60,0,40],eL:[-90],aR:[-60,0,10],eR:[-90],lL:[-40,0,-6],kL:80,lR:[-10,0,44],kR:30});
C.dodgeR=Po({hr:[14,0,34],ch:[14,0,20],hd:[-10,0,-26],aL:[-60,0,10],eL:[-90],aR:[-60,0,40],eR:[-90],lL:[-10,0,44],kL:30,lR:[-40,0,-6],kR:80});
C.give=s({hr:[0,0,0],ch:[6,0,0],hd:[16,0,8],aL:[-168,0,26],eL:[-28],aR:[-168,0,26],eR:[-28],lL:[-8,0,8],kL:16,lR:[-8,0,8],kR:16});
C.sit=Po({hr:[0,0,0],ch:[4,0,0],hd:[2,0,0],aL:[-52,-24,0],eL:[-62,-20],aR:[-52,-24,0],eR:[-62,-20],lL:[-88,0,6],kL:86,lR:[-88,0,6],kR:86});
C.crouch=Po({hr:[46,0,0],ch:[34,0,0],hd:[-50,0,0],aL:[-70,0,6],eL:[-70],aR:[-70,0,6],eR:[-70],lL:[-122,0,12],kL:140,lR:[-112,0,12],kR:138,fL:10,fR:10});
C.trip=Po({hr:[50,0,0],ch:[20,0,0],hd:[-30,0,0],aL:[-120,0,40],eL:[-20],aR:[-130,0,40],eR:[-20],lL:[-30,0,10],kL:60,lR:[50,0,10],kR:40});
C.jump=Po({hr:[8,0,0],ch:[10,0,0],hd:[-10,0,0],aL:[-100,0,40],eL:[-40],aR:[-100,0,40],eR:[-40],lL:[-80,0,8],kL:90,lR:[10,0,8],kR:70});
const buf=new Float32Array(NP);
export function sample(c,t,out=buf){
  const k=c.k;if(c.loop)t%=k[k.length-1][0];
  let i=0;while(i<k.length-1&&t>=k[i+1][0])i++;
  if(i>=k.length-1){out.set(k[k.length-1][1]);return out}
  const a=k[i],b=k[i+1],u=(E[b[2]||'io'])((t-a[0])/(b[0]-a[0]));
  for(let j=0;j<NP;j++)out[j]=a[1][j]+(b[1][j]-a[1][j])*u;return out;
}
export class Anim{
  constructor(ch){this.ch=ch;this.cur=Float32Array.from(GUARD);this.tg=new Float32Array(NP);this.ph=Math.random()*6;this.t=0}
  to(p,rate,dt){const c=this.cur,k=rate>=900?1:1-Math.exp(-rate*dt);for(let i=0;i<NP;i++)c[i]+=(p[i]-c[i])*k}
  apply(auto=true){this.ch.pose(this.cur,auto)}
  // Atmen/Wippen
  idle(dt,base=GUARD,amp=1){this.t+=dt;const a=Math.sin(this.t*5.2)*amp,b=Math.cos(this.t*5.2)*amp;this.tg.set(base);const t=this.tg;
    t[28]+=5*a+4;t[25]-=3*a+2;t[33]+=5*a+4;t[30]-=3*a+2;t[9]+=2*b;t[15]+=5*b;t[20]-=4*b;t[12]-=2*a;return t}
  // Laufen in Blickrichtung f (vor) und s (seitlich), sp = Tempo m/s
  move(dt,f,s,sp,base=GUARD,run=0){
    const am=clamp(sp/4.5,0,1.25);this.ph+=dt*(4.2+sp*1.75);const p=this.ph,sn=Math.sin(p),cs=Math.cos(p),t=this.tg;t.set(base);
    if(run){const R=run;for(const[i,v]of[[3,14*am],[9,8*am],[12,-12],[4,0],[13,0]])t[i]=lerp(t[i],v,R);
      t[10]=lerp(t[10],-sn*16,R);t[4]=lerp(t[4],sn*10,R);
      t[15]=lerp(t[15],sn*68*am,R);t[17]=lerp(t[17],12,R);t[18]=lerp(t[18],-88,R);t[20]=lerp(t[20],-sn*68*am,R);t[22]=lerp(t[22],12,R);t[23]=lerp(t[23],-88,R);
      t[25]=lerp(t[25],-sn*58*am-12,R);t[27]=lerp(t[27],3,R);t[28]=lerp(t[28],34+54*Math.max(0,cs)*am,R);t[30]=lerp(t[30],sn*58*am-12,R);t[32]=lerp(t[32],3,R);t[33]=lerp(t[33],34+54*Math.max(0,-cs)*am,R);
      t[29]=lerp(t[29],-10,R);t[34]=lerp(t[34],-10,R);t[1]=Math.abs(cs)*.09*am*R}
    else{const A=30*am;t[25]+=-sn*A*f;t[30]+=sn*A*f;t[27]+=sn*A*.8*s;t[32]-=sn*A*.8*s;t[28]+=Math.max(0,cs*(f<0?-1:1))*40*am;t[33]+=Math.max(0,-cs*(f<0?-1:1))*40*am;t[1]=Math.abs(cs)*.05*am;t[3]+=f*7*am;t[5]-=s*6*am;t[15]+=sn*9*am;t[20]-=sn*9*am}
    return t}
}
