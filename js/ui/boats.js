import { SITES, CHECKED } from '../../data/boats.js';
import { resolvePlan } from '../costs.js';
import { REPAIRS, SOURCES } from '../../data/repair-costs.js';
import { repairEstimate } from '../repairs.js';
import { esc, eur, link, opt } from './util.js';
import { fmtDate } from '../dates.js';
import { portOptions } from './route.js';

export const filter={max:8000,minLen:6,year:1970};
export const visible=(boats,trip)=>boats.filter(b=>b.id===trip.boatId||((b.price||0)<=filter.max&&(!b.loa||b.loa>=filter.minLen)&&(!b.year||b.year>=filter.year)));
export const draft={open:false,text:'',b:null};

const form=d=>`<p class="mut">Check these before saving. Anything the site couldn't find is blank.</p><form id="boatForm" class="grid">
  <label class="f wide">Name<input name="name" required maxlength="100" value="${esc(d.name)}"></label>
  <label class="f">Price (€)<input name="price" type="number" required min="0" value="${d.price??''}"></label>
  <label class="f">Year<input name="year" type="number" min="1900" max="2030" value="${d.year??''}"></label>
  <label class="f">Length (m)<input name="loa" type="number" step="0.1" min="4" max="30" required value="${d.loa??''}"></label>
  <label class="f">VAT paid?<select name="vat">${opt('unknown','Not stated',d.vat)}${opt('yes','Yes',d.vat)}${opt('no','No',d.vat)}</select></label>
  <label class="f wide">Nearest port<select name="port" required>${portOptions(d.portId,{})}</select></label>
  <label class="f wide">Link<input name="url" type="url" value="${esc(d.url)}"></label>
  <label class="f wide">Condition notes<textarea name="notes" rows="3">${esc(d.notes)}</textarea></label>
  ${d.currency&&d.currency!=='EUR'?`<p class="mut wide">Converted from ${d.currency} at a rough rate.</p>`:''}<p class="wide"><button class="pri">Save boat</button></p></form>`;

const repairs=(b,r)=>`<p style="margin:8px 0 0"><b>Repairs: ${r.likely?`about ${eur(r.likely)}`:'condition not stated'}</b>${r.yardDays?`, ${Math.ceil(r.yardDays/7)} weeks in the yard`:''}${r.items.some(i=>i.maybe)?', partly guessed from age':''}</p>
  ${r.items.map(i=>`<label class="row" style="flex-wrap:nowrap;align-items:flex-start;margin:6px 0"><input type="checkbox" data-repair="${i.key}" data-id="${esc(b.id)}" ${i.on?'checked':''}><span><b>${esc(i.name)}</b> ${eur(i.cost[0])}–${eur(i.cost[2])}<br><small>${i.kind==='age'?'From age: ':i.kind==='listed'?'In the listing: ':''}${esc(i.why)}</small></span></label>`).join('')}
  <select data-addrepair="${esc(b.id)}" aria-label="Add a repair">${opt('','Add another repair','')}${REPAIRS.filter(x=>!r.items.some(i=>i.key===x.key)).map(x=>opt(x.key,x.name)).join('')}</select>
  <p class="mut">Ticked items count. Age guesses count half in the likely figure until you tick them; tick then untick to drop one. Figures are planning ranges based partly on ${SOURCES.map(([n,u])=>link(u,n)).join(', ')}.</p>`;

const VAT={no:', <b class="bad">VAT not paid</b>',yes:', VAT paid',unknown:', VAT not stated'};
export default function({trip,plan,boats}) {
  const first=plan.it.rows[0], chosen=boats.find(b=>b.id===trip.boatId), hidden=boats.length-visible(boats,trip).length;
  const list=visible(boats,trip).sort((a,b)=>a.price-b.price);
  const c=boats.filter(b=>trip.compare.includes(b.id)).map(b=>({b,p:resolvePlan({...trip,boatId:b.id},boats)}));
  const rows=[['Asking',x=>eur(x.b.price)],['Repairs',x=>eur(x.p.budget.lines.find(l=>l.name==='Repairs').likely)],['Yard weeks',x=>Math.ceil(x.p.rep.yardDays/7)],['Whole trip, net',x=>`<b>${eur(x.p.budget.likely)}</b>`],['Per person',x=>eur(x.p.budget.perPerson)]];
  const card=b=>{ const r=repairEstimate(b,trip.settings.contingency), sel=b.id===trip.boatId, cmp=trip.compare.includes(b.id);
   return `<div class="item${sel?' sel':''}" id="boat-${esc(b.id)}"><div class="row sp" style="flex-wrap:nowrap;align-items:flex-start"><div><h3>${esc(b.name)}</h3><small>${[b.year,b.loa&&b.loa+' m',esc(b.place)].filter(Boolean).join(', ')}${b.vat==='no'?VAT.no:''}</small></div><div class="row" style="flex-wrap:nowrap"><span class="price">${eur(b.price)}</span><button class="sm ${sel?'on':'pri'}" data-act="pick" data-id="${esc(b.id)}">${sel?'Chosen':'Choose'}</button></div></div>
   <details data-keep="boat-${esc(b.id)}"><summary class="mut">Details</summary>${b.notes&&b.seed?`<p style="margin:4px 0">${esc(b.notes)}</p>`:''}<p class="mut" style="margin:4px 0">${(VAT[b.vat]||VAT.unknown).slice(2)}</p>
   <p class="row" style="margin:6px 0">${b.url?link(b.url,b.page?'Search page':'Listing'):''}<button class="sm" data-act="showBoat" data-id="${esc(b.id)}">Map</button><button class="sm ${cmp?'on':''}" data-act="compare" data-id="${esc(b.id)}">Compare</button>${sel?'<button class="sm" data-act="unpick">Remove from trip</button>':''}${b.seed?'':`<button class="sm" data-act="delBoat" data-id="${esc(b.id)}">Delete</button>`}</p>${repairs(b,r)}</details></div>`; };
  return `<h2>Choose your boat</h2>
  <div class="row" style="align-items:flex-end"><label class="f" style="width:130px">Max price (€)<input type="number" id="f-max" data-filter="max" step="1000" value="${filter.max}"></label><details data-keep="filters"><summary class="mut">More filters</summary><div class="grid" style="width:260px"><label class="f">Min length (m)<input type="number" id="f-len" data-filter="minLen" step="0.5" value="${filter.minLen}"></label><label class="f">Built since<input type="number" id="f-year" data-filter="year" value="${filter.year}"></label></div></details></div>
  ${hidden?`<p class="mut" style="margin:6px 0 0">${hidden} more boats are hidden by these filters.</p>`:''}
  ${c.length?`<h3>Compare true cost</h3><table><tr><th></th>${c.map(x=>`<th>${esc(x.b.name)}</th>`).join('')}</tr>${rows.map(([l,f])=>`<tr><td>${l}</td>${c.map(x=>`<td>${f(x)}</td>`).join('')}</tr>`).join('')}</table>`:''}
  ${list.length?list.map(card).join(''):'<p class="note">No boats match. Loosen the filters.</p>'}
  <h3>No boat yet?</h3><label class="f">Start from a port instead<select id="boatStart" data-sel="boatStart">${portOptions(chosen?'':first?.id||'',trip)}</select></label>
  <details class="box" ${draft.open?'open':''} data-keep="addBoat"><summary>Add a boat from a listing</summary><div>
   <label class="f">Paste the listing text, including its link<textarea id="paste" rows="4">${esc(draft.text)}</textarea></label><p style="margin-top:8px"><button data-act="parse">Read listing</button></p>${draft.b?form(draft.b):''}</div></details>
  <details class="box"><summary>Search boat sites</summary><div class="row">${SITES.map(([n,u])=>link(u,n)).join('')}</div></details>
  <p class="mut" style="margin-top:8px">The starter boats are leads from a web search on ${fmtDate(CHECKED)}. Boat sites block automated reading, so their listings were not opened. Confirm price and availability.</p>`;
}
