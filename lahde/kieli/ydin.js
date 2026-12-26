/* Shared core for the language tools: finds the Finnish text in index.html and rebuilds it in another language.
   Text is found in the app's JavaScript string and template literals (parsed with acorn, so code is never guessed)
   and in the page's static HTML. Each literal is cut at HTML tags into text runs; a run is the unit that gets
   translated. ${...} expressions inside a run are written {0}, {1}… and the translation may move or drop them.
   Same text, same translation: the dictionary is keyed by the run text itself. */
const acorn=require('./vendor/acorn.js');
const TAG=/<[^>]*>/g, PHR=/\u0001(\d+)\u0002/g, PH=i=>`\u0001${i}\u0002`;
/* {0:n} in a translation: the expression's possessive ending (’s) is dropped, e.g. "according to {0:n}" */
const NOPOS='\u0003';
const ATTR=/\b(aria-label|title|placeholder|alt|data-l)="([^"\u0001]*)"/g;

/* is this run human text (true) or code: ids, classes, keys, CSS, URLs (false)? Unsure cases go to the list and can be kept with "=". */
function isText(s){
  const t=s.replace(PHR,'0').trim();
  if(!/[A-Za-zÅÄÖåäö]{2,}/.test(t))return false;
  if(/^(https?:|data:|#|\.\/|\/|mailto:)/.test(t))return false;
  if(/[{};]/.test(t)&&/:/.test(t))return false;
  if(!/\s/.test(t)&&/^[a-z0-9_\-.#:[\]=()>+~*,]+$/.test(t))return false;
  if(/^[A-Za-z][\w-]*(\s+[a-z][\w-]*)*$/.test(t)&&!/[A-ZÅÄÖ]/.test(t[0])&&!/[åäö]/.test(t)&&t.split(/\s+/).every(w=>/^[a-z][a-z0-9-]*$/.test(w)&&/-|\d/.test(w)||['big','ghost','on','open','off','x2','x3'].includes(w)))return false;
  return /\s/.test(t)||/^[A-ZÅÄÖ…“”"'!?(]/.test(t)||/[åäöÅÄÖ…]/.test(t);
}
/* a run's key: trimmed, expressions renumbered from 0 in order of appearance */
function keyOf(s){const map=[];const k=s.trim().replace(PHR,(m,i)=>{map.push(+i);return `{${map.length-1}}`});return {k,map,lead:s.match(/^\s*/)[0],trail:s.match(/\s*$/)[0]}}

/* splits literal text into tag and text parts */
function parts(h){const out=[];let last=0;h.replace(TAG,(m,off)=>{if(off>last)out.push({tag:0,s:h.slice(last,off)});out.push({tag:1,s:m});last=off+m.length;return m});if(last<h.length)out.push({tag:0,s:h.slice(last)});return out}

/* every run in a literal's text: [{k, kind:'text'|'attr'}] */
function runsOf(h){
  const r=[];for(const p of parts(h)){
    if(!p.tag){if(isText(p.s))r.push(keyOf(p.s).k)}
    else p.s.replace(ATTR,(m,a,v)=>{if(isText(v))r.push(v.trim());return m});
  }return r;
}
/* rebuilds a literal's text with the dictionary; tr(key) returns the translation or null */
function rebuild(h,tr){
  let changed=false;
  const out=parts(h).map(p=>{
    if(!p.tag){if(!isText(p.s))return p.s;const {k,map,lead,trail}=keyOf(p.s);const t=tr(k);if(t==null||t===k)return p.s;changed=true;
      return lead+t.replace(/\{(\d+)(:n)?\}/g,(m,i,n)=>map[+i]==null?m:PH(map[+i])+(n?NOPOS:''))+trail}
    return p.s.replace(ATTR,(m,a,v)=>{if(!isText(v))return m;const t=tr(v.trim());if(t==null||t===v.trim())return m;changed=true;return `${a}="${t.replace(/"/g,'&quot;')}"`});
  }).join('');
  return {h:out,changed};
}

/* the app script: the one inline <script> block */
function scriptOf(html){const a=html.indexOf('<script>\n'),b=html.indexOf('\n</script>',a);if(a<0||b<0)throw new Error('inline script not found');return {start:a+9,end:b,src:html.slice(a+9,b)}}

/* all string/template literals of a script, with nesting (templates inside template expressions) */
function literals(src){
  const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true});
  const L=[];
  const walk=(n,parent,key)=>{
    if(!n||typeof n.type!=='string')return;
    /* quoted object keys are included: some Finnish texts are also lookup keys (presets), so key and value must change together */
    if(n.type==='Literal'&&typeof n.value==='string')L.push(n);
    else if(n.type==='Property'&&!n.computed&&!n.shorthand&&n.kind==='init'&&!n.method&&n.key.type==='Identifier')L.push({type:'Literal',value:n.key.name,start:n.key.start,end:n.key.end});
    else if(n.type==='TemplateLiteral'&&!(parent&&parent.type==='TaggedTemplateExpression'))L.push(n);
    for(const k in n){if(k==='type'||k==='start'||k==='end')continue;const v=n[k];
      if(Array.isArray(v))v.forEach(c=>c&&typeof c.type==='string'&&walk(c,n,k));else if(v&&typeof v.type==='string')walk(v,n,k)}
  };walk(ast,null,null);
  L.sort((a,b)=>a.start-b.start);
  return L;
}
const textOf=n=>n.type==='Literal'?n.value:n.quasis.map((q,i)=>q.value.cooked+(i<n.expressions.length?PH(i):'')).join('');

/* rewrites src[start,end) with every literal inside it translated (recursive for template expressions) */
function rewrite(src,lits,tr,start=0,end=src.length){
  let out='',pos=start;
  for(let i=0;i<lits.length;i++){const n=lits[i];if(n.start<pos||n.end>end)continue;
    out+=src.slice(pos,n.start);out+=renderLit(src,lits,tr,n);pos=n.end;}
  return out+src.slice(pos,end);
}
function renderLit(src,lits,tr,n){
  const {h,changed}=rebuild(textOf(n),tr);
  if(n.type==='Literal'){if(!changed)return src.slice(n.start,n.end);return JSON.stringify(h).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')}
  const ex=n.expressions.map(e=>rewrite(src,lits,tr,e.start,e.end));
  const exChanged=n.expressions.some((e,i)=>ex[i]!==src.slice(e.start,e.end));
  if(!changed&&!exChanged)return src.slice(n.start,n.end);
  if(!changed){/* keep the original quasis, only the expressions changed */
    let o='`';n.quasis.forEach((q,i)=>{o+=q.value.raw;if(i<ex.length)o+='${'+ex[i]+'}'});return o+'`'}
  const esc=s=>s.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${');
  let o='`',last=0;h.replace(PHR,(m,i,off)=>{const np=h[off+m.length]===NOPOS;o+=esc(h.slice(last,off))+'${'+(np?`String(${ex[+i]}).replace(/’s$/,'')`:ex[+i])+'}';last=off+m.length+(np?1:0);return m});
  return o+esc(h.slice(last))+'`';
}

/* static HTML outside the script and style: body text and the same attributes */
function htmlRegions(html){
  const s=scriptOf(html),st=html.indexOf('<style>'),se=html.indexOf('</style>');
  return [[0,st],[se,s.start],[s.end,html.length]];
}
module.exports={isText,keyOf,parts,runsOf,rebuild,scriptOf,literals,textOf,rewrite,htmlRegions,PH,PHR};
