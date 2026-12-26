/* Lists the Finnish text runs of index.html that have no English translation yet.
   Usage: node lahde/kieli/poimi.js [--all] [--json out.json]
   Prints: key and a short sample of the code it comes from. Add translations to lahde/kieli/en.json ("=" keeps a run as it is). */
const fs=require('fs'),path=require('path');const C=require('./ydin.js');
const html=fs.readFileSync(path.join(__dirname,'..','app','resources','index.html'),'utf8');
const en=fs.existsSync(path.join(__dirname,'en.json'))?JSON.parse(fs.readFileSync(path.join(__dirname,'en.json'),'utf8')):{};
const all=process.argv.includes('--all'),ji=process.argv.indexOf('--json');
const seen=new Map();
const add=(k,ctx)=>{if(!seen.has(k))seen.set(k,ctx)};
const sc=C.scriptOf(html);const lits=C.literals(sc.src);
for(const n of lits){const ctx=sc.src.slice(n.start,Math.min(n.end,n.start+140)).replace(/\s+/g,' ');for(const k of C.runsOf(C.textOf(n)))add(k,ctx)}
for(const [a,b] of C.htmlRegions(html))for(const k of C.runsOf(html.slice(a,b)))add(k,'(html)');
const list=[...seen].filter(([k])=>all||!(k in en));
if(ji>0)fs.writeFileSync(process.argv[ji+1],JSON.stringify(list.map(([k,c])=>({k,c})),null,0));
else for(const [k,c] of list)console.log(JSON.stringify(k),' <<',c);
console.error(`${list.length} runs${all?'':' without a translation'} (of ${seen.size})`);
