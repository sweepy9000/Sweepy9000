/* Builds the English page lahde/app/resources/en.html from the Finnish index.html.
   Usage: node lahde/kieli/rakenna.js [--th-list out.json]
   index.html stays the only source. Never edit en.html by hand: change index.html (or sx.js), add the new Finnish
   text to en.json (node lahde/kieli/poimi.js lists what is missing) and run this again. release.sh runs it too.
   en.json: Finnish run → English ("=" keeps it as it is). {0:n} drops the possessive ’s from that expression.
   th.json: English sentence → Thai. In the "English + ไทย" mode en.html shows Thai subtitles under headings, paragraphs,
   list items and chat bubbles; sentences without a Thai line simply get no subtitle. --th-list writes the English sentences. */
const fs=require('fs'),path=require('path');const C=require('./ydin.js');
const RES=path.join(__dirname,'..','app','resources');
const read=f=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{};
const en=read(path.join(__dirname,'en.json')),th=read(path.join(__dirname,'th.json'));
let html=fs.readFileSync(path.join(RES,'index.html'),'utf8');

/* code that is Finnish grammar, not text: [Finnish code, English code]. Each must still be found in index.html. */
const CODE=[
  ['<html lang="fi">','<html lang="en">'],
  ["const LANG='fi'","const LANG='en'"],
  ["const gen=n=>GEN[n]||(/nen$/i.test(n)?n.slice(0,-3)+'sen':/[aeiouyäö]$/i.test(n)?n+'n':n+'in');","const gen=n=>GEN[n]||(/s$/i.test(n)?n+'’':n+'’s');"],
  ["const all=n=>gen(n).replace(/n$/,'')+'lle';","const all=n=>n;"],
  ["' ja '+a[a.length-1]","' and '+a[a.length-1]"],
  ["const pct=v=>`${v}\u00a0%`;","const pct=v=>`${v}%`;"],
  ["const PCF={N:['tietokone','tämä tietokone'],I:['tietokoneessa','tässä tietokoneessa'],E:['tietokoneesta','tästä tietokoneesta'],P:['tietokonetta','tätä tietokonetta']};",
   "const PCF={N:['computer','this computer'],I:['computer','this computer'],E:['computer','this computer'],P:['computer','this computer']};"],
  ["+' prosessori'","+' processor'"],["+' tietokone'","+' computer'"],["+' tietokoneesta'","+' computer'"],
  ["moi${who?","hi${who?"],
  ["['pieni','keskisuuri','suuri','valtava',","['small','medium','large','huge',"],
  ["</span> jalkaa</div>","</span> feet</div>"],["</b> faktaa</span>","</b> facts</span>"],
  [">kultakolikkoa</small>",">gold coins</small>"],["<b>sammunut</b>","<b>passed out</b>"],
  ["?'pokaalin':'pokaalit'","?'trophy':'trophies'"],["?'tietokoneelta':'puhelimesta'","?'the computer':'the phone'"],
  [":'heti'}",":'right away'}"],["?'yksimielisesti':","?'unanimously':"],["['Aurinkolaseja',100,'aina']","['Aurinkolaseja',100,'always']"],
  ["'pahvilaatikko','pienempi","'a cardboard box','pienempi"],
  ["'lomakuvat'","'holiday_photos'"],["'koulu'","'school'",'all'],["'tallennukset'","'saves'",'all'],["'essee_'","'essay_'"],
  ["'kappale_'","'song_'"],["'lataus_'","'download_'"],["'500_tuntia.sav'","'500_hours.sav'"],["<b>palaan_pian.txt</b>","<b>back_soon.txt</b>"],
  ["'fi-FI'","'en-GB'",'all'],
  ["[doc,'salasanat.txt']","[doc,'passwords.txt']"],["s+'salasanat.txt'","s+'passwords.txt'"],
  ["<b>kaikki</b>:","<b>all of these</b>:"],["<b>Anton</b> ja <b>${P}</b>","<b>Anton</b> and <b>${P}</b>"],
  ["ilman</b> ja <b>ilma","ilman</b> and <b>ilma"],
  ["['purjevene','","['sailing boat','"],["['kirja','","['book','"],["['paloauto','","['fire engine','"],["['lammas','Vilho laskee","['sheep','Vilho laskee"],
  ["['lentokone','","['aeroplane','"],["['pullo','Antonin vuodesta","['bottle','Antonin vuodesta"],["['robotti-imuri','","['robot vacuum','"],["['pizza','","['pizza','"],
  ["{q:'robotti-imuri',","{q:'robot vacuum',"],["{q:'liikennevalot',","{q:'traffic lights',"],["{q:'ihminen',","{q:'a human',"],
];
const warn=[];
for(const [a,b,all] of CODE){const n=html.split(a).length-1;if(!n){warn.push(`code not found: ${a.slice(0,70)}`);continue}if(n>1&&!all){warn.push(`code found ${n} times: ${a.slice(0,70)}`);continue}html=html.split(a).join(b)}

/* translate */
const miss=new Set(),codeRuns=new Set();
for(const [,b] of CODE)b.replace(/'([^']*)'|>([^<]*)</g,(m,x,y)=>{codeRuns.add((x||y||'').trim());return m});
const tr=k=>{if(!(k in en)){if(!codeRuns.has(k))miss.add(k);return null}const v=en[k];return v==='='?null:v};
const sc=C.scriptOf(html);const lits=C.literals(sc.src);
const src=C.rewrite(sc.src,lits,tr);
let out='';{const R=C.htmlRegions(html);let last=0;
  for(const [a,b] of R){out+=html.slice(last,a);out+=C.rebuild(html.slice(a,b),tr).h;last=b}
  out+=html.slice(last);}
{const s2=C.scriptOf(out);out=out.slice(0,s2.start)+src+out.slice(s2.end);}

/* English sentence units (for th.json): every translated run and every translated literal with its tags removed */
const strip=s=>s.replace(/<[^>]*>/g,' ').replace(C.PHR,'{}').replace(/\u0003/g,'').replace(/&shy;/g,'').replace(/\u00ad/g,'').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const sentences=s=>s.split(/(?<=[.!?…”])\s+(?=[A-Z0-9“"‘(—–{\[])/).map(x=>x.replace(/^[\s.,:;·—–-]+/,'').trim()).filter(x=>/[A-Za-z]{2,}/.test(x)&&!/^\{\}$/.test(x));
const units=new Set();
const addU=s=>{for(const x of sentences(strip(s)))if(x.split(/\s+/).length>=3||/[.!?…:”)]$/.test(x))units.add(x)};
for(const [k,v] of Object.entries(en))if(v!=='='&&!k.startsWith('@'))addU(v.replace(/\{\d+(:n)?\}/g,'{}'));
{const s3=C.scriptOf(out);for(const n of C.literals(s3.src)){const t=C.textOf(n);if(/<(h[1-4]|p|li)\b/.test(t))addU(t)}}

/* Thai subtitles: dictionary and a small observer, only active when <html> has the class "th" */
const TH={};for(const [k,v] of Object.entries(th))if(v&&units.has(k))TH[k]=v;
const thStale=Object.keys(th).filter(k=>!units.has(k)).length;
const RUNTIME=`<script>
/* Thai subtitles (built by lahde/kieli/rakenna.js from th.json) */
(()=>{const D=${JSON.stringify(TH)};
const P=[];for(const k in D)if(k.includes('{}'))P.push([new RegExp('^'+k.split('{}').map(s=>s.replace(/[.*+?^$()|[\\]\\\\{}]/g,'\\\\$&')).join('(.+?)')+'$'),D[k]]);
const norm=s=>s.replace(/\\u00ad/g,'').replace(/\\s+/g,' ').trim();
const split=s=>s.split(/(?<=[.!?…”])\\s+(?=[A-Z0-9“"‘(—–\\[])/).map(x=>x.replace(/^[\\s.,:;·—–-]+/,'').trim()).filter(Boolean);
const one=s=>{if(D[s])return D[s];for(const [r,t] of P){const m=s.match(r);if(m){let i=1;return t.replace(/\\{\\}/g,()=>m[i++]||'')}}return null};
const thOf=s=>{s=norm(s);if(!s)return null;const w=one(s);if(w)return w;const r=split(s).map(one).filter(Boolean);return r.length?r.join(' '):null};
const SEL='h1,h2,h3,h4,p,li,.msg';
const txt=el=>{let t='';for(const n of el.childNodes){if(n.nodeType===3)t+=n.nodeValue;else if(n.nodeType===1&&!n.classList.contains('thsub')&&!/^(BUTTON|INPUT|TEXTAREA|SELECT|SCRIPT|STYLE|svg)$/i.test(n.tagName)&&!n.matches(SEL))t+=n.textContent}return t};
const sub=el=>{if(el.closest('svg,button,[aria-hidden="true"],.term'))return;const t=txt(el),old=el.querySelector(':scope>.thsub');if(el.__thk===t&&old)return;el.__thk=t;const h=thOf(t);if(old)old.remove();if(!h)return;const s=document.createElement('span');s.className='thsub';s.lang='th';s.textContent=h;el.append(s)};
let q=new Set(),pend=0;
const run=()=>{pend=0;if(!document.documentElement.classList.contains('th')){q.clear();return}const L=[...q];q.clear();for(const el of L)if(el.isConnected)sub(el)};
const want=n=>{if(n.nodeType===3)n=n.parentElement;if(!n||n.nodeType!==1)return;const c=n.closest(SEL);if(c)q.add(c);if(n.querySelectorAll)n.querySelectorAll(SEL).forEach(e=>q.add(e));if(!pend)pend=requestAnimationFrame(run)};
const all=()=>{document.querySelectorAll('.thsub').forEach(e=>e.remove());document.querySelectorAll(SEL).forEach(e=>{e.__thk=null;q.add(e)});if(!pend)pend=requestAnimationFrame(run)};
new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes'){if(m.target===document.documentElement)all();continue}if(m.target.nodeType===1&&m.target.classList&&m.target.classList.contains('thsub'))continue;if([...m.addedNodes].every(n=>n.nodeType===1&&n.classList&&n.classList.contains('thsub'))&&m.addedNodes.length)continue;want(m.target);m.addedNodes.forEach(want)}})
 .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
all();
window.__thOf=thOf;})();
</script>`;
out=out.replace('<!DOCTYPE html>','<!DOCTYPE html>\n<!-- Built from index.html by lahde/kieli/rakenna.js. Do not edit: change index.html and the dictionaries, then rebuild. -->');
const end=out.lastIndexOf('</body>');out=out.slice(0,end)+RUNTIME+'\n'+out.slice(end);
fs.writeFileSync(path.join(RES,'en.html'),out);

const ti=process.argv.indexOf('--th-list');
if(ti>0)fs.writeFileSync(process.argv[ti+1],JSON.stringify([...units].filter(u=>!th[u]),null,1));
for(const w of warn)console.error('VAROITUS: '+w);
if(miss.size)console.error(`VAROITUS: ${miss.size} suomenkielistä tekstiä ilman käännöstä (node lahde/kieli/poimi.js näyttää ne)`);
console.log(`en.html rakennettu · ${Object.keys(en).length} käännöstä · thai: ${Object.keys(TH).length}/${units.size} lausetta${thStale?` · ${thStale} vanhentunutta th.jsonissa`:''}`);
process.exitCode=warn.length||miss.size?2:0;
