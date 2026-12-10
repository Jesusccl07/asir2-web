/* ASGBD · Tema 4 — motor de la página (diseño sobrio, sin emojis ni confeti).
   Ayudantes para escribir la teoría (H), utilidades (TE) y TE.boot(): navegación, índice con lectura,
   práctica con checklist, ejercicios con solución y test con niveles, modos y ranking.
   El contenido lo aporta cada fichero en window.TEMA. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rd=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═════════ ayudantes de contenido ═════════ */
const H={};
const NOTE={info:'Para entenderlo',warn:'Cuidado',exam:'Para el examen',bad:'Error típico',ok:'Comprobado en Oracle',doc:'Más allá de los apuntes'};
H.p=t=>'<p>'+t+'</p>';
H.h3=t=>'<h3>'+t+'</h3>';
H.note=(type,html,title)=>'<aside class="note n-'+type+'"><b class="nt">'+(title||NOTE[type])+'</b><div>'+html+'</div></aside>';
H.code=(code,fn)=>'<div class="code" data-fn="'+esc(fn||'SQL*Plus')+'"><pre>'+esc(code)+'</pre></div>';
H.out=(t,label)=>'<div class="out"><span class="ol">'+esc(label||'Salida')+'</span><pre>'+esc(t)+'</pre></div>';
H.tbl=(head,rows,cls)=>'<div class="tscroll"><table class="tbl'+(cls?' '+cls:'')+'"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
H.dl=list=>'<dl class="defs">'+list.map(([t,d])=>'<div><dt>'+t+'</dt><dd>'+d+'</dd></div>').join('')+'</dl>';
H.steps=list=>'<ol class="proc">'+list.map(([t,d])=>'<li><b>'+t+'</b>'+(d?'<span>'+d+'</span>':'')+'</li>').join('')+'</ol>';
H.vs=(kt,kc,kd,ot,oc,od)=>'<div class="vs"><div class="ko"><b>'+kt+'</b><code>'+esc(kc)+'</code><p>'+kd+'</p></div><div class="ok"><b>'+ot+'</b><code>'+esc(oc)+'</code><p>'+od+'</p></div></div>';
H.dia=(inner,cap,vb='0 0 760 220',label)=>'<figure class="diagram"><svg viewBox="'+vb+'" role="img" aria-label="'+esc(label||cap||'Esquema')+'">'+inner+'</svg>'+(cap?'<figcaption>'+cap+'</figcaption>':'')+'</figure>';
H.lab=(id,t,intro,inner)=>'<section class="lab" id="'+id+'"><header><span class="lk">Prueba interactiva</span><h4>'+t+'</h4>'+(intro?'<p>'+intro+'</p>':'')+'</header>'+inner+'</section>';
H.seg=(id,opts)=>'<span class="seg" id="'+id+'" role="group">'+opts.map(([v,l],i)=>'<button type="button" aria-pressed="'+(i===0)+'" data-v="'+v+'">'+l+'</button>').join('')+'</span>';
H.term=(id,t='')=>'<pre class="term-out" id="'+id+'">'+t+'</pre>';
H.sum=list=>'<ul class="sumlist">'+list.map(x=>'<li>'+x+'</li>').join('')+'</ul>';

/* dibujo de esquemas: cajas, textos y flechas */
const SE=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const D={};
D.t=(x,y,t,o={})=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(o.a||'middle')+'" class="'+(o.b?'sv-b':o.m?'sv-m':'sv-t')+'"'+(o.c?' style="fill:var(--'+o.c+')"':'')+(o.s?' font-size="'+o.s+'"':'')+'>'+SE(t)+'</text>';
D.box=(x,y,w,h,lines,o={})=>'<g class="bx'+(o.k?' bx-'+o.k:'')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(o.r!=null?o.r:3)+'"/>'+lines.map((l,i)=>D.t(x+w/2,y+h/2+5+(i-(lines.length-1)/2)*17,l,i===0?{b:1,s:o.s||13}:{s:11.5,m:o.mono})).join('')+'</g>';
D.cyl=(x,y,w,h,lines)=>'<g class="bx bx-db"><path d="M'+x+' '+(y+9)+'v'+(h-18)+'a'+(w/2)+' 9 0 0 0 '+w+' 0v-'+(h-18)+'"/><ellipse cx="'+(x+w/2)+'" cy="'+(y+9)+'" rx="'+(w/2)+'" ry="9"/>'+lines.map((l,i)=>D.t(x+w/2,y+32+i*16,l,i===0?{b:1}:{s:11.5,m:1})).join('')+'</g>';
D.ln=(d,o={})=>'<path d="'+d+'" class="ln'+(o.k?' ln-'+o.k:'')+(o.dash?' ln-dash':'')+'"'+(o.end===false?'':' marker-end="url(#ah)"')+'/>';
D.defs='<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" class="ahead"/></marker></defs>';

/* ═════════ utilidades ═════════ */
let toastT;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}
function copyText(txt,btn){const done=()=>{if(btn){const o=btn.textContent;btn.textContent='Copiado';btn.classList.add('ok');setTimeout(()=>{btn.textContent=o;btn.classList.remove('ok')},1400)}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,()=>fallback());else fallback();
  function fallback(){const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove();done()}}
function seg(id,cb){const s=$(id);$$('button',s).forEach(b=>b.onclick=()=>{$$('button',s).forEach(x=>x.setAttribute('aria-pressed',x===b));cb&&cb(b.dataset.v)});return()=>$('button[aria-pressed="true"]',s).dataset.v}

/* ═════════ resaltado: SQL, PL/SQL, SQL*Plus y shell ═════════ */
const KW='CREATE|OR|REPLACE|PROCEDURE|TRIGGER|TABLE|VIEW|AS|IS|BEGIN|END|DECLARE|EXCEPTION|WHEN|THEN|ELSIF|ELSE|IF|LOOP|FOR|IN|CURSOR|SELECT|INSERT|UPDATE|DELETE|INTO|VALUES|FROM|WHERE|AND|NOT|LIKE|GROUP|BY|HAVING|ORDER|SET|ON|OF|EACH|ROW|STATEMENT|BEFORE|AFTER|INSTEAD|DATABASE|SCHEMA|LOGON|LOGOFF|STARTUP|SHUTDOWN|SERVERERROR|ALTER|ENABLE|DISABLE|COMPILE|GRANT|TO|COMMIT|ROLLBACK|NULL|PRAGMA|AUTONOMOUS_TRANSACTION|EXEC|EXECUTE|SHOW|ERRORS|SPOOL|OFF|COLUMN|FORMAT|SESSION|CONTAINER|IMMEDIATE|EXIT|ALL|TRIGGERS|COUNT|SUM|ROUND|ABS|ADD|DATE|NUMBER|VARCHAR2|TIMESTAMP|INTERVAL|DAY|DISTINCT|JOIN|MARKUP|CSV|SERVEROUTPUT|FEEDBACK|PAGESIZE|LINESIZE|HEADING|TRUE|FALSE|INSERTING|UPDATING|DELETING|NONEDITIONABLE|USER|SYSDATE|SYSTIMESTAMP|ANY|ADMINISTER|DROP|TRUNCATE|PUBLIC';
const SQLRX=new RegExp("('(?:[^'])*')|(\\b(?:"+KW+")\\b)|(\\b(?:DBMS_\\w+(?:\\.\\w+)?|(?:DBA|USER|ALL)_\\w+|V\\$\\w+|V_\\$\\w+|ORA_\\w+|sqlplus|lsnrctl|oraenv|export|chmod|crontab|date|echo|cat)\\b|:(?:old|new)\\b|\\$\\w+|<<\\s*\\w+)|(\\b\\d+(?:\\.\\d+)?\\b)|(=>)","gi");
function hlSql(s){let out='',last=0,m;SQLRX.lastIndex=0;
  while((m=SQLRX.exec(s))){out+=esc(s.slice(last,m.index));const cls=m[1]?'k-str':m[2]?'k-kw':m[3]?'k-fn':m[4]?'k-num':'k-op';out+='<span class="'+cls+'">'+esc(m[0])+'</span>';last=m.index+m[0].length}
  return out+esc(s.slice(last))}
function hlLine(line){if(/^\s*(--|#|REM\b)/i.test(line))return '<span class="k-com">'+esc(line)+'</span>';const i=line.search(/\s--\s|\s#\s/);return i>=0?hlSql(line.slice(0,i))+'<span class="k-com">'+esc(line.slice(i))+'</span>':hlSql(line)}
function hl(code){return code.split('\n').map(hlLine).join('\n')}
function codeBlock(code,fn){return '<div class="code" data-done="1"><div class="ch"><span class="fn">'+esc(fn||'SQL*Plus')+'</span><button class="copy" type="button">Copiar</button></div><pre>'+hl(code)+'</pre></div>'}
function enhanceCode(el){if(el.dataset.done)return;el.dataset.done=1;const pre=$('pre',el);const raw=pre.textContent;pre.innerHTML=hl(raw);
  const h=document.createElement('div');h.className='ch';h.innerHTML='<span class="fn">'+esc(el.dataset.fn||'SQL*Plus')+'</span><button class="copy" type="button">Copiar</button>';
  el.insertBefore(h,pre);el.dataset.raw=raw}
document.addEventListener('click',e=>{const b=e.target.closest('.copy');if(!b)return;const c=b.closest('.code');
  let txt=c.dataset.raw;if(!txt)txt=$('pre',c).textContent;copyText(txt,b)});

window.H=H;window.D=D;
window.TE={$,$$,esc,rd,wr,seg,toast,copyText,codeBlock,enhanceCode,reduce,H,D,boot};

/* ═════════ arranque ═════════ */
function boot(){
const T=window.TEMA,K=T.key+'.';
const Q=window.TEMA_QUESTIONS||[],TOP=window.TEMA_TOPICS||{};

/* tema claro/oscuro */
const root=document.documentElement,savedTheme=rd(K+'theme',null);
if(savedTheme)root.dataset.theme=savedTheme;
$('#themeBtn').onclick=()=>{const dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;root.dataset.theme=dark?'light':'dark';wr(K+'theme',root.dataset.theme)};
$('#printBtn')&&($('#printBtn').onclick=()=>{location.hash='#teoria';setTimeout(()=>print(),150)});

/* teoría: partes y secciones numeradas 4.n */
let n=0,html='';
T.parts.forEach(p=>{html+='<div class="part" id="'+p.id+'"><span class="pn">Parte '+p.n+'</span><h2>'+p.title+'</h2><p>'+p.sub+'</p></div>';
  p.sections.forEach(s=>{n++;s.num=T.num+'.'+n;s.part=p.n;
    html+='<section class="sec" id="'+s.id+'" data-title="'+esc(s.short||s.title)+'"><header class="sec-head"><span class="sec-num">'+s.num+'</span><h2>'+s.title+'</h2>'+(s.sub?'<p>'+s.sub+'</p>':'')+'</header>'+s.html+'</section>'})});
$('#theory').innerHTML=html;
$$('#theory .code').forEach(enhanceCode);
const allSecs=T.parts.flatMap(p=>p.sections);

/* navegación entre vistas */
const views=['teoria','practica','test'];
let curView=null;
function route(){const h=(location.hash||'#teoria').slice(1);
  let v=views.includes(h)?h:h.startsWith('t-')||h.startsWith('parte')?'teoria':h.startsWith('p-')?'practica':h.startsWith('test')?'test':'teoria';
  if(v!==curView){views.forEach(x=>$('#v-'+x).classList.toggle('on',x===v));$$('.tabs a').forEach(a=>a.setAttribute('aria-current',a.dataset.v===v?'page':'false'));
    curView=v;if(v==='test')Test.home();if(!views.includes(h)){const t=document.getElementById(h);t&&setTimeout(()=>t.scrollIntoView(),40)}else scrollTo({top:0,behavior:'auto'})}
  else if(!views.includes(h)){const t=document.getElementById(h);t&&t.scrollIntoView({behavior:reduce?'auto':'smooth'})}}
addEventListener('hashchange',route);

/* índice + progreso de lectura */
const secs=$$('#theory .sec'),read=new Set(rd(K+'read',[]));
$('#tocNav').innerHTML=T.parts.map(p=>'<div class="tp"><a class="tpl" href="#'+p.id+'">'+p.n+'. '+esc(p.short||p.title)+'</a>'+p.sections.map(s=>'<a href="#'+s.id+'" data-id="'+s.id+'"><span class="tn">'+s.num+'</span><span>'+esc(s.short||s.title)+'</span></a>').join('')+'</div>').join('');
$('#mtoc').innerHTML='<summary>Índice del tema</summary>'+allSecs.map(s=>'<a href="#'+s.id+'">'+s.num+' '+esc(s.short||s.title)+'</a>').join('');
$$('#mtoc a').forEach(a=>a.onclick=()=>$('#mtoc').open=false);
function paintRead(){$$('#tocNav a[data-id]').forEach(a=>a.classList.toggle('read',read.has(a.dataset.id)));$('#readN').textContent=read.size;$('#readTotal').textContent=secs.length;$('#readBar').style.width=(read.size/secs.length*100)+'%'}
paintRead();
$('#readReset').onclick=()=>{read.clear();wr(K+'read',[]);paintRead()};
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#tocNav a[data-id]').forEach(a=>a.classList.toggle('active',a.dataset.id===e.target.id))}),{rootMargin:'-25% 0px -65% 0px'});
secs.forEach(s=>{spy.observe(s);const end=document.createElement('div');end.className='sec-end';s.appendChild(end);
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting&&$('#v-teoria').classList.contains('on')){if(!read.has(s.id)){read.add(s.id);wr(K+'read',[...read]);paintRead();if(read.size===secs.length)toast('Has leído todo el tema')}o.disconnect()}})).observe(end)});

/* ═════════ PRÁCTICA ═════════ */
const W=T.where;
$('#pIntro').innerHTML=T.pIntro||'';
const PH=T.phases,done=new Set(rd(K+'steps',[])),totalSteps=PH.reduce((a,p)=>a+p.s.length,0);
$('#phaseNav').innerHTML=PH.map((p,i)=>'<a href="#p-f'+(i+1)+'"><span>'+(i+1)+'</span>'+esc(p.t)+'<i data-pp="'+i+'"></i></a>').join('');
$('#phases').innerHTML=PH.map((p,pi)=>'<section class="phase" id="p-f'+(pi+1)+'"><header><span class="phn">Fase '+(pi+1)+'</span><h3>'+esc(p.t)+'</h3>'+(p.d?'<p>'+p.d+'</p>':'')+'</header>'+
  p.s.map(([id,w,t,d,cmd])=>'<div class="step" data-id="'+id+'"><button class="chk" type="button" aria-label="Marcar como hecho: '+esc(t)+'"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></button><div class="sb"><h4>'+esc(t)+' <span class="where w-'+w+'">'+W[w][0]+'</span></h4><p>'+d+'</p>'+(cmd?codeBlock(cmd,W[w][1]):'')+'</div></div>').join('')+'</section>').join('');
function paintSteps(){$$('.step').forEach(s=>s.classList.toggle('done',done.has(s.dataset.id)));const k=[...done].filter(id=>$('.step[data-id="'+id+'"]')).length;
  $('#pDone').textContent=k;$('#pTotal').textContent=totalSteps;$('#pBar').style.width=(k/totalSteps*100)+'%';
  PH.forEach((p,i)=>{$('[data-pp="'+i+'"]').textContent=p.s.filter(s=>done.has(s[0])).length+'/'+p.s.length})}
$$('.step .chk').forEach(b=>b.onclick=()=>{const id=b.closest('.step').dataset.id;done.has(id)?done.delete(id):done.add(id);wr(K+'steps',[...done]);paintSteps();
  if(done.size===totalSteps)toast('Práctica completa')});
$('#pReset').onclick=()=>{if(confirm('¿Desmarcar todos los pasos?')){done.clear();wr(K+'steps',[]);paintSteps()}};
paintSteps();
$('#cheat tbody').innerHTML=T.cheat.map(([c,w,d])=>'<tr><td><code>'+esc(c)+'</code></td><td><span class="where w-'+w+'">'+W[w][0]+'</span></td><td>'+d+'</td></tr>').join('');
$('#pFail').innerHTML=T.fails.map(([e,c,s])=>'<div class="fail"><code class="fe">'+esc(e)+'</code><p><b>Por qué:</b> '+c+'</p><p><b>Solución:</b> '+s+'</p></div>').join('');

/* ejercicios + modal */
const EX=T.ex,CATS=T.exCats;let exCat='Todos';
function paintEx(){$('#exFilter').innerHTML=['Todos',...CATS].map(c=>'<button type="button" aria-pressed="'+(c===exCat)+'" data-c="'+c+'">'+c+'</button>').join('');
  $$('#exFilter button').forEach(b=>b.onclick=()=>{exCat=b.dataset.c;paintEx()});
  $('#exList').innerHTML=EX.filter(e=>exCat==='Todos'||e[1]===exCat).map(([id,cat,t,d])=>'<li><span class="exn">'+id.toUpperCase()+'</span><div><h4>'+esc(t)+'</h4><p>'+esc(d)+'</p><span class="exc">'+cat+'</span></div><button class="btn" type="button" data-ex="'+id+'">Ver solución</button></li>').join('');
  $$('[data-ex]').forEach(b=>b.onclick=()=>openEx(b.dataset.ex))}
let lastFocus=null;
function openEx(id){const e=EX.find(x=>x[0]===id);lastFocus=document.activeElement;
  $('#modalBox').innerHTML='<header><div><span class="exc">'+e[1]+' · '+id.toUpperCase()+'</span><h3 id="mTitle">'+esc(e[2])+'</h3></div><button class="btn" type="button" id="mClose">Cerrar</button></header><p class="mdesc">'+esc(e[3])+'</p>'+
    (e[4]?'<h4>Solución</h4>'+codeBlock(e[4],e[8]||'SQL*Plus'):'')+
    (e[5]?'<h4>Cómo comprobarlo</h4>'+codeBlock(e[5],'Comprobación'):'')+
    (e[6]?'<h4>Qué debe salir</h4><div class="out"><pre>'+esc(e[6])+'</pre></div>':'')+(e[7]?H.note('exam',esc(e[7]),'La idea clave'):'');
  $('#modal').classList.add('on');$('#mClose').focus();$('#mClose').onclick=closeModal}
function closeModal(){$('#modal').classList.remove('on');lastFocus&&lastFocus.focus()}
$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal').classList.contains('on'))closeModal()});
paintEx();
$('#qa').innerHTML=T.qa.map(([q,a])=>'<details class="qa"><summary>'+esc(q)+'</summary><div class="ans">'+a+'</div></details>').join('');

/* ═════════ TEST ═════════ */
const Test=(function(){
  const LV=T.levels,BASE={1:10,2:20,3:30},LVN={1:'Básica',2:'Media',3:'Difícil'};
  const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return 'q'+(h>>>0).toString(36)};
  const items=Q.map((q,i)=>({i,id:hash(q[2]+(q[6]||'')),t:q[0],l:q[1],q:q[2],o:q[3],a:q[4],e:q[5],c:q[6]}));
  let S=rd(K+'test',null)||{xp:0,best:0,ans:0,ok:0,qs:{},games:0,nick:'',bestNota:0};
  const save=()=>wr(K+'test',S);
  const cfg={lv:new Set([1,2,3]),tp:new Set(Object.keys(TOP)),n:10};
  let G=null;const R=$('#testRoot');
  function level(xp){let k=0;for(let i=0;i<LV.length;i++)if(xp>=LV[i][0])k=i;const cur=LV[k],nx=LV[k+1];return{k,name:cur[1],pct:nx?(xp-cur[0])/(nx[0]-cur[0])*100:100,next:nx?nx[0]-xp:0,nextName:nx?nx[1]:''}}
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const pool=()=>items.filter(x=>cfg.lv.has(x.l)&&cfg.tp.has(x.t));
  const wrongs=()=>items.filter(x=>{const s=S.qs[x.id];return s&&s[1]>0&&s[2]===0});
  const MODES=[
    ['rapido','Práctica libre','Eliges nivel, bloques y número de preguntas. Corrección y explicación en cada respuesta.'],
    ['examen','Simulacro de examen','30 preguntas (9 básicas, 13 medias, 8 difíciles) en 25 minutos. La corrección llega al final, con nota sobre 10.'],
    ['fallos','Repasar fallos','Solo las preguntas que has fallado y todavía no has acertado.'],
    ['dificil','Solo difíciles','Las preguntas de nivel difícil de todos los bloques.'],
    ['super','Tres vidas','Preguntas seguidas hasta que falles tres. Cuenta la racha.'],
    ['flash','Contrarreloj','60 segundos; cada acierto suma 3 segundos. Sin preguntas difíciles.']];
  function home(){if(G&&G.run)return;clearInterval(G&&G.tick);G=null;const L=level(S.xp),w=wrongs().length,mastered=items.filter(x=>{const s=S.qs[x.id];return s&&s[0]>0}).length;
    R.innerHTML='<header class="t-head"><div><h1>Test del tema 4</h1><p>'+items.length+' preguntas en '+Object.keys(TOP).length+' bloques, cada una con su explicación. Responde con las teclas <kbd>1</kbd> a <kbd>4</kbd> y pasa a la siguiente con <kbd>Intro</kbd>.</p></div>'+
      '<div class="lvl"><span>Nivel '+(L.k+1)+' de '+LV.length+'</span><b>'+L.name+'</b><div class="bar"><i style="width:'+L.pct+'%"></i></div><small>'+S.xp+' puntos'+(L.next?'. Te faltan '+L.next+' para «'+L.nextName+'»':'. Nivel máximo')+'</small></div></header>'+
      '<div class="stats"><div><b>'+(S.ans?Math.round(S.ok/S.ans*100):0)+' %</b><span>de aciertos ('+S.ok+' de '+S.ans+')</span></div><div><b>'+mastered+' de '+items.length+'</b><span>preguntas acertadas alguna vez</span></div><div><b>'+S.best+'</b><span>mejor racha</span></div><div><b>'+(S.bestNota?S.bestNota.toFixed(1):'Sin hacer')+'</b><span>mejor nota en simulacro</span></div></div>'+
      '<div class="t-cols"><div><h2 class="t-h">Elige cómo practicar</h2><ul class="modes">'+MODES.map(([id,t,d])=>'<li><button type="button" data-m="'+id+'"'+(id==='fallos'&&!w?' disabled':'')+'><b>'+t+'</b><span>'+d+'</span><em>'+(id==='fallos'?(w?w+' pendientes':'No tienes fallos pendientes'):'Empezar')+'</em></button></li>').join('')+'</ul>'+
      '<div class="cfg"><h3>Configurar la práctica libre</h3><div class="cfr"><span class="lbl">Dificultad</span><span class="chips" id="cLv">'+[1,2,3].map(l=>'<button type="button" data-l="'+l+'" aria-pressed="'+cfg.lv.has(l)+'">'+LVN[l]+' <i>'+items.filter(x=>x.l===l).length+'</i></button>').join('')+'</span></div>'+
      '<div class="cfr"><span class="lbl">Preguntas</span><span class="seg" id="cN">'+[10,20,40,0].map(k=>'<button type="button" data-v="'+k+'" aria-pressed="'+(cfg.n===k)+'">'+(k||'Todas')+'</button>').join('')+'</span></div>'+
      '<div class="cfr"><span class="lbl">Bloques</span><button class="lnk" type="button" id="cAll">Marcar o desmarcar todos</button><span class="muted" id="cCount"></span></div><span class="chips" id="cTp">'+Object.entries(TOP).map(([k,v])=>'<button type="button" data-t="'+k+'" aria-pressed="'+cfg.tp.has(k)+'">'+esc(v)+' <i>'+items.filter(x=>x.t===k).length+'</i></button>').join('')+'</span></div></div>'+
      '<div><h2 class="t-h">Dominio por bloque</h2><p class="muted sm">Porcentaje de preguntas del bloque que has acertado al menos una vez.</p><div class="mastery">'+Object.entries(TOP).map(([k,v])=>{const its=items.filter(x=>x.t===k),m=its.filter(x=>{const s=S.qs[x.id];return s&&s[0]>0}).length,p=its.length?Math.round(m/its.length*100):0;
        return '<div class="mrow"><span>'+esc(v)+'</span><b>'+p+' %</b><div class="mb"><i style="width:'+p+'%" class="'+(p>=80?'hi':p>=40?'mid':'lo')+'"></i></div></div>'}).join('')+'</div>'+
      '<h2 class="t-h" style="margin-top:34px">Ranking de la clase</h2><div class="nickrow"><label for="nick">Tu nombre en el ranking</label><input id="nick" type="text" maxlength="20" value="'+esc(S.nick)+'" placeholder="Escribe tu nombre"></div><div id="rank" class="rankbox"><p class="muted">Cargando el ranking…</p></div>'+
      '<p class="muted sm" style="margin-top:16px"><button class="lnk" type="button" id="tReset">Borrar mi progreso del test</button></p></div></div>';
    $$('.modes button',R).forEach(b=>b.onclick=()=>start(b.dataset.m));
    $$('#cLv button').forEach(b=>b.onclick=()=>{const l=+b.dataset.l;cfg.lv.has(l)?cfg.lv.delete(l):cfg.lv.add(l);if(!cfg.lv.size)cfg.lv.add(l);b.setAttribute('aria-pressed',cfg.lv.has(l));cnt()});
    $$('#cTp button').forEach(b=>b.onclick=()=>{const t=b.dataset.t;cfg.tp.has(t)?cfg.tp.delete(t):cfg.tp.add(t);b.setAttribute('aria-pressed',cfg.tp.has(t));cnt()});
    $('#cAll').onclick=()=>{const all=cfg.tp.size===Object.keys(TOP).length;cfg.tp=new Set(all?[]:Object.keys(TOP));$$('#cTp button').forEach(b=>b.setAttribute('aria-pressed',cfg.tp.has(b.dataset.t)));cnt()};
    seg('#cN',v=>{cfg.n=+v});
    $('#nick').onchange=e=>{S.nick=e.target.value.trim().slice(0,20);save();toast('Nombre guardado')};
    $('#tReset').onclick=()=>{if(confirm('¿Borrar los puntos, rachas y estadísticas del test?')){S={xp:0,best:0,ans:0,ok:0,qs:{},games:0,nick:S.nick,bestNota:0};save();home()}};
    function cnt(){$('#cCount').textContent=pool().length+' preguntas con esta selección'}
    cnt();ranking()}
  function start(m){let list,opts={mode:m,lives:null,time:null,instant:true,endless:false};
    if(m==='rapido'){list=shuffle(pool());if(cfg.n)list=list.slice(0,cfg.n)}
    else if(m==='examen'){const p=shuffle(items);list=shuffle([...p.filter(x=>x.l===1).slice(0,9),...p.filter(x=>x.l===2).slice(0,13),...p.filter(x=>x.l===3).slice(0,8)]);opts.time=25*60;opts.instant=false}
    else if(m==='super'){list=shuffle(items);opts.lives=3;opts.endless=true}
    else if(m==='flash'){list=shuffle(items.filter(x=>x.l<3));opts.time=60;opts.endless=true;opts.flash=true}
    else if(m==='fallos'){list=shuffle(wrongs())}
    else if(m==='dificil'){list=shuffle(items.filter(x=>x.l===3))}
    if(!list.length){toast('No hay preguntas con esa selección');return}
    G=Object.assign(opts,{list,k:0,ok:0,streak:0,best:0,xp:0,log:[],run:true,t0:Date.now()});
    if(G.time){G.left=G.time;G.tick=setInterval(()=>{G.left--;const t=$('#tTimer');if(t){t.textContent=fmtT(G.left);t.classList.toggle('low',G.left<=(G.flash?10:60))}if(G.left<=0){clearInterval(G.tick);finish()}},1000)}
    location.hash!=='#test'&&history.replaceState(null,'','#test');show()}
  const fmtT=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const mult=()=>1+Math.min(4,Math.floor(G.streak/3))*.5;
  const MODEN={rapido:'Práctica libre',examen:'Simulacro de examen',super:'Tres vidas',flash:'Contrarreloj',fallos:'Repaso de fallos',dificil:'Solo difíciles'};
  function show(){if(G.k>=G.list.length){if(G.endless)G.list=G.list.concat(shuffle(G.flash?items.filter(x=>x.l<3):items));else return finish()}
    const it=G.list[G.k],order=shuffle(it.o.map((o,i)=>i));G.answered=false;
    const total=G.endless?'':' de '+G.list.length;
    R.innerHTML='<div class="qwrap"><div class="qtop"><button class="btn" type="button" id="tQuit">Terminar</button><span class="qn">'+MODEN[G.mode]+'. Pregunta '+(G.k+1)+total+'</span>'+
      (G.lives!=null?'<span class="lives">Vidas: <b>'+G.lives+'</b></span>':'')+(G.time?'<span class="timer" id="tTimer">'+fmtT(G.left)+'</span>':'')+
      (G.instant?'<span class="streak">Racha <b id="tStreak">'+G.streak+'</b>'+(mult()>1?' · puntos x'+mult():'')+'</span>':'')+'</div>'+
      (G.endless?'':'<div class="qprog"><i style="width:'+(G.k/G.list.length*100)+'%"></i></div>')+
      '<div class="qcard" id="qc"><p class="qmeta">'+esc(TOP[it.t])+', dificultad '+LVN[it.l].toLowerCase()+'</p><h3>'+esc(it.q)+'</h3>'+(it.c?codeBlock(it.c,'Código'):'')+
      '<div class="opts">'+order.map((oi,k)=>'<button class="opt" type="button" data-oi="'+oi+'"><kbd>'+(k+1)+'</kbd><span>'+esc(it.o[oi])+'</span></button>').join('')+'</div><div id="tFb" aria-live="polite"></div>'+
      '<div class="qbar"><button class="btn pri" type="button" id="tNext" hidden>Siguiente pregunta</button></div></div></div>';
    $$('.opt',R).forEach(b=>b.onclick=()=>answer(+b.dataset.oi,b));
    $('#tQuit').onclick=()=>{if(G.k===0||confirm('¿Terminar ahora? Se guarda lo que llevas.'))finish(true)};
    $('#tNext').onclick=next;$('#qc .code')&&($('#qc .code').dataset.raw=it.c)}
  function answer(oi,btn){if(G.answered||!G.run)return;G.answered=true;const it=G.list[G.k],good=oi===it.a;
    G.log.push({it,oi,good});S.ans++;const st=S.qs[it.id]||[0,0,0];good?st[0]++:st[1]++;st[2]=good?1:0;S.qs[it.id]=st;
    if(good){G.ok++;S.ok++;G.streak++;G.best=Math.max(G.best,G.streak);const g=Math.round(BASE[it.l]*(G.instant?mult():1));G.xp+=g;S.xp+=g;if(G.streak>S.best)S.best=G.streak;if(G.flash)G.left+=3}
    else{G.streak=0;if(G.lives!=null)G.lives--}
    save();
    if(G.instant){$$('.opt',R).forEach(b=>{b.disabled=true;const v=+b.dataset.oi;if(v===it.a)b.classList.add('ok');else if(v===oi)b.classList.add('ko');else b.classList.add('dim')});
      $('#tFb').innerHTML='<div class="fb '+(good?'ok':'ko')+'"><b>'+(good?'Correcto':'No es esa. La respuesta correcta es: '+esc(it.o[it.a]))+'</b><p>'+esc(it.e)+'</p></div>';
      $('#tStreak')&&($('#tStreak').textContent=G.streak);
      if(G.lives!=null){$('.lives b',R).textContent=G.lives;if(G.lives<=0)$('#tNext').textContent='Ver resultados'}
      if(G.flash)setTimeout(()=>{if(G&&G.run&&G.answered)next()},good?450:1300);
      $('#tNext').hidden=false;$('#tNext').focus({preventScroll:true})}
    else{$$('.opt',R).forEach(b=>{b.disabled=true;if(b===btn)b.classList.add('sel');else b.classList.add('dim')});setTimeout(next,260)}}
  function next(){if(!G||!G.run)return;if(G.lives!=null&&G.lives<=0)return finish();G.k++;show()}
  function finish(quit){if(!G)return;clearInterval(G.tick);G.run=false;const n=G.log.length,ok=G.ok,nota=n?ok/n*10:0;S.games++;
    if(G.mode==='examen'&&!quit&&n)S.bestNota=Math.max(S.bestNota||0,nota);
    if(!G.instant)G.log.forEach(l=>{if(l.good){const g=BASE[l.it.l];G.xp+=g;S.xp+=g}});
    save();if(n)persist(ok,n,nota);
    const msg=nota>=9?'Sobresaliente':nota>=7?'Notable':nota>=5?'Aprobado':'Toca repasar';
    R.innerHTML='<div class="res"><header><div class="score"><b>'+nota.toFixed(1)+'</b><span>sobre 10</span></div><div><h2>'+msg+'</h2><p>'+MODEN[G.mode]+': '+ok+' aciertos de '+n+' preguntas'+(quit?' (terminado antes de tiempo)':'')+'.</p>'+
      '<p class="muted">+'+G.xp+' puntos · mejor racha '+G.best+' · '+Math.round((Date.now()-G.t0)/1000)+' s · nivel actual: '+level(S.xp).name+'</p></div></header>'+
      '<div class="resb"><button class="btn pri" type="button" id="rAgain">Repetir este modo</button>'+(G.log.some(l=>!l.good)?'<button class="btn" type="button" id="rWrong">Repetir solo los fallos</button>':'')+'<button class="btn" type="button" id="rHome">Volver al menú del test</button></div>'+
      '<h3 class="t-h">Revisión</h3><span class="seg" id="rF"><button type="button" data-v="ko" aria-pressed="true">Fallos</button><button type="button" data-v="all" aria-pressed="false">Todas</button></span><ol class="rlist" id="rList"></ol></div>';
    const draw=f=>{$('#rList').innerHTML=G.log.filter(l=>f==='all'||!l.good).map(l=>'<li class="'+(l.good?'c':'w')+'"><b>'+esc(l.it.q)+'</b>'+(l.it.c?'<pre class="rcode">'+esc(l.it.c)+'</pre>':'')+'<p>'+(l.good?'Acertaste: '+esc(l.it.o[l.it.a]):'Respondiste: <s>'+esc(l.it.o[l.oi])+'</s><br>Correcta: <b>'+esc(l.it.o[l.it.a])+'</b>')+'</p><p class="muted">'+esc(l.it.e)+'</p></li>').join('')||'<li class="c">Ningún fallo en esta ronda.</li>'};
    draw('ko');seg('#rF',draw);
    const mode=G.mode,wrongList=G.log.filter(l=>!l.good).map(l=>l.it);
    $('#rAgain').onclick=()=>start(mode);$('#rHome').onclick=()=>{G=null;home()};
    $('#rWrong')&&($('#rWrong').onclick=()=>{G={mode:'fallos',list:shuffle(wrongList),k:0,ok:0,streak:0,best:0,xp:0,log:[],run:true,instant:true,t0:Date.now(),lives:null,time:null};show()});
    scrollTo({top:0})}
  function persist(ok,n,nota){if(!window.claude||!claude.use)return;
    Promise.all([claude.use('db'),claude.use('user')]).then(([db,u])=>u.id().then(id=>db.doc(T.rank+'/'+id).get().then(snap=>{const prev=snap.exists?snap.data():{};
      return db.doc(T.rank+'/'+id).set({nick:S.nick||prev.nick||'Anónimo',score:ok,total:n,final:Math.round(nota*10)/10,best:Math.max(prev.best||0,Math.round(nota*10)/10),streak:Math.max(prev.streak||0,S.best),xp:S.xp,t:Date.now()})}))).catch(()=>{})}
  function ranking(){const box=$('#rank');if(!box)return;if(!window.claude||!claude.use){box.innerHTML='<p class="muted">El ranking no está disponible sin conexión.</p>';return}
    Promise.all([claude.use('db'),claude.use('user')]).then(([db,u])=>Promise.all([db.collection(T.rank).get(),u.id()])).then(([snap,me])=>{
      const rows=snap.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>(b.xp||0)-(a.xp||0)).slice(0,15);
      if(!$('#rank'))return;
      $('#rank').innerHTML=rows.length?'<table class="rank"><thead><tr><th>Puesto</th><th>Nombre</th><th>Puntos</th><th>Mejor nota</th><th>Racha</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(r.id===me?'me':'')+'"><td>'+(i+1)+'</td><td class="nm">'+esc(r.nick||'Anónimo')+'</td><td>'+(r.xp||0)+'</td><td>'+(r.best!=null?r.best:'')+'</td><td>'+(r.streak||0)+'</td></tr>').join('')+'</tbody></table>':'<p class="muted">Todavía no ha jugado nadie. Haz una ronda y aparecerás aquí.</p>'}).catch(()=>{$('#rank')&&($('#rank').innerHTML='<p class="muted">No se pudo cargar el ranking. Vuelve a abrir el test en un rato.</p>')})}
  addEventListener('keydown',e=>{if(curView!=='test'||!G||!G.run||e.target.matches('input,select,textarea'))return;
    if(/^[1-5]$/.test(e.key)){const b=$$('.opt',R)[+e.key-1];if(b&&!b.disabled){e.preventDefault();b.click()}}
    else if(e.key==='Enter'){const nx=$('#tNext');if(nx&&!nx.hidden){e.preventDefault();next()}}});
  return{home}})();

route();
}
})();
