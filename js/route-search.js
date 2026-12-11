// Finds a stop plan that fills the trip, weighing price, relevance and distance.
import { PORTS } from '../data/ports.js';
import { nmBetween, legDays, relevance, berthPrice, anchored } from './route.js';
import { addDays } from './dates.js';
const MAX_NIGHTS=4, KEEP=3;
export const PRESETS = [
  {key:'mix',name:'Your mix'},{key:'cheap',name:'Cheapest',w:{price:100,rel:0,dist:3}},
  {key:'best',name:'Best places',w:{price:0,rel:100,dist:3}},{key:'short',name:'Shortest',w:{price:0,rel:0,dist:100}}];
/* opts: {start,end,days,startDate,settings,weights,locked[],excluded[],ports?,nm?} */
export function searchRoute(opts) {
  const s=opts.settings, nm=opts.nm||((a,b)=>nmBetween({},a,b));
  const ban=new Set(opts.excluded||[]); ban.delete(opts.start); ban.delete(opts.end);
  const pool=(opts.ports||PORTS).filter(p=>!ban.has(p.id)), N=pool.length;
  const at=new Map(pool.map((p,i)=>[p.id,i])), S=at.get(opts.start), E=at.get(opts.end), D=opts.days;
  if(S==null||E==null) return {error:'Choose a start and a finish from the port list first.'};
  if(!(D>=1)) return {error:'Choose how many days to sail first.'};
  const locked=[...new Set(opts.locked||[])].filter(id=>id!==opts.start&&id!==opts.end&&at.has(id));
  if(locked.length>5) return {error:'Lock five ports or fewer so the search can finish quickly.'};
  const bit=new Map(locked.map((id,i)=>[at.get(id),1<<i])), FULL=(1<<locked.length)-1;
  const tw=(opts.weights.price+opts.weights.rel+opts.weights.dist)||1;
  const w={p:opts.weights.price/tw,r:opts.weights.rel/tw,d:opts.weights.dist/tw}, dayNm=s.knots*s.hoursPerDay;
  const stay=pool.map(p=>w.p*Math.min(1.5,berthPrice(p,addDays(opts.startDate,Math.floor(D/2)),s)/100)+w.r*(1-relevance(p))+(s.maxAnchor&&!anchored(p,s)?1.5:0)); // a marina night outweighs every other preference
  // Legs
  const legs=pool.map((p,i)=>{ const out=[]; for(let j=0;j<N;j++){ if(i===j)continue; const m=nm(p.id,pool[j].id); if(m>0&&m<=s.maxPassage) out.push({j,m,d:legDays(m,s)}); } return out; });
  // Fewest days from each port to the finish
  const rem=new Array(N).fill(Infinity); rem[E]=0; const q=[E];
  while(q.length){ const c=q.shift(); for(const l of legs[c]) if(rem[c]+l.d<rem[l.j]){rem[l.j]=rem[c]+l.d;q.push(l.j);} }
  const loop=S===E; if(loop) rem[E]=0;
  if(!Number.isFinite(rem[S])) { // smallest "longest passage" that would connect the two
    const w2=new Array(N).fill(Infinity), dn=new Array(N).fill(false); w2[S]=0;
    for(;;){ let c=-1; for(let i=0;i<N;i++) if(!dn[i]&&(c<0||w2[i]<w2[c])) c=i; if(c<0||c===E||!Number.isFinite(w2[c])) break; dn[c]=true; for(let j=0;j<N;j++) if(!dn[j]) w2[j]=Math.min(w2[j],Math.max(w2[c],nm(pool[c].id,pool[j].id))); }
    return {error:`No route keeps every passage under ${s.maxPassage} nm. Set "longest passage" under More options to ${Math.ceil(w2[E])} nm or more.`}; }
  if(rem[S]>D) return {error:`Even the fastest route needs about ${rem[S]} days and you have ${D}. Lengthen the trip, raise the hours per day, or pick a closer finish.`};
  // Dynamic programming over (port, days used, locked ports visited)
  const layers=Array.from({length:D+1},()=>new Map());
  const add=(day,n)=>{ const k=n.p*64+n.mask, a=layers[day].get(k); if(!a){layers[day].set(k,[n]);return;} if(a.length<KEEP||n.g<a[a.length-1].g){ a.push(n); a.sort((x,y)=>x.g-y.g); if(a.length>KEEP)a.pop(); } };
  add(0,{p:S,g:0,nm:0,mask:0,prev:null,hops:0}); const ends=[];
  for(let day=0;day<D;day++){ for(const arr of layers[day].values()) for(const n of arr) { if(n.p===E&&n.prev) {continue;}
      for(const l of legs[n.p]) { const nd=day+l.d; if(nd>D||nd+rem[l.j]>D) continue;
        if(l.j===S&&!(loop&&n.hops>0)) continue;
        let seen=false; for(let a=n;a;a=a.prev) if(a.p===l.j&&!(loop&&l.j===S)){seen=true;break;} if(seen) continue;
        const mask=n.mask|(bit.get(l.j)||0); if(l.j===E&&mask!==FULL) continue;
        const g=n.g+stay[l.j]+w.d*l.m/dayNm+(l.d>1?.8+(l.d-1)*(w.r+.3*(w.p+w.d)):0); // prefer day sails for a small crew
        const node={p:l.j,g,nm:n.nm+l.m,mask,prev:n,hops:n.hops+1,day:nd};
        if(l.j===E) ends.push(node); else add(nd,node); } }
    layers[day]=null; }
  if(!ends.length) return {error:locked.length?'The locked ports do not fit in the time available. Unlock one or lengthen the trip.':'No route fits these limits.'};
  let best=null;
  for(const e of ends){ const path=[]; for(let a=e;a;a=a.prev) path.unshift(a.p);
    let spare=D-e.day, cost=e.g; const nights=path.map((_,i)=>i===0?0:1);
    // Every leg ends with one night in port; spare days become extra nights in the best ports.
    for(const i of path.map((_,i)=>i).sort((a,b)=>stay[path[a]]-stay[path[b]])) { const x=Math.min(spare,MAX_NIGHTS-1); nights[i]+=x; cost+=x*stay[path[i]]; spare-=x; if(!spare)break; }
    cost+=spare*(w.p+w.r+w.d)*.5; // unused days
    if(!best||cost<best.cost) best={cost,path,nights,nm:e.nm,unused:spare}; }
  const stops=best.path.map((p,i)=>({id:pool[p].id,nights:best.nights[i]}));
  return {stops,nm:best.nm,unused:best.unused,score:best.cost};
}
