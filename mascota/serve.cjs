const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname;const types={'.js':'text/javascript','.html':'text/html','.png':'image/png','.woff2':'font/woff2','.jpg':'image/jpeg','.mp4':'video/mp4'};
module.exports=()=>new Promise(r=>{const s=http.createServer((q,res)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end();return}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});res.end(d)})});s.listen(0,()=>r(s))});
