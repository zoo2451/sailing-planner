import { cleanTrip } from './share.js';
import { findPort } from './route.js';
export const SAVED_KEY='sailing-planner-saved-v1', MAX_SAVED=50;
const text=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
// Always read from storage before changing it, so two open tabs don't overwrite each other's trips.
export function loadSaved(store) {
  let a; try{ a=JSON.parse(store.getItem(SAVED_KEY)); }catch{ return []; }
  return Array.isArray(a)?a.filter(x=>x&&typeof x.id==='string'&&x.trip&&Array.isArray(x.trip.stops)).slice(0,MAX_SAVED).map(x=>({id:x.id.slice(0,60),name:text(x.name,80)||'Saved trip',at:typeof x.at==='number'?x.at:0,trip:cleanTrip(x.trip)})):[];
}
const write=(store,list)=>store.setItem(SAVED_KEY,JSON.stringify(list));
export function putSaved(store,id,name,trip,at=Date.now()) {
  const list=loadSaved(store), old=list.find(x=>x.id===id), n=text(name,80)||'Saved trip', copy={...cleanTrip(trip),name:n};
  if(old) Object.assign(old,{name:n,at,trip:copy});
  else { if(list.length>=MAX_SAVED) throw new RangeError('full'); list.unshift({id,name:n,at,trip:copy}); }
  write(store,list); }
export function renameSaved(store,id,name) { const list=loadSaved(store), x=list.find(x=>x.id===id); if(x&&text(name,80)){ x.name=x.trip.name=text(name,80); x.trip.named=true; write(store,list); } }
export const removeSaved=(store,id)=>write(store,loadSaved(store).filter(x=>x.id!==id));
const print=t=>JSON.stringify({...cleanTrip(t),name:'',named:false,form:null});
export function autoName(t) { const n=t.stops.map(s=>findPort(t,s.id)?.name).filter(Boolean); return !n.length?'New trip':n.length===1?`From ${n[0]}`:t.stops[0].id===t.stops.at(-1).id?`Round trip from ${n[0]}`:`${n[0]} to ${n.at(-1)}`; }
export const sameTrip=(a,b)=>print(a)===print(b);
// Add the published trips to this browser once, so deleting or changing one sticks.
export function seedSaved(store,trips) {
  const KEY=SAVED_KEY+'-seeded'; let done=[]; try{ done=JSON.parse(store.getItem(KEY))||[]; }catch{ /* start again */ }
  if(!Array.isArray(done)) done=[];
  for(const x of [...trips].reverse()) if(!done.includes(x.id)){ if(!loadSaved(store).some(y=>y.id===x.id)) putSaved(store,x.id,x.name,x.trip,x.at); done.push(x.id); }
  store.setItem(KEY,JSON.stringify(done));
}
