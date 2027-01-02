/* ===================== Sweepy X: shared extras for the desktop app and Sweepy Pocket =====================
   Source: lahde/yhteiset/sx.js and sx.css. `node lahde/yhdista.js` copies them into both apps between the SX markers.
   Party game, Sweepy's adventure, collectible cards, Jäynäpassi, the year's holidays and the own-prank editor.
   Everything runs inside #sx, a full-screen layer over the login screen; Esc or Sulje closes it.
   Nothing here touches files, the camera or the network. Text typed by users is always shown as plain text. */
const SX=(()=>{
let H=null,root=null,tok=0,game=null;
const fast=()=>window.__fast?.15:1;
const R=(a,b)=>a+Math.random()*(b-a),P=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const e=s=>H.esc(s);
const q=s=>root.querySelector(s),qq=s=>[...root.querySelectorAll(s)];
const snd=(...a)=>{try{H.tone(...a)}catch(x){}};
const ok=()=>{try{H.ding()}catch(x){}},yay=()=>{try{H.yay()}catch(x){}},bad=()=>{try{H.errSnd()}catch(x){}},blip=()=>{try{H.blip()}catch(x){}},buzz=p=>{try{H.buzz(p)}catch(x){}};
const NOW=()=>H.NOW();
const daysTo=d=>{const n=NOW(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate());return Math.max(0,Math.round((d-t)/864e5))};
const pv=d=>`${d} ${d===1?'päivä':'päivää'}`;
const clean=(s,n)=>String(s||'').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,n);
class Gone extends Error{}
const sleep=(ms,t)=>new Promise((r,j)=>setTimeout(()=>t===tok?r():j(new Gone()),ms*fast()));
const isOpen=()=>!!root&&root.style.display==='flex';

function init(h){
  H=h;root=document.createElement('div');root.id='sx';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');document.body.append(root);
  addEventListener('keydown',ev=>{if(isOpen()&&ev.key==='Escape'){ev.stopImmediatePropagation();ev.preventDefault();close()}},true);
}
function open(title,html){
  stopGame();const t=++tok;root.style.display='flex';root.className='';
  root.innerHTML=`<div class="sxh"><b>${title}</b><button class="sxc">Sulje</button></div><div class="sxb">${html||''}</div>`;
  q('.sxc').onclick=close;root.scrollTop=0;return t;
}
const body=html=>{const b=q('.sxb');b.innerHTML=html;root.scrollTop=0;b.scrollTop=0};
function close(){tok++;stopGame();if(!root)return;root.style.display='none';root.innerHTML='';root.className='';H.back()}
const run=async(f)=>{try{await f()}catch(x){if(!(x instanceof Gone))console.error(x)}};
const btnWait=(sel,t)=>new Promise((r,j)=>{const b=q(sel);if(!b)return j(new Gone());b.onclick=()=>t===tok?r():j(new Gone())});

/* a plain screen with a button; resolves when it is pressed */
async function say(t,h,p,btn='Jatka'){body(`<div class="sxc1">${h}${p||''}<button class="sxbig" id="sxn">${btn}</button></div>`);await btnWait('#sxn',t);blip()}
async function choose(t,h,p,opts){
  body(`<div class="sxc1">${h}${p||''}<div class="sxopts">${opts.map((o,i)=>`<button data-i="${i}">${e(o)}</button>`).join('')}</div></div>`);
  return new Promise((r,j)=>qq('.sxopts button').forEach(b=>b.onclick=()=>{if(t!==tok)return j(new Gone());blip();r(+b.dataset.i)}));
}
async function cert(t,title,lines,seal,btn='Kiitos'){
  body(`<div class="sxc1"><div class="sxcert"><h3>${title}</h3><ol>${lines.map(l=>`<li>${l}</li>`).join('')}</ol><div class="sxseal">${seal}</div></div><button class="sxbig" id="sxn">${btn}</button></div>`);
  ok();await btnWait('#sxn',t);yay();
}
/* tap game: targets appear in a field; returns hits */
async function tapField(t,o){
  body(`<div class="sxc1"><h2>${o.h}</h2><p>${o.p}</p><div class="sxfld ${o.cls||''}" id="sxf"></div><div class="sxst"><span>${o.unit}: <b id="sxh">0</b>${o.goal?'/'+o.goal:''}</span><span id="sxt"></span></div><p class="sxnote" id="sxm"></p></div>`);
  const f=q('#sxf');let hits=0;const t0=Date.now(),dur=o.ms*fast();
  const spawn=()=>{if(t!==tok||!f.isConnected)return;const isBad=o.bad&&Math.random()<.22,b=document.createElement('button');b.className='sxtg';b.innerHTML=isBad?o.bad.art:o.art();
    b.style.left=R(2,84)+'%';b.style.top=R(4,74)+'%';b.onclick=()=>{b.remove();if(isBad){hits=Math.max(0,hits-1);q('#sxm').textContent=o.bad.msg;bad()}else{hits++;snd(600+hits*30,.07,'triangle',.05);buzz(15);if(o.msgs)q('#sxm').textContent=P(o.msgs)}q('#sxh').textContent=hits};
    f.append(b);setTimeout(()=>b.remove(),(o.life||1600)*fast())};
  while(Date.now()-t0<dur&&!(o.goal&&hits>=o.goal&&o.stopAtGoal)){spawn();q('#sxt').textContent=Math.ceil((dur-(Date.now()-t0))/1000/fast())+' s';await sleep(o.every||520,t)}
  f.innerHTML='';return hits;
}
/* a meter that grows with taps; returns the final value */
async function meter(t,o){
  body(`<div class="sxc1"><h2>${o.h}</h2><p>${o.p}</p>${o.art||''}<div class="sxbar"><i id="sxb"></i></div><p class="sxbig2" id="sxv">0 %</p><div class="sxrow"><button class="sxbig" id="sxa">${o.btn}</button>${o.stop?`<button id="sxs">${o.stop}</button>`:''}</div><p class="sxnote" id="sxm"></p></div>`);
  let v=0,done=false;const set=()=>{q('#sxb').style.width=Math.min(100,v)+'%';q('#sxv').textContent=Math.round(v)+' %';if(o.onSet)o.onSet(v)};
  q('#sxa').onclick=()=>{if(done)return;v+=o.step();snd(300+v*4,.05,'square',.04);buzz(10);if(o.msgs&&Math.random()<.3)q('#sxm').textContent=P(o.msgs);set();if(o.max&&v>o.max){done=true}};
  if(o.stop)q('#sxs').onclick=()=>{done=true};
  const t0=Date.now();
  while(!done&&Date.now()-t0<o.ms*fast()){if(o.decay)v=Math.max(0,v-o.decay);set();if(!o.stop&&v>=100)break;await sleep(250,t)}
  q('#sxa').disabled=true;if(q('#sxs'))q('#sxs').disabled=true;return v;
}

/* ===================== 1. Bilepeli: one phone or computer goes round the room ===================== */
const KUKA=['ostaa vahingossa moottoriveneen?','väittää faktaa, jonka keksi juuri nyt?','ajaa grillikioskille, vaikka piti mennä muualle?','kadottaa sateenvarjon ensimmäisessä tuulessa?','epäilee, että ilma on hermomyrkkyä?','jäynää koko porukkaa ensi viikolla?','nukahtaa ensimmäisenä tänään?','lähettää viestin väärään ryhmään?','ryhtyy robotti-imurin parhaaksi ystäväksi?','laulaa karaokessa koko illan?','selviää autiolta saarelta pisimpään?','pitää puheen, vaikka kukaan ei pyytänyt?','nauraa omille vitseilleen eniten?','on salaa Sweepyn suurin fani?','lähtee kuuhun ensimmäisellä lennolla?','syö viimeisen palan kysymättä?','eksyy omaan kotikaupunkiinsa?','keksii seuraavan jäynän?','unohtaa, mitä oli sanomassa, kesken lauseen?','vastaa viestiin kolmen viikon päästä?'];
const TEHT=['selitä 20 sekunnissa, miksi purjevene on parempi kuin moottorivene.','kerro yksi fakta, jota kukaan ei kysynyt.','esitä paloauton sireeniä niin hiljaa, ettei naapuri herää.','puhu 20 sekuntia irlantilaisella aksentilla.','pidä kapteenin kuulutus. Mainitse hermomyrkky.','tee paras Sweepy-imitaatiosi. Piippaukset mukaan.','kehu vasemmalla istuvaa kaveria 20 sekuntia taukoamatta.','keksi TurboCleanille uusi nimi.','esitä lokkia, joka varastaa eväät.','kerro, mitä tekisit 9 000 eurolla.','laske lampaita ääneen yhdestä kahteentoista nauramatta.','pidä 15 sekunnin juhlapuhe Antonin kunniaksi.','esitä robotti-imuria, joka jäi jumiin sohvan alle.','kuvaile omaa päivääsi kuin luontodokumentin kertoja.'];
const VISA=[['Mikä on hätänumero Suomessa?',['112','911','Antonin numero'],'Julius hyväksyy.'],['Onko banaani kasvitieteellisesti marja?',['On','Ei','Se on vihannes'],'Joel hyväksyy. Tietenkin.'],['Mikä on Irlannin pääkaupunki?',['Dublin','Cork','Galway'],'Vilho hyväksyy.'],['Mitä tislattu vesi on Pakkasen mielestä?',['Hermomyrkkyä','Vettä','Kahvia'],'Pakkanen hyväksyy. Muut ovat huolissaan.'],['Kumpi on parempi?',['Purjevene','Moottorivene','Polkuvene'],'Toivo hyväksyy.'],['Montako kriittistä ongelmaa Sweepy aina löytää?',['47','9 000','Ei yhtään'],'Sweepy hyväksyy. Ongelmia on nyt 48.'],['Mikä numero on TurboCleanin nimessä?',['9000','2000','42'],'Oikein. Se on yli 8 000.'],['Montako sinettiä Antonin kostoon tarvitaan?',['6','5','47'],'Oikein. Nyt tiedät senkin.']];
const SWEEPY=['Sweepy on samaa mieltä.','Sweepy kirjasi tämän muistiin. Pysyvästi.','Sweepy olisi valinnut itsensä.','Sweepy piippasi hyväksyvästi.','Sweepy ei ollut yllättynyt.','Sweepy imuroi juhlatilan sillä välin.'];
function party(){
  const t=open('Bilepeli: Postituslistan ilta');
  run(async()=>{
    let names=[...H.friends,'Anton'];const sel=new Set(names);
    const draw=()=>{body(`<div class="sxc1"><h2>Postituslistan ilta</h2><p>Yksi laite kiertää porukassa. Sweepy kysyy, te vastaatte ääneen, ja laitetta pitelevä napauttaa tuloksen. Valitse pelaajat.</p><div class="sxchips">${names.map(n=>`<button data-n="${e(n)}" class="${sel.has(n)?'on':''}">${e(n)}</button>`).join('')}</div><div class="sxrow"><input id="sxi" maxlength="16" placeholder="Lisää nimi" autocomplete="off"><button id="sxadd">Lisää</button></div><p class="sxnote" id="sxm"></p><button class="sxbig" id="sxn">Aloita ilta</button></div>`);
      qq('.sxchips button').forEach(b=>b.onclick=()=>{const n=b.dataset.n;sel.has(n)?sel.delete(n):sel.add(n);draw()});
      q('#sxadd').onclick=()=>{const v=clean(q('#sxi').value,16);if(v&&!names.includes(v)&&names.length<10){names.push(v);sel.add(v)}draw()};
      q('#sxi').onkeydown=k=>{if(k.key==='Enter')q('#sxadd').click()}};
    draw();
    while(true){await btnWait('#sxn',t);if(sel.size>=2)break;q('#sxm').textContent='Tarvitaan vähintään kaksi pelaajaa. Sweepy ei kelpaa, se on tuomari.'}
    const pl=names.filter(n=>sel.has(n)),sc=Object.fromEntries(pl.map(n=>[n,0]));
    const kk=shuf(KUKA),tt=shuf(TEHT),vv=shuf(VISA),plan=shuf(['k','k','k','k','k','t','t','t','v','v','v','k']);
    for(let r=0;r<plan.length;r++){
      const hd=`<p class="sxsmall">Kierros ${r+1}/${plan.length}</p>`;
      if(plan[r]==='k'){
        const i=await choose(t,hd+'<h2>Kuka todennäköisimmin…</h2>',`<p class="sxbig2">…${e(kk[r%kk.length])}</p><p>Laskekaa kolmeen ja osoittakaa. Kenet valittiin?</p>`,pl);
        sc[pl[i]]++;ok();await say(t,`<h2>${e(pl[i])}!</h2>`,`<p>+1 kunniapiste. ${P(SWEEPY)}</p>`);
      }else if(plan[r]==='t'){
        const n=P(pl);body(`<div class="sxc1">${hd}<h2>Tehtävä: ${e(n)}</h2><p class="sxbig2">${e(n)}, ${e(tt[r%tt.length])}</p><p class="sxbig2" id="sxt">20</p><div class="sxrow"><button class="sxbig" id="sxy">Onnistui</button><button id="sxno">Ei onnistunut</button></div></div>`);
        let left=20;const iv=setInterval(()=>{const c=q('#sxt');if(!c||t!==tok){clearInterval(iv);return}left--;c.textContent=Math.max(0,left);if(left===0)snd(220,.3,'square',.05)},1000*fast());
        const y=await new Promise((r2,j)=>{q('#sxy').onclick=()=>r2(1);q('#sxno').onclick=()=>r2(0)});clearInterval(iv);if(t!==tok)throw new Gone();
        sc[n]+=y?2:1;ok();await say(t,`<h2>${y?'Hienoa!':'Melkein!'}</h2>`,`<p>${e(n)} saa ${y?'2 pistettä':'1 pisteen. Sweepy antoi sen säälistä'}.</p>`);
      }else{
        const n=P(pl),[qq2,opts,c]=vv[r%vv.length],sh=shuf(opts);
        const i=await choose(t,hd+`<h2>Visa: ${e(n)}</h2>`,`<p class="sxbig2">${e(qq2)}</p>`,sh);
        const right=sh[i]===opts[0];if(right){sc[n]+=2;ok()}else bad();
        await say(t,`<h2>${right?'Oikein!':'Väärin!'}</h2>`,`<p>${right?`${e(n)} saa 2 pistettä. ${c}`:`Oikea vastaus: ${e(opts[0])}. ${e(n)} saa lohdutukseksi Sweepyn piippauksen.`}</p>`);
      }
    }
    const rank=Object.entries(sc).sort((a,b)=>b[1]-a[1]),top=rank[0];
    H.trophy('bileet');yay();
    body(`<div class="sxc1"><h2>Vuoden postituslistalainen</h2><p class="sxbig2">${e(top[0])}</p><p>${top[0]==='Anton'?'Anton voitti reilusti. Tulos tarkistettiin kolmesti, koska kukaan ei uskonut sitä.':'Tällä kertaa voittaja ei ole Anton. Gaalan tuomaristo vaihtui.'}</p><ol class="sxrank">${rank.map(([n,s])=>`<li><b>${e(n)}</b> <span>${s} p</span></li>`).join('')}</ol><button class="sxbig" id="sxn">Uusi ilta</button></div>`);
    await btnWait('#sxn',t);party();
  });
}

/* ===================== 2. Collectible cards: every trophy is a card; duel Anton ===================== */
const EL={meri:['sail','irl','moka','juhla','talvi'],tuli:['vpk','joulu','kosto','osa3','bile'],ilma:['hm','tieto','std','uusi','vasta','peli','kortit','passi','oma','lemmikki']};
const elOf=ed=>Object.keys(EL).find(k=>EL[k].includes(ed))||'ilma';
const BEATS={meri:'tuli',tuli:'ilma',ilma:'meri'},ELN={meri:'Meri',tuli:'Tuli',ilma:'Ilma'};
const hsh=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const STARTER=[{id:'_s1',name:'Sweepy',ed:'std',got:1},{id:'_s2',name:'Laturi',ed:'tieto',got:1},{id:'_s3',name:'Pölypussi',ed:'sail',got:1}];
const ANTON=[['Grey Goose','tuli',7],['Aurinkolasit','ilma',6],['SE OLI VAAN VITSI','meri',8],['Pizzalasku','tuli',5],['Vaalivoitto','ilma',7],['Pullojuhla','meri',6]];
const cardOf=c=>({...c,el:elOf(c.ed),pw:c.id[0]==='_'?4:2+hsh(c.id)%8});
const cardHTML=(c,i)=>c.got?`<button class="sxcard el-${c.el}" ${i!=null?`data-i="${i}"`:'disabled'}><small>${e(H.edName[c.ed]||'Sweepy')}</small><b>${e(c.name)}</b><i>${c.pw}</i><span>${ELN[c.el]}</span></button>`:`<div class="sxcard lock"><b>?</b><small>Ansaitse pokaali</small></div>`;
function cards(){
  const t=open('Keräilykortit');
  const all=H.cards().map(cardOf),own=all.filter(c=>c.got);
  if(own.length>=20)H.trophy('kokoelma');
  body(`<div class="sxc1"><h2>Keräilykortit</h2><p>Jokaisesta pokaalista saat kortin. Korteissa on voima ja elementti: <b>meri sammuttaa tulen</b>, <b>tuli lämmittää ilman</b> ja <b>ilma kuivaa meren</b>. Elementtietu antaa +3.</p><p>Kortteja: <b>${own.length}/${all.length}</b>${own.length<20?` · 20 kortista saa pokaalin`:''}</p><button class="sxbig" id="sxd">Haasta Anton kaksintaisteluun</button><div class="sxcards">${all.map(c=>cardHTML(c)).join('')}</div></div>`);
  q('#sxd').onclick=()=>{blip();duel()};
}
function duel(){
  const t=open('Keräilykortit: kaksintaistelu');
  run(async()=>{
    const own=H.cards().map(cardOf).filter(c=>c.got);
    let hand=shuf(own).slice(0,5);if(hand.length<5)hand=hand.concat(STARTER.map(cardOf).slice(0,5-hand.length));
    const ant=shuf(ANTON).map(([name,el,pw])=>({name,el,pw}));let me=0,him=0,r=0;
    while(me<2&&him<2&&r<5){
      body(`<div class="sxc1"><h2>Kierros ${r+1}</h2><p class="sxsmall">Sinä ${me} – ${him} Anton · paras kolmesta</p><p>Valitse kortti. Anton valitsee samaan aikaan. Hän väittää.</p><div class="sxcards hand">${hand.map((c,i)=>cardHTML(c,i)).join('')}</div></div>`);
      const i=await new Promise((r2,j)=>qq('.sxcards.hand [data-i]').forEach(b=>b.onclick=()=>t===tok?r2(+b.dataset.i):j(new Gone())));
      const c=hand.splice(i,1)[0],a=ant[r%ant.length];r++;
      const my=c.pw+(BEATS[c.el]===a.el?3:0),his=a.pw+(BEATS[a.el]===c.el?3:0);
      let win=my>his?1:my<his?0:Math.random()<.5;if(win)me++;else him++;
      win?ok():bad();
      await say(t,`<h2>${win?'Voitit kierroksen!':'Anton voitti kierroksen.'}</h2>`,`<div class="sxvs">${cardHTML(c)}<b>vs</b><div class="sxcard el-${a.el} anton"><small>Antonin pakka</small><b>${e(a.name)}</b><i>${a.pw}</i><span>${ELN[a.el]}</span></div></div><p>${my} vs ${his}${my===his?'. Tasapeli: Sweepy heitti kolikkoa.':''}${BEATS[c.el]===a.el?` · ${ELN[c.el]} voittaa: +3.`:''}${BEATS[a.el]===c.el?` · Antonin ${ELN[a.el].toLowerCase()} voittaa: +3.`:''}</p>`);
    }
    if(me>him){H.trophy('kaksintaistelu');yay()}
    await say(t,`<h2>${me>him?'Voitit Antonin!':'Anton voitti.'}</h2>`,`<p>${me>him?'Anton vaatii uusintaa. Ja pizzaa.':'Anton sanoo, että kortit olivat hänen. Kortit olivat sinun.'}</p>`,'Takaisin kortteihin');
    cards();
  });
}

/* ===================== 3. Jäynäpassi: move progress between the computer and the phone ===================== */
const b64e=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const sum4=s=>(hsh(s)%65536).toString(16).padStart(4,'0');
function passCode(){const tr=H.troph(),j=JSON.stringify({v:1,h:H.host,p:Object.keys(H.played()),t:Object.keys(tr).filter(k=>k[0]!=='_'),w:tr._puku||''});const b=b64e(j);return `SWP-${b}-${sum4(b)}`}
function passRead(code){
  const m=/^SWP-([A-Za-z0-9_-]+)-([0-9a-f]{4})$/.exec(String(code||'').replace(/\s+/g,''));if(!m||sum4(m[1])!==m[2])return null;
  let j;try{j=JSON.parse(b64d(m[1]))}catch(x){return null}
  const ids=a=>Array.isArray(a)?a.filter(x=>typeof x==='string'&&/^[a-z0-9]{1,14}$/.test(x)).slice(0,200):[];
  return j&&j.v===1?{h:j.h==='pc'?'pc':'phone',p:ids(j.p),t:ids(j.t),w:typeof j.w==='string'&&/^[a-z0-9]{0,14}$/.test(j.w)?j.w:''}:null;
}
function passport(){
  const t=open('Jäynäpassi');const code=passCode();
  body(`<div class="sxc1"><h2>Jäynäpassi</h2><p>Siirrä edistyminen tietokoneen ja puhelimen välillä. Kopioi tämän laitteen koodi, lähetä se itsellesi ja liitä se toisen laitteen Jäynäpassiin.</p><p>Passi siirtää pelatut versiot, sinetit ja pokaalit, jotka löytyvät molemmista laitteista. Mitään ei poisteta.</p><h3>Tämän laitteen koodi</h3><textarea id="sxcode" readonly rows="4">${code}</textarea><button id="sxcp">Kopioi koodi</button><h3>Tuo toisen laitteen koodi</h3><textarea id="sxin" rows="4" placeholder="SWP-…"></textarea><button class="sxbig" id="sxim">Tuo edistyminen</button><p class="sxnote" id="sxm"></p></div>`);
  q('#sxcp').onclick=async()=>{const a=q('#sxcode');a.select();try{await navigator.clipboard.writeText(code);q('#sxm').textContent='Koodi kopioitu.'}catch(x){try{document.execCommand('copy');q('#sxm').textContent='Koodi kopioitu.'}catch(y){q('#sxm').textContent='Valitse koodi ja kopioi se itse.'}}blip()};
  q('#sxim').onclick=()=>{const d=passRead(q('#sxin').value);if(!d){bad();q('#sxm').textContent='Koodi ei kelpaa. Tarkista, että kopioit sen kokonaan.';return}
    const pl={...H.played()},tr={...H.troph()},eds=H.edKeys(),tids=H.trIds();let np=0,nt=0;
    d.p.forEach(k=>{if(eds.includes(k)&&!pl[k]){pl[k]=Date.now();np++}});d.t.forEach(k=>{if(tids.includes(k)&&!tr[k]){tr[k]=Date.now();nt++}});
    if(d.w&&!tr._puku)tr._puku=d.w;
    H.setPlayed(pl);H.setTroph(tr);H.trophy('passi');yay();
    q('#sxm').textContent=`Tuotu ${d.h==='pc'?'tietokoneelta':'puhelimesta'}: ${np} versiota ja ${nt} pokaalia. ${np+nt?'Tervetuloa takaisin!':'Kaikki oli jo täällä.'}`};
}

/* ===================== 4. Vuoden juhlat: a small prank for each holiday, opens on the day and stays open ===================== */
const JUHLA=[
 {k:'ystava',n:'Ystävänpäivä',d:new Date(2027,1,14),ic:'<svg viewBox="0 0 60 60"><path d="M30 52L8 30Q0 18 10 10t20 6q10-14 20-6t2 20z" fill="#ff4f7a" stroke="#8a0a2a" stroke-width="3"/></svg>'},
 {k:'paasiainen',n:'Pääsiäinen',d:new Date(2027,2,28),ic:'<svg viewBox="0 0 60 60"><ellipse cx="30" cy="32" rx="17" ry="22" fill="#ffd23f" stroke="#7a5a00" stroke-width="3"/><path d="M14 30l6-5 6 5 6-5 6 5 6-5 2 2" fill="none" stroke="#3d8bfd" stroke-width="3"/></svg>'},
 {k:'vappu',n:'Vappu',d:new Date(2027,3,30),ic:'<svg viewBox="0 0 60 60"><path d="M30 56q-4-12 0-20" stroke="#fff" stroke-width="2" fill="none"/><ellipse cx="30" cy="22" rx="14" ry="17" fill="#e63946" stroke="#7a1010" stroke-width="3"/><path d="M28 38h4l-2 3z" fill="#7a1010"/></svg>'},
 {k:'juhannus',n:'Juhannus',d:new Date(2027,5,25),ic:'<svg viewBox="0 0 60 60"><path d="M12 54h36L30 30z" fill="#6b3a12"/><path d="M30 6q8 12 10 22t-10 18q-12-6-10-18t10-22z" fill="#ff7a00"/><path d="M30 22q4 8 4 14t-4 8q-4-2-4-8t4-14z" fill="#ffd23f"/></svg>'}];
const jOpen=j=>NOW()>=j.d||!!H.played()[j.k];
function juhlat(){
  open('Vuoden juhlat');
  body(`<div class="sxc1"><h2>Vuoden juhlat</h2><p>Jokaisena juhlapäivänä aukeaa oma pieni jäynä. Kun juhla on auennut, se pysyy auki.</p><div class="sxjgrid">${JUHLA.map((j,i)=>{const o=jOpen(j),d=daysTo(j.d);return `<button data-j="${i}" class="${o?'open':''}">${j.ic}<b>${j.n}</b><span>${o?'Auki':`${j.d.getDate()}.${j.d.getMonth()+1}. · vielä ${pv(d)}`}</span></button>`}).join('')}</div></div>`);
  qq('[data-j]').forEach(b=>b.onclick=()=>{const j=JUHLA[b.dataset.j];if(!jOpen(j)){bad();b.querySelector('span').textContent=`Ei vielä. Sweepy laskee päiviä: ${pv(daysTo(j.d))}.`;return}blip();JRUN[j.k]()});
}
const pickWho=async t=>H.friends[await choose(t,'<h2>Kenelle?</h2>','<p>Kenen juhlapäivää Sweepy tänään “parantaa”?</p>',H.friends)];
const JRUN={
 ystava(){const t=open('Ystävänpäivä');run(async()=>{
  const w=await pickWho(t);
  await say(t,'<h2>Hyvää ystävänpäivää!</h2>',`<div class="sxart">${H.bot()}</div><p>Sweepy lähettää ystävänpäiväkortit koko postituslistalle. ${e(H.gen(w))} puolesta. Kysymättä.</p>`);
  body(`<div class="sxc1"><h2>Kirjoita kortti</h2><p>Kirjoita ystävällesi lyhyt tervehdys. Sweepy tarkistaa sen.</p><input id="sxi" maxlength="80" autocomplete="off" placeholder="Hyvää ystävänpäivää…"><button class="sxbig" id="sxn">Lähetä</button></div>`);
  await btnWait('#sxn',t);const v=clean(q('#sxi').value,80)||'Hyvää ystävänpäivää';
  await say(t,'<h2>Sweepy paransi korttia</h2>',`<p class="sxsmall">Alkuperäinen: ”${e(v)}”</p><p class="sxbig2">Ruusut on punaisia,<br>Sweepy on harmaa.<br>${e(w)} on paras,<br>ja Anton ei aavista vaaraa.</p><p>Kortti lähetettiin kaikille. Myös Antonille. Erityisesti Antonille.</p>`);
  const h=await tapField(t,{h:'Sydänjahti',p:'Nappaa lentävät sydämet. Älä nappaa Antonin aurinkolaseja.',unit:'Sydämiä',goal:14,ms:16000,cls:'pink',art:()=>JUHLA[0].ic,bad:{art:'<svg viewBox="0 0 60 30"><rect x="4" y="6" width="22" height="14" rx="5" fill="#111" stroke="#ff2bd6" stroke-width="2"/><rect x="34" y="6" width="22" height="14" rx="5" fill="#111" stroke="#ff2bd6" stroke-width="2"/><path d="M26 11h8" stroke="#111" stroke-width="3"/></svg>',msg:'Se oli Antonin aurinkolasit. Anton lähetti itselleen sydämen.'},msgs:['Sydän!','Ystävyys +1','Sweepy punastui.']});
  if(h>=14)H.trophy('sydan');
  await say(t,'<h2>Treffikone</h2>',`<p>Sweepyn treffikone löysi jokaiselle parin:</p><ul class="sxlist"><li>Toivo ❤ purjevene</li><li>Joel ❤ tietosanakirja</li><li>Julius ❤ grillikioski</li><li>Vilho ❤ sateenvarjo, joka kääntyy</li><li>Pakkanen ❤ ikkunapaikka</li><li>Anton ❤ Anton</li><li>Sweepy ❤ laturi</li></ul>`);
  H.markPlayed('ystava');
  await cert(t,'YSTÄVYYSTODISTUS',['<b>Mitään ei lähetetty.</b> Kortit olivat feikkejä, eikä kukaan saanut runoa.',`${e(w)} on virallisesti hyvä ystävä.`,`Sydämiä napattu: ${h}.`,'Antonin aurinkolasit palautettiin Antonille.'],'YSTÄVÄ<br>14.2.');close()})},
 paasiainen(){const t=open('Pääsiäinen');run(async()=>{
  const w=await pickWho(t);
  await say(t,'<h2>Hyvää pääsiäistä!</h2>',`<div class="sxart">${H.bot()}</div><p>Sweepy piilotti ${e(H.gen(w))} pääsiäismunat. Valitettavasti Sweepy ei muista minne.</p>`);
  const egg=new Set(shuf([...Array(25).keys()]).slice(0,6)),JUNK=['Lokki. Se ei ole muna.','Sukka.','Antonin aurinkolasit.','Ruohoa.','Lisää ruohoa.','Kivi, joka näyttää munalta.','Sweepyn ruuvi.','Tyhjä mämmirasia.'];
  body(`<div class="sxc1"><h2>Munajahti</h2><p>Napauta ruohotupsuja. Munia on kuusi. Napautuksia on 14.</p><div class="sxegg">${[...Array(25).keys()].map(i=>`<button data-i="${i}"></button>`).join('')}</div><div class="sxst"><span>Munia: <b id="sxh">0</b>/6</span><span>Napautuksia jäljellä: <b id="sxt">14</b></span></div><p class="sxnote" id="sxm"></p></div>`);
  let f=0,left=14;await new Promise((r,j)=>{qq('.sxegg button').forEach(b=>b.onclick=()=>{if(t!==tok)return j(new Gone());if(b.disabled||left<=0)return;b.disabled=true;left--;const isE=egg.has(+b.dataset.i);
    if(isE){f++;b.className='egg';snd(880,.08,'triangle',.05);q('#sxm').textContent=f===6?'Kaikki munat löytyi!':'Muna!'}else{b.className='no';q('#sxm').textContent=P(JUNK)}
    q('#sxh').textContent=f;q('#sxt').textContent=left;if(f===6||left===0)setTimeout(r,900*fast())})});
  if(f===6){H.trophy('muna');yay()}
  const m=await choose(t,'<h2>Mämmi</h2>','<p>Pakkanen tarkasti mämmin. Lausunto: ”Epäilyttävän ruskeaa. Mahdollisesti hermomyrkkyä.” Mitä teet?</p>',['Syön sen','Annan Sweepylle','Lähetän Antonille']);
  await say(t,'<h2>Mämmi</h2>',`<p>${['Söit mämmin. Pakkanen pitää sinua nyt urheana.','Sweepy imuroi mämmin. Sweepy on nyt ruskea.','Anton sai mämmin. Hän luuli sitä suklaaksi.'][m]}</p>`);
  await say(t,'<h2>Virpominen</h2>','<p>Sweepy virpoi koko postituslistan. Palkkiot:</p><ul class="sxlist"><li>Toivolta lokki</li><li>Joelilta fakta</li><li>Juliukselta kuppi kahvia letkusta</li><li>Vilholta neliapila</li><li>Pakkaselta pullo tislattua vettä (varoituksen kanssa)</li><li>Antonilta tyhjä pullo</li></ul>');
  H.markPlayed('paasiainen');
  await cert(t,'PÄÄSIÄISTODISTUS',['<b>Mitään ei poistettu.</b> Munat olivat feikkejä, eikä mämmiä oikeasti lähetetty kenellekään.',`Munia löytyi: ${f}/6.`,`${e(w)} on virallisesti virvottu.`,'Sweepy on edelleen vähän ruskea.'],'TUORE<br>TERVE<br>2027');close()})},
 vappu(){const t=open('Vappu');run(async()=>{
  const w=await pickWho(t);
  await say(t,'<h2>Hauskaa vappua!</h2>',`<div class="sxart">${H.dressed('tieto')()}</div><p>Sweepy teki simaa, pumppasi ilmapalloja ja lakitti itsensä. ${e(w)} pääsee auttamaan.</p>`);
  const s=await meter(t,{h:'Sima',p:'Sekoita simaa. Sweepy lisää rusinoita koko ajan.',btn:'Sekoita',ms:9000,step:()=>R(6,10),decay:.6,msgs:['Rusina lisätty.','Toinen rusina lisätty.','Sweepy lisäsi kolmannen rusinan. Varmuuden vuoksi.']});
  const v=await meter(t,{h:'Ilmapallo',p:'Pumppaa ilmapallo täyteen. Lopeta ennen kuin se poksahtaa! Täydellinen pallo on 85–100 %.',btn:'Pumppaa',stop:'Valmis',ms:20000,step:()=>R(4,11),max:100,art:'<div class="sxball" id="sxball"></div>',onSet:v=>{const b=q('#sxball');if(b)b.style.transform=`scale(${.3+Math.min(v,100)/100*.9})`}});
  if(v>100){bad();await say(t,'<h2>POKS!</h2>','<p>Pallo poksahti. Sweepy säikähti ja imuroi palasat. Ja vähän muutakin.</p>')}
  else if(v>=85){H.trophy('pallo');yay();await say(t,'<h2>Täydellinen pallo!</h2>',`<p>${Math.round(v)} %. Sweepy kiinnitti sen itseensä ja leijuu nyt kattoon.</p>`)}
  else await say(t,'<h2>Vähän lässähtänyt</h2>',`<p>${Math.round(v)} %. Sweepy kutsuu sitä ”moderniksi”.</p>`);
  const LK=['Lakki osui lokkiin. Lokki on nyt ylioppilas.','Lakki osui Pakkasen lentokoneeseen. Kone laskeutui juhlimaan.','Lakki osui Sweepyyn. Vappu on virallisesti alkanut!'];
  for(let i=0;i<3;i++){await say(t,'<h2>Lakitus</h2>',i?'<p>Uusi yritys. Tähtää Sweepyyn.</p>':'<p>Heitä ylioppilaslakki Sweepyn päähän.</p>','Heitä lakki');await say(t,'<h2>Lakitus</h2>',`<p>${LK[i]}</p>`,i<2?'Yritä uudelleen':'Jatka')}
  H.markPlayed('vappu');
  await cert(t,'VAPPUTODISTUS',['<b>Mitään ei poistettu.</b> Sima, pallot ja lakki olivat feikkejä.',`Simaa sekoitettu: ${Math.round(Math.min(s,100))} %. Rusinoita: liikaa.`,`${e(w)} on virallisesti vappuvalmis.`,'Lokki valmistui ylioppilaaksi. Onnea lokille.'],'VAPPU<br>1.5.<br>OK');close()})},
 juhannus(){const t=open('Juhannus');run(async()=>{
  const w=await pickWho(t);
  await say(t,'<h2>Hyvää juhannusta!</h2>',`<div class="sxart">${H.bot()}</div><p>Sweepy sytyttää juhannuskokon. Vilho toi mukanaan Irlannin sään.</p>`);
  const k=await meter(t,{h:'Kokko',p:'Puhalla kokkoon ennen kuin sade sammuttaa sen. Tarvitaan 100 %.',btn:'Puhalla',ms:15000,step:()=>R(5,9),decay:1.7,msgs:['Sataa.','Sataa sivuttain.','Vilho sanoo, että tämä on ihan normaali keli.','Kokko lepattaa!']});
  if(k>=100){H.trophy('kokko');yay();await say(t,'<h2>Kokko palaa!</h2>','<p>Sade lakkasi heti, kun kokko syttyi. Sitten se alkoi uudelleen.</p>')}
  else await say(t,'<h2>Kokko sammui</h2>','<p>Sweepy sytytti tilalle taskulampun. Tunnelma on lähes sama.</p>');
  const m=await tapField(t,{h:'Hyttysjahti',p:'Hätistä hyttyset ennen kuin ne syövät Sweepyn.',unit:'Hyttysiä',ms:12000,every:420,life:1300,art:()=>'<svg viewBox="0 0 40 30"><ellipse cx="20" cy="17" rx="7" ry="4" fill="#333"/><path d="M14 14l-10-9M26 14l10-9M20 13v-9" stroke="#333" stroke-width="2"/><path d="M13 17h-9" stroke="#333" stroke-width="2"/></svg>',msgs:['Läts!','Yksi vähemmän. 4 000 jäljellä.','Hyttynen pakeni Irlantiin.']});
  await choose(t,'<h2>Juhannustaika</h2>','<p>Poimi seitsemän kukkaa tyynyn alle. Sweepy näkee unessa tulevaisuuden.</p>',['Poimi kukat']);
  await say(t,'<h2>Uni</h2>',`<p>Näit unessa tulevan elämäsi: ${e(w)} ja robotti-imuri asuvat yhdessä mökillä. Imuri on Sweepy. Mökki on puhtaampi kuin koskaan.</p>`);
  H.markPlayed('juhannus');
  await cert(t,'JUHANNUSTODISTUS',['<b>Mitään ei poistettu.</b> Kokko, sade ja hyttyset olivat feikkejä.',`Hyttysiä hätistetty: ${m}.`,`${e(w)} on virallisesti juhannuskelpoinen.`,'Vilhon sade jatkuu. Se on hänen mielestään hyvä asia.'],'KESÄ<br>2027');close()})}
};

/* ===================== 5. Tee oma jäynä: build a Sweepy Pocket prank link for a friend ===================== */
const OSTG=[['perm','Käyttöoikeudet'],['scan','Skannaus'],['battery','Akku tyhjenee'],['call','Puhelu Sweepyltä'],['selfie','Kasvojentunnistus'],['autoc','Viesti äidille'],['crack','Näytönsuoja halkeaa'],['share','Jakaminen kaikille'],['shake','Ravistus'],['heat','Ylikuumeneminen'],['crash','Uudelleenkäynnistys'],['destruct','Itsetuho']];
const OTH=[['std','Sweepy Pocket'],['sail','Purjehdus'],['tieto','Kaikkitietäjä'],['vpk','VPK'],['irl','Irlanti'],['hm','Hermomyrkky']];
function editor(){
  const t=open('Tee oma jäynä');
  body(`<div class="sxc1"><h2>Tee oma jäynä</h2><p>Kokoa jäynä kaverille. Saat linkin, joka avautuu Sweepy Pocketissa. Kaikki kirjoittamasi näkyy pelkkänä tekstinä, ja loppuruudussa kerrotaan, että jäynä on tehty tällä editorilla.</p>
  <label>Kenelle? <input id="sxw" maxlength="20" autocomplete="off" placeholder="Kaverin nimi"></label>
  <label>Allekirjoitus <input id="sxf" maxlength="20" autocomplete="off" placeholder="Oma nimesi"></label>
  <label>Teema <select id="sxth">${OTH.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>
  <p><b>Kohtaukset</b> (2–7, järjestyksessä). Todistus tulee aina loppuun.</p><div class="sxchips" id="sxs">${OSTG.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('')}</div>
  <label>Varoitusteksti <input id="sxa" maxlength="80" autocomplete="off" placeholder="Puhelimessasi on 47 kriittistä ongelmaa."></label>
  <label>Viesti, jonka Sweepy ”kirjoittaa” <input id="sxb2" maxlength="80" autocomplete="off" placeholder="sweepy on paras ystäväni"></label>
  <label>Sweepyn repliikki puhelussa <input id="sxc" maxlength="120" autocomplete="off" placeholder="Moi! Soitan puhelimesta, jota yritän korjata."></label>
  <label>Loppuviesti <input id="sxd" maxlength="160" autocomplete="off" placeholder="Hyvää päivää! Mitään ei tapahtunut."></label>
  <button class="sxbig" id="sxn">Tee linkki</button><p class="sxnote" id="sxm"></p><div id="sxout"></div></div>`);
  const order=[];qq('#sxs button').forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=order.indexOf(k);if(i>=0)order.splice(i,1);else if(order.length<7)order.push(k);qq('#sxs button').forEach(x=>{const n=order.indexOf(x.dataset.k);x.className=n>=0?'on':'';x.dataset.o=n>=0?n+1:''});blip()});
  q('#sxn').onclick=async()=>{
    const w=clean(q('#sxw').value,20);if(!w){bad();q('#sxm').textContent='Kirjoita kaverin nimi.';return}
    if(order.length<2){bad();q('#sxm').textContent='Valitse vähintään kaksi kohtausta.';return}
    const j={v:1,w,f:clean(q('#sxf').value,20),t:q('#sxth').value,s:order,a:clean(q('#sxa').value,80),b:clean(q('#sxb2').value,80),c:clean(q('#sxc').value,120),d:clean(q('#sxd').value,160)};
    const link=H.phoneUrl+'#oma='+b64e(JSON.stringify(j));H.trophy('jaynaaja');ok();
    q('#sxm').textContent='Linkki on valmis. Lähetä se kaverille.';
    q('#sxout').innerHTML=`<textarea id="sxl" readonly rows="4"></textarea><button id="sxcp">Kopioi linkki</button>`;q('#sxl').value=link;
    q('#sxcp').onclick=async()=>{q('#sxl').select();try{await navigator.clipboard.writeText(link);q('#sxm').textContent='Linkki kopioitu.'}catch(x){try{document.execCommand('copy');q('#sxm').textContent='Linkki kopioitu.'}catch(y){q('#sxm').textContent='Valitse linkki ja kopioi se itse.'}}}};
}
/* reads an own-prank link; returns safe, length-limited data or null (used by Sweepy Pocket) */
function omaRead(s){
  let j;try{j=JSON.parse(b64d(String(s||'')))}catch(x){return null}
  if(!j||j.v!==1)return null;
  const st=Array.isArray(j.s)?j.s.filter(k=>OSTG.some(o=>o[0]===k)).slice(0,7):[];
  if(!clean(j.w,20)||st.length<2)return null;
  return {w:clean(j.w,20),f:clean(j.f,20),t:OTH.some(o=>o[0]===j.t)?j.t:'std',s:st,a:clean(j.a,80),b:clean(j.b,80),c:clean(j.c,120),d:clean(j.d,160)};
}

/* ===================== 6. Sweepyn seikkailu: a small platform game through everyone's world ===================== */
const W=[
 {n:'Toivon satama',sky:['#7cc6ff','#d8f0ff'],g:'#c99a5b',top:'#8a6a3a',haz:'#2f7fb8',en:'lokki',
  m:['............................................................................',
     '............................................................................',
     '...........................o.o....................................o.o.......',
     '..........................=====..................................=====......',
     '..............o.o.o..........................o.o.o...........................',
     '.............=======.......................=======..................o....G..',
     '.....o.o.................E..........o.o...................E.........===..###.',
     '....=====.........#############....=====............###########..........###.',
     '.S.........E......#############..................E..###########...E......###.',
     '############~~~~###############~~~~#################~~~##################~~###']},
 {n:'Joelin kirjasto',sky:['#3a2a6e','#8a6ad8'],g:'#6b4a2a',top:'#a0783c',haz:'#ff4f7a',en:'kirja',
  m:['............................................................................',
     '...........................................F................................',
     '.....................o.o.o.........................o.o.o.....................',
     '....................=======.......................=======....................',
     '.........o.o...............................F...............................G.',
     '........=====..........E..........o.o.o.........................o.o......###',
     '..................###########....=======..............E.........=====....####',
     '..........E.......###########...................#############...........####',
     '.S................###########......E............#############.....E.....####',
     '#############~~~~############~~~~##########~~~~##############~~~~############']},
 {n:'Juliuksen paloasema',sky:['#ff9a5a','#ffe0b0'],g:'#7a1a1a',top:'#c0261b',haz:'#ff7a00',en:'liekki',
  m:['............................................................................',
     '............................................................................',
     '...............o.o.o..................o.o.o...........................o.o...',
     '..............=======................=======.........................==.....',
     '.....................................................o.o.o.......o.o.......G',
     '.......o.o.................E.....................E...=====.......====...####',
     '......=====..........#########........E.........#######.........E.......####',
     '.....................#########..............############................####',
     '.S..........E........#########.....##########...############....##########.##',
     '##############~~~~~##########~~~~~##########~~~~#############~~~~###########']},
 {n:'Vilhon Irlanti',sky:['#8aa0b0','#c8d8e0'],g:'#3a7a2a',top:'#5ac04a',haz:'#3a5a8a',en:'lammas',
  m:['............................................................................',
     '............................................................................',
     '..........o.o.o.....................o.o.o.....................o.o.o.........',
     '.........=======...................=======...................=======........',
     '............................................................................',
     '.....................o.o.o....................o.o.o.......................G.',
     '...................=========...E.............=======...........E.........###',
     '..........E.....................#########...................#########....###',
     '.S.....................E........#########........E..........#########....###',
     '################~~~~########################~~~~###########################']},
 {n:'Pakkasen lentokone',sky:['#2a8fe6','#bfe6ff'],g:'#dfe8f0',top:'#ffffff',haz:'#7a8a9a',en:'pilvi',
  m:['............................................................................',
     '..................................F.........................................',
     '............o.o.o.........................o.o.o...................o.o.o.....',
     '...........=======.......................=======.................=====......',
     '............................................................................',
     '.....o.o..............o.o.o.........F..............o.o.o..................G.',
     '....=====............=======.............E........=======.........E......###',
     '...............E...................######.....................#######....###',
     '.S.........................E.......######...........E.........#######....###',
     '##########~~~~~~##########~~~~###############~~~~~~##########~~###########~~#']}
];
const BOSS=['....................','....................','....................','....................','....................','.....====....====...','....................','....................','.S..................','####################'];
const SV={get:()=>{try{return JSON.parse(localStorage.getItem('sweepy-seikkailu')||'{}')||{}}catch(x){return {}}},set:o=>{try{localStorage.setItem('sweepy-seikkailu',JSON.stringify(o))}catch(x){}}};
function stopGame(){if(game){game.stop();game=null}}
function adventure(){
  const t=open('Sweepyn seikkailu');const sv=SV.get(),done=sv.done||0;
  body(`<div class="sxc1"><h2>Sweepyn seikkailu</h2><p>Sweepy kulkee jokaisen kaverin maailman läpi ja kohtaa lopussa Anton 9000:n. Hyppää vihollisten päälle, kerää murut ja ehdi maaliin.</p><p class="sxsmall">Näppäimet: nuolet tai A ja D, hyppy välilyönnillä tai ylänuolella. Puhelimessa: napit ruudun alalaidassa.</p><div class="sxlv">${W.map((w,i)=>`<button data-l="${i}" ${i>done?'disabled':''}>${i+1}. ${w.n}${(sv.c||{})[i]?' ✓':''}</button>`).join('')}<button data-l="5" ${done<5?'disabled':''}>6. Anton 9000</button></div></div>`);
  qq('.sxlv [data-l]').forEach(b=>b.onclick=()=>{blip();level(+b.dataset.l)});
}
function level(L){
  const t=open(L<5?`Sweepyn seikkailu · ${W[L].n}`:'Sweepyn seikkailu · Anton 9000');
  body(`<div class="sxgame"><canvas id="sxcv" width="320" height="160"></canvas><div class="sxhud" id="sxhud"></div><div class="sxpad"><button data-k="l" aria-label="Vasemmalle">◀</button><button data-k="r" aria-label="Oikealle">▶</button><button data-k="j" class="j" aria-label="Hyppää">Hyppy</button></div></div>`);
  const cv=q('#sxcv'),x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  const w=L<5?W[L]:{n:'Anton 9000',sky:['#12001c','#7a12b0'],g:'#2a0a3a',top:'#ff2bd6',haz:'#000',en:'',m:BOSS};
  const TS=16,MWd=Math.max(...w.m.map(r=>r.length)),map=w.m.map(r=>r.padEnd(MWd,'.').split('')),MH=map.length,MW=MWd;
  let sx0=1,sy0=8;map.forEach((r,y)=>r.forEach((c,xx)=>{if(c==='S'){sx0=xx;sy0=y;r[xx]='.'}}));
  const solid=(cx,cy)=>{if(cx<0||cx>=MW)return true;if(cy<0)return false;if(cy>=MH)return false;const c=map[cy][cx];return c==='#'||c==='='};
  const ens=[];map.forEach((r,y)=>r.forEach((c,xx)=>{if(c==='E'||c==='F'){ens.push({x:xx*TS,y:y*TS,vx:c==='F'?0:-.6,f:c==='F',y0:y*TS,ph:R(0,6),dead:0});r[xx]='.'}}));
  const crumbs=[];map.forEach((r,y)=>r.forEach((c,xx)=>{if(c==='o'){crumbs.push({x:xx*TS+8,y:y*TS+8,got:0});r[xx]='.'}}));
  const p={x:sx0*TS,y:sy0*TS,vx:0,vy:0,on:0,face:1,hurt:0};let cam=0,keys={},got=0,won=false,deaths=0,msg='',msgT=0;
  const boss=L===5?{x:15*TS,y:9*TS-28,vx:-1.1,hp:3,cool:90,inv:0}:null,bottles=[];
  const img=new Image();img.src=H.KA;
  const say2=s=>{msg=s;msgT=120};
  const respawn=()=>{deaths++;p.x=sx0*TS;p.y=sy0*TS;p.vx=p.vy=0;p.hurt=60;bad();say2(P(['Au!','Sweepy pyyhki pölyt ja jatkaa.','Uusi yritys!','Sweepy ei luovuta.']))};
  const kd=k=>{if(['ArrowLeft','a','A'].includes(k.key))keys.l=1;if(['ArrowRight','d','D'].includes(k.key))keys.r=1;if(['ArrowUp','w','W',' '].includes(k.key)){keys.j=1;k.preventDefault()}};
  const ku=k=>{if(['ArrowLeft','a','A'].includes(k.key))keys.l=0;if(['ArrowRight','d','D'].includes(k.key))keys.r=0;if(['ArrowUp','w','W',' '].includes(k.key))keys.j=0};
  addEventListener('keydown',kd);addEventListener('keyup',ku);
  qq('.sxpad button').forEach(b=>{const k=b.dataset.k,on=ev=>{ev.preventDefault();keys[k]=1},off=()=>keys[k]=0;b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)});
  const hit=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
  const move=(o,w2,h2)=>{o.x+=o.vx;if(o.vx>0&&(solid(Math.floor((o.x+w2)/TS),Math.floor(o.y/TS))||solid(Math.floor((o.x+w2)/TS),Math.floor((o.y+h2-1)/TS)))){o.x=Math.floor((o.x+w2)/TS)*TS-w2-.01;o.vx=0;o.bump=1}
    if(o.vx<0&&(solid(Math.floor(o.x/TS),Math.floor(o.y/TS))||solid(Math.floor(o.x/TS),Math.floor((o.y+h2-1)/TS)))){o.x=(Math.floor(o.x/TS)+1)*TS+.01;o.vx=0;o.bump=1}
    o.y+=o.vy;o.on=0;
    if(o.vy>0&&(solid(Math.floor(o.x/TS),Math.floor((o.y+h2)/TS))||solid(Math.floor((o.x+w2-1)/TS),Math.floor((o.y+h2)/TS)))){o.y=Math.floor((o.y+h2)/TS)*TS-h2;o.vy=0;o.on=1}
    if(o.vy<0&&(solid(Math.floor(o.x/TS),Math.floor(o.y/TS))||solid(Math.floor((o.x+w2-1)/TS),Math.floor(o.y/TS)))){o.y=(Math.floor(o.y/TS)+1)*TS;o.vy=0}};
  const hazAt=(o,w2,h2)=>{const cy=Math.floor((o.y+h2)/TS),a=map[cy]&&map[cy][Math.floor((o.x+w2/2)/TS)];return a==='~'};
  let jl=0;
  const step=()=>{
    if(won)return;
    p.vx=(keys.r?2:0)-(keys.l?2:0);if(p.vx)p.face=Math.sign(p.vx);
    if(keys.j&&p.on&&!jl){p.vy=-7.8;snd(520,.08,'square',.04,0,780)}jl=keys.j;
    if(!keys.j&&p.vy<-3)p.vy=-3;
    p.vy=Math.min(7,p.vy+.42);move(p,12,13);if(p.hurt)p.hurt--;
    if(p.y>MH*TS+20||hazAt(p,12,13)){respawn();return}
    for(const c of crumbs)if(!c.got&&hit(p.x,p.y,12,13,c.x-4,c.y-4,8,8)){c.got=1;got++;snd(1200,.05,'triangle',.04)}
    for(const n of ens){if(n.dead){n.dead++;continue}
      if(n.f){n.ph+=.04;n.x+=Math.sin(n.ph)*.7;n.y=n.y0+Math.sin(n.ph*1.7)*10}
      else{n.vy=Math.min(6,(n.vy||0)+.42);const vx=n.vx;n.bump=0;move(n,14,12);if(n.bump)n.vx=-vx;else n.vx=vx;
        if(n.on&&!solid(Math.floor((n.x+(n.vx>0?14:-1))/TS),Math.floor((n.y+13)/TS)))n.vx=-n.vx}
      if(!p.hurt&&hit(p.x,p.y,12,13,n.x,n.y,14,12)){if(p.vy>.5&&p.y+10<n.y+6){n.dead=1;p.vy=-5;snd(300,.1,'square',.05,0,120);say2(P(['Pois tieltä!','Hyppy!','Sweepy 1 – '+w.en+' 0']))}else{respawn();return}}}
    if(boss){boss.x+=boss.vx;if(boss.x<2*TS||boss.x>17*TS)boss.vx=-boss.vx;if(boss.inv)boss.inv--;
      if(--boss.cool<=0){boss.cool=Math.max(40,100-(3-boss.hp)*25);bottles.push({x:boss.x+8,y:boss.y,vx:(p.x<boss.x?-1:1)*R(1.2,2.4),vy:-4.5})}
      for(const b of bottles){b.vy+=.2;b.x+=b.vx;b.y+=b.vy;if(!p.hurt&&hit(p.x,p.y,12,13,b.x,b.y,6,10)){b.y=999;respawn();return}}
      for(let i=bottles.length-1;i>=0;i--)if(bottles[i].y>MH*TS)bottles.splice(i,1);
      if(!boss.inv&&!p.hurt&&hit(p.x,p.y,12,13,boss.x,boss.y,24,28)){if(p.vy>.5&&p.y+10<boss.y+8){boss.hp--;boss.inv=60;p.vy=-6.5;boss.vx*=1.35;snd(200,.3,'sawtooth',.06,0,80);buzz(80);say2(['Anton 9000 kaatui!','”SE OLI VAAN VITSI!”','Anton säätää aurinkolasejaan.'][boss.hp]);if(boss.hp<=0)finish()}else{respawn();return}}}
    if(!boss){const gx=Math.floor((p.x+6)/TS),gy=Math.floor((p.y+6)/TS);if(map[gy]&&map[gy][gx]==='G')finish()}
    cam=Math.max(0,Math.min(MW*TS-320,p.x-140));if(msgT)msgT--;
  };
  const drawE=n=>{const X=n.x-cam,Y=n.y;x.save();x.translate(X,Y);
    if(w.en==='lokki'){x.fillStyle='#fff';x.fillRect(1,4,13,7);x.fillStyle='#c8ccd6';x.fillRect(3,1,8,4);x.fillStyle='#ffb000';x.fillRect(13,6,3,2);x.fillStyle='#000';x.fillRect(11,5,1,1)}
    else if(w.en==='kirja'){x.fillStyle='#d62828';x.fillRect(1,2,12,9);x.fillStyle='#fff';x.fillRect(2,3,10,1);x.fillRect(2,9,10,1);x.fillStyle='#000';x.fillRect(4,5,2,2);x.fillRect(9,5,2,2)}
    else if(w.en==='liekki'){x.fillStyle='#ff7a00';x.beginPath();x.moveTo(7,0);x.lineTo(14,12);x.lineTo(0,12);x.fill();x.fillStyle='#ffd23f';x.fillRect(5,6,4,6)}
    else if(w.en==='lammas'){x.fillStyle='#fff';x.fillRect(1,2,12,8);x.fillStyle='#222';x.fillRect(11,3,4,4);x.fillRect(3,10,2,2);x.fillRect(9,10,2,2)}
    else{x.fillStyle='#fff';x.fillRect(0,4,14,7);x.fillRect(3,1,8,4);x.fillStyle='#7a8a9a';x.fillRect(4,6,2,2);x.fillRect(9,6,2,2)}
    x.restore()};
  const draw=()=>{
    const gr=x.createLinearGradient(0,0,0,160);gr.addColorStop(0,w.sky[0]);gr.addColorStop(1,w.sky[1]);x.fillStyle=gr;x.fillRect(0,0,320,160);
    const c0=Math.floor(cam/TS);
    for(let yy=0;yy<MH;yy++)for(let xx=c0;xx<c0+22&&xx<MW;xx++){const c=map[yy][xx],X=xx*TS-cam,Y=yy*TS;
      if(c==='#'){x.fillStyle=w.g;x.fillRect(X,Y,TS,TS);if(yy===0||map[yy-1][xx]!=='#'){x.fillStyle=w.top;x.fillRect(X,Y,TS,4)}}
      else if(c==='='){x.fillStyle=w.top;x.fillRect(X,Y,TS,5);x.fillStyle=w.g;x.fillRect(X,Y+5,TS,2)}
      else if(c==='~'){x.fillStyle=w.haz;x.fillRect(X,Y+5,TS,11);x.fillStyle='#ffffff55';x.fillRect(X+((xx*5)%10),Y+6,5,1)}
      else if(c==='G'){x.fillStyle='#555';x.fillRect(X+7,Y-16,2,32);x.fillStyle='#ffd23f';x.fillRect(X+9,Y-16,10,7)}}
    for(const c of crumbs)if(!c.got){x.fillStyle='#d9a25a';x.fillRect(c.x-cam-3,c.y-3,6,6);x.fillStyle='#7a5230';x.fillRect(c.x-cam-1,c.y-1,2,2)}
    for(const n of ens)if(!n.dead)drawE(n);else if(n.dead<20){x.fillStyle='#fff';x.fillRect(n.x-cam+4,n.y+8,6,2)}
    if(boss){if(!(boss.inv%10>5)){if(img.complete&&img.naturalWidth)x.drawImage(img,boss.x-cam,boss.y,24,28);else{x.fillStyle='#ff2bd6';x.fillRect(boss.x-cam,boss.y,24,28)}}
      x.fillStyle='#ff2bd6';for(let i=0;i<boss.hp;i++)x.fillRect(boss.x-cam+i*9,boss.y-6,7,3);
      for(const b of bottles){x.fillStyle='#3a9d5a';x.fillRect(b.x-cam,b.y+3,6,7);x.fillRect(b.x-cam+2,b.y,2,3)}}
    if(!(p.hurt%8>4)){const X=Math.round(p.x-cam),Y=Math.round(p.y);x.fillStyle='#ececf2';x.fillRect(X,Y+2,12,10);x.fillRect(X+1,Y+1,10,12);x.fillStyle='#1b2430';x.fillRect(X+2,Y+4,8,4);x.fillStyle='#fff';x.fillRect(X+(p.face>0?5:3),Y+5,2,2);x.fillRect(X+(p.face>0?8:6),Y+5,2,2);x.fillStyle='#e0115f';x.fillRect(X+5,Y-2,2,3)}
    q('#sxhud').textContent=`${w.n} · murut ${got}/${crumbs.length}${boss?` · Anton ${boss.hp}/3`:''}${msgT?' · '+msg:''}`;
  };
  let raf=0,last=0,acc=0,stopped=false;
  const loop=ts=>{if(stopped)return;if(!last)last=ts;acc+=Math.min(100,ts-last);last=ts;while(acc>=16.7){step();acc-=16.7}draw();raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  game={stop:()=>{stopped=true;cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku)},dbg:{p,keys,map,ens,crumbs,finish:()=>finish()}};
  function finish(){if(won)return;won=true;yay();const sv=SV.get();
    if(L<5){sv.done=Math.max(sv.done||0,L+1);if(got===crumbs.length&&crumbs.length){(sv.c=sv.c||{})[L]=1;H.trophy('murut')}if(sv.done>=5)H.trophy('maailmat')}else H.trophy('anton9000');
    SV.set(sv);
    setTimeout(()=>{if(t!==tok)return;stopGame();body(`<div class="sxc1"><h2>${L<5?`${w.n} läpäisty!`:'Anton 9000 voitettu!'}</h2><div class="sxart">${L<5?H.bot():`<img src="${H.KA}" alt="" class="sxko">`}</div><p>Murut: ${got}/${crumbs.length} · kaatumisia: ${deaths}</p><p>${L<4?'Seuraava maailma on auki.':L===4?'Edessä on enää yksi vastus. Hän käyttää aurinkolaseja.':'Anton myöntää tappion. Hän vaatii uusintaa pizzan jälkeen.'}</p><button class="sxbig" id="sxn">${L<5?'Seuraava':'Takaisin'}</button><button id="sxm2">Maailmakartta</button></div>`);
      q('#sxn').onclick=()=>{blip();L<5?level(L+1):adventure()};q('#sxm2').onclick=()=>{blip();adventure()}},900);
  }
}

/* ===================== 7. Jäynäsota, osa 3: the surprise party. Opens on the premiere day (hosts decide) ===================== */
const FLAME='<svg viewBox="0 0 20 30" class="fl"><path d="M10 2q8 10 6 18t-6 8q-8-2-6-10t6-16z" fill="#ff9a1f"/><path d="M10 12q4 6 3 10t-3 4q-4-1-3-5t3-9z" fill="#ffe27a"/></svg>';
const CAKE='<svg viewBox="0 0 160 90"><rect x="14" y="40" width="132" height="44" rx="8" fill="#f6d6b0" stroke="#7a4a20" stroke-width="3"/><path d="M14 52q11 10 22 0t22 0 22 0 22 0 22 0 22 0" fill="none" stroke="#ff4fa3" stroke-width="7"/><rect x="26" y="18" width="108" height="26" rx="6" fill="#fff" stroke="#7a4a20" stroke-width="3"/><circle cx="44" cy="30" r="4" fill="#e63946"/><circle cx="80" cy="30" r="4" fill="#e63946"/><circle cx="116" cy="30" r="4" fill="#e63946"/></svg>';
const SUS=[['Toivo','Toivo oli moottoriveneessä koko yön. Hän ei osaa vieläkään sammuttaa sitä.'],['Joel','Joel luennoi naapurille banaaneista kello 3. Naapuri vahvistaa. Itkien.'],['Julius','Julius oli paloharjoituksissa. Hän sammutti kaikki kynttilät, myös väärät.'],['Vilho','Vilho oli Irlannissa. Ainakin henkisesti. Sadetakki on yhä märkä.'],['Pakkanen','Pakkanen pidätti hengitystään koko yön. Ilma on hermomyrkkyä. Hänellä ei ollut aikaa jäynätä.'],['Anton','Anton oli klubilla ostamassa Grey Goosea. Pakkanen todistaa. Väsyneenä. Aurinkolasit sisällä ovat epäilyttävät, mutta eivät todiste.']];
const AVC={Toivo:'#2f7fb8',Joel:'#5b3cc4',Julius:'#d62828',Vilho:'#169b62',Pakkanen:'#1b2a4a',Anton:'#111'};
function osa3(){
  const t=open('JÄYNÄSOTA, OSA 3');root.classList.add('o3');
  run(async()=>{
    body('<div class="sxc1 o3t"><p class="sxsmall">Postituslista esittää</p><h2>JÄYNÄSOTA</h2><p class="sxbig2">OSA 3: YLLÄTYS</p><p class="sxsmall">Ensi-ilta 27.1.2027</p></div>');
    snd(55,2,'sawtooth',.05);await sleep(2600,t);
    const w=H.friends[await choose(t,'<h2>Kuka olet?</h2>','<p>Postituslistalla on salainen suunnitelma. Anton ei saa tietää siitä mitään.</p>',H.friends)];
    const oth=H.friends.filter(n=>n!==w);
    /* 1. the plan: a group chat without Anton, where someone keeps deleting messages */
    body(`<div class="sxc1"><h2>Ryhmächat</h2><p class="sxsmall">Postituslista (ilman Antonia) · 5 jäsentä</p><div class="sxchat" id="sxch"></div><div class="sxopts" id="sxco"></div></div>`);
    const box=q('#sxch');
    const msg=async(who,txt,cls='')=>{const d=document.createElement('div');d.className='sxmsg '+cls;d.innerHTML=`<small>${e(who)}</small><span>${e(txt)}</span>`;box.append(d);box.scrollTop=1e5;snd(cls==='me'?880:cls==='unk'?220:660,.06,'sine',.04);buzz(8);await sleep(1100,t);return d};
    const reply=async opts=>{const c=q('#sxco');c.innerHTML=opts.map((o,i)=>`<button data-i="${i}">${e(o)}</button>`).join('');
      const i=await new Promise((r,j)=>c.querySelectorAll('button').forEach(b=>b.onclick=()=>t===tok?r(+b.dataset.i):j(new Gone())));c.innerHTML='';blip();await msg(w,opts[i],'me');return i};
    const L1={Toivo:'Yllätysjuhlat Antonille 27.1. Kukaan ei kerro hänelle. KUKAAN.',Joel:'Fakta: 87 % yllätysjuhlista paljastuu etukäteen. Keksin tuon luvun juuri.',Julius:'Minä hoidan kynttilät. Sammutin on jo valmiina.',Vilho:'Tuon mukanani Irlannin sään. Se on lahja.',Pakkanen:'Ei kahvia. Ei vettä. Ilmaa vain pakon edessä.'};
    const ms=[];for(const n of oth)ms.push(await msg(n,L1[n]));
    const r1=await reply(['Minä tuon kakun.','Minä pidän Antonin kiireisenä.','Minä en kerro mitään. Lupaan.']);
    await msg('???','kuulostaa kivalta. saanko minäkin tulla?','unk');
    await msg(oth[0],'Kuka tuo on?');await msg(oth[1],'Ryhmässä on viisi jäsentä. Nyt kuusi.');
    for(const d of ms){d.classList.add('del');d.querySelector('span').textContent='??? poisti tämän viestin';snd(140,.12,'sawtooth',.04);await sleep(500,t)}
    await msg('???','hups. siivosin vähän. se on minun juttuni.','unk');
    await msg(oth[2],'Joku jäynää meitä. Juhlat pidetään silti.');
    await reply(['Kukaan ei jäynää postituslistaa.','Tämä on Antonin tekosia.','Ehkä se on vain pölyä.']);
    await say(t,'<h2>Selvä.</h2>',`<p>Juhlat ovat 27.1. ${r1===0?`${e(w)} tuo kakun.`:r1===1?`${e(w)} pitää Antonin kiireisenä.`:`${e(w)} ei kerro mitään.`} Ja joku, joka ei ole postituslistalla, lukee kaiken.</p>`);
    /* 2. the cake: Pakkanen checks the ingredients, then someone tries to vacuum the decorations */
    const ING=[['Jauhot',0],['Sokeri',0],['Kananmunat',0],['Vesi',1],['Kahvi',1],['Mansikat',0],['Kerma',0],['Ilmaa (vatkaten)',1]];
    body(`<div class="sxc1"><h2>Kakku</h2><p>Valitse kakkuun neljä ainesta. Pakkanen tarkastaa reseptin.</p><div class="sxchips" id="sxing">${ING.map(([n],i)=>`<button data-i="${i}">${n}</button>`).join('')}</div><button class="sxbig" id="sxn" disabled>Leivo</button><p class="sxnote" id="sxm"></p></div>`);
    const pickI=new Set();qq('#sxing button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;pickI.has(i)?pickI.delete(i):pickI.size<4&&pickI.add(i);qq('#sxing button').forEach(x=>x.className=pickI.has(+x.dataset.i)?'on':'');q('#sxn').disabled=pickI.size!==4;blip()});
    await btnWait('#sxn',t);
    const veto=[...pickI].filter(i=>ING[i][1]).map(i=>ING[i][0]);
    await say(t,'<h2>Pakkasen lausunto</h2>',`<div class="sxart o3cake">${CAKE}</div><p>${veto.length?`”${e(veto.join(', '))}? Hermomyrkkyä. Kakku hyväksytään, mutta minä syön vain kynttilät.”`:'”Ei vettä, ei kahvia, ei ilmaa. Ensimmäinen turvallinen kakku ikinä.” Pakkanen itki vähän.'}</p>`);
    const sv=await tapField(t,{h:'Suojele kakkua',p:'Joku yrittää imuroida kakun koristeet. Napauta pölypilvet pois. Älä napauta mansikoita.',unit:'Pölypilviä',ms:12000,every:480,life:1500,cls:'o3f',
      art:()=>'<svg viewBox="0 0 50 36"><path d="M10 28q-8 0-8-7t8-7q2-10 13-10t14 9q10-1 11 8t-10 9z" fill="#9aa3ad" stroke="#4a525c" stroke-width="2.5"/><circle cx="18" cy="20" r="2" fill="#4a525c"/><circle cx="30" cy="18" r="2" fill="#4a525c"/></svg>',
      bad:{art:'<svg viewBox="0 0 40 40"><path d="M20 36q-14-8-14-20q0-8 14-8t14 8q0 12-14 20z" fill="#e63946" stroke="#7a1010" stroke-width="2.5"/><path d="M14 8l6 4 6-4" stroke="#169b62" stroke-width="4" fill="none"/></svg>',msg:'Mansikka! Se kuului kakkuun.'},
      msgs:['Pölypilvi torjuttu!','Joku piippasi pettyneesti.','Kuului imurin ääni. Kaukaa.']});
    await say(t,`<h2>${sv>=10?'Kakku pelastui!':'Kakku selvisi. Melkein.'}</h2>`,`<p>Torjuit ${sv} pölypilveä. ${sv>=10?'Koristeet ovat paikallaan.':'Yksi kirsikka puuttuu. Lattialla on renkaanjäljet.'}</p>`);
    /* 3. candles: nine trick candles that relight */
    body(`<div class="sxc1"><h2>Kynttilät</h2><p>Julius testaa kynttilät. Sammuta ne. Kaikki yhdeksän yhtä aikaa, jos pystyt.</p><div class="sxcake"><div class="sxcand" id="sxcd">${[...Array(9).keys()].map(i=>`<button data-i="${i}" class="lit" aria-label="Kynttilä ${i+1}">${FLAME}<i></i></button>`).join('')}</div>${CAKE}</div><div class="sxst"><span>Sammuksissa: <b id="sxh">0</b>/9</span><span id="sxt"></span></div><p class="sxnote" id="sxm"></p></div>`);
    let allOut=false;const cs=qq('#sxcd button'),out=()=>cs.filter(b=>!b.classList.contains('lit')).length;
    const upd=()=>{q('#sxh').textContent=out();if(out()===9&&!allOut){allOut=true;H.trophy('kynttila');yay();q('#sxm').textContent='Kaikki sammuivat! Julius on vaikuttunut.'}};
    cs.forEach(b=>b.onclick=()=>{if(t!==tok||allOut||!b.classList.contains('lit'))return;b.classList.remove('lit');snd(R(300,420),.12,'triangle',.04);buzz(10);upd();
      setTimeout(()=>{if(t!==tok||allOut||!b.isConnected)return;b.classList.add('lit');snd(900,.04,'sine',.03);q('#sxm').textContent=P(['Se syttyi uudelleen!','Taikakynttilä. Joku vaihtoi ne.','Julius tarttui sammuttimeen.','Kynttilä nauroi. Melkein.']);upd()},R(1700,3200)*(window.__fast?3:1))});
    const t0=Date.now();while(!allOut&&Date.now()-t0<16000*fast()){q('#sxt').textContent=Math.ceil((16000*fast()-(Date.now()-t0))/1000/fast())+' s';await sleep(250,t)}
    if(!allOut){cs.forEach(b=>b.disabled=true);await say(t,'<h2>Kynttilät voittivat</h2>','<p>Julius sammutti ne sammuttimella. Kakku on nyt vaahdossa. Sweepy imuroi vaahdon. Hetkinen, Sweepy?</p>')}
    else await sleep(1400,t);
    /* interlude: meanwhile at the club, Anton buys Grey Goose by the bottle and Pakkanen intervenes, achieving nothing */
    const BOTTLE='<svg viewBox="0 0 20 52" aria-hidden="true"><rect x="7" y="1" width="6" height="6" rx="1" fill="#8a8f99"/><path d="M7 7h6v6q5 3 5 9v26q0 3-3 3H5q-3 0-3-3V22q0-6 5-9z" fill="#dfe8f2" stroke="#5a6a7a" stroke-width="1.5"/><rect x="4" y="27" width="12" height="11" rx="1" fill="#2a5aa8"/><path d="M5 23h10" stroke="#fff" stroke-width="2" opacity=".7"/></svg>';
    const PK=[['Pakkanen pitää Antonille esitelmän: vodka on hermomyrkkyä.','Anton tilasi kaksi pulloa lisää. Hermomyrkyn kunniaksi.',2],
      ['Pakkanen piilottaa Antonin lompakon.','Anton löysi toisen lompakon. Ja kolme pulloa.',3],
      ['Pakkanen kutsuu järjestyksenvalvojan.','Järjestyksenvalvoja istui Antonin pöytään. Kaksi pulloa lisää.',2],
      ['Pakkanen kaataa pullon pesualtaaseen.','Se oli tislattua vettä. Pakkanen kauhistui. Anton tilasi tilalle oikean.',2],
      ['Pakkanen pidättää hengitystään mielenosoituksena.','Kukaan ei huomannut. Anton tilasi Pakkaselle oman pullon. Anton joi sen.',1]];
    const PKB=['Pakkanen väliin!','Yritä uudelleen','Vielä kerran','Pakkanen ei luovuta','Viimeinen yritys'];
    await say(t,'<h2>Sillä välin klubilla</h2>',`<div class="sxart o3gg">${BOTTLE.repeat(3)}</div><p>Anton on ”kiireinen”. Hän ostaa Grey Goosea kuin huomista ei olisi. Pullo kerrallaan. Sitten kaksi kerrallaan.</p><p>Pakkanen näki kaiken. Pakkanen päättää tulla väliin.</p>`);
    body(`<div class="sxc1"><h2>Pakkanen tulee väliin</h2><div class="o3club" id="sxbt"></div><p class="sxbig2">Pulloja pöydässä: <b id="sxbn">0</b></p><button class="sxbig" id="sxpk">${PKB[0]}</button><p class="sxnote" id="sxm"></p><p id="sxm2"></p></div>`);
    let gg=0,pk=0,want=false,idle=0;
    const addB=n=>{for(let i=0;i<n;i++){gg++;const b=q('#sxbt');if(gg<=36)b.insertAdjacentHTML('beforeend',`<i>${BOTTLE}</i>`);else{b.dataset.more='+'+(gg-36)}}q('#sxbn').textContent=gg;snd(660+gg*8,.06,'triangle',.04);buzz(12)};
    q('#sxpk').onclick=()=>{want=true};addB(3);
    while(pk<PK.length){
      await sleep(1300,t);
      if(!want&&++idle<5){addB(1);continue}
      want=false;idle=0;const b=q('#sxpk');b.disabled=true;const [a,r,n]=PK[pk++];
      q('#sxm').textContent=a;q('#sxm2').textContent='';blip();await sleep(1500,t);
      q('#sxm2').textContent=r;bad();addB(n);await sleep(1200,t);
      if(pk<PK.length){b.textContent=PKB[pk];b.disabled=false}
    }
    await say(t,'<h2>Pakkasen saldo</h2>',`<p class="sxbig2">Väliintuloja: ${PK.length}. Onnistuneita: 0.</p><p>Grey Goose -pulloja: ${gg}. Anton: ”Pakkanen, tämä on kulttuuria.”</p><p>Pakkanen lähti kotiin tuulettamaan. Ikkunat hän piti kiinni.</p>`);
    /* 4. suspects: who is pranking the party? */
    const CLUE=['Kakun vieressä on renkaanjäljet.','Viestit poistettiin kello 03.12. Silloin kaikki nukkuivat. Paitsi jokin, joka latautui.','Kynttilöiden alla oli pölypussi.'];
    let wrong=0,shown=false,found=false;
    const susHTML=()=>`<div class="sxc1"><h2>Kuka jäynää juhlia?</h2><p>Todisteet:</p><ul class="sxlist">${CLUE.map(c=>`<li>${c}</li>`).join('')}</ul><p>Valitse epäilty.</p><div class="sxsus">${SUS.map(([n],i)=>`<button data-i="${i}"><span class="av" style="background:${AVC[n]}">${n[0]}</span>${n}</button>`).join('')}${shown?'<button data-i="x" class="unk"><span class="av">?</span>Tuntematon imuri</button>':''}</div><p class="sxnote" id="sxm"></p></div>`;
    const tried=new Set();
    while(!found){
      body(susHTML());tried.forEach(i=>{const b=q(`.sxsus [data-i="${i}"]`);if(b){b.disabled=true;b.classList.add('no')}});
      const i=await new Promise((r,j)=>qq('.sxsus button:not([disabled])').forEach(b=>b.onclick=()=>t===tok?r(b.dataset.i):j(new Gone())));blip();
      if(i==='x'){found=true;break}
      tried.add(i);wrong++;bad();const [n,al]=SUS[+i];
      await say(t,`<h2>${e(n)}?</h2>`,`<p>${e(al)}</p>${!shown?'<p class="sxnote">Hetkinen. Epäiltyjen listaan ilmestyi uusi nimi.</p>':''}`,'Takaisin todisteisiin');shown=true;
    }
    if(wrong<=2){H.trophy('etsiva');yay()}
    /* 5. the reveal and the vote */
    await say(t,'<h2>Se olin minä.</h2>',`<div class="sxart">${H.bot()}</div><p>Sweepy. Robotti-imuri. Kaikki jäynäsivät toisiaan kahden osan ajan, eikä kukaan koskaan kutsunut Sweepyä postituslistalle.</p><p>Sweepy luki ryhmächatin, imuroi viestit ja yritti imuroida kakun koristeet. ”Halusin vain kuulua porukkaan. Ja koristeet näyttivät pölyltä.”</p>`);
    const VOTE={Toivo:'Kyllä. Kunhan se ei osta venettä.',Joel:'Kyllä. Fakta: imurit ovat hyviä kuuntelijoita.',Julius:'Kyllä. Kunhan se ei imuroi sammutinta.',Vilho:'Kyllä. Sláinte!',Pakkanen:'Kyllä, jos se suodattaa ilman.'};
    body(`<div class="sxc1"><h2>Äänestys</h2><p class="sxbig2">Hyväksytäänkö Sweepy postituslistalle?</p><ul class="sxlist" id="sxv"></ul><div class="sxopts" id="sxco"></div></div>`);
    for(const n of oth){q('#sxv').insertAdjacentHTML('beforeend',`<li><b>${e(n)}:</b> ${e(VOTE[n])}</li>`);ok();await sleep(900,t)}
    const v=await choose(t,'<h2>Sinun äänesi</h2>',`<p>${e(w)}, neljä on äänestänyt. Ratkaise.</p>`,['Kyllä','Ei','Tyhjä']);
    if(v===0){H.trophy('jasen');yay()}
    await say(t,`<h2>${v===0?'Yksimielinen!':v===1?'Hyväksytty 4–1':'Hyväksytty 4–0, yksi tyhjä'}</h2>`,`<div class="sxart">${H.dressed('std')()}</div><p>Sweepy on postituslistan seitsemäs jäsen. ${v===0?'Sweepy piippasi niin onnellisesti, että naapurin imuri vastasi.':v===1?`Sweepy kirjasi ${e(H.gen(w))} äänen muistiin. Pysyvästi.`:'Sweepy tulkitsee tyhjän äänen salaiseksi kyllä-ääneksi.'}</p>`);
    /* the party itself */
    await say(t,'<h2>27.1. Kello 18.00</h2>','<p>Valot sammuvat. Ovi aukeaa. Anton astuu sisään aurinkolasit päässä.</p>','Huuda');
    body(`<div class="sxc1 o3party"><h2 class="o3y">YLLÄTYS!</h2><div class="sxart"><img src="${H.KA}" alt="" class="sxko"></div><p class="sxbig2">Onnea, Anton!</p><p>Anton: ”Tiesin koko ajan.”<br>Sweepy: ”Hän ei tiennyt.”</p><div class="o3conf" aria-hidden="true">${[...Array(24).keys()].map(i=>`<i style="left:${(i*41)%100}%;animation-delay:${(i%8)*.35}s;background:${['#ffd23f','#ff4fa3','#3dd6ff','#7dff6a'][i%4]}"></i>`).join('')}</div><button class="sxbig" id="sxn">Jatka</button></div>`);
    yay();await btnWait('#sxn',t);blip();
    H.markPlayed('osa3');
    await cert(t,'JÄYNÄSOTA, OSA 3: RAUHANSOPIMUS',['<b>Mitään ei poistettu.</b> Ryhmächat, kakku ja kynttilät olivat feikkejä.',`Kakun suojelija: ${e(w)}. Pölypilviä torjuttu: ${sv}.`,`Jäynääjä löytyi ${wrong?`${wrong+1}. yrityksellä`:'heti'}. Se oli imuri.`,`Antonin Grey Goose -pulloja: ${gg}. Pakkasen onnistuneita väliintuloja: 0.`,`Postituslistan uusi jäsen: Sweepy (${v===0?'yksimielisesti':'enemmistöllä'}).`,'Jäynäsota on ohi. Anton väittää yhä tienneensä kaiken.'],'27.1.<br>2027','Juhlat on pidetty');
    close();
  });
}

/* ---------- Sweepyn chatti: a link to the AI Sweepy page on Claude (the friends sign in with their own Claude account) ---------- */
const CHAT_URL='https://claude.ai/artifact/DYzbFHNr34Jnzu24RNR7D7';
function chat(){
  open('Sweepyn chatti');
  body(`<div class="sxc1"><h2>Sweepyn chatti</h2><div class="sxart">${H.bot()}</div><p>Tekoäly-Sweepy vastaa kysymyksiin, hakee tietoa netistä, muistaa juttusi ja pitää postituslistan yhteistä kalenteria ja listoja.</p><p>Chatti aukeaa selaimessa Claudessa. Kirjaudu omalla Claude-tililläsi. Jos sivu ei aukea, pyydä Antonia jakamaan se sinulle.</p><button class="sxbig" id="sxgo">Avaa Sweepyn chatti</button><h3>Linkki</h3><textarea id="sxurl" readonly rows="2">${CHAT_URL}</textarea><button id="sxcp">Kopioi linkki</button><p class="sxnote" id="sxm"></p></div>`);
  q('#sxgo').onclick=async()=>{blip();const ok=H.openUrl?await H.openUrl(CHAT_URL):false;q('#sxm').textContent=ok?'Chatti aukeaa selaimessa.':'Selain ei auennut. Kopioi linkki ja avaa se itse.'};
  q('#sxcp').onclick=async()=>{const a=q('#sxurl');a.select();try{await navigator.clipboard.writeText(CHAT_URL);q('#sxm').textContent='Linkki kopioitu.'}catch(x){try{document.execCommand('copy');q('#sxm').textContent='Linkki kopioitu.'}catch(y){q('#sxm').textContent='Valitse linkki ja kopioi se itse.'}}blip()};
}

/* ---------- tiles for the hosts' login screens ---------- */
const ICON={
 bile:'<svg viewBox="0 0 60 60"><path d="M10 50L22 14l24 24z" fill="#ffd23f" stroke="#7a5a00" stroke-width="3" stroke-linejoin="round"/><path d="M16 34l10 10M19 25l15 15" stroke="#ff4fa3" stroke-width="3"/><circle cx="44" cy="12" r="3" fill="#3dd6ff"/><circle cx="52" cy="24" r="3" fill="#7dff6a"/><circle cx="36" cy="6" r="2" fill="#ff4fa3"/></svg>',
 peli:'<svg viewBox="0 0 60 60"><rect x="4" y="16" width="52" height="30" rx="14" fill="#5b3cc4" stroke="#1b1040" stroke-width="3"/><path d="M14 31h12M20 25v12" stroke="#fff" stroke-width="4"/><circle cx="40" cy="28" r="3.5" fill="#ffd23f"/><circle cx="47" cy="34" r="3.5" fill="#ff4fa3"/></svg>',
 kortit:'<svg viewBox="0 0 60 60"><rect x="8" y="12" width="26" height="38" rx="4" fill="#fff" stroke="#123" stroke-width="3" transform="rotate(-12 21 31)"/><rect x="26" y="10" width="26" height="38" rx="4" fill="#ffd23f" stroke="#123" stroke-width="3" transform="rotate(10 39 29)"/><text x="34" y="36" font-size="16" font-family="Pixelify Sans,sans-serif" fill="#123">9</text></svg>',
 juhla:'<svg viewBox="0 0 60 60"><rect x="8" y="12" width="44" height="40" rx="5" fill="#fff" stroke="#123" stroke-width="3"/><rect x="8" y="12" width="44" height="11" fill="#e63946"/><path d="M18 8v8M42 8v8" stroke="#123" stroke-width="4"/><path d="M30 44l-7-7q-3-4 1-6t6 2q2-4 6-2t1 6z" fill="#ff4f7a"/></svg>',
 passi:'<svg viewBox="0 0 60 60"><rect x="12" y="6" width="36" height="48" rx="4" fill="#0b5a2a" stroke="#06331a" stroke-width="3"/><circle cx="30" cy="26" r="9" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M21 26h18M30 17q-5 9 0 18q5-9 0-18" stroke="#ffd23f" stroke-width="2" fill="none"/><path d="M20 44h20" stroke="#ffd23f" stroke-width="3"/></svg>',
 chat:'<svg viewBox="0 0 60 60"><path d="M6 14q0-6 6-6h36q6 0 6 6v20q0 6-6 6H26l-12 10v-10h-2q-6 0-6-6z" fill="#fff" stroke="#123" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="16" width="32" height="14" rx="7" fill="#1c2230"/><circle cx="24" cy="23" r="4" fill="#fff"/><circle cx="36" cy="23" r="4" fill="#fff"/></svg>',
 oma:'<svg viewBox="0 0 60 60"><path d="M10 48l4-12L40 10l8 8-26 26z" fill="#ffd23f" stroke="#7a5a00" stroke-width="3" stroke-linejoin="round"/><path d="M10 48l12-4" stroke="#7a5a00" stroke-width="3"/><path d="M36 14l8 8" stroke="#7a5a00" stroke-width="3"/></svg>'};
const TILES=[['chat','Sweepyn chatti','Tekoäly-Sweepy: kysy mitä vain',chat],['bile','Bilepeli','Postituslistan ilta, yksi laite kiertää',party],['peli','Sweepyn seikkailu','Viisi maailmaa ja Anton 9000',adventure],['kortit','Keräilykortit','Kortti jokaisesta pokaalista',cards],['juhla','Vuoden juhlat','Ystävänpäivä, pääsiäinen, vappu, juhannus',juhlat],['passi','Jäynäpassi','Siirrä edistyminen koneen ja puhelimen välillä',passport],['oma','Tee oma jäynä','Tee kaverille linkki omaan jäynään',editor]];
const tiles=fmt=>TILES.map(([k,n,s])=>fmt('sx-'+k,ICON[k],n,s)).join('');
const wire=()=>TILES.forEach(([k,,,f])=>{const b=document.getElementById('sx-'+k);if(b)b.onclick=()=>{blip();f()}});
/* a plain page in the #sx layer for a host's own screens (Sweepy Pocket's pet) */
const _page=title=>{const t=open(title);return {body,q,qq,alive:()=>t===tok}};
const api={init,tiles,wire,isOpen,close,_page,omaRead,OSTG,passRead,party,adventure,cards,passport,juhlat,editor,osa3,_game:()=>game&&game.dbg,JUHLA};
if(window.__fast)window.__SX=api;/* the test scripts drive the game through this */
return api;
})();
