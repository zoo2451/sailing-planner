// How far you can get from a port in a number of days.
import { PORTS } from '../data/ports.js';
import { nmBetween, legDays } from './route.js';
export const movingDays = s => Math.max(0, Math.floor(s.sailDays*(1-s.restShare/100)));
// Fastest way to every port: one night per stop, sailing overnight where a leg needs it.
export function reach({start, settings:s, excluded=[], ports=PORTS, nm=(a,b)=>nmBetween({},a,b)}) {
  const ban=new Set(excluded); ban.delete(start);
  const pool=ports.filter(p=>!ban.has(p.id)), best=new Map(), open=new Set(), limit=movingDays(s);
  if(!pool.some(p=>p.id===start)) return [];
  best.set(start,{days:0,nm:0,overnights:0,prev:null}); open.add(start);
  while(open.size) {
    let c=null; for(const id of open) if(c===null||best.get(id).days<best.get(c).days||(best.get(id).days===best.get(c).days&&best.get(id).nm<best.get(c).nm)) c=id;
    open.delete(c); const b=best.get(c);
    for(const p of pool) { if(p.id===c) continue; const m=nm(c,p.id); if(!(m>0)||m>s.maxPassage) continue;
      const d=legDays(m,s), n={days:b.days+d,nm:b.nm+m,overnights:b.overnights+(d>1?1:0),prev:c}, o=best.get(p.id);
      if(n.days<=limit&&(!o||n.days<o.days||(n.days===o.days&&n.nm<o.nm))) { best.set(p.id,n); open.add(p.id); } }
  }
  best.delete(start);
  return [...best].map(([id,v])=>{ const path=[]; for(let a=id;a;a=a===start?null:best.get(a)?.prev??start) path.unshift(a);
    return {id,port:pool.find(p=>p.id===id),...v,far:nm(start,id),path}; }).sort((a,b)=>b.far-a.far);
}
// The furthest port, then the furthest in each other country.
export function furthest(list, n=6) { const seen=new Set(), out=[]; for(const r of list) { if(r.port.kind==='anchorage'||seen.has(r.port.cc)) continue; seen.add(r.port.cc); out.push(r); if(out.length===n) break; } return out; }
