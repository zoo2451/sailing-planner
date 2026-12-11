// Ready-made trips to compare. Each part is one summer.
import { resolvePlan } from './costs.js';
import { nmBetween } from './route.js';

const list = s => s.trim().split(/\s+/).map(x=>{ const [id,n]=x.split(':'); return {id,nights:+n}; });
const pace = { knots:4.5, hoursPerDay:9 };

const GREECE = { title:'Greece, Albania and Montenegro', settings:{...pace, startDate:'2027-05-01', buyDate:'2027-04-15', maxPassage:110, arriveEarly:16, stayAfter:14},
  stops:list(`preveza:2 a-vliho-bay-lefkada:4 a-sivota-lefkada:3 a-abelike-meganisi:2 a-vathy-ithaca:3 a-agia-efimia-kefalonia:3 a-lakka-paxos:4 a-mourtos-sivota-mainland:3 a-garitsa-bay-corfu-town:4
   sarande:15 a-ksamil:8 a-porto-palermo:6 durres:2 a-risan-bay-of-kotor:15 a-tivat-bay:8 a-bigova:3 bar:2 durres:2 sarande:8 a-petriti-corfu:3 preveza:4`) };
const NORTH = `karlskrona:2 a-hano:1 ystad:1 copenhagen:2 a-nyord:1 klintholm:1 heiligenhafen:1 kiel:2 cuxhaven:2 norderney:1 den-helder:1 amsterdam-ijmuiden:2 vlissingen:1 dunkirk:1
   dover:3 brighton:2 a-osborne-bay:5 a-newtown-creek:4 a-studland-bay:4 a-portland-harbour:5 a-salcombe:5 a-cawsand-bay:5 a-helford-river:8
   camaret:1 a-houat-treac-h-er-goured:1 a-ile-d-yeu-anse-des-vieilles:1 la-rochelle:1 royan:1 capbreton:1 a-la-concha-san-sebastian:1 a-santander-el-puntal:1 gijon:1 a-coruna:1 a-corcubion:1 a-ensenada-de-san-simon:2
   porto-leixoes:2 nazare:1 a-cascais-bay:1 lisbon:2 sines:1 a-ferragudo-portimao:2 a-ilha-da-culatra:2 cadiz:1 barbate:1`;
const north = { ...pace, startDate:'2027-05-15', buyDate:'2027-05-03', maxPassage:150, arriveEarly:14, stayAfter:0 };
const BALTIC = { title:'Baltic to Morocco', settings:north, stops:list(NORTH+' tangier:3') };
const BALTIC_WINTER = { title:'Summer 2027: Baltic to Gibraltar', settings:north, stops:list(NORTH+' la-linea-gibraltar:2') };
const MED = { title:'Summer 2028: Gibraltar to Greece', settings:{...pace, startDate:'2028-05-01', buyDate:'2027-05-03', maxPassage:200, arriveEarly:7, stayAfter:14},
  stops:list(`la-linea-gibraltar:1 almerimar:1 cartagena:1 a-espalmador:2 a-cala-portals-vells:1 a-cala-taulera-mao:2 a-carloforte-roads:2 a-porto-giunco-villasimius:1 a-favignana-cala-azzurra:2 a-mondello:1 milazzo:1 roccella-ionica:1 santa-maria-di-leuca:1
   a-lakka-paxos:3 a-garitsa-bay-corfu-town:2 sarande:15 a-porto-palermo:4 durres:1 a-risan-bay-of-kotor:15 a-bigova:3 bar:2 durres:1 sarande:5 a-petriti-corfu:2 a-vliho-bay-lefkada:3 preveza:3`) };

export const TRIPS = [
  {key:'greece', name:GREECE.title, parts:[GREECE], note:'Gentlest sailing, and the best place to learn to anchor.'},
  {key:'baltic', name:BALTIC.title, parts:[BALTIC], note:'The hard one: North Sea, Channel, Biscay and orcas. Plan to sell in Portugal or Spain.'},
  {key:'both', name:'Both, over two summers', parts:[BALTIC_WINTER,MED], note:'One boat. It winters in a Spanish yard while you go home.'}];
export const PACES = [['fast','Fastest'],['planned','Comfortable'],['slow','Slow']];
// Fastest is one night per stop with no weather delays; slow is half as long again in each place.
export const pacedStops = (stops,p) => stops.map((s,i)=>({...s, nights: p==='fast' ? (i?1:0) : p==='slow' ? Math.round(s.nights*1.5) : s.nights}));

export function tripFor(base, part, p) {
  const t={...base, stops:pacedStops(part.stops,p), settings:{...base.settings,...part.settings}};
  return t;
}
export function evaluate(base, def, p, boats) {
  const plans=def.parts.map(x=>resolvePlan(tripFor(base,x,p),boats)), s=base.settings;
  const sum=k=>{ let n=0; plans.forEach((pl,i)=>{ for(const l of pl.budget.lines){
      if(i>0&&l.group==='Boat') continue;                       // buy and fix the boat once
      if(i<plans.length-1&&l.group==='Resale') continue;        // sell it once, at the end
      n+=l[k]; } });
    if(plans.length>1) n+=s.winter*{low:.6,likely:1,high:1.7}[k]; return Math.round(n); };
  const likely=sum('likely'), days=plans.reduce((a,x)=>a+x.it.days,0), b=plans[0].boat;
  return { def, plans, days, nm:plans.reduce((a,x)=>a+x.it.nm,0), low:sum('low'), likely, high:sum('high'), perPerson:Math.round(likely/Math.max(1,s.crew)), perDay:Math.round(likely/Math.max(1,days)),
    overnights:plans.reduce((a,x)=>a+x.it.rows.filter(r=>r.overnight).length,0), schengen:plans.map(x=>x.sch), boat:b };
}
export const boatGap = (trip, portId, part) => portId ? nmBetween(trip, portId, part.stops[0].id) : 0;
