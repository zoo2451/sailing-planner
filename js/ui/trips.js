import { TRIPS, PACES, evaluate, boatGap } from '../trips.js';
import { PORTS } from '../../data/ports.js';
import { haversine } from '../sea-route.js';
import { loadSaved, autoName } from '../saved.js';
import { resolvePlan } from '../costs.js';
import { fmtDate } from '../dates.js';
import { esc, eur, field } from './util.js';

export const choice={pace:'planned'};
const schText=(s,two)=>!s.some(Boolean)?'Not limited':s.map(x=>x?`<span class="${x.over?'bad':''}">${x.used}${x.over?' (over)':''}</span>`:'').join(two?' and ':'');

function own(trip,boatsOf) {
  const list=loadSaved(localStorage).map(x=>({...x,plan:resolvePlan(x.trip,boatsOf(x.trip))}));
  const real=list.filter(x=>x.plan.it.rows.length>1), min=real.length>1?Math.min(...real.map(x=>x.plan.budget.likely)):null;
  const card=x=>{ const it=x.plan.it, on=x.id===trip.savedId, id=esc(x.id), route=autoName(x.trip);
    return `<div class="item${on?' sel':''}"><div class="row sp"><h3>${esc(x.name)}</h3><span class="price">${eur(x.plan.budget.likely)}</span></div>
     <p class="mut" style="margin:4px 0">${x.name===route?'':esc(route)+'. '}${x.plan.boat?esc(x.plan.boat.name):'No boat chosen'}. ${it.rows.length?`${fmtDate(it.start)}, `:''}${it.days} day${it.days===1?'':'s'}, ${it.nm.toLocaleString('en-US')} nm${x.plan.budget.likely===min&&it.rows.length>1?' <b class="ok">cheapest</b>':''}</p>
     <div class="row">${on?'<b class="ok">Open now</b><button class="sm" data-act="dupTrip">Duplicate</button>':`<button class="sm pri" data-act="openSaved" data-id="${id}">Open</button>`}<button class="sm" data-act="renameSaved" data-id="${id}">Rename</button><button class="sm" data-act="delSaved" data-id="${id}">Delete</button></div></div>`; };
  return `<div class="row sp"><h2>My trips</h2><button class="pri" data-act="newTrip">New trip</button></div>
   ${list.length?list.map(card).join(''):'<p class="mut">No trips yet. Plan a route and it appears here.</p>'}
   <p class="mut" style="margin-top:10px">Trips save automatically, in this browser only. Costs are after selling the boat. Duplicate a trip to try changes without losing the original.</p>`;
}

export default function({trip,plan,boats,boatsOf}) {
  const res=TRIPS.map(d=>evaluate(trip,d,choice.pace,boats));
  const min=Math.min(...res.map(r=>r.likely)), minDay=Math.min(...res.map(r=>r.perDay));
  const b=plan.boat, home=b&&b.lat!=null?PORTS.filter(p=>p.kind!=='anchorage').sort((x,y)=>haversine(x,b)-haversine(y,b))[0]:null;
  const card=r=>{ const gap=home?boatGap(trip,home.id,r.def.parts[0]):0, two=r.def.parts.length>1;
    return `<div class="item"><div class="row sp"><h3>${r.def.name}</h3><span class="price">${eur(r.likely)}</span></div>
     <p style="margin:4px 0">${r.def.note}</p>
     <p class="mut" style="margin:4px 0">${r.days} days sailing${two?` (${r.plans.map(p=>p.it.days).join(' + ')})`:''}, ${eur(r.perDay)} a day${r.likely===min?' <b class="ok">cheapest</b>':r.perDay===minDay?' <b class="ok">cheapest per day</b>':''}</p>
     ${gap>60?`<p class="warn" style="margin:4px 0">Your ${esc(b.name)} is about ${gap.toLocaleString('en-US')} nm from this start. Getting it there isn't included.</p>`:''}
     <div class="row">${r.def.parts.map((x,i)=>`<button class="sm pri" data-act="loadTrip" data-key="${r.def.key}" data-i="${i}">${two?`Use ${x.title.split(':')[0].toLowerCase()}`:'Use this trip'}</button>`).join('')}</div>
     <details data-keep="tr-${r.def.key}" style="margin-top:6px"><summary class="mut">Details</summary><p style="margin:4px 0">${r.nm.toLocaleString('en-US')} nm, ${r.overnights} overnight passages. ${eur(r.perPerson)} each. Cost range ${eur(r.low)} to ${eur(r.high)}. Schengen days used: ${schText(r.schengen,two)} of 90${two?' each summer':''}.</p></details></div>`; };
  return `${own(trip,boatsOf)}<h2 style="margin-top:26px">Ready-made trips</h2><p class="mut">Using one adds it to your trips. All are priced with ${b?esc(b.name):`a ${eur(trip.settings.budget)} boat`} and ${trip.settings.crew} ${trip.settings.crew===1?'person':'people'}.</p>
   <p class="row">${PACES.map(([k,n])=>`<button class="sm ${choice.pace===k?'on':''}" aria-pressed="${choice.pace===k}" data-act="pace" data-key="${k}">${n}</button>`).join('')}<span class="mut">${{fast:'One night per stop, no weather delays.',planned:'My suggested nights.',slow:'Half as long again.'}[choice.pace]}</span></p>
   ${res.map(card).join('')}
   <details class="box"><summary>Change the assumptions</summary><div class="grid">${field(trip,'crew','People',{min:1,max:12})}${field(trip,'budget','Boat budget (€)',{min:0})}${field(trip,'food','Food per person per day (€)',{min:0})}${field(trip,'fallback','Anchor nights that end up in a marina (%)',{min:0,max:100})}${field(trip,'anchorGear','Anchoring gear (€)',{min:0})}${field(trip,'winter','Winter storage (€)',{min:0})}</div></details>`;
}
