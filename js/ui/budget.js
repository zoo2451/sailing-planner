import { esc, eur, field } from './util.js';
import { fmtDate } from '../dates.js';

const FIELDS=[['budget','Boat budget (€)'],['crew','People'],['food','Food per person per day (€)'],['flights','Flights per person (€)'],['survey','Survey (€)'],['haulout','Haul-out and antifoul (€)'],['safety','Safety gear (€)'],['legal','Paperwork (€)'],['insurance','Insurance (€)'],['taxes','Cruising taxes (€)'],['dieselPrice','Diesel (€ per litre)'],['motorShare','Time under motor (%)'],['litresHour','Diesel use (litres/hour)'],['fallback','Anchor nights that end up in a marina (%)'],['anchorGear','Anchoring gear (€)'],['contingency','Repair contingency (%)'],['lossLikely','Resale loss (%)'],['resaleCost','Broker fee (%)'],['sellWeeks','Weeks to sell']];

export default function({trip,plan}) {
  const b=plan.budget, s=plan.sch, conf={published:0,reported:0,estimate:0};
  plan.it.rows.forEach(r=>{ if(!r.anchored) conf[r.port.price?.conf||'estimate']++; });
  const line=l=>`<tr><td>${esc(l.name)}${l.note?`<small>${esc(l.note)}</small>`:''}</td><td>${eur(l.low)}</td><td>${eur(l.likely)}</td><td>${eur(l.high)}</td></tr>`;
  const groups=[...new Set(b.lines.map(l=>l.group))].map(g=>{ const ls=b.lines.filter(l=>l.group===g); return `<details class="grp" data-keep="bg-${g}"><summary><span>${g}</span><b>${eur(ls.reduce((a,l)=>a+l.likely,0))}</b></summary><table><tr><th>Cost</th><th>Low</th><th>Likely</th><th>High</th></tr>${ls.map(line).join('')}</table></details>`; }).join('');
  const sch=trip.settings.euPassport?'<p>The 90-day limit is off because everyone has an EU passport.</p>':!s?'<p>Add a route to count your days.</p>'
    :`<p class="note ${s.over?'badn':'okn'}">${s.over?`You would pass 90 days on <b>${fmtDate(s.over)}</b>, reaching ${s.used}. Shorten the trip, arrive later, or add stops in Turkey, Montenegro or Albania.`:`Peak of <b>${s.used} of 90</b> days in any 180, leaving <b>${s.left}</b> to spare.`}</p><p>${s.inside} days inside Schengen, ${s.outside} outside. ${s.ends?'This trip ends inside Schengen, so you must leave by day 90.':'This trip ends outside Schengen, so you can stay on there under that country\'s own limit.'}</p><p class="mut">Leaving does not reset the count: each day drops off 180 days after you spent it. Clear out at an official port of entry so your exit is recorded.</p>`;
  return `<h2>About ${eur(b.likely)} net, or ${eur(b.perPerson)} each</h2><p>You need about <b>${eur(b.upfront)}</b> available before selling the boat. The net range is ${eur(b.low)} to ${eur(b.high)}.</p>
  ${groups}<div class="grp sum"><span>Net cost</span><b>${eur(b.likely)}</b></div>
  ${plan.it.rows.length?`<p class="mut" style="margin-top:8px">Marina prices on this route: ${conf.published} published, ${conf.reported} reported, ${conf.estimate} estimated.</p>`:''}
  <label class="row"><input type="checkbox" data-setbool="anchorDefault" ${trip.settings.anchorDefault?'checked':''}> Anchor wherever a port allows it</label>
  <h3>Schengen days</h3>${sch}
  <label class="row"><input type="checkbox" data-setbool="euPassport" ${trip.settings.euPassport?'checked':''}> Everyone has an EU or Schengen passport</label>
  <div class="grid" style="margin-top:8px">${field(trip,'arriveEarly','Days in Europe before sailing',{min:0,max:120})}${field(trip,'priorSchengen','Schengen days already used',{min:0,max:90})}${field(trip,'stayAfter','Days staying on after the finish',{min:0,max:180})}</div>
  <p class="mut" style="margin-top:6px">A planning count only. Put earlier boat visits under "already used". Days after the finish count if you end inside Schengen, for example while selling the boat.</p>
  <details class="box"><summary>Assumptions</summary><div class="grid">${FIELDS.map(([k,l])=>field(trip,k,l,{min:0})).join('')}</div></details>`;
}
