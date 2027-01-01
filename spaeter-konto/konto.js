// Konto: Name + Passwort, Fortschritt liegt auf dem Server (Netlify). Ohne Server: nur auf diesem Geraet.
const KEY='pausenhof-konto',URL_='/api/konto';
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},wr=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
// Zusammenfuehren: es zaehlt immer der hoehere Wert, nichts geht verloren
export function merge(a,b){const o={...a},mx=(x={},y={})=>{const r={...x};for(const k in y)r[k]=Math.max(r[k]||0,y[k]||0);return r};o.best=Math.max(a.best||0,b.best||0);o.bf=mx(a.bf,b.bf);o.tr={...a.tr};for(const i in b.tr||{})o.tr[i]=mx(o.tr[i],b.tr[i]);o.pw={...b.pw,...a.pw};return o}
export class Konto{
  constructor(G){this.G=G;this.s=rd(KEY)||{};this.up=null;this.E=G.ui.el;const E=this.E;this.mode='login';
    const open=()=>this.open(),close=()=>this.close();
    E.bkonto.addEventListener('click',open);E.kx.addEventListener('click',()=>{this.s.guest=1;wr(KEY,this.s);close()});
    E.kform.addEventListener('submit',e=>{e.preventDefault();this.send()});
    E.kswap.addEventListener('click',()=>{this.mode=this.mode==='login'?'register':'login';this.draw()});
    E.kout.addEventListener('click',()=>this.logout());
    E.kdel.addEventListener('click',()=>{if(!this.sure){this.sure=1;E.kdel.textContent='Wirklich löschen? Nochmal tippen';return}this.remove()});
    this.label();if(!G.test||window.__konto)this.start()}
  get name(){return this.s.token?this.s.name:null}
  async api(action,body={}){const r=await fetch(URL_,{method:'POST',headers:{'content-type':'application/json',...(this.s.token?{authorization:'Bearer '+this.s.token}:{})},body:JSON.stringify({action,...body})});
    let j=null;try{j=await r.json()}catch{}if(!r.ok||!j){const e=new Error(j?.error||(r.status===429?'Zu viele Versuche. Warte kurz.':'Der Server antwortet gerade nicht.'));e.status=r.status;throw e}return j}
  state(){const{best,bf,diff,last,tr,pw}=this.G.sv;return{best,bf,diff,last,tr,pw}}
  async start(){if(!/^https?:$/.test(location.protocol))return void(this.up=false);
    try{const r=await fetch(URL_);this.up=r.ok&&(await r.json()).ok===true}catch{this.up=false}
    if(!this.up)return;if(this.s.token)return this.pull();if(!this.s.guest&&this.G.demo)this.open()}
  async pull(){try{const j=await this.api('load');this.take(j.state);this.push()}catch(e){if(e.status===401)this.drop()}}
  take(st){const g=this.G;Object.assign(g.sv,merge(g.sv,st||{}));g.save(true);g.refresh()}
  // nach jedem Speichern kurz warten, dann hochladen
  queue(){if(!this.s.token)return;clearTimeout(this.q);this.q=setTimeout(()=>this.push(),1200)}
  async push(){if(!this.s.token)return;try{await this.api('save',{state:this.state()})}catch(e){if(e.status===401)this.drop()}}
  async send(){const E=this.E,name=E.kname.value.trim(),password=E.kpass.value;if(this.busy)return;
    if(!/^[\p{L}\p{N}_-]{3,16}$/u.test(name))return this.msg('Der Name braucht 3 bis 16 Buchstaben oder Zahlen, ohne Leerzeichen.');
    if(password.length<8)return this.msg('Das Passwort braucht mindestens 8 Zeichen.');
    this.busy=1;this.msg('Moment …',1);
    try{const j=await this.api(this.mode,{name,password});this.s={name:j.name,token:j.token};wr(KEY,this.s);E.kpass.value='';this.take(j.state);await this.push();this.label();this.close();this.G.ui.big('Hallo '+j.name.replace(/[<&]/g,'')+'!','go',1200)}catch(e){this.msg(e.message==='Failed to fetch'?'Keine Verbindung zum Server.':e.message)}this.busy=0}
  drop(){this.s={guest:1};wr(KEY,this.s);this.label()}
  async logout(){clearTimeout(this.q);await this.push();try{await this.api('logout')}catch{}this.drop();this.G.wipe();this.close()}
  async remove(){clearTimeout(this.q);try{await this.api('delete');this.drop();this.G.wipe();this.close()}catch(e){this.msg(e.message)}}
  msg(t,ok){this.E.kmsg.textContent=t;this.E.kmsg.style.color=ok?'#2743c9':'#c8201a'}
  label(){this.E.bkonto.textContent=this.name||'Anmelden'}
  open(){this.sure=0;this.E.kdel.textContent='Konto löschen';document.body.classList.add('konto');this.msg('');this.draw()}
  close(){document.body.classList.remove('konto');document.activeElement?.blur?.()}
  draw(){const E=this.E,reg=this.mode==='register',on=!!this.s.token,off=this.up===false&&!on;E.khead.textContent=on?'Hallo '+this.s.name+'!':off?'Konto':reg?'Neues Konto':'Anmelden';E.kform.style.display=on||off?'none':'';E.kacc.style.display=on?'':'none';
    E.kinfo.textContent=on?'Dein Fortschritt wird in deinem Konto gespeichert. Melde dich auf jedem Gerät mit Name und Passwort an.':off?'Konten gehen nur auf deiner Netlify-Seite. Hier wird dein Fortschritt nur auf diesem Gerät gespeichert.':reg?'Nimm einen Fantasienamen, nicht deinen echten. Merk dir das Passwort gut: Es lässt sich nicht zurücksetzen.':'Mit Konto hast du deine trainierten Kräfte auf jedem Gerät.';
    E.kgo.textContent=reg?'Konto machen':'Los';E.kswap.textContent=reg?'Ich habe schon ein Konto':'Neues Konto machen';E.kpass.autocomplete=reg?'new-password':'current-password';E.kx.textContent=on||off?'Zurück':'Ohne Konto spielen'}
}
