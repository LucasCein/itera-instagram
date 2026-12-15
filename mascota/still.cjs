// node still.cjs <concept> <out.png> <json-args> [w h pr]
const {chromium}=require('playwright');const fs=require('fs');const serve=require('./serve.cjs');
(async()=>{const [c,out,args,w='1080',h='1080',pr='2']=process.argv.slice(2);
const s=await serve();const port=s.address().port;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('[page]',m.text())});p.on('pageerror',e=>console.log('[err]',e.message));
await p.goto(`http://localhost:${port}/index.html?c=${c}&w=${w}&h=${h}&pr=${pr}`);
await p.waitForFunction('window.ready',null,{timeout:120000});
const list=JSON.parse(args);const outs=out.split(',');
for(let i=0;i<list.length;i++){const d=await p.evaluate(a=>window.api.still(a),list[i]);fs.writeFileSync(outs[i],Buffer.from(d.split(',')[1],'base64'));console.log('ok',outs[i]);}
await b.close();s.close();})();
