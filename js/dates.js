// Dates are 'YYYY-MM-DD' strings, computed in UTC so time zones can't shift a day.
const ms = d => Date.parse(d+'T00:00:00Z');
export const isDate = d => typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(ms(d));
export const addDays = (d,n) => new Date(ms(d)+n*864e5).toISOString().slice(0,10);
export const diffDays = (a,b) => Math.round((ms(b)-ms(a))/864e5);
export const fmtDate = d => isDate(d) ? new Date(ms(d)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}) : '—';
export const fmtShort = d => isDate(d) ? new Date(ms(d)).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}) : '—';
export const season = d => { const m=+d.slice(5,7); return m===7||m===8?'high':m>=4&&m<=10?'mid':'low'; };
