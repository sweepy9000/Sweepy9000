// Searches the adventure's own physics (enemies ignored): can Sweepy reach the goal G in every world, and can every crumb be collected?
// Usage: node lahde/testit/seikkailu-ratkaisu.js   Exits with 1 if a world cannot be finished.
const fs=require('fs'),path=require('path');const src=fs.readFileSync(path.join(__dirname,'..','yhteiset','sx.js'),'utf8');
const W=eval(src.slice(src.indexOf('const W=[')+8,src.indexOf('\nconst BOSS')).trim().replace(/;$/,''));
const SPD=+/p\.vx=\(keys\.r\?([\d.]+):0\)/.exec(src)[1],JV=+/p\.vy=-([\d.]+);snd/.exec(src)[1];let bad=0;
const TS=16;
for(const [L,w] of W.entries()){
  const MWd=Math.max(...w.m.map(r=>r.length)),map=w.m.map(r=>r.padEnd(MWd,'.').split('')),MH=map.length,MW=MWd;
  let sx0=1,sy0=8;map.forEach((r,y)=>r.forEach((c,xx)=>{if(c==='S'){sx0=xx;sy0=y}}));
  const solid=(cx,cy)=>{if(cx<0||cx>=MW)return true;if(cy<0||cy>=MH)return false;const c=map[cy][cx];return c==='#'||c==='='};
  const crumbs=[];map.forEach((r,y)=>r.forEach((c,xx)=>{if(c==='o')crumbs.push([xx*TS+8,y*TS+8])}));
  const move=o=>{const w2=12,h2=13;o.x+=o.vx;if(o.vx>0&&(solid(Math.floor((o.x+w2)/TS),Math.floor(o.y/TS))||solid(Math.floor((o.x+w2)/TS),Math.floor((o.y+h2-1)/TS)))){o.x=Math.floor((o.x+w2)/TS)*TS-w2-.01;o.vx=0}
    if(o.vx<0&&(solid(Math.floor(o.x/TS),Math.floor(o.y/TS))||solid(Math.floor(o.x/TS),Math.floor((o.y+h2-1)/TS)))){o.x=(Math.floor(o.x/TS)+1)*TS+.01;o.vx=0}
    o.y+=o.vy;o.on=0;
    if(o.vy>0&&(solid(Math.floor(o.x/TS),Math.floor((o.y+h2)/TS))||solid(Math.floor((o.x+w2-1)/TS),Math.floor((o.y+h2)/TS)))){o.y=Math.floor((o.y+h2)/TS)*TS-h2;o.vy=0;o.on=1}
    if(o.vy<0&&(solid(Math.floor(o.x/TS),Math.floor(o.y/TS))||solid(Math.floor((o.x+w2-1)/TS),Math.floor(o.y/TS)))){o.y=(Math.floor(o.y/TS)+1)*TS;o.vy=0}};
  const haz=o=>{const cy=Math.floor((o.y+13)/TS),a=map[cy]&&map[cy][Math.floor((o.x+6)/TS)];return a==='~'};
  // settle start
  let s0={x:sx0*TS,y:sy0*TS,vx:0,vy:0,on:0,jl:0};for(let i=0;i<60;i++){s0.vy=Math.min(7,s0.vy+.42);move(s0)}
  const key=o=>`${Math.round(o.x)}|${Math.round(o.y)}|${Math.round(o.vy*2)}|${o.on}|${o.jl}`;
  const seen=new Set([key(s0)]);let Q=[s0],won=false;const got=new Set();
  const ACTS=[];for(const d of [1,-1,0])for(const j of [0,1])ACTS.push([d,j]);
  while(Q.length&&!won){const nq=[];for(const s of Q){for(const [d,j] of ACTS){const o={...s};let dead=false;
    for(let f=0;f<4;f++){o.vx=SPD*d;if(j&&o.on&&!o.jl)o.vy=-JV;o.jl=j;if(!j&&o.vy<-3)o.vy=-3;o.vy=Math.min(7,o.vy+.42);move(o);
      if(o.y>MH*TS+20||haz(o)){dead=true;break}
      crumbs.forEach((c,i)=>{if(o.x<c[0]+4&&o.x+12>c[0]-4&&o.y<c[1]+4&&o.y+13>c[1]-4)got.add(i)});
      const gx=Math.floor((o.x+6)/TS),gy=Math.floor((o.y+6)/TS);if(map[gy]&&map[gy][gx]==='G'){won=true;break}}
    if(dead||won)continue;const k=key(o);if(!seen.has(k)){seen.add(k);nq.push(o)}}if(won)break}Q=nq}
  if(!won||got.size<crumbs.length)bad=1;console.log(L,w.n,'goal:',won,'crumbs:',got.size+'/'+crumbs.length,'states',seen.size);
}
process.exit(bad);
