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
let timer=null;

const st=document.createElement('style');st.textContent='.xq{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;margin:14px 0;box-shadow:var(--shadow)}.xq h3{font-size:1.02rem;margin:0 0 10px}.xo{display:flex;gap:10px;align-items:center;padding:9px 12px;border:1px solid var(--line);border-radius:10px;margin:6px 0;cursor:pointer;transition:.15s}.xo:hover{border-color:var(--acc)}.xo input{accent-color:var(--acc)}.xo.sel{border-color:var(--acc);background:var(--acc-soft)}.xo.ok{border-color:#16a34a;background:rgba(22,163,74,.14)}.xo.ko{border-color:#e11d48;background:rgba(225,29,72,.12)}.xbar{position:sticky;top:64px;z-index:5;display:flex;gap:14px;align-items:center;justify-content:space-between;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 14px;box-shadow:var(--shadow)}.xex{font-size:.88rem;color:var(--muted);margin-top:8px}';
document.head.appendChild(st);

function list(){const best=rd(K+'best',{});
  $('#exList').innerHTML=EXAMENES.map((e,i)=>'<div class="card hov" style="--c:var(--acc)"><span class="tag">EXAMEN '+(i+1)+'</span><h4 style="margin-top:8px">'+esc(e.t.replace(/^Examen \d · /,''))+'</h4><p>'+esc(e.d)+'</p><p class="muted" style="margin:6px 0 10px">'+e.q.length+' preguntas · '+MIN+' min · '+(best[i]!=null?'mejor nota: <b>'+best[i]+'</b>':'sin intentar')+'</p><button class="btn sm pri" type="button" data-i="'+i+'">Empezar</button></div>').join('');
  [...document.querySelectorAll('#exList [data-i]')].forEach(b=>b.onclick=()=>start(+b.dataset.i))}

function start(i){const E=EXAMENES[i],Q=shuf(E.q).map(q=>({p:q[0],o:shuf([[q[1],1],[q[2],0],[q[3],0],[q[4],0]]),e:q[5],a:-1}));
  $('#exList').style.display='none';$('.p-hero').style.display='none';const R=$('#exRun');R.style.display='block';
  let left=MIN*60,done=false;
  R.innerHTML='<div class="xbar"><b>'+esc(E.t)+'</b><span>Respondidas <b id="xN">0</b>/'+Q.length+'</span><span>⏱ <b id="xT"></b></span><button class="btn sm pri" type="button" id="xFin">Entregar</button></div>'+
   Q.map((q,n)=>'<div class="xq" data-n="'+n+'"><h3>'+(n+1)+'. '+esc(q.p)+'</h3>'+q.o.map((o,k)=>'<label class="xo" data-k="'+k+'"><input type="radio" name="q'+n+'" value="'+k+'"><b>'+LET[k]+'</b> <span>'+esc(o[0])+'</span></label>').join('')+'</div>').join('')+'<div id="xRes"></div>';
  window.scrollTo(0,0);
  const upd=()=>{$('#xN').textContent=Q.filter(q=>q.a>=0).length};
  R.querySelectorAll('.xq').forEach(box=>box.querySelectorAll('input').forEach(inp=>inp.onchange=()=>{if(done)return;const q=Q[+box.dataset.n];q.a=+inp.value;box.querySelectorAll('.xo').forEach(l=>l.classList.toggle('sel',l.dataset.k==inp.value));upd()}));
  const tick=()=>{const m=Math.floor(left/60),s=left%60;$('#xT').textContent=m+':'+String(s).padStart(2,'0');if(left<=0)finish();left--};
  function finish(){if(done)return;done=true;clearInterval(timer);
    const ok=Q.filter(q=>q.a>=0&&q.o[q.a][1]).length,nota=Math.round(ok/Q.length*100)/10;
    const best=rd(K+'best',{});if(best[i]==null||nota>best[i])best[i]=nota;wr(K+'best',best);
    R.querySelectorAll('.xq').forEach((box,n)=>{const q=Q[n];box.querySelectorAll('input').forEach(x=>x.disabled=true);
      box.querySelectorAll('.xo').forEach(l=>{const k=+l.dataset.k;l.classList.remove('sel');if(q.o[k][1])l.classList.add('ok');else if(k===q.a)l.classList.add('ko')});
      box.insertAdjacentHTML('beforeend','<div class="xex">'+(q.a<0?'<b>Sin responder.</b> ':q.o[q.a][1]?'✓ ':'✗ ')+esc(q.e)+'</div>')});
    $('#xFin').style.display='none';
    $('#xRes').innerHTML='<div class="card" style="--c:var(--acc);text-align:center;margin:22px 0"><h2 style="margin:0 0 6px;font-size:2.4rem">'+nota.toFixed(1).replace('.',',')+' / 10</h2><p>'+ok+' aciertos de '+Q.length+' · '+(nota>=5?'¡Aprobado!':'Toca repasar la teoría')+'</p><div class="row" style="justify-content:center;display:flex;gap:10px;flex-wrap:wrap"><button class="btn pri" type="button" id="xAgain">Repetir examen</button><button class="btn" type="button" id="xBack">Todos los exámenes</button></div></div>';
    $('#xAgain').onclick=()=>start(i);$('#xBack').onclick=back;
    $('#xRes').scrollIntoView({behavior:'smooth',block:'center'})}
  $('#xFin').onclick=()=>{const un=Q.filter(q=>q.a<0).length;if(!un||confirm('Te quedan '+un+' sin responder. ¿Entregar ya?'))finish()};
  clearInterval(timer);tick();timer=setInterval(tick,1000)}
function back(){clearInterval(timer);$('#exRun').style.display='none';$('#exRun').innerHTML='';$('#exList').style.display='';$('.p-hero').style.display='';list();window.scrollTo(0,0)}
list();
})();
