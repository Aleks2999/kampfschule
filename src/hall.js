import {THREE,V,GeoB,P,M,toon,ink,canvasTex,rnd,clamp,lerp,PI,D2R,pick} from './core.js';
import {texPlane} from './world.js';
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
