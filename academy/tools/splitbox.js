// Teilt überlange Textboxen (>MAX Zeilen bei W Zeichen) an Satzgrenzen in mehrere Schritte.
// node tools/splitbox.js [--write] [-v]
const fs=require('fs'),path=require('path');
const W=+(process.env.W||80), MAX=+(process.env.MAX||4), WRITE=process.argv.includes('--write'), V=process.argv.includes('-v');
const lines=t=>{t=t.replace(/\*/g,'');let n=0;for(const para of t.split('\n')){let cur=0;n++;for(const w of para.split(' ')){if(!cur){cur=w.length;continue}if(cur+1+w.length>W){n++;cur=w.length}else cur+=1+w.length}}return n};
const files=fs.readdirSync('src').filter(f=>/^\d.*\.js$/.test(f)).sort();
const texts={},owner={};
for(const f of files){texts[f]=fs.readFileSync(path.join('src',f),'utf-8');const re=/\bscene\("([^"]+)"/g;let m;while((m=re.exec(texts[f])))owner[m[1]]=[f,m.index];}
function activeRanges(f){const t=texts[f];const re=/\bscene\("([^"]+)"/g;const st=[];let m;while((m=re.exec(t)))st.push([m.index,m[1]]);const r=[];st.forEach(([i,id],k)=>{if(owner[id][0]===f&&owner[id][1]===i)r.push([i,k+1<st.length?st[k+1][0]:t.length])});return r}
function sentences(t){const out=[];let q=false;
  for(let i=0;i<t.length-1;i++){const c=t[i];if(c==='"'){q=!q;continue}if(i===0)continue;
    if(c!==' ')continue;let p=t[i-1];if(p==='"'&&!q)p=t[i-2];
    if(!/[.!?…]/.test(p))continue;const nx=t[i+1];if(!/[A-Z"(*…]/.test(nx))continue;
    const w=t.slice(0,i).split(' ').pop();if(/^"?(Mr|Mrs|Ms|Dr|St|Mt|No|Mme)\.$/.test(w))continue;
    out.push({end:i,q});}
  return out}
function split(t){const n=lines(t);if(n<=MAX)return null;const bs=sentences(t);if(!bs.length)return {single:true,cost:n};
  const N=bs.length+1;const cuts=[0,...bs.map(b=>b.end+1)];const segs=[];for(let i=0;i<N;i++)segs.push(t.slice(cuts[i],i<N-1?bs[i].end:t.length));
  const piece=(a,b)=>{let s=segs.slice(a,b).join(' ');if(a>0&&bs[a-1].q)s='"'+s;if(b<N&&bs[b-1].q)s=s+'"';return s};
  let best=null;
  for(let parts=Math.max(2,Math.ceil(n/MAX));parts<=N;parts++){const memo=new Map();
    const go=(a,p)=>{const key=a+','+p;if(memo.has(key))return memo.get(key);let r=null;
      if(p===1){const s=piece(a,N);r={cost:lines(s),spread:0,list:[s]}}
      else for(let b=a+1;b<=N-p+1;b++){const s=piece(a,b),l=lines(s);const rest=go(b,p-1);const c=Math.max(l,rest.cost);
        // Gleichmäßigkeit: Zeichenlängen möglichst ähnlich
        const sp=Math.max(rest.spread,Math.abs(s.length-rest.list[0].length));
        if(!r||c<r.cost||(c===r.cost&&sp<r.spread))r={cost:c,spread:sp,list:[s,...rest.list]}}
      memo.set(key,r);return r};
    const r=go(0,parts);if(!best||r.cost<best.cost)best=r;if(r.cost<=MAX)break}
  return best}
// Objekte finden
function scanObjects(t,from,to){const objs=[];const stack=[];let i=from;
  while(i<to){const c=t[i];
    if(c==='"'||c==="'"||c==='`'){const q=c;i++;while(i<t.length&&t[i]!==q){if(t[i]==='\\')i++;i++}i++;continue}
    if(c==='/'&&t[i+1]==='/'){while(i<t.length&&t[i]!=='\n')i++;continue}
    if(c==='/'&&t[i+1]==='*'){i=t.indexOf('*/',i+2)+2;continue}
    if(c==='{')stack.push({s:i,nested:false});
    if(c==='}'){const o=stack.pop();if(o){if(stack.length)stack[stack.length-1].nested=true;if(!o.nested)objs.push([o.s,i+1])}}
    i++}
  return objs}
function props(src){// src = Inhalt zwischen { }
  const out=[];let d=0,start=0;for(let i=0;i<=src.length;i++){const c=src[i];
    if(c==='"'||c==="'"||c==='`'){const q=c;i++;while(i<src.length&&src[i]!==q){if(src[i]==='\\')i++;i++}continue}
    if(c==='('||c==='['||c==='{')d++;if(c===')'||c===']'||c==='}')d--;
    if((c===','&&d===0)||i===src.length){const p=src.slice(start,i).trim();if(p)out.push(p);start=i+1}}
  return out.map(p=>{const m=/^([A-Za-z_]+)\s*:\s*([\s\S]*)$/.exec(p);return m?[m[1],m[2]]:[null,p]})}
const ALL=new Set(['say','alias','when','mood','side','speed','portrait']),FIRST=new Set(['shake','enter','background','sfx']);
let nSplit=0;const rest=[];
for(const f of files){const t=texts[f];const reps=[];
  for(const [a,b] of activeRanges(f))for(const [s,e] of scanObjects(t,a,b)){
    const ps=props(t.slice(s+1,e-1));const tk=ps.find(p=>p[0]==='text'||p[0]==='think');if(!tk)continue;
    if(!/^"(?:[^"\\]|\\.)*"$/.test(tk[1]))continue;const txt=JSON.parse(tk[1]);const n=lines(txt);if(n<=MAX)continue;
    const line=t.slice(0,s).split('\n').length;
    if(ps.some(p=>p[0]!=='text'&&p[0]!=='think'&&!ALL.has(p[0])&&!FIRST.has(p[0]))){rest.push(['H',n,f+':'+line,txt]);continue}
    const r=split(txt);if(r.single){rest.push(['S',n,f+':'+line,txt]);continue}
    if(r.cost>MAX)rest.push(['P',r.cost,f+':'+line,r.list.filter(x=>lines(x)>MAX).join(' || ')]);
    const indent=/[ \t]*$/.exec(t.slice(0,s))[0];
    const objs=r.list.map((piece,k)=>'{ '+ps.filter(p=>p[0]!==tk[0]&&(ALL.has(p[0])||k===0)).map(p=>p[0]+': '+p[1]).concat([tk[0]+': '+JSON.stringify(piece)]).join(', ')+' }');
    reps.push([s,e,objs.join(',\n'+indent)]);nSplit++;
    if(V)console.log('--- '+f+':'+line+'\n  '+r.list.join('\n  | '))}
  if(WRITE&&reps.length){let o=t;for(const [s,e,x] of reps.sort((a,b)=>b[0]-a[0]))o=o.slice(0,s)+x+o.slice(e);fs.writeFileSync(path.join('src',f),o,'utf-8')}}
console.log('geteilt:',nSplit,' übrig:',rest.length);
for(const r of rest)console.log(r[0],r[1],r[2],'  ',r[3]);
