// Reads pasted listing text. Every field is only a suggestion for the user to confirm.
import { PORTS, COUNTRY } from '../data/ports.js';
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num = s => { s=s.trim().replace(/[\s']/g,''); s=s.replace(/[.,](?=\d{3}(\D|$))/g,''); return parseFloat(s.replace(',','.')); };
export const FX = {EUR:1,GBP:1.15,USD:.86}; // rough planning rates
export function parseListing(text, fx=FX) {
  const o={name:'',price:null,year:null,loa:null,portId:'',vat:'unknown',url:'',notes:text.trim()};
  const lines=text.split('\n').map(s=>s.trim()).filter(Boolean);
  o.name=(lines.find(l=>!/^https?:/i.test(l)&&/[a-z]{3}/i.test(l))||'').slice(0,80);
  const u=text.match(/https?:\/\/\S+/); if(u) o.url=u[0].replace(/[),.]+$/,'');
  const N=/([0-9]{1,3}(?:[.,  '][0-9]{3})+(?![0-9])|[0-9]{4,7})(?:[.,][0-9]{2}(?![0-9]))?/.source;
  const m=text.match(new RegExp('(€|£|\\$|EUR|GBP|USD)\\s*'+N,'i'))||text.match(new RegExp(N+'\\s*(€|£|EUR|GBP|USD|euros?)','i'));
  if(m){ const cur=/^[€£$a-z]/i.test(m[1])?m[1]:m[2], v=/^[€£$a-z]/i.test(m[1])?m[2]:m[1]; const c=/£|gbp/i.test(cur)?'GBP':/\$|usd/i.test(cur)?'USD':'EUR'; o.price=Math.round(num(v)*fx[c]); o.currency=c; }
  const y=text.match(/(?:year|built|launched|baujahr|anno|a[nñ]o|ann[ée]e)\D{0,12}((?:19[5-9]|20[0-2])\d)/i)||text.match(/\b((?:19[6-9]|20[0-2])\d)\b/); if(y) o.year=+y[1];
  const L=text.match(/(?:length|loa|l\.?o\.?a\.?|lunghezza|eslora|longueur)\D{0,12}(\d{1,2}(?:[.,]\d{1,2})?)\s*(m\b|met|ft|feet|'|′)/i)||text.match(/\b(\d{1,2}[.,]\d{1,2})\s*(m\b|met)/i)||text.match(/\b(\d{2}(?:[.,]\d)?)\s*(ft|feet|foot|')/i);
  if(L){ const v=parseFloat(L[1].replace(',','.')); o.loa=+( /^m/i.test(L[2])?v:v*.3048 ).toFixed(1); if(o.loa<5||o.loa>25) o.loa=null; }
  if(/vat[^.\n]{0,20}(not paid|unpaid|excluded|not included)|ex\.? ?vat|plus vat|tax not paid/i.test(text)) o.vat='no'; else if(/vat[^.\n]{0,20}(paid|included)|inc\.? ?vat|iva inclusa|ttc\b/i.test(text)) o.vat='yes';
  const f=fold(text); let best=null;
  for(const p of PORTS) if(p.kind!=='anchorage'&&(p.id!=='nice'||/nice,? +(france|c[oô]te)/i.test(text))) for(const n of p.name.split(/[()]/).map(x=>fold(x.trim())).filter(x=>x.length>3)) if(new RegExp('\\b'+n.replace(/[^a-z0-9 ]/g,'.')+'\\b').test(f)&&(!best||n.length>best.n)) best={n:n.length,p};
  if(best) o.portId=best.p.id; else { const c=Object.entries(COUNTRY).find(([,n])=>f.includes(fold(n))); if(c) o.country=c[0]; }
  return o;
}
