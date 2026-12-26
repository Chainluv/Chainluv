const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const mode=process.argv[2],out=process.argv[3];fs.mkdirSync(out,{recursive:true});const FPS=30,D=41;
const ts=mode=='all'?[...Array(FPS*D)].map((_,i)=>i/FPS):mode.split(',').map(Number);let n=0;const b=await chromium.launch();
await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>window.ready);
while(n<ts.length){const i=n++;await p.evaluate(t=>render(t),ts[i]);await p.screenshot({path:`${out}/${String(i).padStart(5,'0')}.png`})}}));await b.close()})()
