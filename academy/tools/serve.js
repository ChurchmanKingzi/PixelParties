const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'..','out');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.png':'image/png','.ogg':'audio/ogg'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end('nf');return;}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(b);});}).listen(8765,()=>console.log('listening'));
