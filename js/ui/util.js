export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const eur=n=>(n<0?'−':'')+'€'+Math.abs(Math.round(n)).toLocaleString('en-US');
export const opt=(v,l,sel)=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(l)}</option>`;
export const field=(trip,key,label,o={})=>`<label class="f">${esc(label)}<input id="s-${key}" data-set="${key}" type="${o.type||'number'}" value="${esc(trip.settings[key])}" ${o.min!=null?`min="${o.min}"`:''} ${o.max!=null?`max="${o.max}"`:''} step="${o.step||'any'}"></label>`;
export const anchorToggle=trip=>`<label class="row" style="flex-wrap:nowrap;background:#e8f4f6;border:1px solid #a9d3da;border-radius:6px;padding:9px 12px;margin-bottom:12px;cursor:pointer"><input type="checkbox" id="maxAnchor" data-maxanchor="1" ${trip.settings.maxAnchor?'checked':''}><span><b>⚓ Maximize anchoring</b><br><small>Choose free anchorages over marinas wherever possible</small></span></label>`;
export const link=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;
