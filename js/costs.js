import { repairEstimate } from './repairs.js';
import { itinerary, schengen } from './route.js';
export const DEFAULTS = { sailDays:0, restShare:25, startDate:'2027-05-15', endDate:'2027-08-01', buyDate:'2027-04-12', crew:2, loa:8, knots:4.5, hoursPerDay:9, maxPassage:150, anchorDefault:true, maxAnchor:false, fallback:20,
  euPassport:false, arriveEarly:7, priorSchengen:0, stayAfter:0, budget:5500, food:9, motorShare:25, litresHour:1.5, dieselPrice:1.8,
  survey:250, haulout:600, safety:600, anchorGear:800, legal:400, insurance:250, taxes:300, flights:700, winter:1500, resaleCost:2, sellWeeks:4, lossLikely:35, contingency:15 };
export function resolvePlan(trip, boats) {
  const boat=boats.find(b=>b.id===trip.boatId)||null;
  const rep=boat?repairEstimate(boat,trip.settings.contingency):null;
  const t=boat?{...trip,settings:{...trip.settings,loa:boat.loa||trip.settings.loa}}:trip;
  const it=itinerary(t,rep?rep.yardDays:0);
  return {boat,rep,it,budget:budget(t,it,boat,rep),sch:schengen(t,it),trip:t};
}
export function budget(trip, it, boat, rep) {
  const s=trip.settings, price=boat?boat.price:s.budget, days=Math.max(0,it.days), crew=Math.max(1,s.crew), lines=[];
  const add=(group,name,l,m,h,note='')=>lines.push({group,name,low:Math.round(l),likely:Math.round(m),high:Math.round(h),note});
  add('Boat','Purchase',price,price,price,boat?boat.name:'Your boat budget');
  if(rep&&rep.items.length) add('Boat','Repairs',rep.low,rep.likely,rep.high,`Likely and high include ${s.contingency}% contingency`);
  else add('Boat','Repairs',Math.max(price*.05,800),Math.max(price*.12,2500),Math.max(price*.25,6000),boat?'Allowance: condition not stated':'Allowance until you pick a boat');
  add('Boat','Survey',s.survey*.8,s.survey,s.survey*1.3); add('Boat','Haul-out and antifouling',s.haulout*.8,s.haulout,s.haulout*1.4);
  add('Boat','Safety gear',s.safety*.6,s.safety,s.safety*1.5); add('Boat','Registration and paperwork',s.legal*.6,s.legal,s.legal*1.8);
  if(it.rows.some(r=>r.anchored)) add('Boat','Anchoring gear',s.anchorGear*.4,s.anchorGear,s.anchorGear*1.9,'Anchor, chain, dinghy, solar and water jugs');
  if(boat&&boat.vat==='no') add('Boat','VAT exposure (status not paid)',0,0,price*.21,'Get advice before buying; worst case shown');
  let bl=0,bm=0,bh=0; for(const r of it.rows){ const e=r.anchored?.6:!r.port.price||r.port.price.conf==='estimate'?.35:.15; bl+=r.cost*(1-e);bm+=r.cost;bh+=r.cost*(1+e); }
  add('Cruising','Berths',bl,bm,bh,it.rows.length?`${it.rows.filter(r=>r.anchored).reduce((a,r)=>a+r.nights,0)} of ${it.rows.reduce((a,r)=>a+r.nights,0)} nights at anchor`:'');
  const fuel=it.nm/s.knots*s.motorShare/100*s.litresHour*s.dieselPrice; add('Cruising','Diesel',fuel*.6,fuel,fuel*1.6);
  add('Cruising','Cruising taxes and permits',s.taxes*.5,s.taxes,s.taxes*2);
  add('Cruising','Insurance',s.insurance*.7,s.insurance,s.insurance*1.6);
  const food=s.food*crew*days; add('Crew','Food and drink',food*.75,food,food*1.6); add('Crew','Flights',s.flights*crew*.7,s.flights*crew,s.flights*crew*1.4);
  const berth=s.sellWeeks*90*(s.loa/12); add('Resale','Berth while selling',berth*.4,berth,berth*2.5);
  const loss=[Math.max(0,s.lossLikely-12),s.lossLikely,Math.min(95,s.lossLikely+20)], net=loss.map(l=>-price*(1-l/100)*(1-s.resaleCost/100));
  add('Resale','Sale of the boat, after broker fee',net[0],net[1],net[2],`${s.lossLikely}% below purchase price`);
  const sum=k=>lines.reduce((a,l)=>a+l[k],0), upfront=lines.filter(l=>l.group!=='Resale').reduce((a,l)=>a+l.likely,0);
  return {lines,low:sum('low'),likely:sum('likely'),high:sum('high'),perPerson:Math.round(sum('likely')/crew),upfront};
}
