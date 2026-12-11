import { PORTS, SCHENGEN } from '../data/ports.js';
import { IDS, NM } from '../data/distances.js';
import { addDays, diffDays, season } from './dates.js';
import { haversine } from './sea-route.js';
export const portById = new Map(PORTS.map(p=>[p.id,p]));
const idx = new Map(IDS.map((id,i)=>[id,i]));
export const findPort = (trip,id) => portById.get(id) || (trip.custom||[]).find(c=>c.id===id) || null;
export const customNm = new Map(); // filled by the map's sea router, "a>b" -> nm
export function nmBetween(trip,a,b) {
  if (a===b) return 0;
  const i=idx.get(a), j=idx.get(b);
  if (i!=null&&j!=null) return NM[i][j];
  const k=customNm.get(a+'>'+b) ?? customNm.get(b+'>'+a); if (k!=null) return k;
  const p=findPort(trip,a), q=findPort(trip,b); return p&&q ? Math.round(haversine(p,q)*1.2) : 0;
}
// Days a leg takes: one if it fits the sailing day, otherwise sail through the night.
export function legDays(nm, s) { const h=nm/s.knots; return h<=s.hoursPerDay ? 1 : 1+Math.ceil((h-s.hoursPerDay)/24); }
export const maxPassage = s => Math.max(s.maxPassage, 1);
// Nights at anchor are free, except the share that weather pushes into a marina. Exposed coasts push more.
const EXPOSED = {iberia:2,biscay:2.5,northsea:2.5,gibraltar:2,channel:1.5};
export const anchored = (p, s, mode) => p.kind==='anchorage' || (!!p.anchor && (mode ? mode==='anchor' : s.anchorDefault||s.maxAnchor));
export function berthPrice(p, date, s, mode) {
  const base=(p.backup||p.price)?.[season(date)] ?? 0, full=base*(s.loa/12);
  return anchored(p,s,mode) ? full*Math.min(1,s.fallback/100*(EXPOSED[p.region]||1)) : full;
}
export const inSchengen = p => SCHENGEN.has(p.cc);
export const relevance = p => Math.min(1,Math.max(0,((p.things-1)*.5+(p.size-1)*.2+(p.pop-1)*.3)/4));
// Itinerary with dates. `yardDays` can push back departure.
export function itinerary(trip, yardDays=0) {
  const s=trip.settings, ready=addDays(s.buyDate, yardDays), start = diffDays(s.startDate,ready)>0 ? ready : s.startDate;
  let date=start, nmTotal=0; const rows=[];
  trip.stops.forEach((st,i)=>{ const port=findPort(trip,st.id); if(!port) return; const prev=rows.at(-1);
    let nm=0,days=0; if(prev){ nm=nmBetween(trip,prev.id,st.id); days=nm?legDays(nm,s):0; date=addDays(prev.depart,Math.max(0,days-1)); }
    nmTotal+=nm; const mid=i>0&&i<trip.stops.length-1; const nights=Math.max(mid?1:0,st.nights|0); // a day sail arrives the date it departs 
    let cost=0; for(let k=0;k<nights;k++) cost+=berthPrice(port,addDays(date,k),s,st.mode);
    rows.push({id:st.id,port,nm,hours:nm/s.knots,days,overnight:days>1,arrive:date,depart:addDays(date,nights),nights,cost,anchored:anchored(port,s,st.mode),tooLong:nm>s.maxPassage}); });
  let dry=0,maxDry=0; for(const r of rows){ dry=r.port.kind==='anchorage'&&!r.port.shop?dry+r.nights:0; maxDry=Math.max(maxDry,dry); }
  const end=rows.length?rows.at(-1).depart:start, days=diffDays(start,end);
  return {rows,start,end,days,nm:nmTotal,delayed:start!==s.startDate,maxDry,ready,late:Math.max(0,diffDays(s.endDate,end))};
}
export function schengen(trip, it) {
  const s=trip.settings; if(s.euPassport||!it.rows.length) return null;
  const flags=[]; const from=addDays(it.start,-s.arriveEarly);
  for(let k=0;k<s.arriveEarly;k++) flags.push(inSchengen(it.rows[0].port));
  let r=0; for(let d=0;d<=it.days;d++){ const day=addDays(it.start,d); while(r+1<it.rows.length && diffDays(it.rows[r+1].arrive,day)>=0) r++;
    // a travel day counts if either end is inside Schengen
    const row=it.rows[r], nxt=it.rows[r+1], prv=it.rows[r-1]; flags.push(inSchengen(row.port)||(!!prv&&prv.depart===day&&inSchengen(prv.port))||(!!nxt&&diffDays(row.depart,day)>0&&inSchengen(nxt.port))); }
  const ends=inSchengen(it.rows.at(-1).port); if(ends) for(let k=0;k<s.stayAfter;k++) flags.push(true);
  let max=s.priorSchengen, over=null, inside=0; for(const f of flags) if(f) inside++;
  for(let i=0;i<flags.length;i++){ let n=i<180?s.priorSchengen:0; for(let j=Math.max(0,i-179);j<=i;j++) if(flags[j]) n++; if(n>max)max=n; if(n>90&&!over) over=addDays(from,i); }
  return {used:max,over,from,inside,outside:flags.length-inside,ends,left:Math.max(0,90-max)};
}
