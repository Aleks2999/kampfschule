import {DEFS} from './defs.js';
import {snd} from './audio.js';
import {ITEMS} from './fight.js';import {cool,PIDS,POW} from './powers.js';
const clamp01=x=>Math.max(0,Math.min(1,x));
const $=s=>document.querySelector(s);
export const KEY={light:'J',heavy:'K',block:'L',dodge:'Leer',throw:'I',special:'E',act:'F',power:'Q'};
export class UI{
  constructor(){this.touch=matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('touch',this.touch);this.c={};
    this.el=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]))}
  set(k,v,f){if(this.c[k]!==v){this.c[k]=v;f(v)}}
  text(id,t){this.set('t'+id,t,v=>this.el[id].textContent=v)}
  show(name){document.body.dataset.scr=name;this.el.toast.className=''}
  bar(side,f){const e=this.el,w=Math.max(0,f.hp/f.max),v=f.vis/f.max;this.set(side+'h',(w*100).toFixed(1),x=>{e[side+'hp'].style.transform=`scaleX(${w})`;e[side+'bar'].classList.toggle('low',w<.25)});this.set(side+'v',(v*100).toFixed(1),()=>e[side+'vis'].style.transform=`scaleX(${v})`);this.set(side+'g',f.guard|0,()=>e[side+'gd'].style.transform=`scaleX(${f.guard/100})`)}
  hud(G){const a=G.me,b=G.foe;this.bar('p',a);this.bar('f',b);
    const n=a.combo;this.set('cmb',n,v=>{this.el.combo.classList.toggle('on',v>1);if(v>1){this.el.combo.innerHTML=`<b>${v}</b> Treffer`;this.el.combo.style.animation='none';void this.el.combo.offsetWidth;this.el.combo.style.animation=''}});
    const rdy=!a.sp&&(G.trn||b.hp<b.max*.25)&&b.hp>0;this.set('sp',a.sp?2:rdy?1:0,v=>{this.el.bsp.className='tb sp '+(v===1?'rdy':v===2?'used':'');if(v===1&&G.phase==='fight'){snd.p('ready');G.trn||this.toast(this.touch?'SPECIAL BEREIT!':'SPECIAL BEREIT! Taste E','spc')}});
    const cd=clamp01(a.cdP/cool(a.pl));this.set('pcd',Math.ceil(cd*40),()=>{this.el.bpow.style.setProperty('--cd',cd*360+'deg');this.el.bpow.classList.toggle('off',cd>0)});
    PIDS.forEach((p,i)=>{const q=clamp01((a.cds[p]||0)/cool(a.pls?.[p]||3));this.set('c'+p,Math.ceil(q*40)+(a.pw===p?'x':''),()=>{const e=this.el.pk.children[i];e.style.setProperty('--cd',q*360+'deg');e.classList.toggle('off',q>0);e.classList.toggle('cur',a.pw===p)})});
    this.set('pwn',a.pw,p=>{this.el.bpow.querySelector('span').textContent=POW[p].k;this.el.bpow.querySelector('svg').innerHTML=POW[p].i});this.set('spn',a.spc,v=>{this.el.bswap.textContent=DEFS[v].special+(this.touch?' ⟳':' (R)')});
    this.loot(a.hold,G.nearL);
  }
  noise(v,on){this.set('nz',v|0,()=>{const e=this.el;e.nfill.style.transform=`scaleX(${v/100})`;e.noise.className=v>=75?'r':v>=45?'y':'g'})}
  count(v){this.set('cnt',v<0?-1:Math.ceil(v*10),()=>{const e=this.el.count;e.classList.toggle('on',v>=0);if(v>=0)e.textContent=v.toFixed(1).replace('.',',')})}
  // Wurf-Knopf: erst nehmen, dann werfen
  loot(h,n){const k=h?'w'+h.k:n?'n'+(n.k||'bag'):'';this.set('am',k||'-',()=>{const b=this.el.bth;b.querySelector('b').textContent=h?'Wirf':n?'Nimm':'Wurf';b.querySelector('small').textContent=h||n?ITEMS[(h||n).k||'bag'].n:'leer';b.classList.toggle('off',!k);b.classList.toggle('nim',!h&&!!n)})}
  run(n){this.set('run',n,()=>this.el.nrun.textContent=n+' m')}
  st(n){this.el.nst.textContent=n}
  toast(t,cl='',ms=1500){const e=this.el.toast;e.textContent=t;e.className='';void e.offsetWidth;e.className='on '+cl;clearTimeout(this.tt);this.tt=setTimeout(()=>e.className='',ms)}
  big(t,cl='',ms=900){const e=this.el.big;if(!t){clearTimeout(this.bt);e.className='';return}e.innerHTML=t;e.className='';void e.offsetWidth;e.className='on '+cl;clearTimeout(this.bt);this.bt=setTimeout(()=>e.className='',ms)}
  // Aktionsknopf: erscheint, wenn man etwas tun kann
  act(t){this.set('act',t||'',v=>{this.el.bact.classList.toggle('on',!!v);if(v)this.el.bact.innerHTML=(this.touch?'':'<kbd>F</kbd> ')+v})}
}
export class Input{
  constructor(onPress){this.k={};this.j={x:0,z:0};this.blk=false;this.onPress=onPress;this.joy=null;
    const map={KeyJ:'light',KeyK:'heavy',KeyL:'block',Space:'dodge',KeyI:'throw',KeyU:'throw',KeyE:'special',KeyO:'special',KeyF:'act',KeyQ:'power',Digit1:'p1',Digit2:'p2',Digit3:'p3',Digit4:'p4',Digit5:'p5',KeyR:'swap',Enter:'ok',Escape:'pause',KeyP:'pause',KeyM:'mute'};
    addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();snd.init();if(e.repeat)return;this.k[e.code]=1;const a=map[e.code];if(a)this.onPress(a,e)});
    addEventListener('keyup',e=>{this.k[e.code]=0});addEventListener('blur',()=>{this.k={};this.blk=false;this.j.x=this.j.z=0});
    const jz=$('#jz'),st=$('#stick'),kn=$('#knob');let id=null,cx=0,cy=0;
    const mv=e=>{const R=52;let x=e.clientX-cx,y=e.clientY-cy;const l=Math.hypot(x,y);if(l>R){x*=R/l;y*=R/l}kn.style.transform=`translate(${x}px,${y}px)`;const q=Math.min(1,l/R),d=q<.18?0:1;this.j.x=x/R*d;this.j.z=y/R*d};
    jz.addEventListener('pointerdown',e=>{snd.init();if(id!==null)return;id=e.pointerId;jz.setPointerCapture(id);const r=jz.getBoundingClientRect();cx=Math.max(r.left+70,e.clientX);cy=Math.min(innerHeight-64,Math.max(70,e.clientY));st.style.left=cx-r.left+'px';st.style.top=cy-r.top+'px';st.classList.add('on');mv(e)});
    jz.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});const up=e=>{if(e.pointerId!==id)return;id=null;this.j.x=this.j.z=0;kn.style.transform='';st.classList.remove('on');st.style.left=st.style.top=''};jz.addEventListener('pointerup',up);jz.addEventListener('pointercancel',up);
    document.querySelectorAll('[data-k]').forEach(b=>{const a=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();snd.init();b.classList.add('dn');if(a==='block')this.blk=true;this.onPress(a,e)});const u=()=>{b.classList.remove('dn');if(a==='block')this.blk=false};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('pointerleave',u)});
    document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
  }
  get dir(){const k=this.k;let x=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),z=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0);if(x&&z){x*=.72;z*=.72}return{x:x||this.j.x,z:z||this.j.z}}
  get block(){return!!this.k.KeyL||this.blk}
}
