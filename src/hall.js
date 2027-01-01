import {THREE,V,GeoB,P,M,toon,ink,canvasTex,rnd,clamp,lerp,PI,D2R,pick} from './core.js';
import {texPlane} from './world.js';
const LC=[0xff5a4a,0x2e9bf0,0xffc62e,0x3ecf7a,0xb06cf0,0xff8a2b];
export const HALL={L:158,w:2.75};
// Schulflur: gleiche Bausteine hintereinander, sehr guenstig zu zeichnen
export class Hall{
  constructor(){const g=this.g=new THREE.Group();g.visible=false;const SL=12,N=16,W=HALL.w+.35,H=4.7;
    const b=new GeoB();
    for(let i=0;i<6;i++)for(let k=0;k<6;k++)b.add(P.plane(W*2/6,2),(i+k)&1?0xbfe3ee:0xe9f7fb,M(-W+(i+.5)*W/3,0,-k*2-1,-90,0,0));
    b.add(P.plane(W*2,SL),0xfff6e0,M(0,H,-SL/2,90,0,0));
    for(const s of[-1,1]){b.add(P.plane(SL,H),s>0?0xffd98a:0xffe3a0,M(s*W,H/2,-SL/2,0,-s*90,0)).add(P.box(.05,.12,SL,.01),0x2fa36f,M(s*(W-.02),2.15,-SL/2));}
    const f=new GeoB();
    for(const s of[-1,1]){for(let k=0;k<5;k++){const z=-.9-k*.92;f.add(P.box(.42,1.9,.86,.025),LC[(k+(s>0?2:0))%6],M(s*(W-.2),.98,z));for(let q=0;q<3;q++)f.add(P.box(.02,.025,.4,.005),0x14101f,M(s*(W-.415),1.62-q*.07,z));f.add(P.sph(.03,6,5),0xffe14a,M(s*(W-.42),1.05,z+.3))}
      f.add(P.box(.1,2.35,1.25,.02),s>0?0x3d8bd9:0x2fa36f,M(s*(W-.02),1.17,-7.4)).add(P.box(.13,2.5,.1,.02),0xb9713a,M(s*(W-.02),1.25,-6.72)).add(P.box(.13,2.5,.1,.02),0xb9713a,M(s*(W-.02),1.25,-8.08)).add(P.box(.13,.1,1.45,.02),0xb9713a,M(s*(W-.02),2.45,-7.4)).add(P.sph(.045,8,6),0xffd34a,M(s*(W-.1),1.1,-6.95));
      f.add(P.box(.05,.9,1.5,.02),0xffffff,M(s*(W-.03),1.75,-10)).add(P.box(.07,.76,1.34,.02),s>0?0xff8fb6:0x8fd0f5,M(s*(W-.03),1.75,-10)).add(P.ico(.18,1),0xffe14a,M(s*(W-.08),1.8,-9.8,0,0,0,.3,1,1)).add(P.ico(.14,0),0x3ecf7a,M(s*(W-.08),1.65,-10.3,0,0,0,.3,1,1));
      f.add(P.box(.3,.06,1.6,.02),0xe9a558,M(s*(W-.2),.45,-10)).add(P.box(.24,.4,.08,.01),0x3d63c9,M(s*(W-.2),.22,-9.4)).add(P.box(.24,.4,.08,.01),0x3d63c9,M(s*(W-.2),.22,-10.6))}
    f.add(P.box(1.7,.08,.5,.02),0xffffff,M(0,H-.06,-3)).add(P.box(1.7,.08,.5,.02),0xffffff,M(0,H-.06,-9));
    const mk=(geo,mat,n=N)=>{const m=new THREE.InstancedMesh(geo,mat,n);for(let i=0;i<n;i++)m.setMatrixAt(i,M(0,0,SL*1.5-i*SL));m.frustumCulled=false;g.add(m);return m};
    mk(b.build(),toon({rimA:0})).receiveShadow=true;const fg=f.build();mk(fg,toon({rimA:.04})).receiveShadow=true;mk(fg,ink(.85));
    // Ausgang
    const e=new GeoB(),z=-HALL.L-4;e.add(P.box(W*2,1.95,.3,.02),0xffd98a,M(0,3.72,z)).add(P.box(.5,4.7,.3,.02),0xffd98a,M(-W+.2,2.35,z)).add(P.box(.5,4.7,.3,.02),0xffd98a,M(W-.2,2.35,z));for(const x of[-2.35,-.06,.06,2.35])e.add(P.box(.12,2.75,.14,.02),0x2fa36f,M(x,1.38,z));
    e.add(P.box(2.4,.5,.1,.04),0x1f9c4c,M(0,3.1,z+.2));g.add(e.mesh({}));const l=new THREE.Mesh(P.plane(4.6,2.75),new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,2.1,1.6)}));l.position.set(0,1.38,z-.05);g.add(l);
    const sg=texPlane(2.2,.44,canvasTex(440,88,(c,w,h)=>{c.fillStyle='#1f9c4c';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='64px Bangers';c.textAlign='center';c.textBaseline='middle';c.fillText('PAUSENHOF  ↑',w/2,h/2+4)}),{glow:.6});sg.position.set(0,3.1,z+.26);g.add(sg);
    // Hindernisse
    const bu=new GeoB().add(P.cyl(.27,.2,.42,14),0xff5a4a,M(0,.24,0)).add(P.cyl(.245,.245,.02,14),0x7fd6ff,M(0,.42,0)).add(P.tor(.26,.014,5,16,PI),0xffffff,M(0,.44,0,0,0,0)).add(P.tor(.27,.025,6,18),0xffffff,M(0,.45,0,90,0,0));
    const lo=new GeoB().add(P.box(.95,1.86,.06,.02),0xffffff,M(0,1,0)).add(P.box(.5,.03,.07,.005),0x14101f,M(.1,1.6,0)).add(P.box(.5,.03,.07,.005),0x14101f,M(.1,1.5,0)).add(P.box(.3,.4,.2,.06),0xff8a2b,M(.1,.2,.3,0,20,0)).add(P.box(.3,.06,.22,.01),0x3d8bff,M(-.15,.04,.45,0,40,0));
    const si=new GeoB().add(P.box(.42,.72,.03,.01),0xffd21e,M(0,.36,.1,-14,0,0)).add(P.box(.42,.72,.03,.01),0xffd21e,M(0,.36,-.1,14,0,0)).add(P.box(.2,.2,.02,.005),0xe8352e,M(0,.42,.125,-14,0,45));
    const pu=new THREE.Mesh(new THREE.CircleGeometry(.85,20),new THREE.MeshBasicMaterial({color:0x8fe0ff,transparent:true,opacity:.6,depthWrite:false}));pu.rotation.x=-PI/2;
    this.proto={bucket:()=>bu.mesh({}),locker:(c)=>{const m=lo.mesh({});return m},sign:()=>si.mesh({}),puddle:()=>{const m=pu.clone();return m}};
    this.ob=[];this.og=new THREE.Group();g.add(this.og)}
  // Hindernisreihen neu wuerfeln; es bleibt immer eine Luecke
  build(level){this.og.clear();this.ob=[];const gap={leicht:13.5,mittel:10.5,schwer:8.6}[level];let z=-16,n=0,last=0;this.jan=[];
    const put=(k,x,z,r,o={})=>{const m=this.proto[k]();m.position.set(x,k==='puddle'?.02:0,z);if(o.ry)m.rotation.y=o.ry;this.og.add(m);this.ob.push({k,x,z,r,m,...o})};
    while(z>-HALL.L+10){const r=Math.random();n++;
      if(n%5===3&&this.jan.length<3){this.jan.push({z,x:0,t:rnd(6),sp:{leicht:1.1,mittel:1.5,schwer:2}[level]});put('puddle',rnd(-1,1),z+2.2,.6,{slip:1});put('sign',pick([-1.9,1.9]),z+3.4,.3)}
      else if(r<.34){const s=Math.random()<.5?-1:1;put('locker',s*(HALL.w-.5),z,.6,{ry:s>0?PI-.25:.25});put('bucket',s*-.7+rnd(-.3,.3),z-.3,.34,{low:1})}
      else if(r<.62){const o=pick([[-1.6,0],[0,1.6],[-1.6,1.6],[-.7,.7]]);for(const x of o)put('bucket',x+rnd(-.2,.2),z+rnd(-.4,.4),.34,{low:1})}
      else if(r<.82){put('locker',-(HALL.w-.5),z,.6,{ry:.25});put('locker',HALL.w-.5,z-2.8,.6,{ry:PI-.25})}
      else{put('puddle',rnd(-1.4,1.4),z,.62,{slip:1});const s=Math.random()<.5?-1:1;put('locker',s*(HALL.w-.5),z-2,.6,{ry:s>0?PI-.25:.25})}
      z-=gap*rnd(.85,1.15)}}
}
// ---------- Pausenhof ----------
export class Yard{
  constructor(sky){const g=this.g=new THREE.Group();g.visible=false;
    const fl=canvasTex(1024,1024,(c,w,h)=>{c.fillStyle='#8f9bb3';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=Math.random()<.5?'rgba(255,255,255,.07)':'rgba(20,20,60,.07)';c.fillRect(rnd(w),rnd(h),rnd(3,9),rnd(3,9))}c.lineWidth=12;c.strokeStyle='#fff';c.strokeRect(80,90,520,600);c.beginPath();c.arc(340,390,90,0,7);c.stroke();c.strokeStyle='#ffd21e';for(const[x,y]of[[760,300],[760,400],[710,500],[810,500],[760,600],[710,700],[810,700]])c.strokeRect(x,y,92,92);c.fillStyle='#fff';c.font='70px Bangers';c.textAlign='center';[1,2,3,4,5,6,7].forEach((n,i)=>{const[x,y]=[[760,300],[760,400],[710,500],[810,500],[760,600],[710,700],[810,700]][i];c.fillText(n,x+46,y+70)})});
    const f=new THREE.Mesh(P.plane(30,26),toon({map:fl,rimA:0}));f.rotation.x=-PI/2;f.receiveShadow=true;g.add(f);
    const b=new GeoB();b.add(P.plane(90,50),0x86c94a,M(0,-.03,-10,-90,0,0));
    // Schulgebaeude hinten
    b.add(P.box(26,9,2,.05),0xf6b04e,M(0,4.5,-11.5)).add(P.box(27,.6,2.6,.05),0xc2502e,M(0,9.2,-11.5)).add(P.box(26.2,.9,2.1,.04),0x8a5a8f,M(0,.45,-11.48));
    for(let i=-4;i<=4;i++)for(const y of[3.1,6.5]){if(i===0&&y<4)continue;b.add(P.box(1.9,1.9,.1,.02),0xffffff,M(i*2.75,y,-10.5)).add(P.box(.78,.78,.1,.02),0x7fc8f0,M(i*2.75-.43,y+.43,-10.44)).add(P.box(.78,.78,.1,.02),0x9fdcff,M(i*2.75+.43,y+.43,-10.44)).add(P.box(.78,.78,.1,.02),0x9fdcff,M(i*2.75-.43,y-.43,-10.44)).add(P.box(.78,.78,.1,.02),0x7fc8f0,M(i*2.75+.43,y-.43,-10.44))}
    b.add(P.box(4.4,3.4,.5,.04),0xffe3a0,M(0,1.7,-10.5)).add(P.box(1.7,2.7,.1,.02),0x2fa36f,M(-.9,1.35,-10.2)).add(P.box(1.7,2.7,.1,.02),0x2fa36f,M(.9,1.35,-10.2)).add(P.box(1.1,1.2,.1,.02),0xbfe8ff,M(-.9,1.8,-10.15)).add(P.box(1.1,1.2,.1,.02),0xbfe8ff,M(.9,1.8,-10.15)).add(P.box(5,.2,1.6,.04),0xc2502e,M(0,3.5,-9.9)).add(P.cyl(.55,.55,.14,24),0xffffff,M(0,5.0,-10.42,90,0,0)).add(P.box(.05,.34,.05,.01),0x14101f,M(0,5.12,-10.32)).add(P.box(.24,.05,.05,.01),0x14101f,M(.1,5,-10.32));
    // Baeume, Tischtennisplatte, Korb, Bank
    for(const[x,z,s]of[[-10.5,-5,1],[10.5,-6,1.15],[-12,2,1.2],[12.5,1,1]]){b.add(P.cyl(.22*s,.3*s,2.4*s,8),0x8a5a33,M(x,1.2*s,z));for(const[a,e,q,r]of[[0,3.2,0,1.3],[-.8,2.6,.3,1],[.8,2.7,-.2,1],[.1,4,0,.9]])b.add(P.ico(r*s,1),e>3?0x4fc257:0x36a34a,M(x+a*s,e*s,z+q))}
    b.add(P.box(2.7,.08,1.5,.02),0x2f8f5f,M(5.6,.78,-3)).add(P.box(.03,.18,1.6,.01),0xffffff,M(5.6,.9,-3)).add(P.box(.3,.74,1.1,.03),0xb8b8c8,M(4.8,.37,-3)).add(P.box(.3,.74,1.1,.03),0xb8b8c8,M(6.4,.37,-3));
    b.add(P.cyl(.08,.1,3.2,10),0x3d63c9,M(-6.4,1.6,-4.6)).add(P.box(1.6,1.05,.08,.02),0xffffff,M(-6.4,3.3,-4.3)).add(P.tor(.24,.025,6,18),0xff5a2a,M(-6.4,2.95,-4,90,0,0)).add(P.sph(.15,12,10),0xff8a2b,M(-5.2,.15,-3.2));
    b.add(P.box(2.2,.08,.5,.02),0xe9a558,M(-3.9,.48,-6.8)).add(P.box(2.2,.4,.08,.02),0xe9a558,M(-3.9,.9,-7)).add(P.box(.1,.46,.4,.02),0x3d63c9,M(-4.7,.23,-6.8)).add(P.box(.1,.46,.4,.02),0x3d63c9,M(-3.1,.23,-6.8));
    b.add(P.cyl(.3,.25,.8,12),0x3ecf7a,M(3.3,.4,-7.2)).add(P.cyl(.32,.32,.08,12),0x2c8c48,M(3.3,.82,-7.2));
    g.add(b.mesh({ink:.85}));const s=sky.clone();s.position.set(0,12,-34);s.scale.set(1.7,1.6,1);g.add(s)}
}
