import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { exec } from 'node:child_process';
const root=path.resolve(fileURLToPath(new URL('..',import.meta.url))), port=+(process.env.PORT||5173);
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.bin':'application/octet-stream','.svg':'image/svg+xml'};
const url=`http://localhost:${port}/`, open=()=>process.argv.includes('--open')&&exec(`start "" "${url}"`);
http.createServer((q,r)=>{ let f; try{f=path.join(root,decodeURIComponent(q.url.split('?')[0]));}catch{r.writeHead(400).end();return;} if(f.endsWith(path.sep))f+='index.html';
 if(!f.startsWith(root+path.sep)||!T[path.extname(f)]){r.writeHead(404).end();return;} fs.readFile(f,(e,d)=>{ if(e){r.writeHead(404).end();return;} r.writeHead(200,{'Content-Type':T[path.extname(f)],'Cache-Control':'no-cache'}).end(d); }); })
 .on('error',e=>{ if(e.code==='EADDRINUSE'){console.log('Already running at '+url);open();} else throw e; }).listen(port,'127.0.0.1',()=>{console.log('Sailing planner: '+url+'\nKeep this window open. Close it to stop.');open();});
