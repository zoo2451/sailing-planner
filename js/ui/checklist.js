import { TASKS } from '../../data/rules.js';
import { addDays, fmtDate, diffDays } from '../dates.js';
import { esc, link } from './util.js';

export default function({trip,plan}) {
  const today=new Date().toLocaleDateString('en-CA'), start=plan.it.start, end=plan.it.rows.length>1?plan.it.end:trip.settings.endDate;
  const list=TASKS.map(([id,o,name,text,url])=>({id,name,text,url,due:typeof o==='number'?addDays(start,o):addDays(end,+o.slice(3))})).sort((a,b)=>a.due<b.due?-1:1);
  const task=t=>{ const done=!!trip.checks[t.id], late=!done&&diffDays(t.due,today)>0;
    return `<div class="task ${done?'done':''}"><input type="checkbox" id="c-${t.id}" data-check="${t.id}" ${done?'checked':''}><div><label for="c-${t.id}" class="t"><b>${esc(t.name)}</b></label> <small class="${late?'bad':''}">${late?'was due':'by'} ${fmtDate(t.due)}</small><p style="margin:2px 0">${esc(t.text)} ${t.url?link(t.url,'Source'):''}</p></div></div>`; };
  return `<h2>${list.filter(t=>trip.checks[t.id]).length} of ${list.length} done</h2><p class="mut">Dates count back from leaving on ${fmtDate(start)}. Rules change, so confirm legal items with official sources.</p>${list.map(task).join('')}`;
}
