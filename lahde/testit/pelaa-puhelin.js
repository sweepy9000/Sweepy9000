// Pelaa Sweepy Pocketin läpi puhelinkokoisessa selaimessa.
// node pelaa-puhelin.js URL TAPA [kuvakansio]
//   TAPA: hash:joel--s | login:Joel | secret:sail | gate:hm | kosto:Toivo
//   PLAYED=std,sail,...  esitäyttää sinetit.  CALM=1  vähennetty liike.
const {chromium,devices}=require('playwright');
const [url,how,shots]=process.argv.slice(2);
(async()=>{
 const b=await chromium.launch();
 const ctx=await b.newContext({...devices['iPhone 13'],reducedMotion:process.env.CALM?'reduce':'no-preference'});
 const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.addInitScript(pl=>{window.__fast=1;if(pl){const o={};pl.split(',').forEach(e=>o[e]=1);localStorage.setItem('sweepy-pocket-progress',JSON.stringify(o))}},process.env.PLAYED||'');
 const [mode,arg]=how.split(':');
 await p.goto(url+(mode==='hash'?'#'+arg:''));await p.waitForTimeout(400);
 const shot=async n=>{if(shots)await p.screenshot({path:`${shots}/${n}.png`})};
 if(mode==='login')await p.click(`#lg [data-n="${arg}"]`);
 if(mode==='secret'){const i=['sail','tieto','vpk','irl'].indexOf(arg);await p.click(`#lg [data-s="${i}"]`);await p.waitForTimeout(300);await shot('gate');
   const right={sail:'Purjevene',tieto:'On',vpk:'112',irl:'Dublin'}[arg];await p.click(`#sheet [data-a="${right}"]`)}
 if(mode==='gate'){await p.click('#lg [data-s="4"]');for(let i=0;i<3;i++){await p.waitForTimeout(150);await p.click('#gy')}
   await p.fill('#pw','väärä');await p.click('#gy');await p.waitForTimeout(200);await shot('pw');await p.fill('#pw','Hermomyrkky');await p.click('#gy')}
 if(mode==='kosto'){await shot('login');await p.click('#kbt');await p.waitForTimeout(300);await shot('kgate');await p.click(`#sheet [data-a="${arg}"]`)}
 const seen=new Set();const t0=Date.now();
 while(Date.now()-t0<240000){
  const st=await p.evaluate(()=>{
   const v=e=>e&&e.offsetParent!==null||e&&getComputedStyle(e).position==='fixed';
   const q=s=>document.querySelector(s),c=s=>{const e=q(s);if(e&&!e.disabled&&v(e)){e.click();return 1}};
   if(q('#back')&&v(q('#back')))return 'end';
   const ah=(q('#sc .ah')||{}).textContent||'';const ov=q('#ov').className;
   const ty=q('#ty');if(ty&&!ty.disabled){ty.dispatchEvent(new InputEvent('input',{data:'abcd',inputType:'insertText'}))}
   const h=q('#hold');if(h&&!h.disabled)h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
   c('#go')||c('#cyes')||c('#snd')||c('#tapb')||c('.atk:not([disabled])')||c('.opt:not([disabled])')||c('.gull')||c('.shp')||c('.qa:not([disabled])')||c('#nx');
   if(ah.includes('Näytönsuoja'))document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:200,clientY:400}));
   return ah+'|'+ov});
  if(st==='end')break;
  if(!seen.has(st)){seen.add(st);console.log(' ',st);await shot(String(seen.size).padStart(2,'0'))}
  await p.waitForTimeout(250);
 }
 await p.waitForTimeout(300);await shot('zz-end');
 const end=await p.evaluate(()=>({txt:document.querySelector('#ov').innerText.slice(0,400),prog:localStorage.getItem('sweepy-pocket-progress')}));
 console.log(JSON.stringify({how,errors:errs,...end},null,1));
 if(mode!=='kosto'){await p.click('#back');await p.waitForTimeout(300);await shot('zz-login')}
 await b.close();
})();
