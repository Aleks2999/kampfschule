// Eine Figur, alle Attacken: 18 Attacken mit Stufe 1 bis 10. Besser werden sie durch Benutzen und mit Trainingspunkten
import {DEFS} from './defs.js';import {POW,PIDS} from './powers.js';
export const MAXL=10,HERO={tempo:3,kraft:3,leben:3};
export const BASE=Object.keys(DEFS); // die 10 Grund-Skins, zugleich die Gegner
export const SKIN2={};
// Bonus-Skins: umgefaerbte Fassungen zum Freischalten
const bonus=(id,b,o)=>{SKIN2[id]=o;DEFS[id]={...DEFS[b],gk:id,name:o.name,role:o.role,hex:o.hex,glow:o.glow,recol:o.recol}};
bonus('gold','schatten',{name:'Gold',role:'Für Meister',hex:'#ffcf2e',glow:0xffd84a,recol:(r,g,b)=>{const l=Math.pow(.3*r+.59*g+.11*b,.42);return[.42+l*1.15,.17+l*1.0,.0+l*.2]}});
bonus('eis','ollie',{name:'Eis',role:'Eiskalt',hex:'#6fd8ff',glow:0x8fe8ff,recol:(r,g,b)=>{const l=.3*r+.59*g+.11*b;return[.06+l*.6,.2+l*.8,.42+l*.75]}});
export const ATK={light:{n:'Leichter Schlag',g:0,x:1},heavy:{n:'Schwerer Schlag',g:0,x:3},throw:{n:'Werfen',g:0,x:4}};
for(const p of PIDS)ATK[p]={n:POW[p].n,g:1,x:9};
for(const id of BASE)ATK['s_'+id]={n:DEFS[id].special,g:2,x:40,id};
export const GR=['Schläge','Kräfte','Specials'];
// Erfahrung: von Stufe l auf l+1 braucht man 20*l
export const lvl=x=>{let l=1;while(l<MAXL&&x>=10*l*(l+1))l++;return l};
export const base=l=>10*l*(l-1);
export const frac=x=>{const l=lvl(x);return l>=MAXL?1:(x-base(l))/(20*l)};
export const mul=l=>1+(l-1)*.055,pow=l=>1+(l-1)*4/9,spd=l=>.2+l*.02;
export const TPX=20;

// Aufgaben zum Freischalten: t = Text, n = Ziel, v = Stand. Nur der erste Skin ist von Anfang an da.
const ct=k=>G=>G.sv.ct[k]||0;
export const TASK={toxi:{t:'Gewinne einen Kampf',n:1,v:ct('win')},kick:{t:'Triff 5-mal mit geworfenen Sachen',n:5,v:ct('hit')},bass:{t:'Setze 3-mal dein Special ein',n:3,v:ct('sp')},pixel:{t:'Schaffe eine Kombo mit 6 Treffern',n:6,v:ct('combo')},tusche:{t:'Bleib 3-mal unentdeckt',n:3,v:ct('hid')},ollie:{t:'Renne zusammen 1000 Meter',n:1000,v:ct('m')},brocken:{t:'Lass 30 Tische umfallen',n:30,v:ct('tip')},formel:{t:'Weiche 10-mal knapp aus',n:10,v:ct('perf')},schatten:{t:'Gewinne 10 Kämpfe',n:10,v:ct('win')},gold:{t:'Bring eine Attacke auf Stufe 10',n:10,b:1,v:G=>Math.max(...Object.keys(ATK).map(k=>G.al(k)))},eis:{t:'Sammle zusammen 50 Stufen',n:50,b:18,v:G=>G.sum()}};
