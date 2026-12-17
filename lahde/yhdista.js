// Kopioi yhteinen moduuli (lahde/yhteiset/sx.js + sx.css) sekä koneversioon että Sweepy Pocketiin.
// Aja aina, kun muutat yhteisiä tiedostoja:  node lahde/yhdista.js
const fs=require('fs'),path=require('path');
const Y=path.join(__dirname,'yhteiset');
const js=fs.readFileSync(path.join(Y,'sx.js'),'utf8').trim(),css=fs.readFileSync(path.join(Y,'sx.css'),'utf8').trim();
for(const f of [path.join(__dirname,'app/resources/index.html'),path.join(__dirname,'../puhelin/index.html')]){
  let h=fs.readFileSync(f,'utf8');
  const put=(a,b,body,anchor)=>{const i=h.indexOf(a),j=h.indexOf(b);
    if(i>=0&&j>i){h=h.slice(0,i)+a+'\n'+body+'\n'+h.slice(j);return}
    const k=h.indexOf(anchor);if(k<0)throw new Error(f+': ei kohtaa '+anchor);h=h.slice(0,k)+a+'\n'+body+'\n'+b+'\n'+h.slice(k)};
  put('/*SX-CSS*/','/*SX-CSS-END*/',css,'</style>');
  put('/*SX-JS*/','/*SX-JS-END*/',js,'const kH=(s,k=0)=>');
  fs.writeFileSync(f,h);console.log('ok',path.relative(path.join(__dirname,'..'),f));
}
