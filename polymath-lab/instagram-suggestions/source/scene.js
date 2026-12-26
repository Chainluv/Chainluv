const L='#d6fb46',P='#b388ff',C='#f3ecdf',BG='#0a0c0d',D=41;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out=x=>1-Math.pow(1-x,4);
const back=x=>1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
const pr=(t,a,d,e=out)=>e(cl((t-a)/d));
const fade=(t,a,b,i=.25,o=.2)=>cl((t-a)/i)*cl((b-t)/o);
const A=(x,y,s,h,c='')=>`<div class="a ${c}" style="left:${x}px;top:${y}px;${s}">${h}</div>`;
const cv=document.createElement('canvas').getContext('2d');
function fit(txt,w,max=999){cv.font='100px Anton';return Math.min(max,w/cv.measureText(txt).width*100)}
// ---------- brand ----------
const BARS=[[85,393,83,278],[186,300,90,420],[295,188,99,600],[414,100,115,748],[549,213,92,504],[660,286,90,351],[768,312,84,238]];
function logo(h,f=()=>1){let u='',l='';BARS.forEach(([x,y,w,b],i)=>{const k=f(i),c=y+b/2,hh=Math.max(w*.6,b*k);const r=q=>`<rect x="${x}" y="${c-hh/2}" width="${w}" height="${hh}" rx="${w/2}" fill="${q}"/>`;u+=r(i==6?'#a98bff':L);l+=r(L)});
 return `<svg width="${h}" height="${h}" viewBox="75 80 790 790" style="display:block"><defs><clipPath id="u"><path d="M0 0H960V342L0 619Z"/></clipPath><clipPath id="l"><path d="M0 652L960 374V960H0Z"/></clipPath></defs><g clip-path="url(#u)">${u}</g><g clip-path="url(#l)">${l}</g></svg>`}
const pulse=t=>i=>.86+.14*Math.sin(t*5+i*1.25);
function ig(s,k=1){const o=1-k;return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="display:block"><defs><radialGradient id="g1" cx=".28" cy="1.07" r="1.1"><stop offset="0" stop-color="#fdd55a"/><stop offset=".12" stop-color="#fdc24a"/><stop offset=".48" stop-color="#f8503f"/><stop offset=".64" stop-color="#d82c86"/><stop offset="1" stop-color="#8a38c9"/></radialGradient><radialGradient id="g2" cx="0" cy="0" r=".75"><stop offset="0" stop-color="#4a5fe6"/><stop offset="1" stop-color="#4a5fe6" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" rx="24" fill="url(#g1)"/><rect width="100" height="100" rx="24" fill="url(#g2)"/><g fill="none" stroke="#fff" stroke-width="6.6"><rect x="20" y="20" width="60" height="60" rx="18" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${o}"/><circle cx="50" cy="50" r="14.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${o}"/></g><circle cx="67.5" cy="32.5" r="${4*cl(k*3-2)}" fill="#fff"/></svg>`}
const person=(s,bg,fg,ring='')=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="display:block;overflow:visible"><defs><clipPath id="pc"><circle cx="50" cy="50" r="50"/></clipPath></defs><circle cx="50" cy="50" r="50" fill="${bg}"/><g clip-path="url(#pc)" fill="${fg}"><circle cx="50" cy="40" r="18"/><ellipse cx="50" cy="92" rx="34" ry="29"/></g>${ring?`<circle cx="50" cy="50" r="56" fill="none" stroke="${ring}" stroke-width="5"/>`:''}</svg>`;
const tag=(txt,bg,fs=30)=>`<div class="mo" style="background:${bg};color:#0a0c0d;font-size:${fs}px;letter-spacing:.09em;padding:${fs*.32}px ${fs*.5}px;line-height:1.1">${txt}</div>`;
function header(t){return A(75,132,'',logo(100,pulse(t)))+A(195,151,`font-size:62px;letter-spacing:.005em`,'POLYMATH LAB TUTS','an')+A(692,146,`width:2px;height:74px;background:${C}`,'')+A(722,152,'font-size:22px;letter-spacing:.14em;line-height:1.45','INSTAGRAM<br>TUTORIAL SERIES','mo')+A(76,258,`width:928px;height:3px;background:${C}`,'')}
function centerHead(t,k=1){return A(0,120,'width:1080px;display:flex;justify-content:center;align-items:center;gap:24px',`<div style="width:${130*k}px;height:3px;background:${C}"></div>${logo(92,pulse(t))}<div class="an" style="font-size:62px;letter-spacing:.02em">POLYMATH LAB TUTS</div><div style="width:${130*k}px;height:3px;background:${C}"></div>`)}
// ---------- phone UI (592x1280 units, measured off the recording) ----------
const S=(w,h,p,o='')=>`<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="#f5f5f5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block" ${o}>${p}</svg>`;
const IC={home:f=>S(36,36,`<path d="M3 10.5 12 3l9 7.5V21h-6.5v-6h-5v6H3Z" fill="${f?'#f5f5f5':'none'}"/>`),search:S(36,36,'<circle cx="11" cy="11" r="8"/><path d="m17 17 5 5"/>'),reel:S(36,36,'<rect x="3" y="2.5" width="18" height="19" rx="5"/><path d="M10 8.7v6.6l5.6-3.3Z"/>'),send:S(36,36,'<path d="M2.5 4h19L12 21 9.3 11.5ZM9.3 11.5 21.5 4"/>'),
 back:S(38,38,'<path d="M15 4 7 12l8 8"/>'),chev:(c='#8a8d94')=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><path d="m8 4 8 8-8 8"/></svg>`,heart:S(38,38,'<path d="M12 21C5 15.500 2 12.500 2 8.500A5.400 5.400 0 0 1 12 6a5.400 5.400 0 0 1 10 2.500C22 12.500 19 15.500 12 21Z"/>'),plus:S(38,38,'<path d="M12 3v18M3 12h18"/>'),grid:S(36,36,'<path d="M4 4h3v3H4zM10.500 4h3v3h-3zM17 4h3v3h-3zM4 10.500h3v3H4zM10.500 10.500h3v3h-3zM17 10.500h3v3h-3zM4 17h3v3H4zM10.500 17h3v3h-3zM17 17h3v3h-3z" fill="#f5f5f5" stroke="none"/>'),save:S(34,34,'<path d="M5 3h14v18l-7-7-7 7Z"/>','opacity=".6"'),tagd:S(34,34,'<rect x="3" y="4" width="18" height="17" rx="4"/><circle cx="12" cy="11" r="3"/><path d="M7 20c1-4 9-4 10 0"/>','opacity=".6"'),gear:S(38,38,'<circle cx="12" cy="12" r="8"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M19 5l-1.400 1.400M6.400 17.600 5 19"/>')};
const T=(x,cy,fs,w,txt,o='')=>A(x,cy-fs*.65,`font-size:${fs}px;font-weight:${w};line-height:1.3;${o}`,txt,'ui');
const TC=(cx,cy,fs,w,txt,o='')=>A(cx-300,cy-fs*.65,`width:600px;text-align:center;font-size:${fs}px;font-weight:${w};line-height:1.3;${o}`,txt,'ui');
const sk=(x,y,w,h=18,o='')=>`<div class="sk" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${o}"></div>`;
const G='#a4a7ae',BL='#6f85ff';
function toggle(x,y,k,g=0){const m=(a,b)=>Math.round(mix(a+g,b,k));return A(x,y,`width:60px;height:36px;border-radius:18px;background:rgb(${m(42,245)},${m(43,245)},${m(49,245)})`,`<div class="a" style="left:${mix(3,27,k)}px;top:3px;width:30px;height:30px;border-radius:15px;background:#0f1014"></div>`)}
function status(){return T(61,44,25,600,'9:41')+A(196,17,'width:200px;height:56px;border-radius:28px;background:#000','')+A(474,35,'',`<svg width="78" height="20" viewBox="0 0 78 20"><g fill="#fff"><rect x="0" y="12" width="5" height="7" rx="1.500"/><rect x="7.500" y="8.500" width="5" height="10.500" rx="1.500"/><rect x="15" y="4.500" width="5" height="14.500" rx="1.500"/><rect x="22.500" y="0" width="5" height="19" rx="1.500"/></g><rect x="37" y="1" width="35" height="17" rx="5.500" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.500"/><rect x="39.500" y="3.500" width="30" height="12" rx="3.500" fill="#fff"/><rect x="74" y="6" width="2.500" height="7" rx="1.200" fill="#fff" opacity=".5"/></svg>`)}
function nav(act,c){const y=mix(1060,1118,c),cy=y+36;const i=(x,h)=>A(x-18,cy-18,'',h);
 return A(0,y,'width:592px;height:300px;background:#0f1014;border-top:1.500px solid #2a2c33','')+i(75,IC.home(act=='home'))+i(185,IC.search)+i(296,IC.reel)+i(407,IC.send)+A(517-18,cy-18,'',person(36,'#3a3d46','#8d919b',act=='me'?'#f5f5f5':''))
 +`<div style="opacity:${1-c}">${A(52,1158,'width:72px;height:72px;border-radius:36px;background:#1b1d23;border:1px solid #30333b','')}${A(68,1175,'',IC.back)}${A(468,1158,'width:72px;height:72px;border-radius:36px;background:#1b1d23;border:1px solid #30333b','')}${TC(504,1188,34,700,'···')}${A(136,1158,'width:320px;height:72px;border-radius:36px;background:#14161b;border:1px solid #2a2d35','')}${TC(296,1194,26,500,'instagram.com')}</div>`
 +`<div style="opacity:${c}">${A(166,1206,'width:260px;height:46px;border-radius:23px;background:#14161b;border:1px solid #2a2d35','')}${TC(296,1229,22,500,'instagram.com')}</div>`
 +A(190,1262,'width:212px;height:7px;border-radius:4px;background:#fff','')}
function kb(typed,t){const rows=['qwertyuiop','asdfghjkl','zxcvbnm'];let h=A(0,868,'width:592px;height:412px;background:#1d1f24;border-radius:26px 26px 0 0','');const hot=typed.hot;
 rows.forEach((r,j)=>{const w=49,g=9,W=r.length*(w+g)-g,x0=(592-W)/2;[...r].forEach((c,i)=>{const on=c==hot;h+=A(x0+i*(w+g),892+j*76,`width:${w}px;height:62px;border-radius:10px;background:${on?L:'#474a52'};color:${on?'#0a0c0d':'#fff'};text-align:center;font-size:30px;line-height:60px;font-weight:400`,c,'ui')})});
 const y=892+3*76,k=(x,w,s,bg='#33363d',c='#fff')=>A(x,y,`width:${w}px;height:62px;border-radius:10px;background:${bg};color:${c};text-align:center;font-size:23px;line-height:62px`,s,'ui');
 return h+k(12,96,'123')+k(118,250,'')+k(378,60,'.',hot=='.'?L:'#474a52',hot=='.'?'#0a0c0d':'#fff')+k(448,132,'go','#3478f6')+A(190,1262,'width:212px;height:7px;border-radius:4px;background:#fff','')}
function safari(t){const url='instagram.com',n=Math.floor(cl((t-7.65)/.85)*13),k=pr(t,7.22,.4),fr=(t-7.65)/.85*13-n;
 const y=mix(1158,784,k);let h=T(36,150,34,700,'Favorites');
 for(let i=0;i<8;i++){const x=36+(i%4)*136,yy=196+Math.floor(i/4)*160;h+=sk(x,yy,112,112,'border-radius:26px;background:#22252c')+sk(x+20,yy+124,72,12,'background:#22252c')}
 h+=T(36,570,34,700,'Reading List')+sk(36,608,520,90,'border-radius:20px;background:#1c1f25');
 if(k>0)h+=`<div style="position:absolute;inset:0;transform:translateY(${(1-k)*420}px)">${kb({hot:n>0&&n<=13&&t<8.6&&fr<.7?url[n-1]:''},t)}</div>`;
 const caret=k>.5&&(t*2%1<.6)?'opacity:1':'opacity:0';
 h+=A(20,y,`width:552px;height:72px;border-radius:36px;background:#24272e;border:1.500px solid ${k>.5?'#5b606c':'#33363e'}`,'')+A(52,y+17,`font-size:28px;font-weight:500;line-height:38px;color:${n?'#fff':'#8b8f98'};display:flex;align-items:center`,(n?url.slice(0,n):'Search or enter website')+(n||k>.5?`<span style="display:inline-block;width:3px;height:34px;margin-left:3px;background:${L};${caret}"></span>`:''),'ui');
 return h}
function feed(t){let h=`<svg class="a" style="left:15px;top:98px" width="175" height="52"><path d="${WM}" fill="#fff" fill-rule="evenodd"/></svg>`+A(470,103,'',IC.plus)+A(531,103,'',IC.heart);
 h+=A(24,181,'',person(46,'#2b2e36','#4a4e59'))+sk(84,186,150,15)+sk(84,210,80,12,'background:#22252c');
 const sh=((t*.6)%1)*900-300;
 h+=A(0,246,'width:592px;height:640px;background:#1a1c22;overflow:hidden',`<div class="a" style="left:${sh}px;top:0;width:260px;height:640px;background:linear-gradient(90deg,transparent,#262932,transparent)"></div>`+A(251,275,'',S(90,90,'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 6-5 4 3 3-3 4 4"/>','opacity=".22"')));
 h+=sk(24,912,300,16)+sk(24,942,210,14,'background:#22252c')+sk(24,990,540,14,'background:#22252c');return h}
function profile(t,press){const b=(x,y,w,s,on)=>A(x,y,`width:${w}px;height:48px;border-radius:12px;background:${on?'#3a4049':'#22252b'};font-size:22px;font-weight:650;line-height:47px;text-align:center`,s,'ui');
 let h=A(23,103,'',IC.gear)+sk(206,112,160,20)+A(533,104,'',`<svg width="36" height="36" viewBox="0 0 24 24"><path d="${TH}" fill="#fff"/></svg>`);
 h+=A(38,166,'',person(116,'#2b2e36','#5a5e69'));[['posts',211],['followers',316],['following',457]].forEach(([s,x])=>h+=sk(x,194,44,18)+T(x,230,22,500,s));
 h+=sk(25,292,120,18)+sk(25,326,250,14,'background:#22252c')+sk(25,352,310,14,'background:#22252c')+sk(25,378,180,14,'background:#22252c');
 h+=b(24,426,256,'Edit profile',press)+b(293,426,275,'View archive')+b(24,486,544,'Ad tools');
 h+=A(55,577,'',IC.grid)+A(203,577,'opacity:.6',IC.reel)+A(354,578,'',IC.save)+A(503,578,'',IC.tagd)+A(24,627,'width:96px;height:3px;background:#fff','');
 for(let i=0;i<6;i++)h+=A((i%3)*198,632+Math.floor(i/3)*262,`width:196px;height:260px;background:${['#1b1e25','#20232b','#181a20'][(i*2+(i>2))%3]}`,'');return h}
const SUG=949,SUB=1433;
function edit(t,sc,c,on,press,saving){const vb=mix(1060,1118,c);let h='';
 h+=A(14,10,'width:564px;height:130px;border-radius:24px;background:#22252b','')+A(36,32,'',person(86,'#343842','#6a6e7a'))+sk(148,48,170,20)+T(148,94,21,600,'Change photo',`color:${BL}`);
 h+=A(18,165,'width:556px;height:90px;border-radius:20px;background:#22252b','')+T(44,210,24,500,'Website','color:#6d7078');
 h+=A(18,270,`font-size:18px;font-weight:500;line-height:24px;color:${G}`,'Editing your links is only available on mobile. Visit the<br>Instagram app and edit your profile to change the websites<br>in your bio.','ui');
 h+=`<div class="card" style="left:18px;top:380px;width:556px;height:160px"></div>`+T(44,408,19,500,'Bio',`color:${G}`)+sk(44,436,260,16)+sk(44,466,330,16)+sk(44,496,170,16);
 h+=`<div class="card" style="left:18px;top:570px;width:556px;height:132px"></div>`+T(43,613,24,500,'AI-generated profile')+A(43,628,`font-size:18px;font-weight:500;line-height:24px;color:${G}`,`Add this label if your profile features an AI-<br>generated person. <span style="color:${BL}">Learn more</span>`,'ui')+toggle(489,618,0);
 h+=T(18,755,24,700,'Gender')+`<div class="card" style="left:18px;top:795px;width:556px;height:80px"></div>`+sk(44,826,190,18)+A(510,824,'transform:rotate(90deg)',IC.chev())+T(18,899,18,500,'This won’t be part of your public profile.',`color:${G}`);
 h+=`<div class="card" style="left:18px;top:${SUG}px;width:556px;height:210px"></div>`+A(43,SUG+27,'font-size:24px;font-weight:500;line-height:30px','Show account suggestions on<br>profiles','ui')+A(43,SUG+87,`font-size:18px;font-weight:500;line-height:24px;color:${G}`,'Choose whether people can see similar<br>account suggestions on your profile, and<br>whether your account can be suggested on<br>other profiles.','ui')+toggle(489,SUG+87,on,50*fade(t,20.9,29,.3,.3));
 h+=T(18,1211,24,700,'Profile information')+`<div class="card" style="left:18px;top:1250px;width:556px;height:80px"></div>`+T(44,1290,24,500,'Facebook')+T(433,1290,22,500,'Connect',`color:${G}`)+A(528,1279,'',IC.chev());
 h+=A(0,1366,`width:592px;text-align:center;font-size:18px;font-weight:500;line-height:24px;color:${G}`,`Certain profile info, like your name, bio and links, is visible to<br>everyone. <span style="color:${BL}">See what profile info is visible</span>`,'ui');
 const q=1-on,m=(a,b)=>Math.round(mix(a,b,q));
 let lab='Submit';if(saving)lab=`<svg width="34" height="34" viewBox="-12 -12 24 24" style="margin-top:16px">${[...Array(8)].map((_,i)=>`<rect x="-1" y="-10" width="2" height="5.500" rx="1" fill="#fff" opacity="${.2+.8*(((i/8-t*1.2)%1+1)%1)}" transform="rotate(${i*45})"/>`).join('')}</svg>`;
 h+=A(18,SUB,`width:556px;height:66px;border-radius:14px;background:${press?'#2a37c4':`rgb(${m(24,56)},${m(28,70)},${m(130,247)})`};color:rgba(255,255,255,${mix(.7,1,q)});text-align:center;font-size:22px;font-weight:650;line-height:65px`,lab,'ui');
 return `<div class="a" style="left:0;top:155px;width:592px;height:${vb-155}px;overflow:hidden"><div class="a" style="left:0;top:${-sc}px;width:592px;height:1520px">${h}</div></div>`+A(24,103,'',IC.back)+TC(296,122,25,650,'Edit profile')}
// ---------- camera: [t, scale, focusX, focusY, tilt] ----------
const CX=540,CY=945;
const CAM=[[5.6,.66,296,640,1],[6.7,.66,296,640,1],[7.3,1.26,296,970,0],[8.85,1.32,296,960,0],[9.45,.9,296,860,0],[10.3,1.35,330,1000,0],[12.2,1.45,350,1020,0],[13.0,1.45,350,1020,0],[13.75,1.5,296,420,0],[14.75,1.6,280,440,0],
[15.5,.66,296,640,1],[16.5,.8,296,640,.4],[17.0,.98,296,640,0],[18.1,.98,296,640,0],[18.8,1.55,296,657,0],[20.2,1.62,306,657,0],[20.75,1.82,334,665,0],[21.7,1.82,334,665,0],[22.7,1.55,296,657,0],[23.6,1.5,296,960,0],[24.8,1.6,296,985,0],[26.2,1.6,296,985,0],[26.7,1.75,296,990,0],[27.5,1.75,296,990,0],[28.2,.66,296,640,1],[29,.66,296,640,1]];
function cam(t){let i=0;while(i<CAM.length-2&&t>=CAM[i+1][0])i++;const a=CAM[i],b=CAM[i+1],k=io(cl((t-a[0])/(b[0]-a[0])));return {s:Math.exp(mix(Math.log(a[1]),Math.log(b[1]),k)),x:mix(a[2],b[2],k),y:mix(a[3],b[3],k),tilt:mix(a[4],b[4],k)}}
const SCMAX=552,scrollAt=t=>SCMAX*pr(t,16.75,1.45,io);
// taps: [time, x, y, from x, from y]
const TAPS=[[6.95,240,1194,420,1240],[12.95,517,1096,400,960],[14.45,152,450,300,560],[20.85,519,155+SUG+105-SCMAX,430,800],[24.85,296,155+SUB+33-SCMAX,420,1130]];
const BOX=[[9.5,12.85,472,1066,90,62,'SIGNED IN',L],[13.75,14.6,16,416,272,68,'EDIT PROFILE',L],[18.65,20.45,10,155+SUG-SCMAX-8,572,226,'THIS SETTING',L],[21.15,22.75,478,155+SUG+87-SCMAX-12,82,60,'OFF',P],[23.7,24.75,8,155+SUB-SCMAX-10,576,86,'SUBMIT',L],[26.8,27.75,118,1002,356,84,'SAVED',L]];
function phone(t){const c=cam(t),en=pr(t,5.6,.7),ex=pr(t,28.55,.4,x=>x*x*x);const comp=cl(pr(t,16.75,.7,io));
 let scr;const swap=(a,b,k)=>`<div class="a" style="inset:0;transform:translateX(${-k*180}px);opacity:${1-k*.6}">${a}</div><div class="a" style="inset:0;background:#0f1014;transform:translateX(${(1-k)*592}px)">${b}</div>`;
 const on=1-pr(t,20.9,.28,io),saving=t>24.95&&t<26.45;
 const E=()=>edit(t,scrollAt(t),comp,on,t>24.8&&t<24.95,saving);
 if(t<8.75)scr=safari(t);
 else if(t<13.05){const k=pr(t,8.85,.45);scr=`<div style="opacity:${k}">${feed(t)}</div>`+nav('home',0)+(t<9.4?A(0,90,`width:${592*pr(t,8.75,.5)}px;height:4px;background:linear-gradient(90deg,#7a3cff,#ff2f6e,#ffb400);opacity:${cl((9.4-t)/.15)}`,''):'')}
 else if(t<14.6){const k=pr(t,13.05,.2);scr=`<div style="opacity:${k}">${profile(t,t>14.4)}</div>`+nav('me',0)}
 else if(t<15.05)scr=swap(profile(t,1),E(),pr(t,14.6,.42,io))+nav('home0',0);
 else scr=E()+nav('x',comp);
 if(t>26.4){const k=pr(t,26.4,.35,back);scr+=A(128,1010+30*(1-k),`width:338px;height:68px;border-radius:24px;background:#2d3170;opacity:${cl(k)};font-size:23px;font-weight:500;line-height:67px;padding-left:24px;box-shadow:0 10px 30px #0006`,'Profile saved.','ui')}
 const fl=Math.sin(t*1.3)*7*c.tilt,ry=(-13+Math.sin(t*.9)*4)*c.tilt,rx=(5+Math.cos(t*.8)*2)*c.tilt;
 const X=CX-c.x*c.s,Y=CY-c.y*c.s+fl+(1-en)*500-ex*300,op=cl(en*1.6)*(1-ex);
 const dev=`<div class="a" style="left:-19px;top:-19px;width:630px;height:1318px;border-radius:107px;background:linear-gradient(135deg,#8d9097,#33363c 22%,#1b1d21 50%,#43464d 80%,#a4a7ae);box-shadow:0 60px 120px #000c,0 0 140px #8a5cff33"></div><div class="a" style="left:-14px;top:-14px;width:620px;height:1308px;border-radius:102px;background:#050506"></div><div class="a" style="left:-24px;top:250px;width:6px;height:70px;background:#55585f;border-radius:3px"></div><div class="a" style="left:-24px;top:345px;width:6px;height:110px;background:#55585f;border-radius:3px"></div><div class="a" style="left:610px;top:330px;width:6px;height:160px;background:#55585f;border-radius:3px"></div>
 <div class="a" style="left:0;top:0;width:592px;height:1280px;border-radius:88px;overflow:hidden;background:#0f1014">${scr}${status()}<div class="a" style="inset:0;background:linear-gradient(115deg,#ffffff12,transparent 32%);opacity:${c.tilt}"></div></div>`;
 let ov='';const sx=x=>CX+(x-c.x)*c.s,sy=y=>CY+(y-c.y)*c.s;
 // spotlight on the toggle moment
 const sp=fade(t,20.4,22.5,.4,.4);if(sp>0){const x=sx(519),y=sy(155+SUG+105-SCMAX);ov+=`<div class="a" style="inset:0;opacity:${sp*.62};background:radial-gradient(circle at ${x}px ${y}px,transparent 120px,#050607 420px)"></div>`;
  for(const d of [0,.16]){const q=cl((t-20.95-d)/.8);if(q>0&&q<1)ov+=A(x-60-q*170,y-60-q*170,`width:${120+q*340}px;height:${120+q*340}px;border-radius:50%;border:4px solid ${P};opacity:${1-q}`,'')}}
 for(const [a,b,x,y,w,h,l,col] of BOX){const o=fade(t,a,b,.2,.18);if(o<=0)continue;const k=pr(t,a,.35),g=(1-k)*26;const L0=sx(x)-g,T0=sy(y)-g,W=w*c.s+2*g,H=h*c.s+2*g;
  ov+=A(L0,T0,`width:${W}px;height:${H}px;border:5px solid ${col};opacity:${o}`,'')+A(l=='SIGNED IN'||l=='OFF'?L0+W-(l.length*26+22):L0,T0-52,`opacity:${o};clip-path:inset(0 ${(1-pr(t,a+.1,.3))*100}% 0 0)`,tag(l,col,34))}
 for(const [tt,x,y,x0,y0] of TAPS){const m=pr(t,tt-.6,.55,io),o=fade(t,tt-.6,tt+.45,.2,.25);if(o<=0)continue;const px=sx(mix(x0,x,m)),py=sy(mix(y0,y,m)),d=1-.24*Math.max(0,1-Math.abs(t-tt)/.13);
  for(const dl of [0,.12]){const q=cl((t-tt-dl)/.5);if(q>0&&q<1){const r=44+q*90;ov+=A(px-r,py-r,`width:${2*r}px;height:${2*r}px;border-radius:50%;border:5px solid ${L};opacity:${(1-q)}`,'')}}
  ov+=A(px-40,py-40,`width:80px;height:80px;border-radius:50%;background:#ffffff66;border:4px solid #fff;box-shadow:0 6px 24px #000a;transform:scale(${d});opacity:${o}`,'')}
 // success check
 const ck=pr(t,27.75,.5,back),co=cl((28.8-t)/.2);if(t>27.75)ov+=A(CX-110,CY-110,`width:220px;height:220px;border-radius:50%;background:${L};transform:scale(${ck});opacity:${co};box-shadow:0 0 90px #d6fb4666`,`<svg width="220" height="220" viewBox="0 0 24 24" fill="none" stroke="#0a0c0d" stroke-width="2.600" stroke-linecap="square"><path d="m7 12.500 3.500 3.500L17 8.800" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-pr(t,27.9,.35)}"/></svg>`);
 return `<div class="a" style="left:0;top:490px;width:1080px;height:910px;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 22px,#000 880px,transparent)"><div class="a" style="left:0;top:-490px;width:1080px;height:1920px"><div class="a" style="inset:0;perspective:2400px;perspective-origin:540px 945px;opacity:${op}"><div class="a" style="left:0;top:0;width:592px;height:1280px;transform-origin:0 0;transform:translate(${X}px,${Y}px) scale(${c.s}) translate(296px,640px) rotateX(${rx}deg) rotateY(${ry}deg) translate(-296px,-640px)">${dev}</div></div>${ov}</div></div>`}
// ---------- steps ----------
const ST=[[5.6,10.85,'OPEN IN SAFARI'],[10.85,15.55,'EDIT PROFILE'],[15.55,22.95,'TURN IT OFF'],[22.95,28.9,'TAP SUBMIT']];
const CAP=[[5.6,7.35,'Open Safari.'],[7.35,9.0,'Go to instagram.com.'],[9.0,10.85,'Log in to your account.'],[10.85,13.4,'Go to your profile.'],[13.4,15.55,'Tap Edit profile.'],[15.55,18.2,'Scroll down.'],[18.2,20.1,'Show account suggestions','ON',L],[20.1,20.95,'Turn it off.','ON',L],[20.95,22.95,'Turn it off.','OFF',P],[22.95,26.2,'Tap Submit.'],[26.2,28.9,'Profile saved.','DONE',L]];
function title(n,s,t,a,b){const k=pr(t,a,.4),o=fade(t,a,b,.18,.12),fs=fit(`0${n} / ${s}`,928,112);return A(76,318+(112-fs)/2+(1-k)*24,`font-size:${fs}px;opacity:${o}`,n?`0${n} <span style="color:${L};display:inline-block;transform:translateY(${(1-k)*-40}px)">/</span> ${s}`:s,'an')}
function steps(t){let h=header(t)+phone(t);const br=pr(t,5.8,.5);
 h+=A(994,482,`width:${58*br}px;height:58px;border-top:8px solid ${P};border-right:8px solid ${P};margin-left:${58*(1-br)}px`,'')+A(28,1358,`width:${58*br}px;height:50px;border-bottom:8px solid ${L};border-left:8px solid ${L}`,'');
 ST.forEach(([a,b,s],i)=>{if(t>=a&&t<b)h+=title(i+1,s,t,a,b)});
 CAP.forEach(([a,b,s,g,c],i)=>{if(t>=a&&t<b){const same=i&&CAP[i-1][2]==s,k=same?1:pr(t,a,.3),nx=CAP[i+1]&&CAP[i+1][2]==s;h+=A(76,1428+(1-k)*16,`font-size:60px;font-weight:600;letter-spacing:-.015em;opacity:${k*(nx?1:cl((b-t)/.12))};white-space:nowrap`,s);if(g)h+=A(700,1436,`width:304px;display:flex;justify-content:flex-end;opacity:${same||cl((t-a)/.2)};transform-origin:100% 50%;transform:scale(${1+.25*(1-pr(t,a,.3))})`,tag(g,c,38))}});
 h+=A(76,1530,`width:928px;height:3px;background:${C}`,'');const cur=ST.findIndex(s=>t<s[1]),q=cur<0?3:cur;
 h+=A(76,1558,'font-size:28px;letter-spacing:.14em',`STEP 0${q+1} / 04`,'mo');
 ST.forEach(([a,b],i)=>h+=A(368+i*162,1562,`width:150px;height:22px;border:3px solid ${i<=q?L:C}`,`<div style="height:100%;width:${cl((t-a)/(b-a-.2))*100}%;background:${L}"></div>`));return h}
// ---------- intro ----------
function intro(t){const o=cl((5.62-t)/.18),z=1+.025*t/5.6;let h=centerHead(t);const f1=fit('STOP BEING',940),f2=fit('SUGGESTED',940);
 h+=A(70,262,`font-size:${f1}px`,'STOP BEING','an')+A(70,262+f1*1.03,`font-size:${f2}px`,'SUGGESTED','an');
 const cx=540,cy=1165,cut=pr(t,4.3,.5,io),N=[[-400,-95],[-425,85],[-235,150],[235,150],[425,85],[400,-95]];let ln='';
 N.forEach(([x,y],i)=>{const k=pr(t+.45,.25+i*.12,.6,io),kk=k*(1-cl(cut*1.25-i*.05));ln+=`<line x1="${cx}" y1="${cy}" x2="${cx+x}" y2="${cy+y}" stroke="#4b4660" stroke-width="3" stroke-dasharray="3 12"/><line x1="${cx}" y1="${cy}" x2="${cx+x*kk}" y2="${cy+y*kk}" stroke="${P}" stroke-width="5"/>`});
 h+=`<svg class="a" width="1080" height="1920" style="left:0;top:0">${ln}</svg>`;
 N.forEach(([x,y],i)=>{const ap=pr(t+.45,.1+i*.08,.5,back),ph=(t*.75+i*.37)%1;
  if(t>.9){const e=io(ph),a=Math.sin(ph*Math.PI)*(1-cut);h+=A(cx+x*e-24,cy+y*e-24,`opacity:${cl(a*2)}`,person(48,L,'#0a0c0d'))}
  h+=A(cx+x-54,cy+y-54,`transform:scale(${ap});opacity:${mix(1,.4,cut)}`,person(108,'#241d38',P,P))});
 const p=pr(t+.2,0,.6,back),beat=Math.max(0,Math.sin(t*4.7))*.03;
 for(const d of [0,.5]){const q=(t*.8+d)%1;h+=A(cx-105-q*90,cy-105-q*90,`width:${210+q*180}px;height:${210+q*180}px;border-radius:${56+q*50}px;border:4px solid ${P};opacity:${(1-q)*.6*(1-cut)}`,'')}
 h+=A(cx-105,cy-105,`transform:scale(${mix(.55,1,p)+beat}) rotate(${(1-p)*-25}deg);filter:drop-shadow(0 0 50px #b388ff55)`,ig(210,pr(t+.35,0,.8,io)));
 const lg=(x,c,s)=>A(x,1412,'font-size:28px;letter-spacing:.09em;display:flex;align-items:center;gap:16px',`<div style="width:26px;height:26px;background:${c}"></div>${s}`,'mo');
 h+=lg(90,L,'YOUR PROFILE')+lg(662,P,'PEOPLE YOU KNOW')+A(90,1478,`width:900px;height:3px;background:${C}`,'')+A(0,1512,'width:1080px;text-align:center;font-size:44px;letter-spacing:.24em',t<3.85?'INSTAGRAM TUTORIAL':'HERE’S HOW TO LIMIT IT','an');
 return `<div class="a" style="inset:0;opacity:${o};transform:scale(${z})">${h}</div>`}
// ---------- good to know ----------
function note(t){const a=28.9,o=fade(t,a,35.65,.2,.2);let h=header(t)+title(0,'GOOD TO KNOW',t,a,35.7);
 const panel=(y,at,col,ttl,tg,inner)=>{const k=y>900?.32*pr(t,29.35,.5)+.68*pr(t,at,.5):pr(t,at,.5);return `<div class="a" style="left:46px;top:${y+(1-k)*60}px;width:988px;height:430px;border:3px solid ${C};opacity:${k};background:#0e1012">${A(30,30,'font-size:46px;font-weight:600;letter-spacing:-.01em;white-space:nowrap',ttl)}<div class="a" style="right:26px;top:32px;clip-path:inset(0 0 0 ${(1-pr(t,at+.45,.35))*100}%)">${tag(tg,col,32)}</div>${inner}</div>`+A(976,y-16,`width:72px;height:60px;border-top:8px solid ${col};border-right:8px solid ${col};opacity:${k}`,'')};
 let s='';const gone=pr(t,31.2,.5,io);
 for(let i=0;i<4;i++){const me=i==1,x=48+i*228,k=pr(t,29.35+i*.08,.4,back);s+=`<div class="a" style="left:${x}px;top:138px;width:206px;height:254px;border:2px ${me&&gone>.5?'dashed #56595f':'solid #2c2f36'};background:${me&&gone>.5?'transparent':'#16181d'};border-radius:20px;transform:scale(${k})">${A(48,30,`transform:scale(${me?1-gone:1});opacity:${me?1-gone:1}`,person(106,me?L:'#2b2e36',me?'#0a0c0d':'#5a5e69'))}<div style="opacity:${me?1-gone:1}">${me?A(0,154,`width:202px;text-align:center;font-size:26px;letter-spacing:.08em;color:${L}`,'YOU','mo'):sk(51,162,100,16)}${A(28,200,`width:146px;height:32px;border-radius:9px;background:#2b2e36`,'')}</div></div>`}
 h+=panel(500,29.05,L,'Suggestions on other profiles','LIMITED',s);
 let r='';[['Explore',IC.search],['Reels',IC.reel],['Feed',IC.home(0)]].forEach(([n,ic],i)=>{const k=pr(t,29.6+i*.12,.4,back),b=pr(t,33.5+i*.15,.4,back);r+=`<div class="a" style="left:${48+i*304}px;top:138px;width:280px;height:254px;border:2px solid #2c2f36;background:#16181d;border-radius:20px;transform:scale(${k})">${A(86,42,'',`<div style="transform:scale(2.900);transform-origin:0 0">${ic}</div>`)}${A(0,180,'width:276px;text-align:center;font-size:36px;font-weight:600',n)}<div class="a" style="right:18px;top:18px;transform:scale(${b})">${person(62,L,'#0a0c0d')}</div></div>`});
 h+=panel(972,32.5,P,'Other places on Instagram','STILL POSSIBLE',r);
 const k=pr(t,32.6,.4),c1=1-pr(t,32.4,.2);h+=A(76,1438,`font-size:54px;font-weight:600;letter-spacing:-.015em;opacity:${pr(t,29.3,.3)*c1};white-space:nowrap`,'Fewer profile-based suggestions.')+A(76,1438+(1-k)*16,`font-size:54px;font-weight:600;letter-spacing:-.015em;opacity:${k};white-space:nowrap`,'Not a full opt-out.')+A(76,1530,`width:${928*pr(t,29,.7)}px;height:3px;background:${C}`,'');
 return `<div class="a" style="inset:0;opacity:${o}">${h}</div>`}
// ---------- outro ----------
function outro(t){let h='';const a=cl((t-35.6)/.2)*cl((38.45-t)/.2);
 if(a>0){let s=centerHead(t,pr(t,35.6,.5));const f=fit('SUBSCRIBE',900);const k=pr(t,35.6,.4);
  s+=A(0,300+(1-k)*30,'width:1080px;text-align:center;font-size:190px','LIKE <span style="color:'+L+'">+</span>','an')+A(90,510+(1-k)*30,`font-size:${f}px`,'SUBSCRIBE','an');
  const lt=36.1,lk=pr(t,lt,.45,back),press=1-.2*Math.max(0,1-Math.abs(t-lt)/.12),hx=540,hy=1050;
  for(let i=0;i<12;i++){const q=cl((t-lt)/.65);if(q>0&&q<1){const r=130+out(q)*120,an=i*Math.PI/6;s+=A(hx+Math.cos(an)*r-9,hy+Math.sin(an)*r-9,`width:18px;height:18px;border-radius:50%;background:${i%2?L:P};transform:scale(${1-q})`,'')}}
  s+=A(hx-120,hy-120,`transform:scale(${press*(t>lt?.8+.2*lk:1)})`,`<svg width="240" height="240" viewBox="0 0 24 24"><path d="M12 21C5 15.500 2 12.500 2 8.500A5.400 5.400 0 0 1 12 6a5.400 5.400 0 0 1 10 2.500C22 12.500 19 15.500 12 21Z" fill="${t>lt?P:'none'}" stroke="${t>lt?P:C}" stroke-width="1.300" stroke-linejoin="round"/></svg>`);
  const st=36.85,sb=t>st,pz=1-.07*Math.max(0,1-Math.abs(t-st)/.13);
  s+=A(230,1270,`width:620px;height:150px;transform:scale(${pz});background:${sb?'transparent':L};border:6px solid ${L};color:${sb?L:'#0a0c0d'};display:flex;align-items:center;justify-content:center;gap:28px;font-size:76px;letter-spacing:.03em`,sb?`SUBSCRIBED <svg width="66" height="66" viewBox="0 0 24 24" fill="none" stroke="${L}" stroke-width="3.500"><path d="m4 12.500 5.500 5.500L20 6.500" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1-pr(t,st+.05,.35)}"/></svg>`:'SUBSCRIBE','an');
  for(const [tt,x,y,x0,y0] of [[lt,hx+10,hy+10,760,1230],[st,700,1350,hx+10,hy+10]]){const m=pr(t,tt-.45,.4,io),o=tt==lt?fade(t,tt-.4,st-.42,.15,.02):fade(t,st-.44,st+.4,.02,.2);if(o>0)s+=A(mix(x0,x,m)-40,mix(y0,y,m)-40,`width:80px;height:80px;border-radius:50%;background:#ffffff77;border:4px solid #fff;opacity:${o};transform:scale(${1-.24*Math.max(0,1-Math.abs(t-tt)/.13)})`,'')}
  h+=`<div class="a" style="inset:0;opacity:${a}">${s}</div>`}
 if(t>38.35){const b=38.45,f=fit('POLYMATH LAB',900),f2=fit('TUTS',900,f*1);const k=pr(t,b+.35,.45),x=pr(t,b+.7,.5);
  h+=A(270,300,`filter:drop-shadow(0 0 70px #d6fb4630)`,logo(540,i=>cl(pr(t,b+i*.06,.55,back),0,1.2)*(1-.08*pr(t,b+1,.3)+.08*pr(t,b+1,.3)*Math.sin(t*5+i*1.25))))
  +A(90,900+(1-k)*40,`font-size:${f}px;opacity:${k}`,'POLYMATH LAB','an')
  +A(90,900+f*1.12+(1-x)*20,`width:900px;border:9px solid ${P};text-align:center;font-size:150px;padding:18px 0 22px;letter-spacing:.06em;opacity:${x}`,'TUTS','an')
  +A(0,900+f*1.12+260,`width:1080px;text-align:center;font-size:54px;letter-spacing:.16em;color:${L};opacity:${pr(t,b+1,.4)}`,'TUTORIALS IN 60 SECONDS','an')}
 return h}
const GR=`<div class="a" style="inset:0;background:radial-gradient(circle at 50% 58%,#221a3f 0,#0a0c0d00 52%)"></div>`;
window.render=t=>{document.getElementById('r').innerHTML=GR+(t<5.6?intro(t):t<28.9?steps(t):t<35.6?note(t):outro(t))};
window.ready=Promise.all(['100px Anton','600 20px Fig','700 20px Mono','500 20px Inter','700 20px Inter'].map(f=>document.fonts.load(f))).then(()=>1);
