// Plays an edition while deliberately going for its trophies, then prints which trophies it got.
// Usage: node testit/pokaalit.js HASH [OUTDIR]   e.g. "toivo--p", "joel--t", "--j", "vilho--a"
// Runs the web build on a touch-like screen, so the mouse-only stages are skipped.
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const [,,HASH,OUT]=process.argv;
const root=path.join(__dirname,'..','app','resources');
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';fs.readFile(path.join(root,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':u.endsWith('.html')?'text/html':u.endsWith('.js')?'text/javascript':'font/woff2'});r.end(d)})}).listen(0);
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800},hasTouch:true});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/ilmoitustaulu.json',r=>r.fulfill({status:404,body:''}));
 await p.addInitScript(()=>{window.__fast=1});
 await p.goto(`http://localhost:${srv.address().port}/#${HASH}`);
 const seen=new Set();let n=0;const t0=Date.now();
 while(Date.now()-t0<400000){
  await p.waitForTimeout(120);
  const st=await p.evaluate(()=>{
   const q=s=>document.querySelector(s),vis=e=>!!e&&e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden',ok=e=>vis(e)&&!e.disabled,c=s=>{const e=q(s);if(ok(e)){e.click();return 1}return 0};
   const t=q('#wt').textContent,fin=(q('#fin').innerText||'');if(fin.includes('typerä')||fin.includes('suoritettu'))return {t,end:1};
   const W=window.__h=window.__h||{fs:0,ck:0,sh:0};
   if(W.fs<3&&!document.fullscreenElement){W.fs++;document.dispatchEvent(new Event('fullscreenchange'))}
   if(getComputedStyle(q('#dlg')).display!=='none'){const r=q('#runner');if(/TurboClean 9000/.test(document.title)&&vis(r)&&r.textContent!=='Peruutus peruttiin'){r.click();return {t:t+'|dlg'}}c('#ok');return {t:t+'|dlg'}}
   const ch=[...document.querySelectorAll('#ch button:not([disabled])')];if(ch.length){const pref=['Olen käytännössä lentokone','Kyllä, anteeksi Anton','En ole'];(ch.find(b=>pref.some(x=>b.textContent.startsWith(x)))||ch[0]).click();return {t}}
   const ty=q('#ty');if(ok(ty)){ty.dispatchEvent(new InputEvent('input',{data:'abcdefgh',inputType:'insertText'}));return {t}}
   if(/Evästeet/.test(t)&&W.ck<5&&c('#cno')){W.ck++;return {t}}
   if(/Kalastus|Muokkaussota|Savupiippu/.test(t)){for(let i=0;i<4;i++)c('#nx');return {t}}
   if(/PILSSI|Lumimyräkkä/.test(t)){c('#bt');return {t}}
   if(/Tietovisa/.test(t)){const bs=[...document.querySelectorAll('#qa button:not([disabled])')];if(bs.length)(bs.find(b=>b.textContent==='Kala')||bs[0]).click();return {t}}
   if(/EVAKUOINTI/.test(t)){c('.ev button[data-i="5"]');return {t}}
   if(/Lampaiden laskenta/.test(t)){if(+q('#sc2').textContent<11)c('#nx');return {t}}
   if(/Tanssikilpailu/.test(t))return {t};
   if(/Kultapata/.test(t)){c('#hold');return {t}}
   if(/Hermomyrkkydetektori/.test(t)){const d=[...document.querySelectorAll('.drink:not(.done)')][0];if(d)d.click();else c('#nx');return {t}}
   const ag=q('#ag');if(vis(ag)&&!ag.checked){const e=q('#eula');e.scrollTop=1e5;e.dispatchEvent(new Event('scroll'));ag.click();return {t}}
   for(const s of ['#go1','.atk:not([disabled])','.opt:not([disabled])','#bob','#sp','#cyes','.drink:not(.done)','#vac'])if(c(s))return {t};
   const tile=q('.tile');if(vis(tile)&&ok(q('#vf'))){tile.click();q('#vf').click();return {t}}
   c('#nx');return {t};
  });
  if(!seen.has(st.t)){seen.add(st.t);console.log(n++,st.t);if(OUT)await p.screenshot({path:`${OUT}/${String(n).padStart(2,'0')}.png`})}
  if(st.end)break;
 }
 await p.waitForTimeout(500);if(OUT)await p.screenshot({path:`${OUT}/zz-end.png`});
 const r=await p.evaluate(()=>({tro:Object.keys(JSON.parse(localStorage.getItem('turboclean-pokaalit')||'{}')),fin:document.querySelector('#fin').innerText.slice(0,500)}));
 console.log(JSON.stringify({hash:HASH,trophies:r.tro,errors:errs,fin:r.fin}));
 await b.close();srv.close();
})();
