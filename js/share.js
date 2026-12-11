import { DEFAULTS } from './costs.js';
import { isDate, diffDays } from './dates.js';
export const newTrip = () => ({v:3,name:'Summer 2027',named:false,form:{from:null,to:null,style:'cheap'},stops:[],locked:[],excluded:[],custom:[],boats:[],edits:{},boatId:null,compare:[],checks:{},weights:{price:50,rel:30,dist:20},settings:{...DEFAULTS}});
const str=(x,n=200)=>typeof x==='string'?x.slice(0,n):'';
const num=(x,d,lo,hi)=>typeof x==='number'&&Number.isFinite(x)?Math.min(hi,Math.max(lo,x)):d;
const ids=a=>Array.isArray(a)?a.filter(x=>typeof x==='string').slice(0,300).map(x=>x.slice(0,80)):[];
const bools=o=>{const r={};if(o&&typeof o==='object')for(const k of Object.keys(o).slice(0,200))if(typeof o[k]==='boolean'&&k!=='__proto__')r[k.slice(0,80)]=o[k];return r;};
export const safeUrl=u=>/^https?:\/\//i.test(u||'')?u:'';
export const cleanBoat=b=>({id:str(b.id,60),name:str(b.name,100),year:num(b.year,null,1900,2100),loa:num(b.loa,null,4,30),price:num(b.price,0,0,5e6),lat:num(b.lat,null,-90,90),lon:num(b.lon,null,-180,180),place:str(b.place,100),approx:b.approx===true,vat:['yes','no'].includes(b.vat)?b.vat:'unknown',url:safeUrl(str(b.url,500)),notes:str(b.notes,6000),checked:isDate(b.checked)?b.checked:null,repairs:bools(b.repairs)});
// First-version defaults assumed a much richer trip; move untouched ones to the new defaults.
const OLD={loa:11,knots:5,hoursPerDay:8,maxPassage:140,budget:40000,food:18,motorShare:40,litresHour:2.5,survey:900,haulout:1100,safety:1500,legal:700,insurance:700,taxes:250,flights:800,resaleCost:8,sellWeeks:6,lossLikely:15};
// Plans can come from links, so rebuild them field by field and never trust the input.
export function cleanTrip(x) {
  const t=newTrip(); if(!x||typeof x!=='object') return t;
  t.name=str(x.name,80)||t.name; t.locked=ids(x.locked); t.excluded=ids(x.excluded); t.compare=ids(x.compare).slice(0,3); t.checks=bools(x.checks); t.boatId=str(x.boatId,60)||null;
  if(Array.isArray(x.stops)) t.stops=x.stops.slice(0,200).filter(s=>s&&typeof s.id==='string').map(s=>({id:s.id.slice(0,80),nights:Math.round(num(s.nights,1,0,60)),...(['anchor','marina'].includes(s.mode)?{mode:s.mode}:{})}));
  if(Array.isArray(x.custom)) t.custom=x.custom.slice(0,60).filter(c=>c&&typeof c.id==='string'&&typeof c.lat==='number'&&typeof c.lon==='number').map(c=>({id:c.id.slice(0,60),name:str(c.name,80)||'Custom stop',lat:num(c.lat,0,-90,90),lon:num(c.lon,0,-180,180),cc:str(c.cc,2),anchor:true,things:2,size:1,pop:1,price:null}));
  if(Array.isArray(x.boats)) t.boats=x.boats.slice(0,60).filter(b=>b&&typeof b==='object').map(cleanBoat);
  if(x.edits&&typeof x.edits==='object') for(const k of Object.keys(x.edits).slice(0,60)) if(k!=='__proto__'&&x.edits[k]) t.edits[k.slice(0,60)]={repairs:bools(x.edits[k].repairs)};
  for(const k of ['price','rel','dist']) t.weights[k]=num(x.weights?.[k],t.weights[k],0,100);
  for(const k of Object.keys(DEFAULTS)){ const d=DEFAULTS[k], raw=x.settings?.[k], v=x.v===1&&raw===OLD[k]?d:raw; t.settings[k]= typeof d==='boolean'?(typeof v==='boolean'?v:d) : typeof d==='string'?(isDate(v)?v:d) : num(v,d,LIM[k]?.[0]??0,LIM[k]?.[1]??1e6); }
  for(const k of ['from','to']) if(typeof x.form?.[k]==='string') t.form[k]=x.form[k].slice(0,80);
  if(['cheap','best','short','mix'].includes(x.form?.style)) t.form.style=x.form.style;
  t.named=x.named===true;
  if(!(x.v>=3)) { // older plans: keep their own name, and take the trip length from their dates
    t.named=t.name!=='Summer 2027'; const d=diffDays(t.settings.startDate,t.settings.endDate);
    if(t.stops.length>1&&isDate(x.settings?.endDate)&&d>=1) t.settings.sailDays=Math.min(365,d); }
  return t;
}
export const LIM={sailDays:[0,365],restShare:[0,80],crew:[1,12],loa:[6,20],knots:[2,12],hoursPerDay:[3,14],maxPassage:[20,600],fallback:[0,100],arriveEarly:[0,120],priorSchengen:[0,90],stayAfter:[0,180],motorShare:[0,100],resaleCost:[0,30],sellWeeks:[0,52],lossLikely:[0,90],contingency:[0,100]};
const pipe=async(bytes,S)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S)).arrayBuffer());
export async function encodeTrip(t){ const z=await pipe(new TextEncoder().encode(JSON.stringify(t)),new CompressionStream('deflate-raw')); let s=''; for(const b of z) s+=String.fromCharCode(b); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
export async function decodeTrip(h){ const b=Uint8Array.from(atob(h.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)); return cleanTrip(JSON.parse(new TextDecoder().decode(await pipe(b,new DecompressionStream('deflate-raw'))))); }
