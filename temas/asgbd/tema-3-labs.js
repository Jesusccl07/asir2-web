/* ASGBD · Tema 3 — laboratorios interactivos (simulaciones: no se conectan a ninguna base de datos) */
(function(){
'use strict';
const {$,$$,esc,seg}=TE;
const on=(ids,fn)=>{ids.forEach(id=>{$('#'+id).oninput=fn});fn()};
const er=s=>'<span class="e">'+esc(s)+'</span>',ok=s=>'<span class="p">'+esc(s)+'</span>',di=s=>'<span class="d">'+esc(s)+'</span>';
const pad=(s,n)=>String(s).slice(0,n).padEnd(n),lpad=(s,n)=>String(s).padStart(n);
const clamp=(id,a,b)=>Math.min(b,Math.max(a,parseInt($('#'+id).value,10)||a));

/* generador de CREATE USER */
on(['cuN','cuQ','cuA','cuE','cuS','cuT'],()=>{const n=$('#cuN').value.trim(),o=$('#cuOut');
  if(!/^[a-z][a-z0-9_$#]*$/i.test(n)){o.innerHTML=er('Nombre no válido: empieza por letra y usa solo letras, números o _');return}
  const q=$('#cuQ').value,lock=$('#cuA').value==='LOCK',ex=$('#cuE').checked,s=$('#cuS').checked,t=$('#cuT').checked;
  const l=['CREATE USER '+n+' IDENTIFIED BY oracle','DEFAULT TABLESPACE users'];
  if(q)l.push('QUOTA '+q+' ON users');if(ex)l.push('PASSWORD EXPIRE');l.push('ACCOUNT '+(lock?'LOCK':'UNLOCK')+';');
  const g=[s&&'CREATE SESSION',t&&'CREATE TABLE'].filter(Boolean);if(g.length)l.push('GRANT '+g.join(', ')+' TO '+n+';');
  let r;if(lock)r=er('ORA-28000: The account is locked; login denied.');
  else if(ex)r=er('ORA-28001: la contraseña ha caducado')+'\n'+di('-- tiene que poner una nueva'+(s?' y entra':'; después fallará por falta de CREATE SESSION'));
  else if(!s)r=er('ORA-01045: User '+n.toUpperCase()+' does not have CREATE SESSION privilege.');
  else r=ok('Connected.')+'\n'+(t?(q?ok('✓ Puede crear tablas e insertar datos'):er('ORA-01950 al insertar: puede crear la tabla pero no tiene cuota')):di('-- entra, pero no puede crear tablas'));
  o.innerHTML=esc(l.join('\n'))+'\n\n<span class="y">SQL&gt; CONNECT '+esc(n)+'/oracle@freepdb1</span>\n'+r});

/* simulador de privilegios sobre EMP */
const PV=['SELECT','INSERT','UPDATE','UPDATE (ename)','DELETE'];
const ST=[['SELECT * FROM scott.emp;',['SELECT']],["INSERT INTO scott.emp (empno, ename) VALUES (9000, 'PEPE');",['INSERT']],["UPDATE scott.emp SET ename='X' WHERE empno=7369;",['UPDATE|UPDATE (ename)','SELECT']],["UPDATE scott.emp SET job='X' WHERE empno=7369;",['UPDATE','SELECT']],['DELETE FROM scott.emp WHERE empno=7369;',['DELETE','SELECT']],['SELECT * FROM emp;',null]];
$('#pvG').innerHTML=PV.map((p,i)=>'<label><input type="checkbox" data-p="'+esc(p)+'"'+(i<2?' checked':'')+'> '+esc(p)+'</label> ').join('');
$('#pvS').innerHTML=ST.map((s,i)=>'<option value="'+i+'">'+esc(s[0])+'</option>').join('');
function priv(){const g=$$('#pvG input').filter(c=>c.checked).map(c=>c.dataset.p),[sql,need]=ST[+$('#pvS').value];
  let h=di('-- SCOTT')+'\n'+(g.length?'GRANT '+esc(g.join(', '))+' ON emp TO usu1;':di('-- no concede nada'))+'\n\n'+di('-- USU1')+'\n'+esc(sql)+'\n';
  if(!need)h+=er('ORA-00942: table or view "USU1"."EMP" does not exist')+'\n'+di('-- sin el dueño delante, Oracle busca la tabla en el esquema de USU1');
  else if(!g.length)h+=er('ORA-00942: table or view "SCOTT"."EMP" does not exist')+'\n'+di('-- sin ningún permiso, para ti esa tabla «no existe»');
  else{const m=need.find(n=>!n.split('|').some(x=>g.includes(x)));
    h+=m?er('ORA-41900: missing '+m.split('|')[0]+' privilege on "SCOTT"."EMP"')+'\n'+di(m==='SELECT'&&need.length>1?'-- para evaluar el WHERE tiene que leer la tabla':'-- en versiones anteriores: ORA-01031: insufficient privileges'):ok('✓ Ejecutado')}
  $('#pvOut').innerHTML=h}
$('#pvG').onchange=priv;$('#pvS').onchange=priv;priv();

/* efecto cascada */
let st=0;const caMode=seg('#caSeg',()=>{st=0;casc()});
function casc(){const ob=caMode()==='obj',A=ob?'SCOTT':'SYSTEM',p=ob?'SELECT ON dept':'CREATE TABLE',ops=ob?'SELECT ON scott.dept':p,opt=ob?'WITH GRANT OPTION':'WITH ADMIN OPTION';
  const b=st===1||st===2,c=st===2||(st===3&&!ob);
  $('#caBox').innerHTML=[[A,ob?'es el dueño':'administrador',1],['USU1',b?'tiene el permiso':'sin permiso',b],['USU2',c?'tiene el permiso':'sin permiso',c]].map(([n,d,y])=>'<div'+(y?' class="y"':'')+'>'+n+'<small>'+d+'</small></div>').join('');
  const S=['-- pulsa «Siguiente paso»','-- '+A+'\nGRANT '+p+' TO usu1 '+opt+';','-- USU1\nGRANT '+ops+' TO usu2;','-- '+A+'\nREVOKE '+p+' FROM usu1;'];
  $('#caOut').innerHTML=esc(S[st])+(st===3?'\n\n'+(ob?er('USU2 también lo pierde: hay cascada'):ok('USU2 lo conserva: no hay cascada')):'');
  $('#caBtn').textContent=st===3?'Empezar otra vez':'Siguiente paso'}
$('#caBtn').onclick=()=>{st=(st+1)%4;casc()};casc();

/* perfil lectura */
let P={s:0,f:0,lock:false,log:[]};
function perf(a){const ms=clamp('pfS',1,5),mf=clamp('pfF',1,10);
  if(a==='reset')P={s:0,f:0,lock:false,log:[]};
  else if(a==='unlock'){P.lock=false;P.f=0;P.log.push('<span class="y">SYSTEM&gt; ALTER USER scott ACCOUNT UNLOCK;</span>')}
  else if(a==='exit'){if(P.s){P.s--;P.log.push(di('SCOTT cierra una sesión'))}else P.log.push(di('no hay sesiones abiertas'))}
  else if(a){let r;const t=a==='ok'?'scott/oracle':'scott/mala';
    if(P.lock)r=er('ORA-28000: The account is locked');
    else if(a==='bad'){P.f++;if(P.f>=mf)P.lock=true;r=er('ORA-01017: invalid credential')}
    else{P.f=0;if(P.s>=ms)r=er('ORA-02391: exceeded simultaneous SESSIONS_PER_USER limit');else{P.s++;r=ok('Connected.')}}
    P.log.push('$ sqlplus '+t+' → '+r)}
  $('#pfOut').innerHTML=di('CREATE PROFILE lectura LIMIT SESSIONS_PER_USER '+ms+' FAILED_LOGIN_ATTEMPTS '+mf+';')+'\n'+(P.log.slice(-7).join('\n')||di('-- prueba los botones'))+
    '\n\nSesiones abiertas: '+P.s+'   Fallos seguidos: '+P.f+'   Estado: '+(P.lock?er('LOCKED(TIMED)'):ok('OPEN'))}
$$('[data-pf]').forEach(b=>b.onclick=()=>perf(b.dataset.pf));$('#pfS').oninput=$('#pfF').oninput=()=>perf();perf();

/* sinónimos */
on(['snC','snG','snT'],()=>{const c=$('#snC').checked,g=$('#snG').checked,t=$('#snT').checked;
  const rows='    DEPTNO DNAME\n---------- --------------\n        10 ACCOUNTING\n        20 RESEARCH\n        …';
  const a=!c?er('ORA-00942: no existe nada llamado ACCESO_A_DEPT'):!t?er('ORA-00980: synonym translation is no longer valid'):!g?er('ORA-00942: table or view "SCOTT"."DEPT" does not exist')+'\n'+di('-- el sinónimo lleva hasta la tabla, pero no hay permiso'):ok(rows);
  const b=!t||!g?er('ORA-00942: table or view "SCOTT"."DEPT" does not exist'):ok('✓ salen las filas');
  $('#snOut').innerHTML='SCOTT2&gt; SELECT * FROM acceso_a_dept;\n'+a+'\n\nSCOTT2&gt; SELECT * FROM scott.dept;\n'+b});

/* página */
on(['pgP','pgN'],()=>{const p=+$('#pgP').value,n=+$('#pgN').value;$('#pgPv').textContent=p;$('#pgNv').textContent=n;
  const i=p-n,w=Math.round(n/p*40);
  $('#pgOut').innerHTML='SET PAGESIZE '+p+'\nSET NEWPAGE '+n+'\n\n'+(i>2?'<span class="d">'+'░'.repeat(w)+'</span><span class="p">'+'█'.repeat(40-w)+'</span>\n'+n+' en blanco + <span class="y">'+i+' con información</span> = '+p+'\n'+di('-- en esas '+i+' también caben el título, las cabeceras y el pie'):er('No queda sitio para la información: sube PAGESIZE o baja NEWPAGE'))});

/* COLUMN */
on(['coA','coT','coH','coN'],()=>{const a=clamp('coA',3,20),tr=$('#coT').checked,hd=$('#coH').value.split('|'),f=$('#coN').value,nw=f==='99G999D99'?10:f.length+1;
  const num=v=>{if(f==='99G999D99')return lpad(v.toLocaleString('en-US',{minimumFractionDigits:2}),nw);return lpad(String(v).length>f.length?'#'.repeat(nw):v,nw)};
  const sh=['SAL'],L=Math.max(hd.length,1);let o='';
  for(let i=0;i<L;i++)o+=pad(hd[i]||'',a)+' '+lpad(i===L-1?sh[0]:'',nw)+'\n';
  o+='-'.repeat(a)+' '+'-'.repeat(nw)+'\n';
  [['ACCOUNTING',5000],['RESEARCH',3000],['SALES',950]].forEach(([d,s])=>{const c=d.match(new RegExp('.{1,'+a+'}','g'));(tr?c.slice(0,1):c).forEach((x,i)=>o+=pad(x,a)+(i?'':' '+num(s))+'\n');if(!tr&&c.length>1)o+='\n'});
  $('#coOut').innerHTML=di("COLUMN dname FORMAT A"+a+(tr?' TRUNCATED':'')+" HEADING '"+$('#coH').value+"'\nCOLUMN sal FORMAT "+f)+'\n\n'+esc(o)+(f==='999'?er('#### = el número no cabe en el formato'):'')});

/* BREAK y COMPUTE */
const EMP=[['RESEARCH','ADAMS',1100],['ACCOUNTING','CLARK',2450],['RESEARCH','FORD',3000],['RESEARCH','JONES',2975],['ACCOUNTING','KING',5000],['ACCOUNTING','MILLER',1300],['RESEARCH','SCOTT',3000],['RESEARCH','SMITH',800]];
const FN={sum:a=>a.reduce((x,y)=>x+y,0),avg:a=>Math.round(FN.sum(a)/a.length*100)/100,max:a=>Math.max(...a),count:a=>a.length};
on(['brO','brB','brD','brR','brF','brL'],()=>{const ord=$('#brO').checked,bk=$('#brB').checked,dup=$('#brD').checked,rep=$('#brR').checked,f=$('#brF').value,lb=$('#brL').value||f;
  const rows=ord?EMP.slice().sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0):EMP;
  const parts=[bk&&'ON dname '+(dup?'DUPLICATE ':'')+'SKIP 1',rep&&'ON REPORT'].filter(Boolean);
  let cmd=(parts.length?'BREAK '+parts.join(' '):'CLEAR BREAKS')+'\n';
  if(f){if(bk||!rep)cmd+='COMPUTE '+f.toUpperCase()+" LABEL '"+lb+"' OF sal ON dname\n";if(rep)cmd+='COMPUTE '+f.toUpperCase()+" LABEL 'TOTAL' OF sal ON REPORT\n"}
  cmd+='SELECT dname, ename, sal FROM …'+(ord?' ORDER BY dname;':' ORDER BY ename;');
  let o='DNAME          ENAME             SAL\n-------------- ---------- ----------\n',g=[],prev=null;
  const tot=()=>{if(bk){if(f)o+='**************            ----------\n'+pad(lb,14)+' '.repeat(12)+lpad(FN[f](g),10)+'\n';o+='\n'}g=[]};
  rows.forEach(([d,e,s])=>{if(prev!==null&&d!==prev)tot();o+=pad(bk&&!dup&&d===prev?'':d,14)+' '+pad(e,10)+' '+lpad(s,10)+'\n';g.push(s);prev=d});tot();
  if(rep&&f)o+=' '.repeat(26)+'----------\n'+pad('TOTAL',26)+lpad(FN[f](rows.map(r=>r[2])),10)+'\n';
  $('#brOut').innerHTML=di(cmd)+'\n\n'+esc(o)+(!ord&&bk?er('⚠ Sin ORDER BY por dname, el mismo departamento se parte en varios grupos'):'')+(f&&!bk&&!rep?er('⚠ COMPUTE sin BREAK: no aparece ningún total'):'')});
})();
