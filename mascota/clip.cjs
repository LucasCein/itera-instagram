// node clip.cjs <concept> <out.mp4> <seconds> <json {keys,cam,cardAt,blinks}> [w h]
const {chromium}=require('playwright');const {spawn}=require('child_process');const serve=require('./serve.cjs');
(async()=>{const [c,out,secs,cfg,w='1080',h='1350']=process.argv.slice(2);const conf=JSON.parse(cfg);
const s=await serve();const port=s.address().port;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('pageerror',e=>console.log('[err]',e.message));
await p.goto(`http://localhost:${port}/index.html?c=${c}&w=${w}&h=${h}&pr=1`);await p.waitForFunction('window.ready',null,{timeout:120000});
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','slow','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
const N=Math.round(+secs*30);
for(let i=0;i<N;i++){const d=await p.evaluate(a=>window.api.frame(a),{...conf,t:i/30});if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();s.close();console.log('ok',out);})();
