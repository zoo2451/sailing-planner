import { PORTS, COUNTRY } from '../../data/ports.js';
import { HAZARDS } from '../../data/rules.js';
import { PRESETS, searchRoute } from '../route-search.js';
import { reach, furthest, movingDays } from '../reach.js';
import { itinerary, findPort } from '../route.js';
import { fmtDate, fmtShort } from '../dates.js';
import { esc, eur, opt, field, anchorToggle } from './util.js';

export const ui={form:false,stop:null}; // is the form open, and which stop is expanded
export const formFrom=t=>t.form.from||t.stops[0]?.id||'';
export const formTo=t=>t.form.to??(t.stops.length>1?t.stops.at(-1).id:''); // '' means the furthest reachable port
export const listed=id=>PORTS.some(p=>p.id===id);
export const styleWeights=(t,key)=>PRESETS.find(p=>p.key===key)?.w||t.weights;

const canAnchor=p=>p.kind==='anchorage'||p.anchor;
export const portOptions=(sel,trip,blank='Choose a port',only=false)=>opt('',blank,sel)
  +Object.entries(COUNTRY).map(([c,n])=>`<optgroup label="${n}">${PORTS.filter(p=>p.cc===c&&(!only||canAnchor(p))).map(p=>opt(p.id,(canAnchor(p)?'⚓ ':'')+p.name,sel)).join('')}</optgroup>`).join('')
  +((trip.custom||[]).length?`<optgroup label="Your stops">${trip.custom.map(c=>opt(c.id,c.name,sel)).join('')}</optgroup>`:'');
export const nightCount=it=>[it.rows.filter(r=>r.anchored).reduce((x,r)=>x+r.nights,0),it.rows.reduce((x,r)=>x+r.nights,0)];
export const reachList=(trip,plan)=>trip.settings.sailDays&&listed(formFrom(trip))?reach({start:formFrom(trip),settings:plan.trip.settings,excluded:trip.excluded}):[];

// ---- One planned route per style, remembered until something that affects it changes ----
const memo=new Map();
export function result(trip,plan,key,run=true) {
  const s=plan.trip.settings, startDate=plan.it.start, from=formFrom(trip), to=formTo(trip), weights=styleWeights(trip,key), pause=plan.rep?plan.rep.yardDays:0;
  const k=JSON.stringify([key,from,to,weights,trip.locked,trip.excluded,{...s,endDate:0},startDate,pause]);
  if(memo.has(k)||!run) return memo.get(k);
  const r=searchRoute({start:from,end:to,days:s.sailDays,startDate,settings:s,weights,locked:trip.locked,excluded:trip.excluded});
  if(!r.error){ const it=itinerary({...trip,stops:r.stops,settings:s},pause); [r.anch,r.nights]=nightCount(it); r.berths=it.rows.reduce((a,x)=>a+x.cost,0); }
  if(memo.size>60) memo.clear();
  memo.set(k,r); return r;
}
const summary=r=>!r?'Working it out…':r.error?'No route fits':`${eur(r.berths)} berths, ${r.nm.toLocaleString('en-US')} nm<br>${r.anch} of ${r.nights} nights at anchor`;
const ready=t=>!!(t.settings.sailDays&&listed(formFrom(t))&&formTo(t)&&listed(formTo(t)));
let job=0;
// Long routes take up to half a second each, so fill the style buttons in one at a time after drawing.
export function fillStyles(getTrip,getPlan) {
  const me=++job;
  const step=i=>setTimeout(()=>{ const t=getTrip(); if(me!==job||i>=PRESETS.length||!document.getElementById('planForm')||!ready(t)) return;
    const key=PRESETS[i].key, r=result(t,getPlan(),key), el=document.getElementById('sty-'+key), err=document.getElementById('planErr');
    if(el) el.innerHTML=summary(r);
    if(err&&r.error&&key===t.form.style){ err.textContent=r.error; err.hidden=false; }
    step(i+1); },10);
  step(0);
}

function planForm(trip,plan) {
  const from=formFrom(trip), to=formTo(trip), D=trip.settings.sailDays, has=trip.stops.length>1, custom=[from,to].some(id=>id&&!listed(id)), open=!to&&D&&listed(from);
  const far=open?furthest(reachList(trip,plan)):[], w=trip.weights, r=ready(trip)?result(trip,plan,trip.form.style,false):null;
  const sl=(k,l,h)=>`<label class="f wide">${l}: ${w[k]}<input type="range" min="0" max="100" step="5" id="w-${k}" data-weight="${k}" value="${w[k]}"><small>${h}</small></label>`;
  const chips=(arr,act)=>arr.map(id=>{const p=findPort(trip,id);return p?`<button class="sm" data-act="${act}" data-id="${esc(id)}" aria-label="Remove ${esc(p.name)}">${esc(p.name)} ✕</button>`:'';}).join(' ');
  const style=p=>`<button class="${trip.form.style===p.key?'sel':''}" id="style-${p.key}" aria-pressed="${trip.form.style===p.key}" data-act="style" data-key="${p.key}"><b>${p.name}</b><small id="sty-${p.key}">${ready(trip)?summary(result(trip,plan,p.key,false)):{cheap:'Lowest berth cost',best:'Things to do',short:'Fewest miles',mix:'Set under More options'}[p.key]}</small></button>`;
  const farCard=(x,i)=>`<div class="item"><div class="row sp"><h3>${i?'':'Furthest: '}${esc(x.port.name)}, ${COUNTRY[x.port.cc]}</h3><button class="sm" data-act="goFar" data-id="${esc(x.id)}">Sail here</button></div><small>${x.far.toLocaleString('en-US')} nm away. At least ${x.days} days, with ${x.overnights} overnight passage${x.overnights===1?'':'s'}.</small></div>`;
  return `<div id="planForm">${anchorToggle(trip)}<div class="grid">
   <label class="f">From<select id="fromSel" data-form="from">${portOptions(from,trip)}</select></label><label class="f">To<select id="toSel" data-form="to">${portOptions(to,trip,'Furthest I can get')}</select></label>
   <label class="f">Days to sail<input id="sailDays" data-set="sailDays" type="number" min="1" max="365" value="${D||''}"></label>${field(trip,'startDate','Leave on',{type:'date'})}</div>
   <div class="row" style="margin:8px 0 12px">${[14,30,60,90].map(n=>`<button class="sm ${D===n?'on':''}" data-act="days" data-n="${n}">${n} days</button>`).join('')}</div>
   <div class="styles" role="group" aria-label="Route style">${[...PRESETS.slice(1),PRESETS[0]].map(style).join('')}</div>
   ${custom?'<p class="note">Routes are found between listed ports. With your own stop as the start or finish, you get a straight plan to add stops to.</p>':''}
   <p class="note badn" id="planErr" ${r?.error?'':'hidden'}>${esc(r?.error||'')}</p>
   <div class="row" style="margin:12px 0"><button class="pri big" data-act="plan" ${D&&from?'':'disabled'}>${has?'Update route':'Plan my route'}</button>${has?'<button data-act="closeForm">Cancel</button>':''}${!D?'<span class="mut">Choose how many days first.</span>':''}</div>
   ${!open?'':far.length?`<h3>In ${D} days you could reach</h3>${far.map(farCard).join('')}<p class="mut" style="margin-top:8px">One way, keeping ${D-movingDays(trip.settings)} of your ${D} days for weather and rest. The red circle shows the furthest you could get, but not every port inside it is reachable: you have to sail around land.</p>`:`<p class="note">No port is reachable in ${D} days. Try more days, or allow longer passages under More options.</p>`}
   <details class="box" data-keep="more"><summary>More options</summary><div>
    <h3 style="margin-top:4px">Must visit and avoid</h3><div class="grid"><label class="f">Must visit<select data-sel="lock" id="lockSel">${portOptions('',{},'Add a port')}</select></label><label class="f">Avoid<select data-sel="ban" id="banSel">${portOptions('',{},'Add a port')}</select></label></div>
    ${trip.locked.length?`<p class="row" style="margin-top:6px"><span class="mut">Must visit:</span>${chips(trip.locked,'unlock')}</p>`:''}${trip.excluded.length?`<p class="row" style="margin-top:6px"><span class="mut">Avoiding:</span>${chips(trip.excluded,'unban')}</p>`:''}
    <h3>Your mix</h3><div class="grid">${sl('price','Low prices','Nightly berth cost for your boat')}${sl('rel','Great places','Things to do, popularity and size')}${sl('dist','Short distance','Fewer miles')}</div>
    <h3>Sailing pace</h3><div class="grid">${field(trip,'knots','Average speed (knots)',{min:2,max:12,step:.5})}${field(trip,'hoursPerDay','Hours per sailing day',{min:3,max:14})}${field(trip,'maxPassage','Longest passage (nm)',{min:20,max:600})}${field(trip,'restShare','Weather and rest days (%)',{min:0,max:80})}${field(trip,'fallback','Anchor nights in a marina (%)',{min:0,max:100})}${field(trip,'loa','Boat length (m)',{min:6,max:20,step:.1})}${field(trip,'buyDate','Take ownership of the boat',{type:'date'})}</div></div></details></div>`;
}

export default function({trip,plan}) {
  const it=plan.it, st=trip.stops, n=it.rows.length, [anch,nights]=nightCount(it);
  if(n<2||ui.form) return `<h2>${n<2?'Plan your route':'Change your route'}</h2>${n>1?'<p class="mut">Your stops stay as they are until you click Update route.</p>':''}${planForm(trip,plan)}`;
  const pending=formFrom(trip)!==st[0].id||formTo(trip)!==st.at(-1).id;
  const regions=[...new Set(it.rows.map(r=>r.port.region))].filter(r=>HAZARDS[r]);
  const row=(r,i)=>{ const on=ui.stop===i, p=r.port, nm=esc(p.name);
   const stay=p.kind==='anchorage'?'⚓ At anchor':p.anchor&&p.price?`<select data-mode="${i}" id="m-${i}" aria-label="Where to stay in ${nm}"><option value="anchor"${r.anchored?' selected':''}>⚓ Anchor</option><option value="marina"${r.anchored?'':' selected'}>Marina</option></select>`:p.price?'Marina':'No berth price';
   return `<li data-i="${i}" draggable="true"><div class="stop" id="st-${i}" data-act="stop" data-i="${i}" role="button" tabindex="0" aria-expanded="${on}">
    <span class="n" title="Drag to reorder">${i+1}</span><span><b>${r.anchored?'⚓ ':''}${nm}</b>${r.tooLong?` <b class="bad">over ${trip.settings.maxPassage} nm</b>`:r.overnight?' <small class="warn">overnight</small>':''}</span><span class="mut">${fmtShort(r.arrive)}</span><span class="mut">${r.nights} night${r.nights===1?'':'s'}</span><span>${eur(r.cost)}</span><span class="mut" aria-hidden="true">${on?'▾':'›'}</span></div>
    ${on?`<div class="more">${i?`<p class="mut">${r.nm} nm, about ${r.hours.toFixed(0)} hours from ${esc(it.rows[i-1].port.name)}.${p.open?.length?` Open to ${p.open.join(', ')}.`:''}</p>`:''}<div class="row"><label class="mut">Nights <input type="number" min="0" max="60" id="n-${i}" data-nights="${i}" value="${r.nights}"></label>${stay}
    <button class="sm" data-act="up" data-i="${i}" aria-label="Move ${nm} up" ${i?'':'disabled'}>↑</button><button class="sm" data-act="down" data-i="${i}" aria-label="Move ${nm} down" ${i<n-1?'':'disabled'}>↓</button><button class="sm" data-act="focus" data-id="${esc(r.id)}">Map</button><button class="sm" data-act="remove" data-i="${i}">Remove</button></div></div>`:''}</li>`; };
  return `<div class="tripbar"><div><h2>${esc(it.rows[0].port.name)} to ${esc(it.rows.at(-1).port.name)}</h2><span class="mut">${fmtDate(it.start)} to ${fmtDate(it.end)}, ${n} stops. <b>${anch} of ${nights}</b> nights at anchor.</span></div><button class="pri" data-act="openForm">Change route</button></div>
  ${pending?'<p class="note">You picked a new start or finish. Click Change route to use it.</p>':''}
  ${it.delayed?`<p class="note badn">Yard work on ${esc(plan.boat?.name||'the boat')} and your ownership date push departure to ${fmtDate(it.start)}.</p>`:''}
  ${plan.sch?.over?`<p class="note badn">You would pass 90 Schengen days on ${fmtDate(plan.sch.over)}. See the Budget tab.</p>`:''}
  ${it.late&&trip.settings.sailDays?`<p class="note">These stops take ${it.late} day${it.late>1?'s':''} longer than the ${trip.settings.sailDays} days you set.</p>`:''}
  ${it.maxDry>7?`<p class="note">You spend ${it.maxDry} nights in a row away from shops. A small boat's water lasts about a week.</p>`:''}
  <ol class="stops">${it.rows.map(row).join('')}</ol>
  <label class="f" style="margin-top:12px">Add a stop<select id="addSel" data-sel="add">${portOptions('',trip,trip.settings.maxAnchor?'Places you can anchor, or click the map':'Choose a port, or click one on the map',trip.settings.maxAnchor)}</select></label>
  ${regions.length?`<details class="box"><summary>Weather and hazards on this route</summary><div>${regions.map(r=>`<p>${esc(HAZARDS[r])}</p>`).join('')}<small>General knowledge for planning. Check current forecasts and notices.</small></div></details>`:''}`;
}
