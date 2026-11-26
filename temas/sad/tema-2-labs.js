/* SAD · Tema 2 — laboratorios interactivos */
(function(){
'use strict';
const {$,$$,esc,seg}=TE;

/* lab: camino del paquete por los hooks */
const HOOKS=['prerouting','input','forward','output','postrouting'];
const PATHS={in:{h:['prerouting','input'],t:'Llega por una tarjeta → prerouting → la ruta dice «es para mí» → input → lo recibe el programa (Apache, SSH…).',ej:'Un cliente que visita el Apache del cortafuegos.'},
  out:{h:['output','postrouting'],t:'Un programa de este equipo lo crea → output → postrouting → sale por una tarjeta.',ej:'El cortafuegos haciendo apt-get update.'},
  fwd:{h:['prerouting','forward','postrouting'],t:'Entra → prerouting → la ruta dice «no es para mí» → forward → postrouting → sale por la otra tarjeta.',ej:'Windows 7 navegando por Internet a través del Ubuntu.'}};
const getPath=seg('#pathSeg',()=>lp());
function lp(){const p=PATHS[getPath()];
  $('#pathHooks').innerHTML=HOOKS.map(h=>{const i=p.h.indexOf(h);return '<div'+(i>=0?' class="y"':' style="opacity:.4"')+'>'+h+'<small>'+(i>=0?'paso '+(i+1):'no pasa')+'</small></div>'}).join('');
  $('#pathOut').innerHTML='<span class="y">'+p.h.join(' → ')+'</span>\n'+esc(p.t)+'\n<span class="d"># ejemplo: '+esc(p.ej)+'</span>'}
lp();

/* lab: simulador de reglas */
const PKTS=[
  ['PC del jefe (192.168.1.5) → SSH',{s:'192.168.1.5',pr:'tcp',d:22}],
  ['PC de oficina (192.168.1.40) → SSH',{s:'192.168.1.40',pr:'tcp',d:22}],
  ['PC de oficina (192.168.1.40) → web (80)',{s:'192.168.1.40',pr:'tcp',d:80}],
  ['Desconocido (10.9.9.9) → web (80)',{s:'10.9.9.9',pr:'tcp',d:80}],
  ['Desconocido (10.9.9.9) → Telnet (23)',{s:'10.9.9.9',pr:'tcp',d:23}],
  ['PC de oficina (192.168.1.40) → DNS (53/udp)',{s:'192.168.1.40',pr:'udp',d:53}]];
const lan=ip=>ip.startsWith('192.168.1.');
let RULES=[
  {t:'ip saddr 192.168.1.5 tcp dport 22 accept',m:p=>p.s==='192.168.1.5'&&p.pr==='tcp'&&p.d===22,v:'accept',on:true},
  {t:'tcp dport 22 drop',m:p=>p.pr==='tcp'&&p.d===22,v:'drop',on:true},
  {t:'ip saddr 192.168.1.0/24 tcp dport 80 accept',m:p=>lan(p.s)&&p.pr==='tcp'&&p.d===80,v:'accept',on:true},
  {t:'ip saddr 10.0.0.0/8 drop',m:p=>p.s.startsWith('10.'),v:'drop',on:true}];
$('#simPkt').innerHTML=PKTS.map((p,i)=>'<option value="'+i+'">'+esc(p[0])+'</option>').join('');
const getPol=seg('#simPol',()=>sim());
function sim(){const p=PKTS[+$('#simPkt').value][1];let hit=-1;
  for(let i=0;i<RULES.length;i++)if(RULES[i].on&&RULES[i].m(p)){hit=i;break}
  $('#simRules').innerHTML=RULES.map((r,i)=>'<div class="fw-rule'+(r.on?'':' off')+(i===hit?(r.v==='accept'?' hit-ok':' hit-no'):'')+'"><input type="checkbox" data-on="'+i+'"'+(r.on?' checked':'')+' aria-label="Activar regla '+(i+1)+'"><code>'+esc(r.t)+'</code><button type="button" data-up="'+i+'" aria-label="Subir regla">↑</button><button type="button" data-down="'+i+'" aria-label="Bajar regla">↓</button></div>').join('');
  let o='';let seen=false;
  RULES.forEach((r,i)=>{if(!r.on||seen)return;if(i===hit){o+='regla '+(i+1)+': <span class="y">coincide → '+r.v+'</span>\n';seen=true}else o+='<span class="d">regla '+(i+1)+': no coincide, sigue</span>\n'});
  const v=hit>=0?RULES[hit].v:getPol();
  if(hit<0)o+='ninguna decide → política de la cadena: '+v+'\n';
  o+=v==='accept'?'<span class="p">✅ EL PAQUETE PASA</span>':'<span class="e">⛔ EL PAQUETE SE DESCARTA</span>';
  $('#simOut').innerHTML=o;
  $$('#simRules [data-on]').forEach(c=>c.onchange=()=>{RULES[+c.dataset.on].on=c.checked;sim()});
  const mv=(i,d)=>{const j=i+d;if(j<0||j>=RULES.length)return;[RULES[i],RULES[j]]=[RULES[j],RULES[i]];sim()};
  $$('#simRules [data-up]').forEach(b=>b.onclick=()=>mv(+b.dataset.up,-1));
  $$('#simRules [data-down]').forEach(b=>b.onclick=()=>mv(+b.dataset.down,1))}
$('#simPkt').onchange=sim;sim();

/* lab: constructor de cadenas */
function chain(){const t=$('#chType').value,h=$('#chHook').value,pr=parseInt($('#chPrio').value,10)||0,po=$('#chPol').value;
  let warn='';
  if(t==='nat'&&h==='forward')warn='Las cadenas de tipo nat no se pueden enganchar en forward.';
  if(t==='route'&&h!=='output')warn='El tipo route solo se usa en el hook output.';
  if(t==='nat'&&po==='drop')warn='En cadenas nat no se debe filtrar: usa policy accept y filtra en una cadena filter.';
  const what={prerouting:'todo lo que entra, antes de decidir la ruta',input:'lo que va a este equipo',forward:'lo que cruza el equipo',output:'lo que genera este equipo',postrouting:'todo lo que está a punto de salir'}[h];
  $('#chOut').innerHTML="<span class=\"p\">$</span> sudo nft add chain ip miTabla miCadena '{ type "+t+' hook '+h+' priority '+pr+' ; policy '+po+" ; }'\n"+
    (warn?'<span class="e">⚠ '+warn+'</span>':'<span class="d"># mira '+what+'; si nada decide: '+po+'</span>')+
    (!warn&&po==='drop'&&(h==='input'||h==='output')?'\n<span class="e">⚠ Ojo: se corta TODO en '+h+' hasta que añadas permisos (incluido tu SSH).</span>':'')}
['chType','chHook','chPrio','chPol'].forEach(id=>$('#'+id).oninput=chain);chain();

/* lab: constructor de reglas */
const IPRX=/^(\d{1,3}\.){3}\d{1,3}(\/(\d|[12]\d|3[0-2]))?$/;
const okIp=s=>IPRX.test(s)&&s.split('/')[0].split('.').every(x=>+x<=255);
function rule(){const s=$('#rbS').value.trim(),d=$('#rbD').value.trim(),p=$('#rbP').value,po=$('#rbPort').value.replace(/\s/g,''),ifn=$('#rbIf').value.trim(),a=$('#rbA').value,o=$('#rbOut');
  const parts=[],say=[];
  if(ifn){if(!/^[\w.-]+$/.test(ifn)){o.innerHTML='<span class="e">Nombre de interfaz no válido</span>';return}parts.push('iifname "'+ifn+'"');say.push('que entren por '+ifn)}
  for(const [v,k,txt] of [[s,'saddr','vengan de '],[d,'daddr','vayan a ']]){if(!v)continue;if(!okIp(v)){o.innerHTML='<span class="e">IP no válida: '+esc(v)+' (ejemplos: 192.168.1.5 o 192.168.1.0/24)</span>';return}parts.push('ip '+k+' '+v);say.push(txt+v)}
  if(p==='icmp'){parts.push('ip protocol icmp');say.push('sean ICMP')}
  else if(p){if(po){const items=po.split(',').filter(Boolean);const ok=items.length&&items.every(x=>{const m=x.match(/^(\d+)(?:-(\d+))?$/);return m&&+m[1]>=1&&+m[1]<=65535&&(!m[2]||(+m[2]<=65535&&+m[2]>=+m[1]))});
      if(!ok){o.innerHTML='<span class="e">Puerto no válido: usa 80, 80,443 o 1-1024</span>';return}
      parts.push(p+' dport '+(items.length>1?'{'+items.join(',')+'}':items[0]));say.push('sean '+p.toUpperCase()+' con destino al puerto '+items.join(' o '))}
    else{parts.push('meta l4proto '+p);say.push('sean '+p.toUpperCase())}}
  parts.push(a);
  const does={drop:'se descartan',accept:'se aceptan',reject:'se rechazan avisando',counter:'se cuentan (y siguen)',log:'se registran (y siguen)'}[a];
  o.innerHTML='<span class="p">$</span> sudo nft add rule ip filtradoUsuarios traficoEntrada <span class="y">'+esc(parts.join(' '))+'</span>\n<span class="d"># Los paquetes '+esc(say.length?'que '+say.join(' y '):'(TODOS, no hay condición)')+' '+does+'</span>'+(p===''&&po?'\n<span class="e">⚠ El puerto se ignora: elige tcp o udp</span>':'')}
['rbS','rbD','rbP','rbPort','rbIf','rbA'].forEach(id=>$('#'+id).oninput=rule);rule();

/* lab: límites y cuotas (modelo simplificado, política accept) */
const getQ=seg('#qMode',v=>{const r=$('#qRange');r.max=v==='limit'?800:40;r.value=v==='limit'?600:30;lq()});
function lq(){const m=getQ(),d=+$('#qRange').value,lim=m==='limit'?250:10,u=m==='limit'?' KB/s':' MB';
  $('#qLbl').textContent=m==='limit'?'El cliente intenta bajar a':'El cliente intenta descargar';$('#qVal').textContent=d+u;
  const two=Math.min(d,lim*2),one=Math.min(d,lim),bar=v=>'█'.repeat(Math.round(v/+$('#qRange').max*30))||'·';
  const r1=m==='limit'?'limit rate 250 kbytes/second accept\n  limit rate over 250 kbytes/second drop':'quota until 10 mbytes accept\n  quota over 10 mbytes drop';
  const r2=m==='limit'?'limit rate over 250 kbytes/second drop':'quota over 10 mbytes drop';
  $('#qOut').innerHTML='<span class="d">DOS reglas:</span>\n  '+r1+'\n  pasa <span class="'+(two>lim?'e':'p')+'">'+two+u+'</span>  '+bar(two)+(two>lim?'  ← supera el tope':'')+'\n\n<span class="d">UNA regla:</span>\n  '+r2+'\n  pasa <span class="p">'+one+u+'</span>  '+bar(one)+'\n\n<span class="d"># modelo simplificado con policy accept (sin ráfagas ni reintentos de TCP)</span>'}
$('#qRange').oninput=lq;lq();
})();
