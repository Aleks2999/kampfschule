// Kraefte: eine Stammkraft pro Figur (ab Stufe 3), die anderen werden durch Benutzen besser
import {THREE,V,rnd,clamp,pick} from './core.js';import {CLIPS} from './anim.js';import {snd} from './audio.js';
export const POW={
  turbo:{n:'Turbo-Stoß',k:'Turbo',t:'Du rast durch den Raum und rammst den Gegner um.',i:'<path d="M3 12h7M5 7h6M5 17h6"/><path d="M12 5l8 7-8 7z" fill="currentColor"/>'},
  ball:{n:'Energieball',k:'Ball',t:'Du wirfst einen leuchtenden Ball quer durchs Zimmer.',i:'<circle cx="14" cy="12" r="6" fill="currentColor"/><path d="M2 9h5M1 13h6M3 17h5"/>'},
  welle:{n:'Druckwelle',k:'Welle',t:'Stößt alles in deiner Nähe weg, auch Tische.',i:'<circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="10"/>'},
  schild:{n:'Schutzschild',k:'Schild',t:'Für kurze Zeit prallen alle Schläge ab.',i:'<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z" fill="currentColor"/>'},
  brot:{n:'Pausenbrot',k:'Brot',t:'Ein Bissen, und du hast wieder mehr Leben.',i:'<path d="M5 9c-3-1-2-6 7-6s10 5 7 6v11H5z" fill="currentColor"/>'}};
export const PIDS=Object.keys(POW);
export const HOME={blitz:'turbo',ollie:'turbo',toxi:'ball',kick:'ball',formel:'ball',bass:'welle',brocken:'welle',pixel:'schild',schatten:'schild',tusche:'brot'};
const TH=[0,5,12,25,45],TH2=[0,0,0,12,30];
export const need=(id,p)=>HOME[id]===p?TH2:TH;
export const level=(id,p,u)=>{const t=need(id,p);let l=1;for(let i=0;i<5;i++)if(u>=t[i])l=i+1;return l};
export const cool=l=>14-l*1.2,str=l=>.55+l*.15;
const geo=new THREE.SphereGeometry(1,24,16),mat={};
const glow=c=>mat[c]??=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.7)});
// wird aus Fighter.act gestartet; true = ausgefuehrt
export function startPower(f,foe){const p=f.pw,G=f.G,c=f.ch.d.glow,k=str(f.pl);if(f.cpu)for(const q of PIDS)f.cds[q]=cool(f.pl)*.75;else for(const q of PIDS)f.cds[q]=Math.max(f.cds[q]||0,2.5);f.cdP=cool(f.pl);f.yaw=Math.atan2(foe.p.x-f.p.x,foe.p.z-f.p.z);f.ch.setFace('angry');f.hitDone=false;f.mv=null;
  const h=V(f.p.x,1.1,f.p.z);G.fx.ring(h,c,.2,1.8,.3);G.fx.sparks(h,14,c,5);snd.p('charge',.5);
  if(p==='schild'){f.shT=1.3+k*1.3;f.shM??=mkShield(f);snd.p('bubble');G.fx.word('SCHILD!',h.setY(2.3),'#fff',f.ch.d.hex,.8)}
  else if(p==='turbo'){f.setSt('power',.42);f.v.x=Math.sin(f.yaw)*14;f.v.z=Math.cos(f.yaw)*14;f.inv=.2;f.rib.clear();snd.p('bigwhoosh');G.fx.dust(f.p,10,4)}
  else{f.clip=p==='welle'?CLIPS.smash:CLIPS.throw;f.setSt('power',f.clip.d)}
  G.onPower?.(f)}
function mkShield(f){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:f.ch.d.glow,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));m.renderOrder=8;f.G.scene.add(m);return m}
// jeden Takt waehrend st==='power'; liefert die Pose
export function runPower(f,foe,dt){const G=f.G,p=f.pw,c=f.ch.d.glow,k=str(f.pl),dx=foe.p.x-f.p.x,dz=foe.p.z-f.p.z,d=Math.hypot(dx,dz)||.01,ux=dx/d,uz=dz/d,dm=f.pow*(f.dm??1)*k;
  const land=(dmg,mv)=>{const r=foe.hurt(dmg*dm,ux,uz,mv,f);if(r>0){f.combo++;f.coT=1.5;f.maxCombo=Math.max(f.maxCombo,f.combo);G.onHit(f,foe,mv,V(foe.p.x-ux*.3,1.3+foe.p.y*.8,foe.p.z-uz*.3),r)}};
  if(p==='turbo'){f.rib.push(V(f.p.x,1,f.p.z),2);G.gang?.sweep(f,{d:13*k,kb:7,up:4,big:1,st:.5,hs:.1,sh:.5,n:5},foe,1.05,true);if(!f.hitDone&&d<1.15&&foe.p.y<1.6){f.hitDone=true;f.v.multiplyScalar(foe.mob?.9:.25);land(13,{kb:7,st:.5,hs:.12,sh:.55,n:6,up:4,big:1})}return CLIPS.dodgeF}
  if(!f.hitDone&&f.t>=f.clip.hit){f.hitDone=true;
    if(p==='welle'){const q=V(f.p.x,.1,f.p.z);for(let i=0;i<3;i++)G.fx.ring(q,i?c:0xffffff,.3,3.4+i,.4+i*.12,[-Math.PI/2,0,0]);G.fx.dust(f.p,18,7);G.trauma(.5);G.noise(5);snd.p('bass');const R=2.3+k*.7;G.gang?.sweep(f,{d:13*k,kb:9,up:4,big:1,st:.5,hs:.1,sh:.5,n:5},foe,R,true);for(const o of G.props.items){const a=o.pos.x-f.p.x,b=o.pos.z-f.p.z,e=Math.hypot(a,b)||1;if(e<R&&!o.own)G.props.knock(o,a/e,b/e,.8)}if(d<R&&foe.p.y<1.6)land(11,{kb:9,st:.5,hs:.1,sh:.5,n:5,up:3.6,big:1})}
    else if(p==='ball'){const s=f.ch.wp('handR'),m=new THREE.Mesh(geo,glow(c));m.scale.setScalar(.2);m.position.copy(s);G.scene.add(m);const v=12,a=foe.p.x+foe.v.x*.15-s.x,b=foe.p.z+foe.v.z*.15-s.z,e=Math.hypot(a,b)||1;G.proj.push({k:'ball',I:{d:14*k,v,g:0,r:.3,noise:4},m,f,foe,v:V(a/e*v,(1.15-s.y)/(e/v),b/e*v),t:0,hit:false});snd.p('zap');G.fx.ring(s,c,.1,1,.25)}
    else{const h=f.max*.06*k;f.hp=Math.min(f.max,f.hp+h);f.vis=Math.max(f.vis,f.hp);f.ch.setFace('happy');snd.p('perfect');const q=f.ch.wp('head');G.fx.word('MAMPF!',V(f.p.x,2.4,f.p.z),'#fff','#2fa84f',.9);for(let i=0;i<14;i++)G.fx.A.spawn({x:f.p.x+rnd(-.5,.5),y:rnd(.3,1.6),z:f.p.z+rnd(-.5,.5),vy:rnd(1,2.4),l:.8,s0:.13,s1:.02,c:0x7dff8a,b:1.8,ty:8});for(let i=0;i<8;i++)G.fx.N.spawn({x:q.x,y:q.y+.1,z:q.z,vx:rnd(-2,2),vy:rnd(0,2),vz:rnd(-2,2),g:9,l:.6,s0:.05,s1:.03,c:0xd89a4a,ty:3})}}
  return null}
export function shield(f,dt){const m=f.shM;if(f.shT>0)f.shT-=dt;if(!m)return;const on=f.shT>0&&f.ch.g.visible&&f.hp>0;m.visible=on;if(on){const s=clamp(f.shT*5,0,1);m.position.set(f.p.x,1+f.p.y,f.p.z);m.scale.set(.95*s,1.25*s,.95*s);m.material.opacity=.22+.1*Math.sin(f.G.time*14)+(f.shH>0?.4:0);if(f.shH>0)f.shH-=dt}}
