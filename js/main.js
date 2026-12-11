import { PORTS } from '../data/ports.js';
import { BOATS } from '../data/boats.js';
import { findPort, nmBetween, portById } from './route.js';
import { haversine } from './sea-route.js';
import { resolvePlan } from './costs.js';
import { TRIPS, pacedStops } from './trips.js';
import tripsTab, { choice } from './ui/trips.js';
import { newTrip, cleanTrip, cleanBoat, encodeTrip, decodeTrip, LIM } from './share.js';
import { parseListing } from './listing.js';
import { createMap } from './map.js';
import { furthest } from './reach.js';
import { searchRoute } from './route-search.js';
import { isDate, addDays, diffDays } from './dates.js';
import { esc, eur } from './ui/util.js';
import routeTab, { ui, formFrom, formTo, listed, result, reachList, nightCount, fillStyles } from './ui/route.js';
import boatsTab, { filter, draft, visible } from './ui/boats.js';
import budgetTab from './ui/budget.js';
import checkTab from './ui/checklist.js';
import { loadSaved, putSaved, renameSaved, removeSaved, sameTrip, autoName, seedSaved } from './saved.js';
import { MY_TRIPS } from '../data/my-trips.js';

const TABS=[['boats','Boat',boatsTab],['route','Route',routeTab],['budget','Budget',budgetTab],['check','Checklist',checkTab],['trips','My trips',tripsTab]]; // My trips opens from the header
const KEY='sailing-planner-v1', $=id=>document.getElementById(id), view=$('view');
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let tab='boats', undo=[], saveWarned=false, trip=newTrip();
try { const s=localStorage.getItem(KEY); if(s){ const j=JSON.parse(s); trip=cleanTrip(j); if(typeof j.savedId==='string') trip.savedId=j.savedId;
  const old=!(j.v>=3)&&loadSaved(localStorage).find(x=>x.id===trip.savedId); // edits never saved under the old manual system become their own trip
  if(old&&!sameTrip(old.trip,trip)) Object.assign(trip,{savedId:uid('t-'),name:old.name+' (edited)',named:true}); } } catch { /* start fresh */ }
trip.savedId??=uid('t-');
try { seedSaved(localStorage,MY_TRIPS); } catch { /* storage is off or full */ }

const boatsOf=t=>[...t.boats,...BOATS].map(b=>t.edits[b.id]?{...b,repairs:t.edits[b.id].repairs}:b), allBoats=()=>boatsOf(trip);
const nearest=q=>PORTS.filter(p=>p.kind!=='anchorage').sort((a,b)=>haversine(a,q)-haversine(b,q))[0];

// ---- State ----
let tt; function toast(m){ $('toast').textContent=m; $('toast').classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>$('toast').classList.remove('show'),3200); }
function save(){
  try{ if(trip.stops.length>1||(trip.stops.length&&loadSaved(localStorage).some(x=>x.id===trip.savedId))){ if(!trip.named) trip.name=autoName(trip); putSaved(localStorage,trip.savedId,trip.name,trip); } }
  catch(e){ if(!saveWarned){ saveWarned=true; toast(e instanceof RangeError?'You have 50 trips. Delete one under My trips to save this one.':"This browser won't save your trips."); } }
  try{ localStorage.setItem(KEY,JSON.stringify(trip)); }catch{ if(!saveWarned){ saveWarned=true; toast("This browser won't save your plan. Use More, then Save plan to file."); } } }
function change(fn,fit=false){ const before=JSON.stringify(trip); fn(trip); const s=trip.settings; if(s.sailDays) s.endDate=addDays(resolvePlan(trip,allBoats()).it.start,s.sailDays);
  if(JSON.stringify(trip)!==before){ undo.push(before); if(undo.length>30) undo.shift(); } save(); render(); if(fit) map.fit(trip); }
function insert(t,id){ const s=t.stops;
  if(s.some(x=>x.id===id)) return toast('That stop is already on your route.');
  if(s.length<2){ s.push({id,nights:s.length?1:0}); return; }
  let best=1,bd=Infinity; for(let i=1;i<s.length;i++){ const d=nmBetween(t,s[i-1].id,id)+nmBetween(t,id,s[i].id)-nmBetween(t,s[i-1].id,s[i].id); if(d<bd){bd=d;best=i;} }
  s.splice(best,0,{id,nights:1}); }
function setStart(t,id){ const s=t.stops; t.stops=s.length?[{id,nights:s[0].nights},...s.slice(1).filter((x,i,a)=>x.id!==id||i===a.length-1)]:[{id,nights:0}]; }
function setEnd(t,id){ const s=t.stops; if(!s.length) return toast('Choose a start first.'); t.stops=s.length===1?[s[0],{id,nights:1}]:[s[0],...s.slice(1,-1).filter(x=>x.id!==id),{id,nights:1}]; }
function editBoat(t,id){ const b=allBoats().find(b=>b.id===id); return t.edits[id]??={repairs:{...(b?.repairs||{})}}; }

// ---- Rendering ----
const map=createMap('map',{ getTrip:()=>trip, onDistance:()=>render(false), onCustom(q,onWater){
  if(!onWater) return toast('That spot is inland. Click on or near the coast.');
  const near=nearest(q), name=prompt('Name this stop',`Near ${near.name}`); if(!name) return;
  change(t=>{ const c={id:uid('c-'),name:name.slice(0,80),...q,cc:near.cc,anchor:true,things:2,size:1,pop:1,price:null}; t.custom.push(c); insert(t,c.id); }); }});

const detKey=d=>d.dataset.keep||d.querySelector('summary')?.textContent;
function render(full=true) {
  const boats=allBoats(), plan=resolvePlan(trip,boats), b=plan.budget, started=plan.it.rows.length>0;
  if(!started&&tab!=='trips') tab='boats';
  $('totals').innerHTML=[[eur(b.likely),'net cost'],[eur(b.perPerson),'per person'],[plan.it.nm.toLocaleString('en-US'),'sea miles'],[plan.it.days,'days']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('');
  const focus=document.activeElement?.id, top=view.scrollTop, open=new Map([...view.querySelectorAll('details')].map(d=>[detKey(d),d.open]));
  if($('paste')) draft.text=$('paste').value;
  $('undo').disabled=!undo.length; $('tripsBtn').classList.toggle('on',tab==='trips');
  $('tabs').innerHTML=TABS.slice(0,-1).map(([k,n])=>`<button role="tab" id="tab-${k}" aria-selected="${k===tab}" data-act="tab" data-key="${k}"${started||k==='boats'?'':' disabled title="Choose a boat or starting port first"'}>${n}</button>`).join('');
  view.innerHTML=TABS.find(t=>t[0]===tab)[2]({trip,plan,boats,boatsOf});
  view.querySelectorAll('details').forEach(d=>{ if(open.has(detKey(d))) d.open=open.get(detKey(d)); });
  view.scrollTop=top; if(focus) $(focus)?.focus({preventScroll:true});
  const form=tab==='route'&&(ui.form||trip.stops.length<2), far=form&&!formTo(trip)?reachList(trip,plan):null;
  map.reach(far&&findPort(trip,formFrom(trip)),far?.map(r=>r.port));
  if(form) fillStyles(()=>trip,()=>resolvePlan(trip,allBoats()));
  map.layer('boats',tab==='boats'&&$('showBoats').checked);
  if(full){ map.boats(visible(boats,trip),trip); map.route(trip); }
}

function loadTrip(def,i){ closeMap(); const part=def.parts[i]; tab='route'; Object.assign(ui,{form:false,stop:null});
  change(t=>{ Object.assign(t,{savedId:uid('t-'),name:part.title,named:true,form:{...t.form,from:null,to:null}}); Object.assign(t.settings,part.settings); t.stops=pacedStops(part.stops,choice.pace); t.settings.sailDays=Math.min(365,Math.max(1,resolvePlan(t,allBoats()).it.days)); },true);
  view.scrollTop=0; toast(`${part.title} added to My trips.`); }
// Replace the open trip, carrying over boats you pasted in yourself.
function swap(t,next,id){ const {boats,edits}=t, copy=JSON.parse(JSON.stringify(next)); for(const k of Object.keys(t)) delete t[k]; Object.assign(t,copy,{savedId:id});
  for(const b of boats) if(t.boats.length<60&&!t.boats.some(x=>x.id===b.id)){ t.boats.push(b); if(edits[b.id]) t.edits[b.id]=edits[b.id]; }
  Object.assign(ui,{form:false,stop:null}); }
function openTrip(next,id,msg){ closeMap(); tab=next.stops.length?'route':'boats'; change(t=>swap(t,next,id),true); view.scrollTop=0; toast(msg); }
// A shared link or file becomes its own trip, unless you already have an identical one.
function addTrip(next,msg){ const same=loadSaved(localStorage).find(x=>sameTrip(x.trip,next)); same?openTrip(same.trip,same.id,`${same.name} opened.`):openTrip(next,uid('t-'),msg); }
const blank=t=>({...newTrip(),boats:t.boats,edits:t.edits,weights:t.weights,settings:{...t.settings,sailDays:0}});
function build(to,fallback){ const plan=resolvePlan(trip,allBoats()), s=plan.trip.settings, from=formFrom(trip);
  let stops; if(!listed(from)||!listed(to)) stops=[{id:from,nights:0},{id:to,nights:1}];
  else { const r=result({...trip,form:{...trip.form,from,to}},plan,trip.form.style);
    if(r.error&&!fallback){ const e=$('planErr'); if(e){ e.textContent=r.error; e.hidden=false; e.scrollIntoView({block:'nearest'}); } return; }
    stops=r.error?fallback.path.map((id,i)=>({id,nights:i?1:0})):r.stops.map(x=>({...x})); }
  tab='route'; Object.assign(ui,{form:false,stop:null}); change(t=>{ t.stops=stops; t.form.from=t.form.to=null; },true); view.scrollTop=0;
  const [a,n]=nightCount(resolvePlan(trip,allBoats()).it); toast(`Route to ${findPort(trip,to).name}: ${a} of ${n} nights at anchor.`); }

// ---- Actions ----
const closeMap=()=>map.map.closePopup();
const acts={
  tab(d){ tab=d.key; ui.form=false; ui.stop=null; render(false); view.scrollTop=0; },
  undo(){ if(undo.length){ trip=JSON.parse(undo.pop()); ui.stop=null; save(); render(); } },
  stop(d){ ui.stop=ui.stop===+d.i?null:+d.i; render(false); },
  openForm(){ ui.form=true; render(false); view.scrollTop=0; },
  closeForm(){ ui.form=false; change(t=>{ t.form.from=t.form.to=null; }); view.scrollTop=0; },
  style(d){ change(t=>{ t.form.style=d.key; }); },
  plan(){ const to=formTo(trip); if(to) return build(to); const f=furthest(reachList(trip,resolvePlan(trip,allBoats())))[0]; f?acts.goFar({id:f.id}):toast('No port is reachable in that time. Try more days.'); },
  up(d){ ui.stop=+d.i-1; change(t=>{ const i=+d.i; [t.stops[i-1],t.stops[i]]=[t.stops[i],t.stops[i-1]]; }); },
  down(d){ ui.stop=+d.i+1; change(t=>{ const i=+d.i; [t.stops[i+1],t.stops[i]]=[t.stops[i],t.stops[i+1]]; }); },
  remove(d){ ui.stop=null; change(t=>t.stops.splice(+d.i,1)); },
  add(d){ ui.stop=null; change(t=>insert(t,d.id)); closeMap(); },
  setStart(d){ ui.stop=null; change(t=>{ setStart(t,d.id); t.form.from=null; }); closeMap(); },
  setEnd(d){ ui.stop=null; change(t=>{ setEnd(t,d.id); t.form.to=null; }); closeMap(); },
  lock(d){ change(t=>{ if(t.locked.length>=5) return toast('You can lock up to five ports.'); if(!t.locked.includes(d.id)) t.locked.push(d.id); t.excluded=t.excluded.filter(x=>x!==d.id); }); closeMap(); },
  unlock(d){ change(t=>{ t.locked=t.locked.filter(x=>x!==d.id); }); closeMap(); },
  ban(d){ change(t=>{ if(!t.excluded.includes(d.id)) t.excluded.push(d.id); t.locked=t.locked.filter(x=>x!==d.id); }); closeMap(); },
  unban(d){ change(t=>{ t.excluded=t.excluded.filter(x=>x!==d.id); }); closeMap(); },
  focus(d){ const p=findPort(trip,d.id); if(p) map.focus(p); },
  pick(d){ const b=allBoats().find(b=>b.id===d.id); if(!b) return; closeMap();
    if(trip.boatId===d.id&&trip.stops.length){ tab='route'; render(); view.scrollTop=0; return; }
    const p=b.lat==null?null:nearest(b), ok=p&&haversine(p,b)<=60, has=trip.stops.length>1, move=ok&&has&&trip.stops[0].id!==p.id; tab=ok||trip.stops.length?'route':'boats'; if(move) ui.form=true;
    change(t=>{ t.boatId=d.id; if(ok){ if(has) t.form.from=move?p.id:null; else { setStart(t,p.id); t.form.from=null; } } }); view.scrollTop=0;
    toast(move?`This boat is in ${p.name}. Click Update route to start there.`:ok?`Your trip starts in ${p.name}.`:'No listed port is close to this boat. Choose a starting port.'); },
  compare(d){ change(t=>{ if(t.compare.includes(d.id)) t.compare=t.compare.filter(x=>x!==d.id); else if(t.compare.length<3) t.compare.push(d.id); else toast('Compare up to three boats.'); }); },
  showBoat(d){ map.showBoat(d.id); if(innerWidth<=800) scrollTo({top:0,behavior:'smooth'}); },
  openBoat(d){ const b=allBoats().find(b=>b.id===d.id); if(!b) return; tab='boats'; filter.max=Math.max(filter.max,b.price); if(b.year) filter.year=Math.min(filter.year,b.year); if(b.loa) filter.minLen=Math.min(filter.minLen,b.loa); render(false); const el=$('boat-'+d.id), de=el?.querySelector('details'); if(de) de.open=true; el?.scrollIntoView({block:'start'}); },
  delBoat(d){ change(t=>{ t.boats=t.boats.filter(b=>b.id!==d.id); t.compare=t.compare.filter(x=>x!==d.id); delete t.edits[d.id]; if(t.boatId===d.id) t.boatId=null; }); },
  parse(){ draft.text=$('paste').value; if(!draft.text.trim()) return toast('Paste the listing text first.'); draft.b=parseListing(draft.text); draft.open=true; render(false); },
  customMode(){ map.custom(!$('customBtn').classList.contains('on')); },
  async share(){ const u=location.origin+location.pathname+'#t='+await encodeTrip({...trip,savedId:undefined}), local=/localhost|127\.0/.test(location.hostname);
    try{ await navigator.clipboard.writeText(u); toast(local?'Link copied. It works on this PC only until the site is online.':'Link copied. It holds a copy of this plan.'); }catch{ prompt('Copy this link',u); } },
  export(){ download('sailing-plan.json',JSON.stringify({...trip,savedId:undefined},null,1),'application/json'); },
  import(){ $('file').click(); },
  gpx(){ const ps=trip.stops.map(s=>findPort(trip,s.id)).filter(Boolean); if(ps.length<2) return toast('Add at least two stops first.');
    download('sailing-route.gpx',`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Europe sailing planner" xmlns="http://www.topografix.com/GPX/1/1"><rte><name>${esc(trip.name)}</name><desc>Port list for planning. Not for navigation: straight lines between points may cross land.</desc>${ps.map(p=>`<rtept lat="${p.lat}" lon="${p.lon}"><name>${esc(p.name)}</name></rtept>`).join('')}</rte></gpx>`,'application/gpx+xml'); },
  loadTrip(d){ const def=TRIPS.find(x=>x.key===d.key); if(def?.parts[+d.i]) loadTrip(def,+d.i); },
  pace(d){ choice.pace=d.key; render(false); },
  openSaved(d){ const x=loadSaved(localStorage).find(x=>x.id===d.id); x?openTrip(x.trip,x.id,`${x.name} opened.`):render(false); },
  newTrip(){ closeMap(); tab='boats'; change(t=>swap(t,blank(t),uid('t-'))); view.scrollTop=0; toast('New trip started. Choose a boat or a starting port.'); },
  dupTrip(){ change(t=>{ Object.assign(t,{savedId:uid('t-'),name:`${t.name.slice(0,73)} (copy)`,named:true}); }); toast('You are now working on the copy.'); },
  renameSaved(d){ const x=loadSaved(localStorage).find(x=>x.id===d.id), n=x&&prompt('New name',x.name)?.trim().slice(0,80); if(!n) return;
    if(d.id===trip.savedId) change(t=>{ t.name=n; t.named=true; }); else { try{ renameSaved(localStorage,d.id,n); }catch{ toast("This browser won't save the new name."); } render(false); } },
  delSaved(d){ const x=loadSaved(localStorage).find(x=>x.id===d.id); if(!x||!confirm(`Delete "${x.name}"?`)) return;
    try{ removeSaved(localStorage,d.id); }catch{ return toast("This browser won't save that change."); } if(d.id===trip.savedId) change(t=>swap(t,blank(t),uid('t-'))); else render(false); toast('Trip deleted.'); },
  goFar(d){ const r=reachList(trip,resolvePlan(trip,allBoats())).find(x=>x.id===d.id); if(r) build(d.id,r); },
  unpick(){ change(t=>{ t.boatId=null; }); },
  days(d){ change(t=>{ t.settings.sailDays=+d.n; }); fitReach(); },
};
function download(n,s,type){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([s],{type})); a.download=n; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); }

document.addEventListener('click',e=>{ const b=e.target.closest('[data-act]');
  document.querySelectorAll('.menu[open]').forEach(m=>{ if(!m.contains(e.target)||b) m.open=false; });
  if(b) acts[b.dataset.act]?.(b.dataset); });

const fitReach=()=>map.fitReach();
const picks={ boatStart:v=>{ const has=trip.stops.length>1; tab='route'; if(has) ui.form=true; change(t=>{ if(has) t.form.from=v; else { setStart(t,v); t.form.from=null; } }); view.scrollTop=0; }, add:v=>change(t=>insert(t,v)), lock:v=>acts.lock({id:v}), ban:v=>acts.ban({id:v}) };
function setSetting(el){ const key=el.dataset.set, num=el.type==='number', v=num?parseFloat(el.value):el.value;
  if(num?!Number.isFinite(v):!isDate(v)) return render(false);
  change(t=>{ const s=t.settings; s[key]=num?Math.min(LIM[key]?.[1]??1e6,Math.max(LIM[key]?.[0]??0,v)):v;
    if(key==='startDate'){ if(diffDays(v,s.endDate)<1) s.endDate=addDays(v,84); if(diffDays(s.buyDate,v)<0) s.buyDate=addDays(v,-30); } }); }
document.addEventListener('change',e=>{ const el=e.target, d=el.dataset;
  if(d.set){ setSetting(el); fitReach(); }
  else if(d.maxanchor) change(t=>{ t.settings.maxAnchor=el.checked; if(el.checked) t.stops.forEach(s=>{ delete s.mode; }); });
  else if(d.setbool) change(t=>{ t.settings[d.setbool]=el.checked; });
  else if(d.weight) change(t=>{ t.weights[d.weight]=+el.value; });
  else if(d.nights) change(t=>{ t.stops[+d.nights].nights=Math.min(60,Math.max(0,parseInt(el.value)||0)); });
  else if(d.mode) change(t=>{ t.stops[+d.mode].mode=el.value==='anchor'?'anchor':'marina'; });
  else if(d.check) change(t=>{ t.checks[d.check]=el.checked; });
  else if(d.repair) change(t=>{ editBoat(t,d.id).repairs[d.repair]=el.checked; });
  else if(d.addrepair){ if(el.value) change(t=>{ editBoat(t,d.addrepair).repairs[el.value]=true; }); }
  else if(d.filter){ filter[d.filter]=+el.value||0; render(); }
  else if(d.sel){ if(el.value) picks[d.sel](el.value); }
  else if(el.id==='showPorts') map.layer('ports',el.checked);
  else if(el.id==='showAnch') map.layer('anch',el.checked);
  else if(el.id==='windFrom') map.wind(el.value);
  else if(el.id==='showBoats') render(false);
  else if(d.form){ if(d.form==='from'&&!el.value) return render(false); change(t=>{ if(d.form==='from'&&t.stops.length<2){ setStart(t,el.value); t.form.from=null; } else t.form[d.form]=el.value; }); fitReach(); }
  else if(el.id==='file'&&el.files[0]) el.files[0].text().then(x=>{ const j=JSON.parse(x); if(!Array.isArray(j?.stops)) throw new Error('not a plan'); addTrip(cleanTrip(j),'Plan added to My trips.'); }).catch(()=>toast('That file is not a sailing plan.')).finally(()=>{ el.value=''; });
});
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.stop')){ e.preventDefault(); acts.stop(e.target.dataset); } });
document.addEventListener('submit',e=>{ if(e.target.id!=='boatForm') return; e.preventDefault();
  const f=Object.fromEntries(new FormData(e.target)), p=portById.get(f.port), id=uid('b-');
  if(!p) return toast('Choose the nearest port.');
  Object.assign(draft,{text:'',b:null,open:false}); $('paste').value=''; view.querySelectorAll('details').forEach(d=>{ d.open=false; });
  filter.max=Math.max(filter.max,+f.price); if(+f.year) filter.year=Math.min(filter.year,+f.year); filter.minLen=Math.min(filter.minLen,+f.loa);
  change(t=>t.boats.unshift(cleanBoat({id,name:f.name,price:+f.price,year:+f.year||null,loa:+f.loa,vat:f.vat,url:f.url,notes:f.notes,lat:p.lat,lon:p.lon,place:p.name,approx:true})));
  toast('Boat saved.'); $('boat-'+id)?.scrollIntoView({block:'start'}); });

// ---- Drag to reorder ----
let di=null; const li=e=>e.target.closest?.('li[data-i]');
view.addEventListener('dragstart',e=>{ const l=li(e); if(l){ di=+l.dataset.i; l.classList.add('drag'); } });
view.addEventListener('dragover',e=>{ const l=li(e); if(l&&di!=null){ e.preventDefault(); view.querySelectorAll('.over').forEach(x=>x.classList.remove('over')); l.classList.add('over'); } });
view.addEventListener('drop',e=>{ const l=li(e); if(l&&di!=null){ e.preventDefault(); const from=di,to=+l.dataset.i; di=null; ui.stop=null; change(t=>t.stops.splice(to,0,t.stops.splice(from,1)[0])); } });
view.addEventListener('dragend',()=>{ di=null; view.querySelectorAll('.drag,.over').forEach(x=>x.classList.remove('drag','over')); });

// ---- Shared links ----
async function fromHash(){ if(!location.hash.startsWith('#t=')) return;
  const h=location.hash.slice(3); history.replaceState(null,'',location.pathname);
  let t; try{ t=await decodeTrip(h); }catch{ return toast('That shared link is damaged.'); }
  addTrip(t,'Shared trip added to My trips.'); }
addEventListener('hashchange',fromHash);
if(trip.stops.length>1) save();
render(); map.fit(trip); fromHash();
