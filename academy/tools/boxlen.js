// Misst Textboxen: Zeilen bei W Zeichen je Zeile (Wortumbruch). Referenz: 30-px-Text (#txt) auf 1366×650 mit Porträt = 80 Zeichen, 4 Zeilen.
// Achtung: meldet auch überschriebene Szenen-Doppel (alte NN-NN-Dateien); maßgeblich ist splitbox.js (nur aktive Szenen).
const fs=require('fs'),path=require('path');
const W=+(process.env.W||80),MAX=+(process.env.MAX||4);
function lines(t){t=t.replace(/\*/g,'');let n=0;for(const para of t.split('\n')){let cur=0;n++;for(const w of para.split(' ')){if(!cur){cur=w.length;continue}if(cur+1+w.length>W){n++;cur=w.length}else cur+=1+w.length}}return n}
const dir='src';const out=[];
for(const f of fs.readdirSync(dir).filter(f=>/^\d.*\.js$/.test(f)).sort()){
  const src=fs.readFileSync(path.join(dir,f),'utf-8').split('\n');
  src.forEach((L,i)=>{const re=/\b(text|think):\s*"((?:[^"\\]|\\.)*)"/g;let m;
    // Optionen (in choice) haben kein say/text-Paar — wir messen nur Boxen: Zeilen mit say/think oder reine text-Schritte ohne steps:
    if(/steps:\s*\[/.test(L)&&!/say:/.test(L))return;
    while((m=re.exec(L))){const t=JSON.parse('"'+m[2]+'"');const n=lines(t);if(n>MAX)out.push([n,f,i+1,t])}});
}
out.sort((a,b)=>b[0]-a[0]);
const byN={};for(const o of out)byN[o[0]]=(byN[o[0]]||0)+1;
console.error(JSON.stringify(byN), 'gesamt', out.length);
if(process.argv[2]==='-l')for(const o of out)console.log(o[0]+'  '+o[1]+':'+o[2]+'  '+o[3]);
