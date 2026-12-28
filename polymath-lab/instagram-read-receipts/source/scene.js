// ---------- clip clock: output time -> cleaned recording frame (30 fps stills in ft/) ----------
// [from, clip, first frame, last frame, speed, crossfade]
const CLIPS=[[4.6,'h',1,26,.55,0],[6.28,'p',1,18,1,.12],[7.3,'m',1,21,.35,.15],[9.32,'m',22,33,1,0],[9.72,'s',4,15,1,.18],[12.4,'c',3,69,1.3,.15],[14.95,'c',70,90,1,0],[16.0,'g',1,30,.5,0],[18.12,'g',31,66,1,0],[19.0,'o',1,8,.2,.1],[20.42,'o',9,36,1,0]];
const src=(c,t)=>`ft/${c[1]}${String(Math.min(c[3],c[2]+Math.floor((t-c[0])*30*c[4]+1e-6))).padStart(3,'0')}.jpg`;
const COV='#0d1115',img=f=>`<img src="${f}" style="position:absolute;left:0;top:0;width:592px;height:1280px"><div class="a" style="left:0;top:0;width:592px;height:84px;background:${COV}"></div>`;
function screen(t){let i=0;while(i<CLIPS.length-1&&t>=CLIPS[i+1][0])i++;const c=CLIPS[i],k=c[5]?cl((t-c[0])/c[5]):1;return (k<1&&i?img(src(CLIPS[i-1],c[0]-.001)):'')+`<div class="a" style="inset:0;opacity:${k}">${img(src(c,t))}</div>`}
// ---------- camera [time, scale, focusX, focusY, tilt] ----------
const CAM=[[4.6,.7,296,640,1],[5.2,.72,296,640,.7],[5.85,1.35,330,985,0],[6.4,1.38,335,990,0],[6.95,.72,296,640,.7],[7.35,.72,296,640,.6],[8.1,1.55,320,340,0],[9.4,1.62,325,340,0],[10.0,1.4,296,370,0],[12.1,1.44,296,375,0],[12.6,.98,296,560,0],[13.5,1.0,296,570,0],[14.05,1.5,296,640,0],[15.0,1.54,296,640,0],[15.7,.98,296,500,0],[16.3,1.0,296,500,0],[16.95,1.52,296,600,0],[18.15,1.56,296,600,0],[18.85,1.3,296,350,0],[19.5,1.72,300,235,0],[20.5,1.76,300,235,0],[22.4,1.8,300,235,0]];
const TAPS=[[6.22,494,1204,370,1060],[9.3,533,127,440,330],[14.88,300,624,420,820],[18.08,280,598,420,800],[20.38,524,210,430,380]];
// [from, to, x, y, w, h, label, colour, label side]
const BOX=[[7.95,9.35,503,97,60,60,'MENU',L,'b'],[10.25,12.05,144,96,304,52,'YOU’RE IN SETTINGS',L,'b'],[13.75,14.95,14,594,564,60,'TAP THIS',L,'t'],[16.75,18.15,14,568,564,60,'TAP THIS',L,'t'],[19.35,20.42,474,184,100,52,'ON',P,'b'],[20.85,22.5,474,184,100,52,'OFF',L,'b']];
function phone(t){const c=cam(t),en=pr(t,4.6,.55),ex=pr(t,22.25,.25,x=>x*x*x);
 const fl=Math.sin(t*1.3)*7*c.tilt,ry=(-13+Math.sin(t*.9)*4)*c.tilt,rx=(5+Math.cos(t*.8)*2)*c.tilt;
 const X=CX-c.x*c.s,Y=CY-c.y*c.s+fl+(1-en)*460,op=cl(en*1.6)*(1-ex);let ov='';const sx=x=>CX+(x-c.x)*c.s,sy=y=>CY+(y-c.y)*c.s;
 for(const [a,b,x,y,w,h,l,col,sd] of BOX){const o=fade(t,a,b,.18,.15);if(o<=0)continue;const g=(1-pr(t,a,.35))*26,l0=sx(x)-g,T0=sy(y)-g,W=w*c.s+2*g,H=h*c.s+2*g,tg=l.length*23.9+34,lx=sd=='t'||l0+W/2>620?l0+W-tg:l0;
  ov+=A(l0,T0,`width:${W}px;height:${H}px;border:5px solid ${col};opacity:${o}`,'')+A(lx,sd=='b'?T0+H-5:T0-48,`opacity:${o};clip-path:inset(0 ${(1-pr(t,a+.08,.25))*100}% 0 0)`,tag(l,col,34))}
 for(const [tt,x,y,x0,y0] of TAPS){const m=pr(t,tt-.5,.45,io),o=fade(t,tt-.5,tt+.32,.16,.18);if(o<=0)continue;const px=sx(mix(x0,x,m)),py=sy(mix(y0,y,m)),d=1-.24*Math.max(0,1-Math.abs(t-tt)/.13);
  for(const dl of [0,.12]){const q=cl((t-tt-dl)/.45);if(q>0&&q<1){const r=44+q*90;ov+=A(px-r,py-r,`width:${2*r}px;height:${2*r}px;border-radius:50%;border:5px solid ${L};opacity:${1-q}`,'')}}
  ov+=A(px-40,py-40,`width:80px;height:80px;border-radius:50%;background:#ffffff66;border:4px solid #fff;box-shadow:0 6px 24px #000a;transform:scale(${d});opacity:${o}`,'')}
 // payoff stamp under the switch once it is off
 const p=pr(t,21.0,.4,back);if(t>21&&t<22.5)ov+=A(140,1120,`width:800px;height:150px;background:${L};color:#0a0c0d;display:flex;align-items:center;justify-content:center;gap:28px;transform:scale(${mix(.8,1,p)});opacity:${cl(p)*(1-ex)}`,eye(92,'#0a0c0d',pr(t,21.15,.35))+`<div class="an" style="font-size:84px">READ RECEIPTS OFF</div>`);
 return `<div class="a" style="left:0;top:490px;width:1080px;height:910px;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 22px,#000 880px,transparent)"><div class="a" style="left:0;top:-490px;width:1080px;height:1920px"><div class="a" style="inset:0;perspective:2400px;perspective-origin:540px 945px;opacity:${op}"><div class="a" style="left:0;top:0;width:592px;height:1280px;transform-origin:0 0;transform:translate(${X}px,${Y}px) scale(${c.s}) translate(296px,640px) rotateX(${rx}deg) rotateY(${ry}deg) translate(-296px,-640px)">${frame(screen(t),c.tilt,COV)}</div></div>${ov}</div></div>`}
// ---------- illustration pieces (brand graphics, not Instagram screens) ----------
function eye(s,c,off=0){return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex:none"><path d="M1.500 12C5 6 8.500 4.500 12 4.500S19 6 22.500 12C19 18 15.500 19.500 12 19.500S5 18 1.500 12Z"/><circle cx="12" cy="12" r="3.400"/>${off>0?`<path d="M3.500 3.500 20.500 20.500" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-off}" stroke-width="2.800"/>`:''}</svg>`}
const bub=(x,y,w,h,bg,s,o='')=>A(x,y,`width:${w}px;height:${h}px;background:${bg};border-radius:${h/2}px;display:flex;align-items:center;padding:0 48px;font-size:50px;font-weight:650;letter-spacing:-.015em;white-space:nowrap;${o}`,s);
function chat(t,x0,y0,seen,off){ // incoming message with its "Seen" line
 return A(x0,y0+18,'',person(104,'#2b2e36','#7a7e89'))+bub(x0+128,y0,650,140,'#23262d','did you see my message?')+A(x0+176,y0+164,`display:flex;align-items:center;gap:16px;font-size:44px;font-weight:650;color:${off>.5?L:'#b9bcc4'};opacity:${seen}`,eye(52,off>.5?L:'#b9bcc4',off)+`<div style="position:relative">Seen<div class="a" style="left:-6px;top:27px;height:7px;width:${off*112}px;background:${L}"></div></div>`)}
function intro(t){const o=cl((4.62-t)/.16),f1=fit('STOP THE',940),f2=330,y2=258+f1*1.02;const seen=1,off=pr(t,3.0,.4,io),w=930;
 let h=chdr()+A(70,258,`font-size:${f1}px`,'STOP THE','an');cv.font='100px Anton';const f=fit('“SEEN”',940,300),sw=cv.measureText('“SEEN”').width*f/100;
 h+=A(70,y2,`font-size:${f}px;color:${L}`,'“SEEN”','an')+A(56,y2+f*.52,`width:${(sw+28)*off}px;height:26px;background:${P}`,'');
 const e=pr(t+.25,0,.5,back),fy=Math.sin(t*1.6)*7;
 h+=A(70+sw+50,y2+f*.18,`transform:scale(${1+.08*Math.sin(off*Math.PI)})`,eye(Math.min(210,940-sw-50),off>.5?P:C,off));
 h+=A(0,fy,`transform:scale(${mix(.94,1,e)*1.14});transform-origin:86px 960px`,chat(t,72,960,1,off));
 const q=cl((t-3.05)/.8);if(q>0&&q<1)h+=A(400-80-q*170,1176-80-q*170,`width:${160+q*340}px;height:${160+q*340}px;border-radius:50%;border:5px solid ${L};opacity:${1-q}`,'');
 const k=pr(t,3.3,.4,back);h+=A(560,1262,`transform:scale(${k});opacity:${cl(k)};transform-origin:50% 50%`,tag('INSTAGRAM / 2026',L,36));
 return `<div class="a" style="inset:0;opacity:${o}">${h}${foot('READ RECEIPTS TUTORIAL')}</div>`}
const ST=[[4.6,7.15,'OPEN YOUR PROFILE'],[7.15,12.15,'OPEN THE MENU'],[12.15,15.85,'TAP MESSAGES'],[15.85,18.85,'READ RECEIPTS'],[18.85,22.5,'TURN IT OFF']];
function steps(t){let h=hdr()+phone(t);const br=pr(t,4.8,.5);
 h+=A(994,482,`width:${58*br}px;height:58px;border-top:8px solid ${P};border-right:8px solid ${P};margin-left:${58*(1-br)}px`,'')+A(28,1358,`width:${58*br}px;height:50px;border-bottom:8px solid ${L};border-left:8px solid ${L}`,'');
 ST.forEach(([a,b,s],i)=>{if(t>=a&&t<b)h+=title(i+1,s,t,a,b)});
 const q=ST.findIndex(s=>t<s[1]);h+=A(76,1530,`width:928px;height:3px;background:${C}`,'')+A(76,1558,'font-size:28px;letter-spacing:.14em',`STEP 0${q+1} / 05`,'mo');
 ST.forEach(([a,b],i)=>h+=A(368+i*129.5,1562,`width:118px;height:22px;border:3px solid ${i<=q?L:C}`,`<div style="height:100%;width:${cl((t-a)/(b-a-.2))*100}%;background:${L}"></div>`));return h}
// ---------- one-chat tip ----------
function tip(t){const a=22.5,o=fade(t,a,29.35,.15,.18),f=fit('JUST ONE PERSON?',928);
 let h=hdr()+A(76,318+(1-pr(t,a,.4))*24,`font-size:${f}px`,'JUST ONE <span style="color:'+P+'">PERSON?</span>','an');
 const off=pr(t,26.0,.4,io),hi=pr(t,23.55,.4,io);
 [0,1,2].forEach(i=>{const k=pr(t,a+.1+i*.12,.45),on=i==1,y=560+i*224,dim=on?1:mix(1,.38,hi),x=(1-k)*160;
  h+=A(76+x,y,`width:928px;height:196px;background:${on&&hi>.1?'#1b1d18':'#121417'};border:${on?4:3}px solid ${on&&hi>.5?L:'#30333b'};opacity:${k*dim};transform:scale(${on?1+.025*hi:1})`,A(34,36,'',person(118,'#2b2e36','#7a7e89'))+sk(186,56,[250,310,210][i],26)+sk(186,104,[330,240,290][i],18,'background:#22252c')
   +A(650,30,'width:240px;display:flex;flex-direction:column;align-items:center;gap:12px',eye(84,on&&off>.5?L:'#b9bcc4',on?off:0)+`<div class="mo" style="font-size:26px;letter-spacing:.08em;color:${on&&off>.5?L:'#b9bcc4'}">${on&&off>.5?'HIDDEN':'SEEN ON'}</div>`))});
 const q=cl((t-26.1)/.8);if(q>0&&q<1)h+=A(846-60-q*130,862-60-q*130,`width:${120+q*260}px;height:${120+q*260}px;border-radius:50%;border:5px solid ${L};opacity:${1-q}`,'');
 const k=pr(t,27.85,.35);h+=A(76,1264,`width:928px;background:#121417;border:3px solid ${P};padding:22px 28px;font-size:42px;font-weight:600;opacity:${k};transform:translateY(${(1-k)*30}px);text-align:center`,`Availability can vary <span style="color:${P}">by account and chat.</span>`);
 h+=A(76,1530,`width:928px;height:3px;background:${C}`,'')+A(76,1558,`font-size:28px;letter-spacing:.14em;color:${P}`,'BONUS TIP','mo');[0,1,2,3,4].forEach(i=>h+=A(368+i*129.5,1562,`width:118px;height:22px;background:${L}`,''));
 return `<div class="a" style="inset:0;opacity:${o}">${h}</div>`}
// ---------- payoff ----------
function reveal(t){const a=29.35,o=fade(t,a,33.7,.15,.2),e=pr(t,a,.8),f=fit('A LITTLE MORE PRIVACY',928);const ry=mix(-60,-12,e)+Math.sin((t-a)*1.1)*5*e,rx=5+Math.cos(t)*2;
 let h=hdr()+A(76,326+(1-pr(t,a+.1,.4))*24,`font-size:${f}px;opacity:${pr(t,a+.1,.3)}`,'A LITTLE MORE <span style="color:'+L+'">PRIVACY</span>','an');
 h+=mask(480,930,`<div class="a" style="inset:0;perspective:2400px;perspective-origin:540px 945px"><div class="a" style="left:244px;top:${1155-640+(1-e)*160}px;width:592px;height:1280px;transform:scale(${1.02+.02*(t-a)/4}) rotateX(${rx}deg) rotateY(${ry}deg)">${frame(img('ft/f001.jpg'),1,COV)}</div></div>`);
 const k=pr(t,30.2,.5,back),off=pr(t,31.35,.4,io);
 h+=A(0,Math.sin(t*1.5)*6,`transform:scale(${mix(.85,1,k)});opacity:${cl(k)};transform-origin:540px 1050px;filter:drop-shadow(0 26px 50px #000d)`,A(70,930,`width:940px;height:300px;background:#0d0f11f2;border:3px solid ${off>.5?L:'#3a3d46'}`,'')+chat(t,104,966,1,off));
 h+=A(76,1530,`width:928px;height:3px;background:${C}`,'')+A(76,1558,`font-size:28px;letter-spacing:.14em;color:${L}`,'COMPLETE','mo');[0,1,2,3,4].forEach(i=>h+=A(368+i*129.5,1562,`width:118px;height:22px;background:${L}`,''));
 return `<div class="a" style="inset:0;opacity:${o}">${h}</div>`}
// ---------- outro ----------
const press=(t,p)=>1-.08*Math.max(0,1-Math.abs(t-p)/.13);
function cta(t){const a=33.65,k=pr(t,a,.5),f1=fit('LEARN ANYTHING.',900),f2=fit('MASTER EVERYTHING.',900),w=x=>pr(t,x,.45);
 let h=A(100,150,`clip-path:inset(0 ${(1-pr(t,a,.6,io))*100}% 0 0);transform:scale(${mix(.94,1,k)})`,lock(880));
 h+=A(90,440+(1-w(34.0))*30,`font-size:${f1}px;opacity:${w(34.0)}`,'LEARN ANYTHING.','an')+A(90,440+f1*1.1+(1-w(34.5))*30,`font-size:${f2}px;opacity:${w(34.5)};color:${L}`,'MASTER EVERYTHING.','an');
 const c=pr(t,a+.1,.5),y=840,on=t>35.0;
 h+=A(90,y+(1-c)*40,`width:900px;height:210px;border:4px solid ${P};background:#121417;opacity:${c}`,A(32,29,'',pic(144,P))+A(208,46,'font-size:42px;font-weight:700;letter-spacing:-.02em;white-space:nowrap','polymathlabstuts')+A(208,108,'font-size:32px;font-weight:500;color:#a4a7ae;white-space:nowrap','Polymath Labs')+A(612,60,`width:252px;height:84px;transform:scale(${press(t,35)});background:${on?'transparent':L};border:4px solid ${L};color:${on?L:'#0a0c0d'};text-align:center;font-size:42px;line-height:74px;letter-spacing:.04em`,on?'FOLLOWING':'FOLLOW','an'));
 const b=(x,ww,at,p,s,ic)=>{const q=pr(t,at,.45,back),d=t>p;h+=A(x,1095,`width:${ww}px;height:130px;border:4px solid ${d?L:C};background:${d?L:'transparent'};color:${d?'#0a0c0d':C};display:flex;align-items:center;justify-content:center;gap:24px;opacity:${cl(q)};transform:scale(${mix(.8,1,q)*press(t,p)})`,ic(d?'#0a0c0d':C,d)+`<div class="an" style="font-size:60px;letter-spacing:.02em">${s}</div>`);const z=cl((t-p)/.6);if(z>0&&z<1)h+=A(x-z*34,1095-z*34,`width:${ww+z*68}px;height:${130+z*68}px;border:4px solid ${L};opacity:${1-z}`,'')};
 b(90,370,35.5,36.75,'LIKE',(c,d)=>`<svg width="64" height="64" viewBox="0 0 24 24" fill="${d?c:'none'}" stroke="${c}" stroke-width="2" stroke-linejoin="round"><path d="M7 10.500 11.500 2c1.800 0 2.800 1.300 2.500 3l-.700 4H20a2 2 0 0 1 2 2.400l-1.500 7.200A3 3 0 0 1 17.600 21H7ZM2 10.500h5V21H2Z"/></svg>`);
 b(490,500,35.68,37.35,'SUBSCRIBE',c=>`<svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${t>37.35?Math.sin((t-37.35)*28)*18*Math.exp(-(t-37.35)*3):0}deg);transform-origin:50% 10%"><path d="M12 2.500a6.500 6.500 0 0 1 6.500 6.500c0 6 2.500 8 2.500 8H3s2.500-2 2.500-8A6.500 6.500 0 0 1 12 2.500ZM10 20.500a2.200 2.200 0 0 0 4 0"/></svg>`);
 const pts=[[34.35,620,1180],[35.0,870,942],[36.2,560,1330],[36.75,330,1172],[37.35,800,1172],[37.7,800,1172]];
 const vis=fade(t,34.45,35.35,.15,.2)+fade(t,36.3,37.7,.15,.25);if(vis>0){let i=0;while(i<pts.length-2&&t>=pts[i+1][0])i++;const m=io(cl((t-pts[i][0])/(pts[i+1][0]-pts[i][0]-.1)));h+=A(mix(pts[i][1],pts[i+1][1],m)-40,mix(pts[i][2],pts[i+1][2],m)-40,`width:80px;height:80px;border-radius:50%;background:#ffffff77;border:4px solid #fff;box-shadow:0 6px 24px #000a;opacity:${vis}`,'')}
 return `<div class="a" style="inset:0;opacity:${cl((t-a)/.15)}">${h}${foot('@POLYMATHLABSTUTS')}</div>`}
function subs(t){for(const c of SUBS){const a=c[0][1]-.06,b=c[c.length-1];if(t>=a&&t<b){const k=pr(t,a,.18);const ws=c.slice(0,-1).map((w,i)=>{const nx=i+2<c.length?c[i+1][1]:b;return `<span style="color:${t>=w[1]-.03&&t<nx-.03?L:C}">${w[0]}</span>`}).join(' ');return A(0,1424+(1-k)*10,`width:1080px;text-align:center;font-size:62px;font-weight:700;letter-spacing:-.015em;white-space:nowrap;opacity:${k}`,ws)}}return ''}
window.render=async t=>{const r=document.getElementById('r');r.innerHTML=GR+(t<4.6?intro(t):t<22.5?steps(t):t<29.35?tip(t):t<33.65?reveal(t):cta(t))+subs(t);await Promise.all([...r.querySelectorAll('img')].map(i=>i.decode().catch(e=>{throw Error('img '+i.src)})))};
window.ready=Promise.all(['100px Anton','600 20px Fig','700 20px Mono','500 20px Inter','700 20px Inter'].map(f=>document.fonts.load(f))).then(()=>1);
