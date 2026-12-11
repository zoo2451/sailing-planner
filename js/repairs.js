import { REPAIRS } from '../data/repair-costs.js';
const YEAR = new Date().getFullYear();
const BAD = /\b(needs?|needing|requires?|require|to be (replaced|renewed|repaired|serviced)|replac(e|ing)\b|worn|old|original|tired|poor|broken|damaged?|faulty|not work(ing)?|doesn.?t work|does not|won.?t|fail(ed|ing|s)?|crack(s|ed)?|corro(ded|sion)|leak(s|ing|y)?|rot(ten)?|seized|missing|overdue|due|end of life|issues?|problems?|repairs? needed|stained|weak|dead|loose|play)\b/i;
const WANTS_NEW = /\b(needs?|needing|requires?|recommend\w*|should have|will want|due|overdue|budget for)\b/i;
const GOOD = /\b(new|replaced|renewed|refurbished|overhauled|rebuilt|rebuild|re-?rigged|serviced|treated|repaired|fixed|upgraded|recent(ly)?|excellent|very good|good condition|as new|since (19|20)\d\d|done)\b/i;
const NONE = /\b(no|never|without|free (of|from)|not any|zero)\b(?!\s+longer)[^.]{0,30}$/i;
const clauses = t => t.replace(/\b(\d+)\.(\d+)/g,'$1_$2').split(/[.;\n•|!]+|\s+but\s+|,\s+(?!(?:treated|replaced|repaired|renewed|fixed|renew|new in|done)\b)|\s+-\s+/i).map(s=>s.trim()).filter(Boolean);
export function detectRepairs(text='', year=null, refYear=YEAR) {
  const found=new Map(), good=new Set();
  for (const c of clauses(text)) for (const r of REPAIRS) {
    const m = (r.self&&c.match(r.self)) || null, p = (r.part&&c.match(r.part)) || null; if(!m&&!p) continue;
    if (r.key==='rigging'&&/running rigging/i.test(c)&&!/standing/i.test(c)) continue;
    if (r.key==='deck'&&/\bteak\b/i.test(c)&&!m) continue;
    const hit=m||p, negated=NONE.test(c.slice(0,hit.index)), fixed=GOOD.test(c)&&!WANTS_NEW.test(c);
    if (negated||fixed) { good.add(r.key); continue; }
    if (m||BAD.test(c)) { if(!found.has(r.key)) found.set(r.key,{key:r.key,name:r.name,why:c.slice(0,140),kind:'listed'}); }
  }
  if (found.has('engine')) found.delete('service');
  if (year) for (const r of REPAIRS) if (r.age&&refYear-year>=r.age&&!found.has(r.key)&&!good.has(r.key)&&!(r.not&&found.has(r.not)))
    found.set(r.key,{key:r.key,name:r.name,why:r.ageText,kind:'age'});
  return [...found.values()];
}
// choices: {key: true|false} overrides; listed faults count fully; age guesses count half in the likely case and fully in the high case.
export function repairEstimate(boat, contingency=15) {
  const items=detectRepairs(boat.notes||'',boat.year), ch=boat.repairs||{}, k=Math.pow((boat.loa||11)/11,1.5);
  for (const key of Object.keys(ch)) if (ch[key]&&!items.some(i=>i.key===key)) { const r=REPAIRS.find(r=>r.key===key); if(r) items.push({key,name:r.name,why:'Added by you',kind:'manual'}); }
  const tot=[0,0,0]; let weeks=0;
  for (const it of items) { const r=REPAIRS.find(r=>r.key===it.key); it.cost=r.c.map(c=>Math.round(c*k/50)*50); it.weeks=r.weeks;
    it.on = ch[it.key] ?? it.kind!=='age'; it.maybe = !it.on && it.kind==='age' && ch[it.key]==null;
    if(it.on){ it.cost.forEach((c,i)=>tot[i]+=c); weeks=Math.max(weeks,r.weeks)+ (weeks&&r.weeks?.5*Math.min(weeks,r.weeks):0); }
    else if(it.maybe) { tot[1]+=it.cost[1]/2; tot[2]+=it.cost[1]; } }
  const f=1+contingency/100;
  return {items, low:Math.round(tot[0]), likely:Math.round(tot[1]*f), high:Math.round(tot[2]*f), yardDays:Math.ceil(weeks*7)};
}
