/* global L */
import { PORTS, COUNTRY } from '../data/ports.js';
import { SeaGrid, haversine } from './sea-route.js';
import { findPort, customNm, relevance } from './route.js';
import { esc, eur, link } from './ui/util.js';

const color=h=>h<40?'#16834f':h<80?'#c98500':'#c33c2e';
export function createMap(el, {onCustom, getTrip, onDistance}) {
  const map=L.map(el,{zoomControl:false}).setView([48,10],4);
  L.control.zoom({position:'topright'}).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  const sea=L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png',{minZoom:9,maxZoom:18,attribution:'© OpenSeaMap'}).addTo(map);
  L.control.layers(null,{'Sea marks (zoom in)':sea},{position:'topright'}).addTo(map);
  const ports=L.layerGroup().addTo(map), anch=L.layerGroup().addTo(map), anchMk=[], boats=L.layerGroup().addTo(map), route=L.layerGroup().addTo(map), boatMk=new Map(), cache=new Map();
  let ring=null, grid=null, custom=false, gen=0, last=null;
  fetch('data/sea-grid.bin').then(r=>{ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(b=>{ grid=new SeaGrid(new Uint8Array(b)); if(last) api.route(last); }).catch(()=>{}); // without it, legs stay dashed and straight

  const popup=p=>()=>{ const t=getTrip(), q=p.price, lk=t.locked.includes(p.id), ex=t.excluded.includes(p.id), id=esc(p.id);
    if(p.kind==='anchorage') return `<b>⚓ ${esc(p.name)}</b>, ${COUNTRY[p.cc]}<p>${p.depth} m, ${p.seabed}. ${p.open.length?`<b>Open to ${p.open.join(', ')}</b>: leave if wind or swell comes from there.`:'Sheltered from most directions.'}</p><p>${p.shop?'Shops ashore.':'No shops ashore.'} Nearest port: ${esc(p.near)}.</p>${p.note?`<p>${esc(p.note)}</p>`:''}<p class="mut">Approximate position. Check a chart and local rules.</p><div class="row"><button class="sm pri" data-act="add" data-id="${id}">Add stop</button><button class="sm" data-act="${lk?'unlock':'lock'}" data-id="${id}">${lk?'Unlock':'Must visit'}</button><button class="sm" data-act="${ex?'unban':'ban'}" data-id="${id}">${ex?'Allow':'Avoid'}</button></div>`;
    const info=q?`<p>Berth for 12 m: ${eur(q.low)} low, ${eur(q.mid)} mid, ${eur(q.high)} peak <span class="tag ${q.conf}">${q.conf}</span></p><p>Things to do ${p.things}/5, size ${p.size}/5, popularity ${p.pop}/5${p.anchor?'. Anchoring nearby':''}</p>${q.src?`<p class="mut">${esc(q.note)} ${link(q.src,'Price source')} ${esc(q.date||'')}${q.splitEstimated?'. Peak is from the source; low and mid are estimated.':''}</p>`:''}`:'';
    return `<b>${esc(p.name)}</b>${COUNTRY[p.cc]?', '+COUNTRY[p.cc]:''}${info}<div class="row" style="margin-top:6px"><button class="sm pri" data-act="add" data-id="${id}">Add stop</button><button class="sm" data-act="setStart" data-id="${id}">Start</button><button class="sm" data-act="setEnd" data-id="${id}">Finish</button>${q?`<button class="sm" data-act="${lk?'unlock':'lock'}" data-id="${id}">${lk?'Unlock':'Must visit'}</button><button class="sm" data-act="${ex?'unban':'ban'}" data-id="${id}">${ex?'Allow':'Avoid'}</button>`:''}</div>`; };

  for(const p of PORTS) if(p.kind==='anchorage'){ const m=L.marker([p.lat,p.lon],{icon:L.divIcon({className:'anch',html:'⚓',iconSize:[18,18]}),alt:p.name,zIndexOffset:100}).bindPopup(popup(p),{minWidth:260,autoPanPaddingBottomRight:[10,110]}).bindTooltip(esc(p.name)+', anchorage').addTo(anch); anchMk.push([p,m]); }
  else L.circleMarker([p.lat,p.lon],{radius:4+relevance(p)*4,color:'#fff',weight:1.2,fillColor:color(p.price.high),fillOpacity:.92})
    .bindPopup(popup(p),{minWidth:260,autoPanPaddingBottomRight:[10,110]}).bindTooltip(`${esc(p.name)}, ${eur(p.price.high)} peak`).addTo(ports);
  map.on('click',e=>{ if(!custom) return; api.custom(false); const q={lat:e.latlng.lat,lon:e.latlng.lng}; onCustom(q, !grid||grid.snap(q,8)>=0); });

  const api={ map,
   layer(which,on){ const l={ports,boats,anch}[which]; on?l.addTo(map):l.remove(); },
   custom(on){ custom=on; map.getContainer().classList.toggle('crosshair',on); const b=document.getElementById('customBtn'); b.classList.toggle('on',on); b.textContent=on?'Click the map…':'Add your own stop'; },
   // Red circle around the start, out to the furthest reachable port in a straight line.
   reach(start,ps){ if(ring){ ring.remove(); ring=null; } if(!start||!ps?.length) return;
     const r=Math.max(...ps.map(p=>haversine(start,p)))*1852;
     ring=L.circle([start.lat,start.lon],{radius:r,color:'#d11a1a',weight:3,fillColor:'#d11a1a',fillOpacity:.06,interactive:false}).addTo(map); },
   fitReach(){ if(ring) map.fitBounds(ring.getBounds(),{padding:[20,20]}); },
   wind(d){ const C=['N','NE','E','SE','S','SW','W','NW'], i=C.indexOf(d); for(const [p,m] of anchMk){ const bad=d&&p.open.includes(d), near=d&&!bad&&[C[(i+1)%8],C[(i+7)%8]].some(x=>p.open.includes(x)); m.setIcon(L.divIcon({className:'anch'+(bad?' unsafe':near?' near':''),html:'⚓',iconSize:[18,18]})); } },
   boats(list,trip){ boats.clearLayers(); boatMk.clear();
     for(const b of list) if(b.lat!=null&&b.lon!=null){
       const m=L.marker([b.lat,b.lon],{icon:L.divIcon({className:'boaticon'+(b.id===trip.boatId?' sel':'')+(b.approx?' approx':''),html:'€'+Math.round(b.price/1000)+'k',iconSize:[42,20]}),alt:b.name,zIndexOffset:300})
        .bindPopup(`<b>${esc(b.name)}</b><p>${eur(b.price)}${b.year?', '+b.year:''}${b.loa?', '+b.loa+' m':''}</p><p>${esc(b.place)}${b.approx?' (approximate position)':''}</p><div class="row"><button class="sm pri" data-act="pick" data-id="${esc(b.id)}">${b.id===trip.boatId?'Chosen':'Choose this boat'}</button><button class="sm" data-act="openBoat" data-id="${esc(b.id)}">Details</button>${b.url?link(b.url,b.page?'Search page':'Listing'):''}</div>`);
       m.addTo(boats); boatMk.set(b.id,m); } },
   showBoat(id){ const m=boatMk.get(id); if(!m) return; if(!map.hasLayer(boats)){ boats.addTo(map); document.getElementById('showBoats').checked=true; } map.setView(m.getLatLng(),8); m.openPopup(); },
   focus(p){ map.setView([p.lat,p.lon],9); },
   fit(trip){ const pts=trip.stops.map(s=>findPort(trip,s.id)).filter(Boolean).map(p=>[p.lat,p.lon]); if(pts.length>1) map.fitBounds(pts,{padding:[40,40]}); },
   async route(trip){ last=trip; const me=++gen; route.clearLayers();
     const ps=trip.stops.map(s=>findPort(trip,s.id)).filter(Boolean), seen=new Map(); let found=false;
     ps.forEach((p,i)=>seen.set(p.id,[...(seen.get(p.id)||[]),i+1]));
     new Set(ps).forEach(p=>L.marker([p.lat,p.lon],{icon:L.divIcon({className:'stopicon',html:seen.get(p.id).join('/'),iconSize:[26,26]}),alt:p.name,zIndexOffset:600}).bindPopup(popup(p),{minWidth:260,autoPanPaddingBottomRight:[10,110]}).bindTooltip(esc(p.name)).addTo(route));
     for(let i=1;i<ps.length;i++){ const a=ps[i-1], b=ps[i]; if(a.id===b.id) continue;
       const k=[a,b].map(p=>`${p.id}@${p.lat},${p.lon}`).join('>'); let r=cache.get(k);
       if(!r&&grid){ await new Promise(f=>setTimeout(f)); if(me!==gen) return;
         r=grid.route(a,b); if(r){ cache.set(k,r); if(!a.price||!b.price){ customNm.set(a.id+'>'+b.id,Math.round(r.nm)); found=true; } } }
       L.polyline(r?r.pts.map(p=>[p.lat,p.lon]):[[a.lat,a.lon],[b.lat,b.lon]],{color:'#a80f62',weight:3,opacity:.9,dashArray:r?null:'6 6',interactive:false}).addTo(route); }
     if(found) onDistance(); } };
  return api;
}
