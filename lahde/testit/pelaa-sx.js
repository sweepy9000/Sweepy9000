// Plays one shared extra (lahde/yhteiset/sx.js) through on the desktop app or Sweepy Pocket and prints trophies, progress and page errors.
// Usage: node lahde/testit/pelaa-sx.js pc|phone FEATURE [ISO date]   FEATURE: osa3|bile|kortit|duel|passi|oma|peli|pet|juhla:0..3
// PAGE=en plays the desktop app's English page. Serves the repo itself. SHOTS=dir for screenshots, TRO='{...}' pre-fills trophies, PET='{...}' the phone pet, HASH='#oma=...' opens a link.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [,,HOST,FEAT,NOWD]=process.argv;const OUT=process.env.SHOTS||require('os').tmpdir()+'/sx-shots';fs.mkdirSync(OUT,{recursive:true});
const root=path.join(__dirname,'..','..');
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.json')?'application/json':'text/javascript'});r.end(d)})}).listen(0);
(async()=>{const b=await chromium.launch();
const ctx=HOST==='phone'?await b.newContext({...devices['iPhone 13']}):await b.newContext({viewport:{width:1280,height:800}});
const p=await ctx.newPage();p.setDefaultTimeout(4000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.addInitScript(([now,tro,pet])=>{if(pet&&!sessionStorage.getItem('pp')){sessionStorage.setItem('pp',1);localStorage.setItem('sweepy-pocket-lemmikki',pet)}window.__fast=1;if(now)window.__now=now;if(tro){localStorage.setItem('turboclean-pokaalit',tro);localStorage.setItem('sweepy-pocket-pokaalit',tro)}},[NOWD||'',process.env.TRO||'',process.env.PET||'']);
const port=srv.address().port;const url=HOST==='phone'?`http://localhost:${port}/puhelin/`:`http://localhost:${port}/lahde/app/resources/`+(process.env.PAGE==='en'?'en.html':'');
if(process.env.PAGE==='en')await p.addInitScript(()=>localStorage.setItem('turboclean-kieli','en'));
await p.goto(url+(process.env.HASH||''));await p.waitForTimeout(900);
if(HOST==='phone'){const v=await p.$('#veil');if(v&&await v.isVisible())await v.click().catch(()=>{});await p.waitForTimeout(300)}
const tile={bile:'#sx-bile',kortit:'#sx-kortit',duel:'#sx-kortit',passi:'#sx-passi',oma:'#sx-oma',peli:'#sx-peli',osa3:'#obt',pet:'#pet'}[FEAT.split(':')[0]]||'#sx-juhla';
await p.screenshot({path:`${OUT}/${HOST}-${FEAT}-login.png`,fullPage:false});
await p.locator(tile).scrollIntoViewIfNeeded();await p.click(tile);await p.waitForTimeout(400);
const vis=s=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.offsetParent!==null&&!e.disabled},s);
if(FEAT.startsWith('juhla:')){await p.click(`[data-j="${FEAT.split(':')[1]}"]`);await p.waitForTimeout(300)}
if(FEAT==='duel'){await p.click('#sxd')}
if(FEAT==='pet'){if(await vis('#pf')){await p.screenshot({path:`${OUT}/${HOST}-pet-mess.png`});for(const b of await p.$$('#pf .sxtg'))await b.click({force:true});await p.waitForTimeout(1600)}
  for(const a of ['lataa','ruoki','leiki','opeta','temppu','opeta']){await p.click(`.petact [data-a="${a}"]`);await p.waitForTimeout(a==='opeta'?1800:300);console.log(a,'->',await p.textContent('#pn'))}
  await p.screenshot({path:`${OUT}/${HOST}-pet.png`});console.log('pet',await p.evaluate(()=>localStorage.getItem('sweepy-pocket-lemmikki')))}
if(FEAT==='passi'){console.log('code',(await p.inputValue('#sxcode')).slice(0,40));const c=await p.inputValue('#sxcode');await p.fill('#sxin',c);await p.click('#sxim');console.log(await p.textContent('#sxm'))}
if(FEAT==='oma'){await p.fill('#sxw','Toivo');await p.fill('#sxf','Anton');await p.click('#sxs button[data-k="perm"]');await p.click('#sxs button[data-k="call"]');await p.click('#sxs button[data-k="crack"]');await p.fill('#sxc','<b>moi</b>');await p.click('#sxn');console.log('link',await p.inputValue('#sxl'))}
if(FEAT==='peli'){await p.click('.sxlv [data-l="0"]');await p.waitForTimeout(500);await p.keyboard.down('ArrowRight');for(let i=0;i<20;i++){await p.keyboard.press('Space');await p.waitForTimeout(250)}await p.keyboard.up('ArrowRight');
  console.log('pos',await p.evaluate(()=>JSON.stringify({x:__SX._game().p.x,y:__SX._game().p.y})));await p.screenshot({path:`${OUT}/${HOST}-peli-game.png`});await p.evaluate(()=>__SX._game().finish());await p.waitForTimeout(2500)}
let n=0,last='';const t0=Date.now();
while(Date.now()-t0<150000&&!['passi','oma','peli','kortit','pet'].includes(FEAT)){
  await p.waitForTimeout(120);
  const st=await p.evaluate(()=>{const r=document.querySelector('#sx');if(!r||r.style.display!=='flex')return null;const h=r.querySelector('h2,h3');return (r.querySelector('.sxh b').textContent+' | '+(h?h.textContent:''))});
  if(st===null){console.log('closed');break}
  if(FEAT==='duel'&&n>2&&st.startsWith('Keräilykortit |')){console.log('back to cards');break}
  if(FEAT==='pet'&&n>0&&Date.now()-t0>4000)break;
  if(st!==last){last=st;console.log(n,st);await p.screenshot({path:`${OUT}/${HOST}-${FEAT.replace(':','')}-${String(n++).padStart(2,'0')}.png`})}
  try{
   if(await vis('#sx .sxcand button.lit')){for(const b of await p.$$('#sx .sxcand button.lit'))await b.click({force:true}).catch(()=>{});continue}
   if(await vis('#sx .sxtg')){await p.click('#sx .sxtg >> nth=0',{force:true,timeout:500}).catch(()=>{});continue}
   if(await vis('#sx .sxegg button:not([disabled])')){await p.click('#sx .sxegg button:not([disabled]) >> nth=0');continue}
   if(await vis('#sxing')&&await p.evaluate(()=>document.querySelectorAll('#sxing .on').length<4)){for(const i of [0,1,2,5])await p.click(`#sxing [data-i="${i}"]`);continue}
   if(await vis('#sxa')){const v=await p.evaluate(()=>parseFloat(document.querySelector('#sxv').textContent));if(await vis('#sxs')&&v>=86){await p.click('#sxs')}else await p.click('#sxa');continue}
   if(await vis('#sxpk')){await p.click('#sxpk');continue}
   if(await vis('.sxsus .unk')){await p.click('.sxsus .unk');continue}
   if(await vis('.sxsus button:not([disabled])')){await p.click('.sxsus button:not([disabled]) >> nth=0');continue}
   if(await vis('#sxco button')){await p.click('#sxco button >> nth=0');continue}
   if(await vis('#sx .sxopts button')){await p.click('#sx .sxopts button >> nth=0');continue}
   if(await vis('.sxcards.hand [data-i]')){await p.click('.sxcards.hand [data-i] >> nth=0');continue}
   if(await vis('#sxy')){await p.click('#sxy');continue}
   if(await vis('#sxi')&&!(await p.inputValue('#sxi'))){await p.fill('#sxi','Hei <i>x</i>')}
   if(await vis('#sxn')){await p.click('#sxn');continue}
  }catch(e){}
}
await p.screenshot({path:`${OUT}/${HOST}-${FEAT.replace(':','')}-end.png`});
console.log('troph',await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem(location.pathname.includes('puhelin')?'sweepy-pocket-pokaalit':'turboclean-pokaalit')||'{}')).join(',')));
console.log('played',await p.evaluate(()=>localStorage.getItem(location.pathname.includes('puhelin')?'sweepy-pocket-progress':'turboclean-progress')));
console.log('errors',JSON.stringify(errs));await b.close();srv.close();process.exit(0)})();
