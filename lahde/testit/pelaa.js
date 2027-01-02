// Plays one edition through automatically and logs every stage, the ending and any page errors.
// Usage: node testit/pelaa.js OUTDIR web|nat TAG WHO   (WHO: a login name such as Vilho, "hm" for the plane gate, sec:sail|sec:tieto|sec:vpk|sec:irl,
//   or kosto:NAME for the easter egg, which the script unlocks first). PLAYED=std,sail,... pre-fills the saved progress.
// WHO joulu:NAME (date set to Christmas Eve), uusi:NAME (New Year's Eve), talvi:NAME (winter edition, 15.1.2027) or vasta:NAME (all trophies pre-filled). TROPHIES=all|id,id pre-fills trophies, NOW=ISO date fakes the clock.
// PAGE=en plays the English page en.html (language choice saved as 'en'; KIELI=enth for Thai subtitles).
// HANG=window.setFullScreen makes that native call never answer, to check the prank still goes on.
// Needs playwright (preinstalled in Claude cloud sessions). "nat" fakes the desktop API and also prints the ending sequence.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const [,,OUT,MODE,ED,VIC]=process.argv; // MODE web|nat, ED tag, VIC name or hm
const root=path.join(__dirname,'..','app','resources');
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.woff2')?'font/woff2':'image/png'});r.end(d)})}).listen(0);
const PLAYED=VIC.startsWith('kosto:')?'std,sail,tieto,vpk,irl,hm':(process.env.PLAYED||'');
const TRALL=['keksi','jahti','pako','kala','rengas','ayskari','visa','kala2','wiki','sireeni','tyhja','letku','lammas','patsas','pata','labra','kone','anteeksi','joukkue','tarrat','pidatys','pukki','kiltti','paketti'];
const TR=VIC.startsWith('vasta:')?TRALL:(process.env.TROPHIES==='all'?TRALL:(process.env.TROPHIES||'').split(',').filter(Boolean));
const EN=process.env.PAGE==='en',KIELI=process.env.KIELI||'en';
const tpre=JSON.stringify(Object.fromEntries(TR.map(t=>[t,1])));
const pre=JSON.stringify(Object.fromEntries(PLAYED.split(',').filter(Boolean).map(e=>[e,1])));
const stub=`window.NL_OS='Windows';window.__calls=[];window.__store={'turboclean-progress':'${pre}','turboclean-pokaalit':'${tpre}'${EN?`,'turboclean-kieli':'${KIELI}'`:''}};const L=(n,a)=>{__calls.push(n+' '+JSON.stringify(a||[]));};
let fsOn=false;const HANG='${process.env.HANG||''}';const mk=n=>(...a)=>{L(n,a);if(n===HANG)return new Promise(()=>{});if(n==='window.setFullScreen')fsOn=true;if(n==='window.exitFullScreen')fsOn=false;return Promise.resolve(n==='window.isFullScreen'?fsOn:n==='window.getPosition'?{x:200,y:100}:n==='window.getSize'?{width:680,height:620}:n==='os.showMessageBox'?(a[2]==='YES_NO'?'NO':a[2]==='ABORT_RETRY_IGNORE'?'RETRY':'OK'):undefined)};
const ns=(p,names)=>Object.fromEntries(names.map(x=>[x,mk(p+'.'+x)]));
window.Neutralino={init:()=>L('init'),events:{on:(e,f)=>{L('events.on',[e]);if(e==='ready')setTimeout(f,10);return Promise.resolve()}},
 window:ns('window',['show','hide','focus','move','center','setSize','getSize','getPosition','setAlwaysOnTop','setFullScreen','exitFullScreen','isFullScreen','setDraggableRegion']),
 os:ns('os',['showMessageBox','showNotification']),app:ns('app',['exit','killProcess']),
 storage:{getData:k=>{L('storage.getData',[k]);return k in __store?Promise.resolve(__store[k]):Promise.reject({code:'NE_ST_NOSTKEX'})},setData:(k,v)=>{L('storage.setData',[k,v]);__store[k]=v;return Promise.resolve()}}};`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:process.env.CALM?'reduce':'no-preference'});
p.setDefaultTimeout(3000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>['error','warning'].includes(m.type())&&errs.push(m.text()));
await p.route('**/ilmoitustaulu.json',r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({viestit:[{pvm:'15.12.2026',teksti:'Testiviesti ilmoitustaululta.'}]})}));
await p.route('**/js/neutralino.js',r=>r.fulfill({contentType:'text/javascript',body:MODE==='nat'?stub:'//'}));
await p.addInitScript(([m,pre,tpre,now,k])=>{window.__fast=1;if(now)window.__now=now;if(m==='web'){if(k)localStorage.setItem('turboclean-kieli',k);localStorage.setItem('turboclean-progress',pre);localStorage.setItem('turboclean-pokaalit',tpre)}},[MODE,pre,tpre,process.env.NOW||(VIC.startsWith('joulu:')?'2026-12-24T18:00':VIC.startsWith('uusi:')?'2026-12-31T20:00':VIC.startsWith('talvi:')?'2027-01-15T12:00':''),EN?KIELI:'']);
await p.goto(`http://localhost:${srv.address().port}/${EN?'en.html':''}`);await p.waitForTimeout(700);
await p.screenshot({path:`${OUT}/${ED}-${MODE}-login.png`});
const ANS=EN?{sail:'Sailing boat',tieto:'Yes',vpk:'112',irl:'Dublin'}:{sail:'Purjevene',tieto:'On',vpk:'112',irl:'Dublin'};const IDX={sail:0,tieto:1,vpk:2,irl:3};
if(VIC.startsWith('sec:')){const e=VIC.slice(4);await p.click(`#lgin [data-s="${IDX[e]}"]`);await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/${ED}-${MODE}-gate.png`});await p.click(`#sga button[data-a="${ANS[e]}"]`);await p.waitForTimeout(1700)}
else if(VIC.startsWith('kosto:')){await p.click('#kbt');await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/${ED}-${MODE}-gate.png`});await p.click(`#sga button[data-a="${VIC.slice(6)}"]`)}
else if(/^(joulu|vasta|uusi|talvi):/.test(VIC)){await p.click({joulu:'#jbt',vasta:'#vbt',uusi:'#ubt',talvi:'#fbt'}[VIC.split(':')[0]]);await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/${ED}-${MODE}-gate.png`});await p.click(`#sga button[data-a="${VIC.split(':')[1]}"]`)}
else if(VIC==='hm'){await p.click('#lgin [data-s="4"]');for(let i=0;i<7;i++){await p.waitForTimeout(150);if(i===2)await p.screenshot({path:`${OUT}/${ED}-${MODE}-gate.png`});await p.click('#gy')}
  await p.waitForTimeout(200);await p.fill('#pw','kalja');await p.click('#gy');await p.fill('#pw','olut');await p.press('#pw','Enter');await p.waitForTimeout(200);
  await p.screenshot({path:`${OUT}/${ED}-${MODE}-pw.png`});console.log('hint:',await p.textContent('#hint'));await p.fill('#pw',EN?'Nerve poison':'Hermomyrkky');await p.press('#pw','Enter')}
else{await p.click(`#lgin [data-n=${VIC}]`)}
if(MODE==='nat')await p.setViewportSize({width:1280,height:800});
const seen=new Set();let n=0;const t0=Date.now();
while(Date.now()-t0<500000){
  await p.waitForTimeout(200);
  const st=await p.evaluate(()=>{const v=s=>{const e=document.querySelector(s);return !!e&&e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden'};const d=s=>getComputedStyle(document.querySelector(s)).display!=='none';
   return {t:document.querySelector('#wt').textContent,os:d('#os'),cr:d('#crash'),rev:(document.querySelector('#fin').innerText||'').match(/typerä|pretty silly/),fin1:(document.querySelector('#fin').innerText||'').match(/resetoitu|been reset/),fix:d('#fix'),go1:v('#go1'),nx:v('#nx')&&!document.querySelector('#nx').disabled,drink:v('.drink'),ag:v('#ag'),vf:v('#vf')&&!document.querySelector('#vf').disabled,ok:d('#dlg'),ty:v('#ty')&&!document.querySelector('#ty').disabled,ch:v('#ch button:not([disabled])'),vac:v('#vac'),blow:v('#blow')&&!document.querySelector('#blow').disabled,ds:d('#destruct'),dead:d('#dead'),ck:d('#cracks'),al:d('#alarm'),gl:document.body.classList.contains('glitch'),fly:d('#fly'),pop:document.querySelectorAll('.pop').length>4,spl:d('#splash'),rsm:d('#rsm'),kfx:d('#kfx'),atk:v('.atk:not([disabled])'),opt:v('.opt:not([disabled])'),bob:v('#bob'),bsod:d('#bsod'),rise:d('#rise'),qa:v('#qa button:not([disabled])'),op:v('#lbo')&&!document.querySelector('#lbo').disabled,run:v('#run')&&!document.querySelector('#run').disabled,sp:v('#sp'),q:(document.querySelector('#qq')||{}).textContent||''}});
  const k=st.t+(st.os?'|os':'')+(st.rev?'|rev':'')+(st.fin1?'|reset':'')+(st.ok?'|dlg':'')+(st.fly?'|fly':'')+(st.pop?'|pop':'')+(st.cr?'|crash':'')+(st.ds?'|destruct':'')+(st.dead?'|dead':'')+(st.ck?'|cracks':'')+(st.al?'|alarm':'')+(st.gl?'|glitch':'')+(st.spl?'|splash':'')+(st.rsm?'|ransom':'')+(st.kfx?'|kfx':'')+(st.bsod?'|bsod':'')+(st.rise?'|rise':'')+(st.q?'|'+st.q.slice(0,4):'');
  if(!seen.has(k)){seen.add(k);await p.screenshot({path:`${OUT}/${ED}-${MODE}-${String(n++).padStart(2,'0')}.png`});console.log(n-1,k)}
  if(st.rev)break;
  try{
  if(st.go1)await p.click('#go1');
  else if(st.atk)await p.click('.atk:not([disabled]) >> nth=0');
  else if(st.opt)await p.click('.opt:not([disabled]) >> nth=0');
  else if(st.bob)await p.click('#bob',{force:true});
  else if(st.qa)await p.click('#qa button >> nth=0');
  else if(st.op)await p.click('#lbo');
  else if(st.run)await p.click('#run');
  else if(st.sp)await p.click('#sp');
  else if(st.ag&&!(await p.isChecked('#ag'))){await p.evaluate(()=>{const e=document.querySelector('#eula');e.scrollTop=1e5;e.dispatchEvent(new Event('scroll'))});await p.click('#ag')}
  else if(st.nx)await p.click('#nx');
  else if(st.drink){await p.click('.drink[data-i="0"]');await p.waitForTimeout(900);await p.click('.drink[data-i="6"]');await p.waitForTimeout(900)}
  else if(st.vf){await p.click('.tile >> nth=0');await p.click('#vf')}
  else if(st.ok)await p.click('#ok');
  else if(st.fix){const r=await p.evaluate(()=>{const b=document.querySelector('#fix').getBoundingClientRect(),y=getComputedStyle(document.querySelector('#fix')).getPropertyValue('--x');return [b.left+b.width/2,b.top+b.height/2,innerWidth,innerHeight]});
     const wt=await p.evaluate(()=>document.querySelector('#wt').textContent);if(/Verkko|Network/.test(wt)){await p.mouse.move(r[0],r[1]);await p.waitForTimeout(1300);await p.mouse.click(r[0],r[1])}else{const ax=/^(Ohjaamo|Cockpit)$/.test(wt)?'y':'x';await p.mouse.click(ax==='x'?r[2]-r[0]+3:r[0],ax==='y'?r[3]-r[1]:r[1])}}
  else if(st.ty)await p.type('#ty','hello there friend how are you',{delay:5});
  else if(st.ch)await p.click('#ch button:not([disabled]) >> nth=0');
  else if(st.vac)await p.click('#vac');
  else if(st.blow){const bb=await p.locator('#blow').boundingBox();await p.mouse.move(bb.x+20,bb.y+10);await p.mouse.down();await p.waitForTimeout(1500);await p.mouse.up();await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/${ED}-${MODE}-blowpause.png`});await p.mouse.down();await p.waitForTimeout(3500);await p.mouse.up()}
  }catch(e){}
}
await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/${ED}-${MODE}-reveal.png`});const tEnd=Date.now();
await p.waitForTimeout(1600);if(MODE==='nat'){const calls=await p.evaluate(()=>__calls);console.log('ENDSEQ',calls.filter(c=>/window.hide|window.show|app.exit|app.killProcess|window.setAlwaysOnTop/.test(c)).slice(-6).join(' > '));console.log(calls.filter(c=>!/getPosition|window.move|getSize|setSize/.test(c)).map(c=>c.slice(0,110)).join('\n'));console.log('moves:',calls.filter(c=>c.startsWith('window.move')).length,'setSize:',calls.filter(c=>c.startsWith('window.setSize')).length)}
console.log('final text:',(await p.evaluate(()=>document.querySelector('#fin').innerText)).replace(/\n+/g,' | ').slice(0,400));
console.log('progress',await p.evaluate(()=>window.__store?window.__store['turboclean-progress']:localStorage.getItem('turboclean-progress')));
console.log('trophies',await p.evaluate(()=>window.__store?window.__store['turboclean-pokaalit']:localStorage.getItem('turboclean-pokaalit')));
console.log('errors',errs);await b.close();srv.close()})();
