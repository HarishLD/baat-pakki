import http from 'node:http';
import {readFile} from 'node:fs/promises';
const files={'/languages.js':['languages.js','text/javascript; charset=utf-8'],'/app':['workspace.html','text/html; charset=utf-8'],'/demo':['workspace.html','text/html; charset=utf-8'],'/speech-state.js':['speech-state.js','text/javascript; charset=utf-8'],'/scenarios.js':['scenarios.js','text/javascript; charset=utf-8'],'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/agreement.js':['agreement.js','text/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8']};
const port=Number(process.env.PORT||3000);
http.createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/health'){res.writeHead(200,{'Content-Type':'application/json'});res.end('{"status":"ok"}');return;}
 const file=files[pathname];
 if(!file){res.writeHead(404);res.end('Not found');return;}
 try{const data=await readFile(new URL('./public/'+file[0],import.meta.url));res.writeHead(200,{'Content-Type':file[1],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(data);}catch{res.writeHead(500);res.end('Unable to load app');}
}).listen(port,'0.0.0.0',()=>console.log('Baat Pakki: http://localhost:'+port));
