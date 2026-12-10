/* ASGBD · Tema 4 — pruebas interactivas: calendario del planificador, cron, :old/:new, orden y predicados.
   La simulación del repeat_interval sigue las reglas comprobadas con DBMS_SCHEDULER.EVALUATE_CALENDAR_STRING. */
(function(){
'use strict';
const {$,$$,esc,seg}=window.TE;
const DAYS=['SUN','MON','TUE','WED','THU','FRI','SAT'], DN=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const MONTHS=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const p2=n=>String(n).padStart(2,'0');
const DAY=864e5;

/* ── repeat_interval ── */
function parse(expr){
  const r={};
  const parts=expr.split(';').map(s=>s.trim()).filter(Boolean);
  if(!parts.length) throw 'Escribe una expresión, por ejemplo FREQ=DAILY; BYHOUR=23';
  for(const part of parts){
    const m=part.match(/^([A-Za-z]+)\s*=\s*(.+)$/);
    if(!m) throw 'No entiendo «'+part+'»: cada parte es CLAVE=valor y se separan con punto y coma.';
    const k=m[1].toUpperCase(), v=m[2].trim().toUpperCase();
    const list=f=>v.split(',').map(s=>s.trim()).filter(Boolean).map(f);
    const num=(lo,hi,neg)=>s=>{const n=+s;if(!/^-?\d+$/.test(s)||(n<lo&&!(neg&&n<0&&n>=-hi))||n>hi||(n===0&&lo>0))throw k+' admite valores de '+lo+' a '+hi+(neg?' (o negativos)':'')+': «'+s+'» no vale.';return n};
    if(k==='FREQ'){
      if(!['YEARLY','MONTHLY','WEEKLY','DAILY','HOURLY','MINUTELY'].includes(v)) throw v==='SECONDLY'?'FREQ=SECONDLY existe, pero esta simulación no lo dibuja.':'FREQ debe ser YEARLY, MONTHLY, WEEKLY, DAILY, HOURLY o MINUTELY.';
      r.freq=v;
    }else if(k==='INTERVAL') r.int=num(1,999)(v);
    else if(k==='BYMONTH') r.month=list(s=>{const i=MONTHS.indexOf(s.slice(0,3));if(i>=0)return i+1;return num(1,12)(s)});
    else if(k==='BYMONTHDAY') r.mday=list(num(1,31,true));
    else if(k==='BYDAY') r.day=list(s=>{const i=DAYS.indexOf(s.replace(/^[-+]?\d+/,'').slice(0,3));if(i<0)throw 'BYDAY usa MON, TUE, WED, THU, FRI, SAT y SUN: «'+s+'» no vale.';return i});
    else if(k==='BYHOUR') r.hour=list(num(0,23));
    else if(k==='BYMINUTE') r.min=list(num(0,59));
    else if(k==='BYSECOND') r.sec=list(num(0,59));
    else throw 'La clave '+k+' no la simula esta página (valen FREQ, INTERVAL, BYMONTH, BYMONTHDAY, BYDAY, BYHOUR, BYMINUTE y BYSECOND).';
  }
  if(!r.freq) throw 'Falta FREQ: toda expresión empieza por FREQ=…';
  r.int=r.int||1;
  return r;
}
const sod=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const dim=d=>new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
const monday=d=>{const x=sod(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
/* devuelve las ejecuciones posteriores a start, hasta max o hasta el límite de fecha */
function runs(r,start,max,until){
  const out=[], s0=sod(start), F=r.freq, I=r.int;
  const sub=F==='HOURLY'||F==='MINUTELY';
  const def=(a,v)=>a&&a.length?a:[v];
  const mday=r.mday||(!sub&&!r.day&&(F==='MONTHLY'||F==='YEARLY')?[start.getDate()]:null);
  const month=r.month||(F==='YEARLY'&&!r.day&&!r.mday?[start.getMonth()+1]:null);
  const wday=r.day||(F==='WEEKLY'?[start.getDay()]:null);
  const hours=sub?(r.hour||(F==='HOURLY'||F==='MINUTELY'?[...Array(24).keys()]:null)):def(r.hour,start.getHours());
  const mins=F==='MINUTELY'?(r.min||[...Array(60).keys()]):def(r.min,start.getMinutes());
  const secs=def(r.sec,0);
  hours.sort((a,b)=>a-b);mins.sort((a,b)=>a-b);secs.sort((a,b)=>a-b);
  const startMin=Math.floor(start.getTime()/6e4), startHour=Math.floor(start.getTime()/36e5);
  const lim=until||new Date(start.getTime()+5*366*DAY);
  for(let d=new Date(s0);d<=lim&&out.length<max;d.setDate(d.getDate()+1)){
    if(month&&!month.includes(d.getMonth()+1)) continue;
    if(mday){const n=dim(d);if(!mday.some(x=>x>0?x===d.getDate():n+x+1===d.getDate())) continue}
    if(wday&&!wday.includes(d.getDay())) continue;
    if(I>1){
      if(F==='DAILY'&&Math.round((d-s0)/DAY)%I) continue;
      if(F==='WEEKLY'&&Math.round((monday(d)-monday(s0))/(7*DAY))%I) continue;
      if(F==='MONTHLY'&&((d.getFullYear()-s0.getFullYear())*12+d.getMonth()-s0.getMonth())%I) continue;
      if(F==='YEARLY'&&(d.getFullYear()-s0.getFullYear())%I) continue;
    }
    for(const h of hours){for(const m of mins){for(const s of secs){
      const t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m,s);
      if(t<=start||t>lim) continue;
      if(I>1&&F==='MINUTELY'&&(Math.floor(t.getTime()/6e4)-startMin)%I) continue;
      if(I>1&&F==='HOURLY'&&(Math.floor(t.getTime()/36e5)-startHour)%I) continue;
      out.push(t); if(out.length>=max) return out;
    }}}
  }
  return out;
}
const fmt=t=>DN[t.getDay()]+' '+p2(t.getDate())+'/'+p2(t.getMonth()+1)+(t.getFullYear()!==new Date().getFullYear()?'/'+t.getFullYear():'')+' '+p2(t.getHours())+':'+p2(t.getMinutes())+(t.getSeconds()?':'+p2(t.getSeconds()):'');
function nowStart(){const n=new Date();n.setSeconds(0,0);return n}

/* tira de 7 días: una columna por día, de 0 h (arriba) a 24 h (abajo) */
function strip(list,start){
  const L=34,W=94,T=26,Hh=150,NS='http://www.w3.org/2000/svg';
  const d0=sod(start);let g='';
  for(const h of [0,6,12,18,24]) g+='<text class="hl" x="'+(L-6)+'" y="'+(T+h/24*Hh+3)+'" text-anchor="end">'+p2(h)+':00</text>';
  for(let i=0;i<7;i++){
    const d=new Date(d0);d.setDate(d0.getDate()+i);const x=L+i*W, we=d.getDay()===0||d.getDay()===6;
    g+='<text class="dt'+(i===0?' td':'')+'" x="'+(x+W/2)+'" y="14" text-anchor="middle">'+(i===0?'Hoy':DN[d.getDay()]+' '+d.getDate())+'</text>';
    g+='<rect x="'+(x+3)+'" y="'+T+'" width="'+(W-6)+'" height="'+Hh+'" fill="none" class="dl'+(we?' we':'')+'"/>';
    const day=list.filter(t=>sod(t).getTime()===d.getTime());
    if(day.length>48){
      /* muchas ejecuciones: se dibuja la franja que ocupan, hora a hora */
      const hrs=new Set(day.map(t=>t.getHours()));
      for(const h of hrs) g+='<rect class="tick" x="'+(x+8)+'" y="'+(T+h/24*Hh)+'" width="'+(W-16)+'" height="'+(Hh/24-.6)+'" opacity=".55"/>';
      g+='<text class="hl" x="'+(x+W/2)+'" y="'+(T+Hh+14)+'" text-anchor="middle">'+day.length+' veces</text>';
    }else{
      for(const t of day){const y=T+(t.getHours()+t.getMinutes()/60)/24*Hh;g+='<line class="tick-l" x1="'+(x+10)+'" x2="'+(x+W-10)+'" y1="'+y+'" y2="'+y+'"/>'}
      if(day.length) g+='<text class="hl" x="'+(x+W/2)+'" y="'+(T+Hh+14)+'" text-anchor="middle">'+day.length+(day.length===1?' vez':' veces')+'</text>';
    }
    if(i===0){const y=T+(start.getHours()+start.getMinutes()/60)/24*Hh;g+='<line class="now" x1="'+(x+3)+'" x2="'+(x+W-3)+'" y1="'+y+'" y2="'+y+'"/>'}
  }
  return '<svg xmlns="'+NS+'" viewBox="0 0 '+(L+7*W)+' '+(T+Hh+22)+'" role="img" aria-label="Ejecuciones de los próximos 7 días">'+g+'</svg>';
}

const PRESETS=[
  ['Ejemplo de clase','FREQ=MINUTELY; INTERVAL=2; BYDAY=MON,TUE,WED,THU,FRI'],
  ['Práctica: 23:59','FREQ=DAILY; BYHOUR=23; BYMINUTE=59; BYSECOND=0'],
  ['Lunes 8:30','FREQ=WEEKLY; BYDAY=MON; BYHOUR=8; BYMINUTE=30; BYSECOND=0'],
  ['Fin de mes','FREQ=MONTHLY; BYMONTHDAY=-1; BYHOUR=22; BYMINUTE=0; BYSECOND=0'],
  ['Cada 6 horas','FREQ=HOURLY; INTERVAL=6'],
  ['Fines de semana','FREQ=DAILY; BYDAY=SAT,SUN; BYHOUR=10,18; BYMINUTE=0; BYSECOND=0']];

function hero(){
  const inp=$('#calExpr');if(!inp)return;
  const pre=$('#calPresets');
  pre.innerHTML=PRESETS.map(([l,e])=>'<button type="button" data-e="'+esc(e)+'">'+l+'</button>').join('');
  const mark=()=>$$('button',pre).forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===inp.value.trim()));
  $$('button',pre).forEach(b=>b.onclick=()=>{inp.value=b.dataset.e;draw()});
  function draw(){
    mark();
    const err=$('#calErr'), st=nowStart();
    try{
      const r=parse(inp.value);
      const until=sod(st);until.setDate(until.getDate()+7);
      const week=runs(r,st,5000,until), next=runs(r,st,8);
      err.hidden=true;
      $('#calStrip').innerHTML=strip(week,st);
      $('#calList').innerHTML=next.length?next.map(t=>'<li>'+fmt(t)+'</li>').join(''):'<li>Ninguna ejecución en los próximos cinco años.</li>';
      $('#calNote').textContent=(week.length?week.length+(week.length===1?' ejecución':' ejecuciones')+' en los próximos 7 días. ':'Ninguna ejecución en los próximos 7 días. ')+'Calculado con la hora de tu equipo y start_date = ahora, como en el ejemplo de clase.';
    }catch(e){
      err.hidden=false;err.textContent=e;
      $('#calStrip').innerHTML='';$('#calList').innerHTML='';$('#calNote').textContent='';
    }
  }
  let tm;inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(draw,180)});
  draw();
}

function builder(){
  const f=$('#bFreq');if(!f)return;
  const out=$('#bOut');
  function draw(){
    const parts=['FREQ='+f.value];
    const i=+$('#bInt').value||1;if(i>1)parts.push('INTERVAL='+i);
    const days=$$('#bDays input:checked').map(c=>c.value);if(days.length)parts.push('BYDAY='+days.join(','));
    const md=$('#bMday').value.replace(/\s/g,'');if(md)parts.push('BYMONTHDAY='+md);
    const h=$('#bHour').value.replace(/\s/g,''), m=$('#bMin').value.replace(/\s/g,'');
    if(h)parts.push('BYHOUR='+h);if(m)parts.push('BYMINUTE='+m);if(h||m)parts.push('BYSECOND=0');
    const e=parts.join('; ');
    let s='<span class="d">repeat_interval =&gt;</span> <span class="b">\''+esc(e)+'\'</span>\n\n';
    try{
      const st=nowStart(), n=runs(parse(e),st,6);
      s+='<span class="d">Próximas ejecuciones desde ahora:</span>\n'+(n.length?n.map(t=>'<span class="o">'+fmt(t)+'</span>').join('\n'):'<span class="e">Ninguna en cinco años: revisa la combinación.</span>');
    }catch(err){s+='<span class="e">'+esc(err)+'</span>'}
    out.innerHTML=s;
  }
  $$('#labCal select, #labCal input').forEach(x=>x.addEventListener('input',draw));
  draw();
}

/* ── cron ── */
function cron(){
  const inp=$('#crIn');if(!inp)return;
  const out=$('#crOut');
  const F=[['minuto',0,59],['hora',0,23],['día del mes',1,31],['mes',1,12],['día de la semana',0,7]];
  const DW=['domingo','lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
  function field(txt,[name,lo,hi]){
    const set=new Set();
    for(const part of txt.split(',')){
      const m=part.match(/^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/);
      if(!m) throw 'El campo «'+name+'» no es válido: «'+part+'».';
      let a=lo,b=hi;
      if(m[1]!=='*'){const r=m[1].split('-').map(Number);a=r[0];b=r.length>1?r[1]:(m[2]?hi:r[0])}
      if(a<lo||b>hi||a>b) throw 'El campo «'+name+'» va de '+lo+' a '+hi+'.';
      const st=m[2]?+m[2]:1;if(!st) throw 'El paso no puede ser 0.';
      for(let v=a;v<=b;v+=st) set.add(name==='día de la semana'&&v===7?0:v);
    }
    return set;
  }
  function say(txt,i){
    const n=F[i][0];
    if(txt==='*') return 'cualquier '+n;
    const st=txt.match(/^\*\/(\d+)$/);if(st) return 'cada '+st[1]+' ('+n+')';
    if(i===4) return txt.split(',').map(p=>p.includes('-')?'de '+DW[+p.split('-')[0]]+' a '+DW[+p.split('-')[1]]:DW[+p]||p).join(', ');
    return n+' '+txt;
  }
  function draw(){
    const f=inp.value.trim().split(/\s+/);
    try{
      if(f.length!==5) throw 'Una línea de crontab empieza por 5 campos: minuto, hora, día del mes, mes y día de la semana (aquí hay '+f.length+').';
      const S=f.map((t,i)=>field(t,F[i]));
      let s=F.map((x,i)=>'<span class="b">'+esc(f[i]).padEnd(6)+'</span> '+x[0].padEnd(17)+'<span class="d">'+esc(say(f[i],i))+'</span>').join('\n');
      const now=new Date();now.setSeconds(0,0);
      const res=[], domR=f[2]!=='*', dowR=f[4]!=='*';
      for(let t=new Date(now.getTime()+6e4),k=0;k<527040&&res.length<5;k++,t=new Date(t.getTime()+6e4)){
        if(!S[0].has(t.getMinutes())||!S[1].has(t.getHours())||!S[3].has(t.getMonth()+1))continue;
        const dm=S[2].has(t.getDate()), dw=S[4].has(t.getDay());
        if(domR&&dowR?(dm||dw):(dm&&dw)) res.push(new Date(t));
      }
      s+='\n\n<span class="d">Próximas ejecuciones:</span>\n'+(res.length?res.map(t=>'<span class="o">'+fmt(t)+'</span>').join('\n'):'<span class="e">Ninguna en el próximo año.</span>');
      if(domR&&dowR) s+='\n\n<span class="d">Con día del mes y día de la semana a la vez, cron ejecuta cuando se cumple cualquiera de los dos.</span>';
      out.innerHTML=s;
    }catch(e){out.innerHTML='<span class="e">'+esc(e)+'</span>'}
  }
  inp.addEventListener('input',draw);draw();
}

/* ── :old y :new ── */
function oldnew(){
  if(!$('#onOp'))return;
  const out=$('#onOut');
  const N='<span class="d">NULL</span>';
  const rows={
    ins:['INSERT INTO emp (empno, ename, sal) VALUES (7369, \'SMITH\', 800);',[N,N,N],['7369',"'SMITH'",'800'],'La fila no existía antes: todo :old es NULL.'],
    upd:['UPDATE emp SET sal = 880 WHERE empno = 7369;',['7369',"'SMITH'",'800'],['7369',"'SMITH'",'<span class="o">880</span>'],'Las columnas que no cambian valen lo mismo en :old y en :new.'],
    del:['DELETE FROM emp WHERE empno = 7369;',['7369',"'SMITH'",'800'],[N,N,N],'La fila deja de existir: todo :new es NULL.']};
  function draw(v){
    const [sql,o,n,txt]=rows[v];
    out.innerHTML='<span class="b">'+esc(sql)+'</span>\n\n'+
      '             <span class="d">:old</span>      <span class="d">:new</span>\n'+
      ['empno','ename','sal'].map((c,i)=>(c.padEnd(9))+'    '+pad(o[i],10)+pad(n[i],10)).join('\n')+'\n\n<span class="d">'+txt+'</span>';
  }
  const pad=(h,w)=>h+' '.repeat(Math.max(1,w-h.replace(/<[^>]+>/g,'').length));
  seg('#onOp',draw);draw('ins');
}

/* ── orden de ejecución ── */
function orden(){
  const st=$('#orSt');if(!st)return;
  const out=$('#orOut');
  const D={'10':['UPDATE',[7782,7839,7934],'rows updated'],'20':['DELETE',[7369,7566,7788,7876,7902],'rows deleted'],'1':['INSERT',[8000],'row created'],'0':['UPDATE',[],'rows updated']};
  function draw(){
    const [op,rows,msg]=D[st.value], on=[1,2,3,4].map(i=>$('#or'+i).checked);
    const L=[];
    if(on[0]) L.push('<span class="b">BEFORE sentencia</span>');
    for(const r of rows){
      if(on[1]) L.push('  <span class="o">BEFORE fila</span>     empno '+r);
      L.push('  <span class="d">  '+op+' de la fila '+r+'</span>');
      if(on[2]) L.push('  <span class="o">AFTER fila</span>      empno '+r);
    }
    if(on[3]) L.push('<span class="b">AFTER sentencia</span>');
    L.push('','<span class="p">'+rows.length+' '+(rows.length===1?msg:msg.replace('row created','rows created'))+'.</span>');
    if(!rows.length) L.push('<span class="d">Sin filas afectadas solo se ejecutan los triggers de sentencia.</span>');
    out.innerHTML=L.join('\n');
  }
  st.addEventListener('change',draw);[1,2,3,4].forEach(i=>$('#or'+i).addEventListener('change',draw));draw();
}

/* ── predicados ── */
function pred(){
  const sal=$('#prSal');if(!sal)return;
  const comm=$('#prComm'), of=$('#prOf'), out=$('#prOut'), fl=$('#prFlags');
  function draw(){
    const s=sal.checked,c=comm.checked;
    const sets=[s&&'sal = sal*1.1',c&&'comm = 100'].filter(Boolean);
    if(!sets.length){fl.innerHTML='';out.innerHTML='<span class="e">Un UPDATE tiene que cambiar al menos una columna: marca sal o comm.</span>';return}
    const head='<span class="b">UPDATE emp SET '+sets.join(', ')+' WHERE empno = 7369;</span>\n\n';
    if(of.checked&&!s){
      fl.innerHTML='';
      out.innerHTML=head+'<span class="d">El trigger no se dispara: con UPDATE OF sal solo salta si el UPDATE nombra la columna sal.</span>\n<span class="p">1 row updated.</span>';return;
    }
    const F=[['INSERTING',false],['DELETING',false],['UPDATING',true],["UPDATING('SAL')",s],["UPDATING('COMM')",c]];
    fl.innerHTML=F.map(([n,v])=>'<div class="'+(v?'t':'f')+'">'+n+'<b>'+(v?'TRUE':'FALSE')+'</b></div>').join('');
    out.innerHTML=head+'<span class="d">IF INSERTING … ELSIF DELETING … ELSIF UPDATING(\'SAL\') … ELSIF UPDATING …</span>\n'+
      '<span class="o">'+(s?'UPDATING(SAL)':'UPDATING')+'</span>   <span class="d">← solo entra en la primera rama que se cumple</span>\n<span class="p">1 row updated.</span>';
  }
  [sal,comm,of].forEach(x=>x.addEventListener('change',draw));draw();
}

[hero,builder,cron,oldnew,orden,pred].forEach(f=>{try{f()}catch(e){console.error(e)}});
})();
