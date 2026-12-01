/* SRI · Tema 2 — laboratorios interactivos de DNS */
(function(){
'use strict';
const {$,$$,esc,seg}=TE;

/* ── utilidades ── */
const isIp4=s=>{const m=String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);return !!m&&m.slice(1).every(x=>+x<=255)};
const isIp6=s=>/^[0-9a-f:]+$/i.test(s)&&s.includes(':')&&!/:::/.test(s)&&(s.match(/::/g)||[]).length<=1;
const UN={W:604800,D:86400,H:3600,M:60,S:1};
function parseTtl(s){s=String(s).trim().toUpperCase();if(!s)return null;if(/^\d+$/.test(s))return +s;
  if(!/^(\d+[WDHMS])+$/.test(s))return null;let t=0;s.replace(/(\d+)([WDHMS])/g,(_,n,u)=>{t+=n*UN[u]});return t}
function dur(s){if(s===0)return '0 s';const p=[],w=Math.floor(s/604800),d=Math.floor(s%604800/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),r=s%60;
  if(w)p.push(w+(w>1?' semanas':' semana'));if(d)p.push(d+(d>1?' días':' día'));if(h)p.push(h+' h');if(m)p.push(m+' min');if(r)p.push(r+' s');return p.join(' ')}
const fmtN=n=>n.toLocaleString('es-ES');
const D=t=>'<span class="d">'+t+'</span>',Y=t=>'<span class="y">'+t+'</span>',E=t=>'<span class="e">'+t+'</span>';
const GTLD=['com','org','net','info','biz','edu','gov','mil','int','app','dev'];

/* ── lab 1: analizador de FQDN ── */
function lf(){const raw=$('#fqIn').value.trim(),o=$('#fqOut');
  if(!raw){o.innerHTML=D('# escribe un nombre, por ejemplo www.ies.maestre.es.');return}
  const abs=raw.endsWith('.'),name=abs?raw.slice(0,-1):raw,L=name.split('.'),n=L.length,warn=[];
  if(L.some(x=>!x)){o.innerHTML=E('Nombre no válido: hay etiquetas vacías (dos puntos seguidos o punto inicial)');return}
  if(L.some(x=>x.length>63))warn.push('una etiqueta supera los 63 caracteres');
  if(name.length>253)warn.push('el nombre completo supera los 255 caracteres');
  if(L.some(x=>!/^[a-z0-9_]([a-z0-9_-]*[a-z0-9_])?$/i.test(x)))warn.push('hay caracteres no válidos o guiones al principio/final de una etiqueta');
  const tld=L[n-1].toLowerCase();
  const kind=tld.length===2?'ccTLD · territorial (dos letras, ISO 3166)':GTLD.includes(tld)?'gTLD · genérico':'otro gTLD (dominio genérico nuevo)';
  const role=(i)=>{const k=n-1-i;if(k===0)return 'TLD · '+kind;if(k===1)return n===2?'dominio de 2.º nivel':'dominio de 2.º nivel (registrado por la organización)';if(i===0)return 'host (hoja del árbol)';return 'subdominio'};
  let r=D('FQDN          ')+esc(name)+'.'+'\n'+D('tipo          ')+(abs?'absoluto (termina en punto: llega a la raíz)':'<span class="e">relativo</span> (sin punto final: se le añadiría el dominio de la zona)')+'\n'+D('longitud      ')+name.length+' caracteres · '+n+' etiquetas\n\n'+D('# de derecha a izquierda (de lo general a lo concreto)')+'\n';
  r+=D('nivel 0  ')+Y('.')+D('   dominio raíz (el punto final)')+'\n';
  for(let k=0;k<n;k++){const i=n-1-k;r+=D('nivel '+(k+1)+'  ')+Y(esc(L[i]))+'   '+role(i)+'\n'}
  const sec=L.slice(-2).join('.');if(n>=2)r+='\n'+D('dominio registrable  ')+Y(esc(sec)+'.');
  if(tld==='es'&&n>=2&&['com','nom','org','gob','edu'].includes(L[n-2].toLowerCase()))r+='\n'+D('nota  ')+'dominio de 3.er nivel bajo .es ('+esc(L[n-2])+'.es)';
  if(warn.length)r+='\n\n'+warn.map(w=>E('⚠ '+w)).join('\n');
  o.innerHTML=r}
$('#fqIn').oninput=lf;lf();

/* ── lab 2: simulador de resolución ── */
let rs=0;
const getC=seg('#rsCache',()=>{rs=0;paintRes()});
function steps(){const nm=$('#rsIn').value.trim().replace(/\.$/,'').toLowerCase()||'www.iesmaestre.com',L=nm.split('.').filter(Boolean),tld=L[L.length-1]||'com',dom=L.slice(-2).join('.')||nm;
  if(getC()==='l')return [
   ['Cliente','mira su caché y el fichero hosts','No lo encuentra: necesita preguntar a su servidor DNS.'],
   ['Cliente → servidor local','consulta RECURSIVA','¿Cuál es el registro A de '+nm+'?'],
   ['Servidor local','busca en su caché','¡Lo tiene! Lo guardó en una consulta anterior y su TTL no ha caducado.'],
   ['Servidor local → cliente','respuesta','192.168.2.1 (desde caché, sin preguntar a nadie más). Fin.']];
  return [
   ['Cliente','mira su caché y el fichero hosts','No lo encuentra: necesita preguntar a su servidor DNS.'],
   ['Cliente → servidor local','consulta RECURSIVA','¿Cuál es el registro A de '+nm+'? («dame la respuesta final»)'],
   ['Servidor local','busca en su caché','Vacía para este nombre: empieza a preguntar con consultas ITERATIVAS.'],
   ['Servidor local → servidor raíz','consulta ITERATIVA','¿'+nm+'?'],
   ['Raíz → servidor local','referencia (NS)','No lo sé, pero pregunta a los servidores del TLD «.'+tld+'».'],
   ['Servidor local → servidor .'+tld,'consulta ITERATIVA','¿'+nm+'?'],
   ['TLD .'+tld+' → servidor local','referencia (NS)','No lo sé, pero '+dom+' está delegado en su servidor autoritativo: pregunta allí.'],
   ['Servidor local → autoritativo de '+dom,'consulta ITERATIVA','¿'+nm+'?'],
   ['Autoritativo → servidor local','respuesta con autoridad','Registro A: '+nm+'. IN A 192.168.2.1 (con su TTL).'],
   ['Servidor local → cliente','respuesta a la recursiva','Guarda el resultado en su caché (durante el TTL) y devuelve 192.168.2.1 al cliente. Fin.']]}
function paintRes(){const S=steps(),o=$('#rsOut');
  if(rs===0){o.innerHTML=D('# pulsa «Siguiente paso» para recorrer la resolución de '+esc($('#rsIn').value.trim()||'www.iesmaestre.com'));$('#rsNext').disabled=false;$('#rsNext').textContent='Siguiente paso →';return}
  o.innerHTML=S.slice(0,rs).map((s,i)=>'<span class="p">'+(i+1)+' · </span>'+Y(esc(s[0]))+'  '+D(esc(s[1]))+'\n    '+esc(s[2])).join('\n\n')+(rs===S.length?'\n\n'+Y('✓ Resuelto.')+' '+D(getC()==='l'?'Con la caché llena no se recorre el árbol.':'La próxima vez responderá desde caché hasta que caduque el TTL.'):'');
  $('#rsNext').disabled=rs===S.length;$('#rsNext').textContent=rs===S.length?'Completado ✓':'Siguiente paso →'}
$('#rsNext').onclick=()=>{const n=steps().length;if(rs<n){rs++;paintRes()}};
$('#rsReset').onclick=()=>{rs=0;paintRes()};
$('#rsIn').oninput=()=>{rs=0;paintRes()};paintRes();

/* ── lab 3: conversor a nombre inverso ── */
const getP=seg('#ivPf',()=>li());
function li(){const ip=$('#ivIp').value.trim(),p=+getP(),host=$('#ivHost').value.trim()||'host.dominio.',o=$('#ivOut');
  if(!isIp4(ip)){o.innerHTML=E('Escribe una IPv4 válida, por ejemplo 192.168.2.10');return}
  const q=ip.split('.').map(Number),rev=q.slice().reverse();
  /* zona: los octetos de red al revés; propietario: el resto al revés */
  const netOct=q.slice(0,p/8),hostOct=q.slice(p/8);
  const zone=netOct.slice().reverse().join('.')+'.in-addr.arpa',owner=hostOct.slice().reverse().join('.');
  const fqdnHost=host.endsWith('.')?host:host+'.';
  o.innerHTML=D('IP                    ')+ip+'\n'+D('nombre inverso completo ')+Y(rev.join('.')+'.in-addr.arpa.')+'\n'+D('zona inversa (/'+p+')    ')+Y(zone+'.')+'\n'+D('propietario en la zona ')+Y(owner)+'\n\n'+D('# en el fichero de la zona '+esc(zone)+':')+'\n'+Y(esc(owner.padEnd(8))+' IN  PTR  '+esc(fqdnHost))+'\n\n'+D('# comprobación desde un cliente:')+'\ndig -x '+ip+'\n'+D('# equivale a preguntar por el PTR de '+rev.join('.')+'.in-addr.arpa.')}
['ivIp','ivHost'].forEach(id=>$('#'+id).oninput=li);li();

/* ── lab 4: calculadora de TTL ── */
function lt(){const t=parseTtl($('#ttIn').value),c=parseTtl($('#ttChg').value),o=$('#ttOut');
  if(t==null){o.innerHTML=E('TTL no válido. Usa segundos (3600) o unidades: 1W2D5H10M, 3H, 30M…');return}
  let r=D('TTL        ')+Y(fmtN(t)+' s')+'  ('+dur(t)+')\n'+D('formato     ')+'W=semana · D=día · H=hora · M=minuto · S=segundo\n';
  if(c==null){o.innerHTML=r+'\n'+E('Instante del cambio no válido (ejemplo: 1H)');return}
  r+='\n'+D('# un servidor guardó la respuesta en t = 0 y el administrador cambia el registro en t = '+dur(c)+'\n');
  if(c<t){r+='• Ese servidor sigue dando el dato '+E('ANTIGUO')+' hasta t = '+Y(dur(t))+' ('+dur(t-c)+' después del cambio).\n'}
  else r+='• La respuesta de ese servidor ya había caducado: al volver a preguntar recibirá el dato '+Y('NUEVO')+'.\n';
  r+='• Peor caso en el mundo (un servidor que guardó el dato justo antes del cambio): hasta t = '+Y(dur(c+t))+'.\n• Consejo: antes de migrar, baja el TTL a un valor pequeño ('+D('p. ej. 300 s')+') unos días antes y súbelo después.';
  o.innerHTML=r}
['ttIn','ttChg'].forEach(id=>$('#'+id).oninput=lt);lt();

/* ── lab 5: simulador del SOA ── */
const getU=seg('#soUp',()=>lso());
function lso(){const P=parseInt($('#soP').value,10),S=parseInt($('#soS').value,10),rf=parseTtl($('#soRef').value),rt=parseTtl($('#soRet').value),ex=parseTtl($('#soExp').value),o=$('#soOut');
  if(isNaN(P)||isNaN(S)||rf==null||rt==null||ex==null||!rt){o.innerHTML=E('Revisa los datos: seriales numéricos y tiempos válidos (6H, 1H, 2W o segundos)');return}
  let r=D('Refresh  ')+Y(dur(rf))+D('   Retry  ')+Y(dur(rt))+D('   Expire  ')+Y(dur(ex))+'\n\n';
  if(getU()==='s'){
    r+='Cada '+dur(rf)+' el secundario pregunta el SOA al primario (o antes, si recibe un NOTIFY).\n';
    if(P>S)r+='Serial primario '+P+' > serial secundario '+S+' → '+Y('transfiere la zona')+' (AXFR/IXFR por TCP 53) y pasa al serial '+P+'.';
    else if(P===S)r+='Serial primario '+P+' = serial secundario '+S+' → '+E('NO transfiere')+': «ya estoy al día».\n'+D('# ¿cambiaste algo en el primario? Entonces olvidaste subir el serial.');
    else r+='Serial primario '+P+' < serial secundario '+S+' → '+E('NO transfiere')+': el secundario cree tener una versión más nueva.\n'+D('# error típico: bajar el serial o restaurar un fichero antiguo.');
  }else{
    const n=ex>rf?Math.floor((ex-rf)/rt):0;
    r+='El primario no responde:\n• t = '+dur(rf)+': falla el refresh.\n• Reintenta cada '+dur(rt)+(n?' (unos '+fmtN(n)+' reintentos hasta expirar)':'')+'.\n• t = '+Y(dur(ex))+' sin contacto: '+E('expire')+' → el secundario deja de responder por esa zona.';
    if(ex<=rf)r+='\n\n'+E('⚠ expire debería ser mucho mayor que refresh y retry');
  }
  o.innerHTML=r}
['soP','soS','soRef','soRet','soExp'].forEach(id=>$('#'+id).oninput=lso);lso();

/* ── lab 6: constructor de registros ── */
const RC={A:['servidor','192.168.2.1','IPv4'],AAAA:['servidor','2001:db8::1','IPv6'],CNAME:['www','servidor','nombre canónico'],MX:['@','10 correo.maestre.lan.','prioridad + nombre'],NS:['@','servidor.maestre.lan.','nombre del servidor'],PTR:['1','servidor.maestre.lan.','nombre'],SRV:['_ldap._tcp','0 100 389 dc01.maestre.lan.','prio peso puerto destino'],TXT:['@','"v=spf1 mx -all"','texto entre comillas']};
const EXP={A:'Asocia el nombre con una dirección IPv4 de 32 bits.',AAAA:'Asocia el nombre con una dirección IPv6.',CNAME:'Alias: el nombre es otro nombre para el equipo indicado (nombre canónico).',MX:'Servidor de correo del dominio; menor prioridad = más preferente (0 a 65535).',NS:'Servidor de nombres con autoridad sobre la zona.',PTR:'Puntero para la zona inversa: IP → nombre.',SRV:'Localiza un servicio: _servicio._protocolo.nombre con prioridad, peso, puerto y destino.',TXT:'Texto libre; se usa también para la política SPF antispam.'};
const getT=seg('#rcT',t=>{const d=RC[t];$('#rcName').value=d[0];$('#rcData').value=d[1];lr()});
function lr(){const t=getT(),name=$('#rcName').value.trim(),ttl=$('#rcTtl').value.trim(),data=$('#rcData').value.trim(),o=$('#rcOut'),w=[];
  $('#rcLab').textContent='Datos ('+RC[t][2]+')';
  if(!name||!data){o.innerHTML=E('Rellena el nombre y los datos');return}
  if(ttl&&parseTtl(ttl)==null)w.push('TTL no válido (usa segundos o unidades, por ejemplo 3H)');
  if(t==='A'&&!isIp4(data))w.push('un registro A necesita una IPv4 válida');
  if(t==='AAAA'&&!isIp6(data))w.push('un registro AAAA necesita una IPv6 válida');
  if((t==='CNAME'||t==='NS'||t==='PTR')&&isIp4(data))w.push(t+' debe apuntar a un nombre, no a una IP');
  if(t==='MX'){const m=data.match(/^(\d+)\s+(\S+)$/);if(!m)w.push('MX necesita «prioridad nombre», por ejemplo 10 correo.maestre.lan.');else{if(+m[1]>65535)w.push('la prioridad va de 0 a 65535');if(isIp4(m[2]))w.push('el MX debe apuntar a un nombre, no a una IP')}}
  if(t==='SRV'){if(!/^_[^.]+\._(tcp|udp)(\.|$)/.test(name))w.push('el nombre de un SRV tiene el formato _servicio._protocolo.nombre');if(!/^\d+\s+\d+\s+\d+\s+\S+$/.test(data))w.push('SRV necesita «prioridad peso puerto destino»')}
  if(t==='TXT'&&!/^".*"$/.test(data))w.push('el texto va entre comillas dobles');
  if(t!=='TXT'&&t!=='A'&&t!=='AAAA'&&t!=='SRV'&&t!=='MX'&&!isIp4(data)&&!data.endsWith('.'))w.push('el nombre de destino no acaba en punto: se completará con el dominio de la zona (relativo)');
  const line=name.padEnd(12)+' '+(ttl||'').padEnd(6)+' IN  '+t.padEnd(6)+data;
  o.innerHTML=D('# formato:  nombre  TTL  clase  tipo  RDATA')+'\n'+Y(esc(line))+'\n\n'+D('# '+EXP[t])+'\n'+(name.endsWith('.')?D('# nombre absoluto (con punto final)'):D('# nombre relativo: se completa con el $ORIGIN de la zona'))+(w.length?'\n\n'+w.map(x=>E('⚠ '+esc(x))).join('\n'):'\n\n'+Y('✓ registro correcto'))}
['rcName','rcTtl','rcData'].forEach(id=>$('#'+id).oninput=lr);lr();

/* ── lab 7: generador de zona directa e inversa ── */
function lz(){const dom=$('#zgDom').value.trim().toLowerCase().replace(/\.$/,''),net=$('#zgNet').value.trim(),ser=parseInt($('#zgSer').value,10)||1,sec=$('#zgSec').value.trim(),o=$('#zgOut'),w=[];
  const no=net.split('.');
  if(!dom||!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(dom)){o.innerHTML=E('Escribe un dominio válido, por ejemplo iesmaestre.com');return}
  if(no.length!==3||no.some(x=>!/^\d+$/.test(x)||+x>255)){o.innerHTML=E('La red va con tres octetos, por ejemplo 192.168.0');return}
  const hs=[],seen={};
  $('#zgHosts').value.split('\n').forEach(l=>{l=l.trim();if(!l)return;const m=l.match(/^(\S+)\s+(\d{1,3})$/);if(!m||+m[2]>255){w.push('línea ignorada: «'+l+'»');return}hs.push([m[1].toLowerCase(),+m[2]])});
  if(!hs.length){o.innerHTML=E('Añade al menos un equipo: nombre y último octeto');return}
  hs.forEach(([n])=>{if(seen[n])w.push('el nombre «'+n+'» está repetido (si es a propósito, mejor un CNAME)');seen[n]=1});
  const hasDns=hs.some(h=>h[0]==='dns'),hasMail=hs.some(h=>h[0]==='mail');
  if(!hasDns)w.push('no hay equipo «dns»: el NS apunta a dns.'+dom+'. y no tendría registro A');
  if(sec&&!isIp4(sec))w.push('la IP del esclavo no es válida');
  const first=dom.split('.')[0],rev=no.slice().reverse().join('.')+'.in-addr.arpa',useSec=sec&&isIp4(sec),notify=useSec?'\n        also-notify { '+sec+'; };':'';
  const rw=x=>x.padEnd(10);
  let conf='// /etc/bind/named.conf.local\nzone "'+dom+'" {\n        type master;\n        file "/etc/bind/db.'+first+'";'+notify+'\n};\nzone "'+rev+'" {\n        type master;\n        file "/etc/bind/db.'+no[0]+'";'+notify+'\n};';
  const soa=(n)=>'@     IN  SOA   '+n+' admin.'+dom+'. (\n                '+ser+'        ; Serial\n                604800   ; Refresh\n                86400    ; Retry\n                2419200  ; Expire\n                604800 ) ; Default TTL\n';
  let fw=';\n; BIND data file for '+dom+'\n;\n'+soa(dom+'.')+'      IN  NS    dns.'+dom+'.\n'+(useSec?'      IN  NS    dns2.'+dom+'.\n':'')+(hasMail?'      IN  MX 10 mail.'+dom+'.\n':'')+hs.map(([n,o])=>rw(n)+'IN  A   '+net+'.'+o).join('\n')+(useSec?'\n'+rw('dns2')+'IN  A   '+sec:'')+'\n';
  let rv=';\n; BIND reverse data file for '+net+'.0\n;\n'+soa(rev+'.')+'      IN  NS    dns.'+dom+'.\n'+(useSec?'      IN  NS    dns2.'+dom+'.\n':'')+hs.map(([n,o])=>String(o).padEnd(6)+'IN  PTR  '+n+'.'+dom+'.').join('\n')+'\n';
  o.innerHTML=Y('# ── named.conf.local ──')+'\n'+esc(conf)+'\n\n'+Y('# ── /etc/bind/db.'+esc(first)+'  (zona directa) ──')+'\n'+esc(fw)+'\n'+Y('# ── /etc/bind/db.'+no[0]+'  (zona inversa '+esc(rev)+') ──')+'\n'+esc(rv)+(w.length?'\n'+w.map(x=>E('⚠ '+esc(x))).join('\n'):'\n'+D('# ✓ valida con: named-checkconf · named-checkzone '+dom+' /etc/bind/db.'+first+' · named-checkzone '+rev+' /etc/bind/db.'+no[0]))}
['zgDom','zgNet','zgSer','zgSec','zgHosts'].forEach(id=>$('#'+id).oninput=lz);lz();
})();
