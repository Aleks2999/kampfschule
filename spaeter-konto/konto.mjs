// Konten fuer Pausenhof-Legenden (Netlify Function + Netlify Blobs)
import {getStore} from '@netlify/blobs';
import {randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
const hashPw=promisify(scrypt),DAY=864e5,SESSION=90*DAY,MAX_FAIL=8,LOCK=10*6e4;
const FIG=['blitz','toxi','kick','bass','pixel','tusche','ollie','brocken','formel','schatten'],POW=['turbo','ball','welle','schild','brot'];
const json=(b,status=200)=>new Response(JSON.stringify(b),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
const fail=(error,status=400)=>json({error},status);
const sha=s=>createHash('sha256').update(s).digest('hex');
const ukey=n=>'u/'+sha(n.normalize('NFKC').toLowerCase());
const int=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
// nur bekannte Felder annehmen
function clean(s){s=s&&typeof s==='object'?s:{};const o={best:int(s.best,99999),bf:{},tr:{},pw:{}};for(const f of FIG){const b=int(s.bf?.[f],99999);if(b)o.bf[f]=b;for(const p of POW){const n=int(s.tr?.[f]?.[p],999);if(n)(o.tr[f]??={})[p]=n}if(POW.includes(s.pw?.[f]))o.pw[f]=s.pw[f]}if(FIG.includes(s.last))o.last=s.last;if(['leicht','mittel','schwer'].includes(s.diff))o.diff=s.diff;return o}
function merge(a,b){const mx=(x={},y={})=>{const r={...x};for(const k in y)r[k]=Math.max(r[k]||0,y[k]);return r};const o={...a,...b,best:Math.max(a.best||0,b.best||0),bf:mx(a.bf,b.bf),tr:{...a.tr},pw:{...a.pw,...b.pw}};for(const f in b.tr)o.tr[f]=mx(o.tr[f],b.tr[f]);return o}
// lesen-aendern-schreiben ohne dass sich zwei Geraete ueberschreiben
async function change(db,key,fn){for(let i=0;i<5;i++){const r=await db.getWithMetadata(key,{type:'json'});if(!r)return null;const v=fn(r.data);if((await db.setJSON(key,v,{onlyIfMatch:r.etag})).modified)return v}throw new Error('Konflikt')}
async function session(db,u){const token=randomBytes(32).toString('base64url');await db.setJSON('s/'+sha(token),{key:u.key,uid:u.uid,exp:Date.now()+SESSION});return token}
export default async req=>{
  if(req.method==='GET')return json({ok:true});
  if(req.method!=='POST')return fail('Nicht erlaubt.',405);
  const raw=await req.text();if(raw.length>20000)return fail('Zu viele Daten.',413);
  let b;try{b=JSON.parse(raw)}catch{return fail('Ungültige Anfrage.')}if(!b||typeof b!=='object')return fail('Ungültige Anfrage.');
  const db=getStore({name:'konten',consistency:'strong'});
  try{
    if(b.action==='register'||b.action==='login'){
      const{name,password}=b;if(typeof name!=='string'||!/^[\p{L}\p{N}_-]{3,16}$/u.test(name))return fail('Der Name braucht 3 bis 16 Buchstaben oder Zahlen.');
      if(typeof password!=='string'||password.length<8||password.length>100)return fail('Das Passwort braucht 8 bis 100 Zeichen.');
      const key=ukey(name);
      if(b.action==='register'){const salt=randomBytes(16).toString('hex'),hash=(await hashPw(password,salt,64)).toString('hex');const u={key,uid:randomBytes(12).toString('hex'),name,salt,hash,fails:0,lock:0,state:clean({})};
        if(!(await db.setJSON(key,u,{onlyIfNew:true})).modified)return fail('Diesen Namen gibt es schon.',409);return json({name,token:await session(db,u),state:u.state})}
      const u=await db.get(key,{type:'json'});if(u&&u.lock>Date.now())return fail('Zu viele falsche Versuche. Warte 10 Minuten.',429);
      const h=await hashPw(password,u?.salt||'0'.repeat(32),64),ok=!!u&&timingSafeEqual(h,Buffer.from(u.hash,'hex'));
      if(!ok){if(u)await change(db,key,v=>{const n=(v.fails||0)+1;return n>=MAX_FAIL?{...v,fails:0,lock:Date.now()+LOCK}:{...v,fails:n}});return fail('Name oder Passwort ist falsch.',401)}
      if(u.fails)await change(db,key,v=>({...v,fails:0}));return json({name:u.name,token:await session(db,u),state:u.state})}
    // ab hier nur angemeldet
    const t=(req.headers.get('authorization')||'').replace(/^Bearer /,''),sk='s/'+sha(t),s=t&&await db.get(sk,{type:'json'}),u=s&&s.exp>Date.now()&&await db.get(s.key,{type:'json'});
    if(!u||u.uid!==s.uid)return fail('Bitte neu anmelden.',401);
    if(b.action==='load')return json({name:u.name,state:u.state});
    if(b.action==='save'){const n=clean(b.state);const v=await change(db,s.key,v=>({...v,state:merge(v.state,n)}));return v?json({state:v.state}):fail('Bitte neu anmelden.',401)}
    if(b.action==='logout'){await db.delete(sk);return json({ok:true})}
    if(b.action==='delete'){await db.delete(s.key);await db.delete(sk);return json({ok:true})}
    return fail('Unbekannte Aktion.')
  }catch(e){console.error('konto',e?.message);return fail('Der Server hat gerade ein Problem. Versuch es gleich nochmal.',500)}
};
export const config={path:'/api/konto',rateLimit:{windowLimit:60,windowSize:60,aggregateBy:['ip','domain']}};
