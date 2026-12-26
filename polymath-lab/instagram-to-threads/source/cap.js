// node cap.js <A|B> <outdir> <"all" | "from-to" | t1,t2,...> [name=index]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [v,out,m,seq]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});const F=30;let I;
if(m=='all'||/^[\d.]+-[\d.]+$/.test(m)){const [a,b]=m=='all'?[0,44.3]:m.split('-').map(Number);I=[];for(let i=Math.round(a*F);i<Math.round(b*F);i++)I.push(i)}else I=m.split(',').map(x=>Math.round(x*F));
let n=0;const b=await chromium.launch();await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>window.ready);
while(n<I.length){const k=n++,i=I[k];await p.evaluate(([t,v])=>render(t,v),[i/F,v]);await p.screenshot({path:`${out}/${String(seq?k:i).padStart(5,'0')}.png`})}}));await b.close()})()
