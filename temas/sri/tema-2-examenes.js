/* SRI · Tema 2 — motor de los exámenes tipo test */
(function(){
'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rd=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const root=document.documentElement,K='sri2.exam.';
const th=rd(K+'theme',null);if(th)root.dataset.theme=th;
$('#themeBtn').onclick=()=>{const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;root.dataset.theme=dark?'light':'dark';wr(K+'theme',root.dataset.theme)};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LET='ABCD',MIN=25;
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim().replace(/^["'«]+|["'»]+$/g,'').replace(/(.)\.$/,'$1');
let timer=null;
const COL='sri2-examenes-ranking',ME=window.ASIR_USER_ID||null;
const f1=n=>n==null?'—':n.toFixed(1).replace('.',',');
function saveRank(i,nota){if(!ME||!window.claude||!claude.use)return Promise.resolve();
  return claude.use('db').then(db=>db.doc(COL+'/'+ME).get().then(sn=>{const p=sn.exists?sn.data():{},o={nick:window.ASIR_USER||ME,t:Date.now()};
    for(let k=1;k<=EXAMENES.length;k++)if(p['e'+k]!=null)o['e'+k]=p['e'+k];
    o['e'+(i+1)]=Math.max(p['e'+(i+1)]||0,nota);return db.doc(COL+'/'+ME).set(o)})).catch(()=>{})}
function rank(){const box=$('#exRank');if(!box)return;
  if(!window.claude||!claude.use){box.innerHTML='';return}
  box.innerHTML='<h2 style="font-size:1.4rem;margin:0 0 6px">Ranking de notas</h2><p class="muted">Cargando…</p>';
  claude.use('db').then(db=>db.collection(COL).get()).then(sn=>{
    const data={};sn.docs.forEach(d=>data[d.id]=d.data());
    const users=(window.ASIR_USER_LIST||[]).slice();Object.keys(data).forEach(id=>{if(!users.some(u=>u.id===id))users.push({id,name:data[id].nick||id})});
    const N=EXAMENES.length,rows=users.map(u=>{const d=data[u.id]||{},v=[];let s=0,c=0;for(let k=1;k<=N;k++){const x=d['e'+k];v.push(x==null?null:x);if(x!=null){s+=x;c++}}return{id:u.id,name:u.name,v,s,c,avg:c?s/c:null}}).sort((a,b)=>b.s-a.s||b.c-a.c);
    $('#exRank')&&($('#exRank').innerHTML='<h2 style="font-size:1.4rem;margin:0 0 6px">Ranking de notas</h2><p class="muted" style="margin:0 0 10px">Mejor nota de cada usuario en cada examen. Se ordena por la suma de sus mejores notas.</p><div class="tscroll"><table class="tbl"><thead><tr><th>#</th><th>Usuario</th>'+EXAMENES.map((e,k)=>'<th>E'+(k+1)+'</th>').join('')+'<th>Media</th><th>Total</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(r.id===ME?' style="background:var(--acc-soft)"':'')+'><td>'+(r.c?(['🥇','🥈','🥉'][i]||i+1):'·')+'</td><td><b>'+esc(r.name)+'</b>'+(r.id===ME?' (tú)':'')+'</td>'+r.v.map(x=>'<td>'+f1(x)+'</td>').join('')+'<td>'+f1(r.avg)+'</td><td><b>'+f1(r.c?r.s:null)+'</b></td></tr>').join('')+'</tbody></table></div>')}).catch(()=>{$('#exRank')&&($('#exRank').innerHTML='<p class="muted">No se pudo cargar el ranking.</p>')})}

const st=document.createElement('style');st.textContent='.xq{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;margin:14px 0;box-shadow:var(--shadow)}.xq h3{font-size:1.02rem;margin:0 0 10px}.xo{display:flex;gap:10px;align-items:center;padding:9px 12px;border:1px solid var(--line);border-radius:10px;margin:6px 0;cursor:pointer;transition:.15s}.xo:hover{border-color:var(--acc)}.xo input{accent-color:var(--acc)}.xo.sel{border-color:var(--acc);background:var(--acc-soft)}.xo.ok{border-color:#16a34a;background:rgba(22,163,74,.14)}.xo.ko{border-color:#e11d48;background:rgba(225,29,72,.12)}.xbar{position:sticky;top:64px;z-index:5;display:flex;gap:14px;align-items:center;justify-content:space-between;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 14px;box-shadow:var(--shadow)}.xex{font-size:.88rem;color:var(--muted);margin-top:8px}.xsec{margin:26px 0 4px;font-size:1.15rem}.xi{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:inherit;font:inherit}.xi:focus{outline:none;border-color:var(--acc)}.xi.ok{border-color:#16a34a;background:rgba(22,163,74,.14)}.xi.ko{border-color:#e11d48;background:rgba(225,29,72,.12)}';
document.head.appendChild(st);

function list(){rank();const best=rd(K+'best',{});
  $('#exList').innerHTML=EXAMENES.map((e,i)=>'<div class="card hov" style="--c:var(--acc)"><span class="tag">EXAMEN '+(i+1)+'</span><h4 style="margin-top:8px">'+esc(e.t.replace(/^Examen \d · /,''))+'</h4><p>'+esc(e.d)+'</p><p class="muted" style="margin:6px 0 10px">'+(e.s?e.q.length+' test + '+e.s.length+' cortas':e.q.length+' preguntas')+' · '+(e.min||MIN)+' min · '+(best[i]!=null?'mejor nota: <b>'+best[i]+'</b>':'sin intentar')+'</p><button class="btn sm pri" type="button" data-i="'+i+'">Empezar</button></div>').join('');
  [...document.querySelectorAll('#exList [data-i]')].forEach(b=>b.onclick=()=>start(+b.dataset.i))}

function start(i){const E=EXAMENES[i],Q=shuf(E.q).map(q=>({p:q[0],o:shuf([[q[1],1],[q[2],0],[q[3],0],[q[4],0]]),e:q[5],a:-1})),S=(E.s||[]).map(q=>({p:q[0],ok:q[1].map(norm),ans:q[1][0],e:q[2],v:''})),TOT=Q.length+S.length;
  $('#exList').style.display='none';$('#exRank').style.display='none';$('.p-hero').style.display='none';const R=$('#exRun');R.style.display='block';
  let left=(E.min||MIN)*60,done=false;
  R.innerHTML='<div class="xbar"><b>'+esc(E.t)+'</b><span>Respondidas <b id="xN">0</b>/'+TOT+'</span><span>⏱ <b id="xT"></b></span><button class="btn sm pri" type="button" id="xFin">Entregar</button></div>'+
   Q.map((q,n)=>'<div class="xq" data-n="'+n+'"><h3>'+(n+1)+'. '+esc(q.p)+'</h3>'+q.o.map((o,k)=>'<label class="xo" data-k="'+k+'"><input type="radio" name="q'+n+'" value="'+k+'"><b>'+LET[k]+'</b> <span>'+esc(o[0])+'</span></label>').join('')+'</div>').join('')+(S.length?'<h2 class="xsec">Preguntas cortas</h2><p class="muted" style="margin:0">Escribe la respuesta corta (una palabra, un número o un comando). No importan mayúsculas ni tildes.</p>'+S.map((q,n)=>'<div class="xq" data-s="'+n+'"><h3>'+(Q.length+n+1)+'. '+esc(q.p)+'</h3><input class="xi" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Tu respuesta"></div>').join(''):'')+'<div id="xRes"></div>';
  window.scrollTo(0,0);
  const upd=()=>{$('#xN').textContent=Q.filter(q=>q.a>=0).length+S.filter(q=>q.v.trim()).length};
  R.querySelectorAll('.xq[data-s]').forEach(box=>{const q=S[+box.dataset.s];box.querySelector('input').oninput=e=>{if(done)return;q.v=e.target.value;upd()}});
  R.querySelectorAll('.xq[data-n]').forEach(box=>box.querySelectorAll('input').forEach(inp=>inp.onchange=()=>{if(done)return;const q=Q[+box.dataset.n];q.a=+inp.value;box.querySelectorAll('.xo').forEach(l=>l.classList.toggle('sel',l.dataset.k==inp.value));upd()}));
  const tick=()=>{const m=Math.floor(left/60),s=left%60;$('#xT').textContent=m+':'+String(s).padStart(2,'0');if(left<=0)finish();left--};
  function finish(){if(done)return;done=true;clearInterval(timer);
    S.forEach(q=>q.good=q.ok.includes(norm(q.v)));
    const ok=Q.filter(q=>q.a>=0&&q.o[q.a][1]).length+S.filter(q=>q.good).length,nota=Math.round(ok/TOT*100)/10;
    const best=rd(K+'best',{});if(best[i]==null||nota>best[i])best[i]=nota;wr(K+'best',best);saveRank(i,nota);
    R.querySelectorAll('.xq[data-n]').forEach((box,n)=>{const q=Q[n];box.querySelectorAll('input').forEach(x=>x.disabled=true);
      box.querySelectorAll('.xo').forEach(l=>{const k=+l.dataset.k;l.classList.remove('sel');if(q.o[k][1])l.classList.add('ok');else if(k===q.a)l.classList.add('ko')});
      box.insertAdjacentHTML('beforeend','<div class="xex">'+(q.a<0?'<b>Sin responder.</b> ':q.o[q.a][1]?'✓ ':'✗ ')+esc(q.e)+'</div>')});
    R.querySelectorAll('.xq[data-s]').forEach(box=>{const q=S[+box.dataset.s],inp=box.querySelector('input');inp.disabled=true;inp.classList.add(q.good?'ok':'ko');box.insertAdjacentHTML('beforeend','<div class="xex">'+(!q.v.trim()?'<b>Sin responder.</b> ':q.good?'✓ ':'✗ ')+'Respuesta: <b>'+esc(q.ans)+'</b>. '+esc(q.e)+'</div>')});
    $('#xFin').style.display='none';
    $('#xRes').innerHTML='<div class="card" style="--c:var(--acc);text-align:center;margin:22px 0"><h2 style="margin:0 0 6px;font-size:2.4rem">'+nota.toFixed(1).replace('.',',')+' / 10</h2><p>'+ok+' aciertos de '+TOT+' · '+(nota>=5?'¡Aprobado!':'Toca repasar la teoría')+'</p><div class="row" style="justify-content:center;display:flex;gap:10px;flex-wrap:wrap"><button class="btn pri" type="button" id="xAgain">Repetir examen</button><button class="btn" type="button" id="xBack">Todos los exámenes</button></div></div>';
    $('#xAgain').onclick=()=>start(i);$('#xBack').onclick=back;
    $('#xRes').scrollIntoView({behavior:'smooth',block:'center'})}
  $('#xFin').onclick=()=>{const un=Q.filter(q=>q.a<0).length+S.filter(q=>!q.v.trim()).length;if(!un||confirm('Te quedan '+un+' sin responder. ¿Entregar ya?'))finish()};
  clearInterval(timer);tick();timer=setInterval(tick,1000)}
function back(){clearInterval(timer);$('#exRun').style.display='none';$('#exRun').innerHTML='';$('#exList').style.display='';$('#exRank').style.display='';$('.p-hero').style.display='';list();window.scrollTo(0,0)}
list();
})();
