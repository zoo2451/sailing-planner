// Shortest sea paths on a land/water grid. Planning only, not navigation.
export const GRID = { lon0:-11, lat0:34.2, step:0.02, w:2400, h:1320 }; // row 0 = south
const R = 3440.065, rad = Math.PI/180;
export function haversine(a, b) {
  const dla=(b.lat-a.lat)*rad, dlo=(b.lon-a.lon)*rad;
  const x=Math.sin(dla/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dlo/2)**2;
  return 2*R*Math.asin(Math.sqrt(x));
}
export class SeaGrid {
  constructor(bits) { // packed, 1 = water
    const {w,h}=GRID; this.water=new Uint8Array(w*h);
    for (let i=0;i<w*h;i++) this.water[i]=(bits[i>>3]>>(i&7))&1;
    this.stepNm=Float64Array.from({length:h},(_,y)=>GRID.step*60*Math.cos((GRID.lat0+(y+.5)*GRID.step)*rad));
  }
  pos(i){ return {lat:GRID.lat0+((i/GRID.w|0)+.5)*GRID.step, lon:GRID.lon0+(i%GRID.w+.5)*GRID.step}; }
  snap(p, maxR=20) {
    const {w,h,step}=GRID, cx=Math.floor((p.lon-GRID.lon0)/step), cy=Math.floor((p.lat-GRID.lat0)/step);
    let best=-1,bd=1e9;
    for (let y=Math.max(0,cy-maxR);y<=Math.min(h-1,cy+maxR);y++) for (let x=Math.max(0,cx-maxR);x<=Math.min(w-1,cx+maxR);x++) {
      const i=y*w+x; if(!this.water[i]) continue; const d=haversine(p,this.pos(i)); if(d<bd){bd=d;best=i;}
    }
    return best;
  }
  // A* to one goal, or Dijkstra from s when goal is -1. Returns the parent array.
  search(s, goal=-1) {
    const {w,h}=GRID,n=w*h, g=new Float32Array(n).fill(Infinity), par=new Int32Array(n).fill(-1), done=new Uint8Array(n);
    const gp=goal>=0?this.pos(goal):null, H=i=>gp?haversine(this.pos(i),gp)*.999:0;
    const hk=[],hv=[]; // binary heap
    const push=(k,v)=>{let i=hk.length;hk.push(k);hv.push(v);while(i){const p=(i-1)>>1;if(hk[p]<=k)break;hk[i]=hk[p];hv[i]=hv[p];i=p;}hk[i]=k;hv[i]=v;};
    const pop=()=>{const r=hv[0],k=hk.pop(),v=hv.pop(),m=hk.length;if(m){let i=0;for(;;){let c=2*i+1;if(c>=m)break;if(c+1<m&&hk[c+1]<hk[c])c++;if(hk[c]>=k)break;hk[i]=hk[c];hv[i]=hv[c];i=c;}hk[i]=k;hv[i]=v;}return r;};
    g[s]=0; push(H(s),s); const dyNm=GRID.step*60, W=this.water;
    while(hk.length){ const c=pop(); if(done[c])continue; done[c]=1; if(c===goal)break;
      const x=c%w,y=c/w|0,dx=this.stepNm[y],dg=Math.hypot(dx,dyNm);
      for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){ if(!ox&&!oy)continue; const X=x+ox,Y=y+oy; if(X<0||Y<0||X>=w||Y>=h)continue;
        const j=Y*w+X; if(!W[j]||done[j])continue; if(ox&&oy&&(!W[y*w+X]||!W[Y*w+x]))continue;
        const ng=g[c]+(ox&&oy?dg:ox?dx:dyNm); if(ng<g[j]-1e-4){g[j]=ng;par[j]=c;push(ng+H(j),j);} } }
    return {g,par};
  }
  clear(a,b){ // straight line stays on water
    const w=GRID.w; let x0=a%w,y0=a/w|0; const x1=b%w,y1=b/w|0; const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*3;
    for(let k=0;k<=n;k++){ const t=n?k/n:0; if(!this.water[Math.round(y0+(y1-y0)*t)*w+Math.round(x0+(x1-x0)*t)]) return false; } return true;
  }
  trace(par,s,t){ if(t!==s&&par[t]<0)return null; const c=[]; for(let i=t;i!==-1;i=par[i]){c.push(i); if(i===s)break;} c.reverse();
    const out=[c[0]]; let a=0; while(a<c.length-1){ let lo=a+1, step=1;
        while(a+step*2<c.length && this.clear(c[a],c[a+step*2])) step*=2;
        lo=a+step; for(let s2=step;s2>=1;s2>>=1) if(lo+s2<c.length&&this.clear(c[a],c[lo+s2])) lo+=s2;
        a=Math.min(lo,c.length-1); out.push(c[a]); } return out; }
  measure(cells,from,to){ const pts=[from,...cells.map(i=>this.pos(i)),to]; let nm=0; for(let i=1;i<pts.length;i++)nm+=haversine(pts[i-1],pts[i]); return {nm,pts}; }
  route(from,to){ const s=this.snap(from),t=this.snap(to); if(s<0||t<0)return null; const {par}=this.search(s,t); const c=this.trace(par,s,t); return c&&this.measure(c,from,to); }
}
