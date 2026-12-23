// How often does each yeshiva really come up?
//   node tools/balance.js          a report (35 seconds)
//   node tools/balance.js settle   only the last step: every perfect student lands on his own yeshiva
//   node tools/balance.js learn    4 rounds of tuning, then it writes BIAS in quiz.js. Run it after changing yeshivas or questions.
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads');const fs=require('fs');
const D=__dirname+'/../';const {YESHIVAS:Y}=require(D+'data.js');
const sim=(sec,bias,seed)=>{const Q=require(D+'quiz.js');if(bias&&Q.BIAS)bias.forEach((b,i)=>Q.BIAS[i]=b);
 const g=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.28318*Math.random()),AX=['R','Z','C','I','B','M','S','X'];
 const dist=(a,b)=>Math.sqrt(AX.reduce((s,k)=>s+(a.v[k]-b.v[k])**2,0)/8);
 const run=(y,w)=>{const a=[];for(let i=0;i<60;i++){const q=Q.next(a);if(q.kind==='end')return q.c.rank;let p;const pk=ops=>y?ops.map(o=>[o,Q.fit(y,o)+2*w*g()]).sort((m,n)=>n[1]-m[1])[0][0]:ops[Math.random()*ops.length|0];
  if(q.id==='land')p=[y?(y.land==='il'?0:1):Math.random()*3|0];else if(q.kind==='tiles')p=[pk(q.o).j];
  else if(q.kind==='sliders')p=Object.fromEntries(q.o.map(s=>[s.ax,y?Math.max(0,Math.min(10,y.v[s.ax]+2.5*w*g())):Math.random()*10]));
  else if(q.kind==='swipe')p=Object.fromEntries(q.cards.map(k=>[k[0],y?Q.tagPts(y,k[3])+2*w*g()>0:Math.random()<.5]));
  else if(q.kind==='duel')p=pk([q.a,q.b])===q.a?'a':'b';
  else{const sh=q.list.map(x=>x.i);if(y){const b=q.list.map(x=>[x,dist(x,y)+1.2*w*g()-x.tags.filter(t=>y.tags.includes(t)).length*.4]).sort((m,n)=>m[1]-n[1])[0];p={shown:sh,pick:b[1]<1.6?b[0].i:null}}else p={shown:sh,pick:sh[Math.random()*sh.length|0]}}
  a.push({id:q.id,p})}};
 const r={own:Y.map(()=>0),n:Y.map(()=>0),messy:Y.map(()=>0),rand:Y.map(()=>0),five:Y.map(()=>0),N:[0,0]};const end=Date.now()+sec*1000;let i=seed*37;
 while(Date.now()<end){const y=Y[i++%Y.length];let k=run(y,1);r.n[y.i]++;if(k[0].y===y)r.own[y.i]++;k=run(y,2.2);r.messy[k[0].y.i]++;r.N[0]++;k=run(null);r.rand[k[0].y.i]++;r.N[1]++;k.slice(0,6).forEach(x=>r.five[x.y.i]++)}return r};
const par=(sec,bias)=>Promise.all([...Array(9)].map((_,s)=>new Promise((ok,no)=>new Worker(__filename,{workerData:{sec,bias,s}}).on('message',ok).on('error',no)))).then(R=>{const t=R[0];R.slice(1).forEach(r=>{for(const k in t)t[k]=t[k].map((v,i)=>v+r[k][i])});return t});
// a perfect student must always land on his own yeshiva: push the ones that lose, hold back the ones that beat them
const settle=b=>{const Q=require(D+'quiz.js');b=[...b];for(let k=0;k<12;k++){b.forEach((v,i)=>Q.BIAS[i]=v);let lost=0;
 for(const y of Y){const a=[];let w;for(;;){const q=Q.next(a);if(q.kind==='end'){w=q.c.rank[0].y;break}const pk=ops=>ops.slice().sort((m,n)=>Q.fit(y,n)-Q.fit(y,m))[0];let p;
  if(q.id==='land')p=[y.land==='il'?0:1];else if(q.kind==='tiles')p=[pk(q.o).j];else if(q.kind==='sliders')p=Object.fromEntries(q.o.map(s=>[s.ax,Math.round(2*y.v[s.ax])/2]));
  else if(q.kind==='swipe')p=Object.fromEntries(q.cards.map(k=>[k[0],Q.tagPts(y,k[3])>0]));else if(q.kind==='duel')p=pk([q.a,q.b])===q.a?'a':'b';
  else{const sh=q.list.map(x=>x.i);p={shown:sh,pick:sh.includes(y.i)?y.i:null}}a.push({id:q.id,p})}
  if(w!==y){lost++;b[y.i]+=1.5;b[w.i]-=.7}}
 console.log('perfect students who missed:',lost);if(!lost)break}return b.map(v=>+v.toFixed(1))};
const save=b=>{const f=D+'quiz.js';fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/const BIAS = \[.*?\];/,()=>'const BIAS = ['+b.map(v=>+v.toFixed(1)).join(', ')+'];'))};
const report=t=>{
 console.log('students',t.N,'| distinct winners messy',t.messy.filter(Boolean).length,'random',t.rand.filter(Boolean).length,'| top 6 random',t.five.filter(Boolean).length);
 console.log('own hit',(t.own.reduce((a,b)=>a+b)/t.n.reduce((a,b)=>a+b)).toFixed(3));
 const s=k=>Y.map(y=>[y.name.slice(0,26),t[k][y.i]]).sort((a,b)=>b[1]-a[1]);
 console.log('rand top',s('rand').slice(0,12).map(x=>x.join(' ')).join(', '));console.log('rand zero',s('rand').filter(x=>!x[1]).map(x=>x[0]).join(', '));
 console.log('messy top',s('messy').slice(0,10).map(x=>x.join(' ')).join(', '));console.log('messy low',s('messy').slice(-25).map(x=>x.join(' ')).join(', '));
 console.log('own low',Y.map(y=>[y.name.slice(0,26),t.own[y.i]/t.n[y.i]]).sort((a,b)=>a[1]-b[1]).slice(0,25).map(x=>x[0]+' '+x[1].toFixed(2)).join(', '))};
if(!isMainThread)parentPort.postMessage(sim(workerData.sec,workerData.bias,workerData.s));
else if(!process.argv[2])par(35,null).then(report);
else if(process.argv[2]==='settle')save(settle(require(D+'quiz.js').BIAS));
else(async()=>{let b=[...require(D+'quiz.js').BIAS];const sum=a=>a.reduce((x,y)=>x+y,0);
 for(let k=0;k<4;k++){const eta=[2,2,1.5,.9][k],t=await par(25,b),m=sum(t.messy)/Y.length,o=sum(t.own)/sum(t.n),R=sum(t.rand)/Y.length;
 b=b.map((v,i)=>{const d=.5*Math.log((m+2)/(t.messy[i]+2))+.45*Math.log((R+2)/(t.rand[i]+2))+1.2*(o-(t.own[i]+o)/(t.n[i]+1));return Math.max(-24,Math.min(16,v+eta*d))});
 const q=sum(b)/b.length;b=b.map(v=>v-q);
  console.log('round',k+1,'right yeshiva',o.toFixed(2),'random winners',t.rand.filter(Boolean).length)}
 b=settle(b);
 save(b)})();
