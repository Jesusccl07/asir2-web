/* SRI · Tema 2 — teoría, parte 2 (bloques 9 a 16): servidores, zonas, registros, SOA, BIND, DNS dinámico, seguridad y cliente */
(function(){
const H=window.H;
const nd=(x,y,t,c,w,key)=>'<g'+(key?' class="pulse"':'')+'><rect x="'+(x-w/2)+'" y="'+(y-16)+'" width="'+w+'" height="32" rx="9" fill="var(--'+c+'-soft)" stroke="var(--'+c+')" stroke-width="'+(key?2.5:1.5)+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="12">'+t+'</text></g>';
const ln=(x1,y1,x2,y2,c)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="var(--'+(c||'muted')+')" stroke-width="2" class="flow"/>';
/* diagrama de secuencia: lifelines [[x,nombre,color]], mensajes [de,a,texto] */
const seq=(L,M,cap,label,h)=>{const id1=H.mk(),id2=H.mk();let s=H.marker(id1).replace('fill="var(--muted)"','fill="var(--sky)"')+H.marker(id2).replace('fill="var(--muted)"','fill="var(--acc)"');
  const H2=h||(70+M.length*44);
  L.forEach(([x,n,c])=>{s+='<rect x="'+(x-62)+'" y="8" width="124" height="30" rx="9" fill="var(--'+c+'-soft)" stroke="var(--'+c+')" stroke-width="1.8"/><text x="'+x+'" y="28" text-anchor="middle" class="svg-t" fill="var(--'+c+')" font-size="12.5">'+n+'</text><path d="M'+x+' 40V'+(H2-12)+'" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4"/>'});
  M.forEach(([a,b,t],i)=>{const y=76+i*44,xa=L[a][0],xb=L[b][0],fw=xb>xa,x1=xa+(fw?6:-6),x2=xb+(fw?-6:6);
    s+='<path d="M'+x1+' '+y+'H'+x2+'" stroke="var(--'+(fw?'sky':'acc')+')" stroke-width="2.6" class="flow" marker-end="url(#'+(fw?id1:id2)+')"/><text x="'+((x1+x2)/2)+'" y="'+(y-7)+'" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11.5">'+t+'</text>'});
  return H.dia(s,cap,'0 0 760 '+H2,label)};

window.T2B=[

/* 9 */{id:'t-servidores',title:'Servidores de nombres',short:'Servidores',sub:'Primario, secundario y caché: qué hace cada uno y cuándo se usa.',c:'#13893f',html:
 H.p('Los <b>servidores de nombres</b> son sistemas con un software que permite administrar y consultar las bases de datos de nombres de dominio. El programa más usado es <b>BIND</b> (<i>Berkeley Internet Name Domain</i>, el servicio <code>named</code>). Según su función se clasifican en tres tipos.')+
 H.cards([['👑','Primario (master)','Guarda los datos de un espacio de nombres en sus ficheros y es <b>autosuficiente</b>. Es donde se hacen los cambios y es <b>autoritativo</b>. Debemos tener al menos uno si nos han delegado una zona; no tiene sentido si no somos autoridad de ninguna zona.','acc'],['🪞','Secundario (slave)','Depende de un primario: le pide una <b>copia de solo lectura</b> cada cierto tiempo (transferencia de zona). Da <b>redundancia</b> y reparte carga. Es más que aconsejable.','sky'],['⚡','Caché (hint)','No tiene delegada ninguna zona: <b>no contiene la base de datos</b> de resolución. Guarda las respuestas más usadas durante un tiempo para acelerar consultas y minimizar tráfico. Los <i>forwarders</i> le envían las consultas.','amber']])+
 H.dia('<rect x="280" y="14" width="200" height="56" rx="12" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="2.5" class="pulse"/><text x="380" y="38" text-anchor="middle" class="svg-t" fill="var(--acc)" font-size="14">Primario (master)</text><text x="380" y="56" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11.5">edita la zona</text>'+
  '<rect x="90" y="140" width="200" height="56" rx="12" fill="var(--sky-soft)" stroke="var(--sky)" stroke-width="2"/><text x="190" y="164" text-anchor="middle" class="svg-t" fill="var(--sky)" font-size="14">Secundario 1</text><text x="190" y="182" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11.5">copia de solo lectura</text>'+
  '<rect x="470" y="140" width="200" height="56" rx="12" fill="var(--violet-soft)" stroke="var(--violet)" stroke-width="2"/><text x="570" y="164" text-anchor="middle" class="svg-t" fill="var(--violet)" font-size="14">Secundario 2</text><text x="570" y="182" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11.5">copia de solo lectura</text>'+
  '<path d="M330 72L230 138M430 72L530 138" stroke="var(--acc)" stroke-width="2.6" class="flow"/><text x="250" y="98" text-anchor="end" class="svg-m" fill="var(--muted)" font-size="11">transferencia de zona</text><text x="510" y="98" class="svg-m" fill="var(--muted)" font-size="11">AXFR / IXFR · TCP 53</text>'+
  '<rect x="150" y="236" width="460" height="34" rx="9" fill="var(--panel)" stroke="var(--muted)"/><text x="380" y="258" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="12">Clientes de la red · consultas UDP 53</text><path d="M190 198V234M570 198V234" stroke="var(--muted)" stroke-width="2" class="flow"/>',
  'El primario edita la zona; los secundarios la copian por transferencia (TCP) y atienden consultas de los clientes (UDP).','0 0 760 290','Primario y secundarios: redundancia')+
 H.note('info','No pases de tres','Por defecto, entre secundarios y primarios <b>no se deben superar tres servidores</b>. Con varios primarios la administración se complica.')+
 H.h3('¿Cuándo uso cada uno?')+
 H.tbl(['Situación','Servidor','Por qué'],[['Nos han delegado una zona o dominio','<b>Primario</b>','Somos la autoridad: los datos viven en nuestros ficheros'],['Queremos que el servicio no caiga si el primario falla','<b>Secundario</b>','Alta disponibilidad: si el maestro deja de funcionar, el esclavo sigue ofreciendo el servicio'],['Hay muchas peticiones y queremos repartir la carga','<b>Secundario</b>','Atiende consultas igual que el maestro'],['No tenemos ninguna zona y queremos navegar rápido','<b>Caché</b>','Guarda lo más usado y reenvía el resto a los forwarders (p. ej. los DNS del proveedor)']],'acc')+
 H.posts([['','Primario ≠ el único que responde','Un secundario <b>también responde</b> consultas con autoridad sobre la zona; la diferencia es que solo el primario se edita.'],['blue','BIND ya viene como caché','Por defecto BIND se instala preconfigurado como <b>caché DNS</b>: solo hay que indicar los forwarders.'],['pink','Error típico','Editar la zona en el secundario: es de solo lectura, se pisará en la siguiente transferencia.']])},

/* 10 */{id:'t-zonas',title:'Zonas y transferencia de zona',short:'Zonas y transferencia',sub:'Tipos de zona, directa e inversa, y cómo el secundario copia la zona del primario.',c:'#1a6fd6',html:
 H.p('Una <b>zona</b> es un <b>archivo físico</b> para almacenar y administrar un conjunto de registros del espacio de nombres DNS, llamado <b>archivo de zona</b>. Un servidor DNS puede administrar uno o varios archivos de zona. Cada zona está ligada a un nodo de dominio específico, el dominio raíz de la zona.')+
 H.h3('Zona primaria y secundaria')+
 H.grid(2,H.card('✍️','Zona principal (primary)','Con capacidad de <b>lectura y escritura</b>: es la copia que se edita.','acc'),H.card('📖','Zona secundaria (secondary)','<b>Réplica de solo lectura</b> de la principal. Por eso conviene al menos un servidor primario y otro secundario por zona.','sky'))+
 H.p('La información de las zonas se obtiene por la red mediante la <b>transferencia de zona</b>: los servidores secundarios la solicitan para mantener actualizada la información y disponer de un duplicado.')+
 H.h3('Otros tipos de zona en Windows')+
 H.p('La infraestructura DNS de Windows se aleja de la concepción UNIX habitual (solo primarios y secundarios, con ficheros de texto), aunque respeta los estándares BIND y ofrece además otras opciones:')+
 H.tbl(['Tipo','Qué contiene','Para qué sirve'],[['<b>Principal</b>','La zona completa, editable','Zona original; es autoritativa'],['<b>Secundaria</b>','Copia de solo lectura','Redundancia y reparto de carga'],['<b>De código auxiliar (stub)</b>','Solo el registro <b>SOA</b>, los registros <b>NS</b> y los registros <b>A</b> (glue) que apuntan a los servidores de nombres','Solo apunta a los clientes hacia otro servidor DNS. Útil al hacer cambios en la infraestructura (no hay que reconfigurar clientes) o con zonas enormes para no generar tanto tráfico de replicación por un enlace WAN. Desde Windows Server 2003'],['<b>Integrada en Active Directory (ADI)</b>','La zona almacenada en el directorio activo','Si el servidor DNS es también controlador de dominio, la zona se replica con AD como replicación <b>multimaster</b>']],'sky')+
 H.h3('Zona directa y zona inversa')+
 H.p('Según el tipo de resolución existen dos <b>supertipos</b> de zona: la zona de búsqueda directa y la de búsqueda inversa. Normalmente se crean las dos para el mismo dominio.')+
 H.tbl(['','Zona de búsqueda directa (forward)','Zona de búsqueda inversa (reverse)'],[['<b>Resuelve</b>','Nombre → IP','IP → nombre'],['<b>Nombre de la zona</b>','<code>maestre.lan</code>','<code>2.168.192.in-addr.arpa</code> (red 192.168.2.0/24)'],['<b>Registros típicos</b>','A, AAAA, CNAME, MX','PTR'],['<b>Se usa en</b>','Navegar, correo, servicios','Diagnóstico, logs, antispam']],'sky')+
 H.p('Las zonas inversas dividen el espacio de nombres por subredes y se nombran con el estándar <code>C.B.A.in-addr.arpa</code> para el rango <code>A.B.C.x</code>. Si el rango fuera de clase A o B, se representaría como <code>A.in-addr.arpa</code> o <code>B.A.in-addr.arpa</code> respectivamente.')+
 H.h3('La transferencia de zona paso a paso')+
 seq([[190,'Primario','acc'],[570,'Secundario','sky']],[[0,1,'1 · NOTIFY: la zona ha cambiado'],[1,0,'2 · consulta SOA: ¿tu serial?'],[0,1,'3 · respuesta SOA con el serial'],[1,0,'4 · petición AXFR / IXFR (TCP)'],[0,1,'5 · envío de los registros de la zona']],'El secundario copia la zona solo si el serial del primario es mayor que el suyo.','Transferencia de zona')+
 H.cards([['📣','NOTIFY','El primario avisa a los secundarios de que la zona cambió (en BIND, <code>also-notify</code>). Sin aviso, el secundario se entera al cumplirse el <b>refresh</b>.','amber'],['🔢','Serial del SOA','Es la clave: si el serial del primario es <b>mayor</b>, el secundario pide la zona; si no, no transfiere nada.','rose'],['📦','AXFR / IXFR','<b>AXFR</b> transfiere la zona completa; <b>IXFR</b> solo las diferencias. Ambas por <b>TCP 53</b>.','violet']])+
 H.note('warn','Cada cambio, serial + 1','Cada vez que modifiques el fichero de zona en el maestro hay que <b>incrementar en una unidad el serial</b>, para que los dependientes sepan que ha cambiado y se actualicen. Es el olvido más habitual.')},

/* 11 */{id:'t-registros',title:'Registros de recursos (RR)',short:'Registros RR',sub:'Formato de un registro y todos los tipos: A, AAAA, CNAME, MX, NS, PTR, SOA, SRV…',c:'#c76a05',html:
 H.p('La base de datos DNS consiste en, al menos, <b>dos archivos</b> con la configuración de zonas y de registros. En BIND el archivo de configuración se llama <code>named.conf</code> y los registros están en otros archivos que suelen llamarse <code>db.*</code>. DNS es una base de datos distribuida que contiene registros llamados <b>RR</b> (<i>Registros de Recursos</i>) relacionados con nombres de dominio. Esta información solo es útil para los responsables de la administración de un dominio, porque el funcionamiento de los servidores es transparente para los usuarios.')+
 H.p('Debido a la caché, los registros de cada dominio tienen una duración de vida, el <b>TTL</b>, que permite a los servidores intermediarios conocer la fecha de caducidad de la información y saber si es necesario verificarla.')+
 H.h3('Formato de un registro')+
 H.code(`nombre            TTL    clase  tipo  RDATA
es.maestre.net.   3600   IN     A     163.5.255.85`,'formato de un RR')+
 H.tbl(['Campo','Qué es'],[['<b>Nombre de dominio / propietario</b>','Debe ser un FQDN, es decir, <b>terminar con un punto</b>. Si falta el punto, el nombre es relativo y se le añade como sufijo el dominio principal (<code>$ORIGIN</code>).'],['<b>TTL</b>','En segundos o con letras de unidad: una semana, dos días, cinco horas y diez minutos se escribe <code>1W2D5H10M</code>.'],['<b>Clase</b>','<b>IN</b> (protocolos de Internet, la que usaremos) o <b>CH</b> (sistema caótico).'],['<b>Tipo</b>','Valor de 16 bits que define el tipo de recurso descrito.'],['<b>RDATA</b>','Los datos del registro, según su tipo.']],'amber')+
 H.h3('Tipos de registros')+
 H.tbl(['Tipo','Descripción','RDATA'],[['<code>A</code>','Hace coincidir el nombre con una <b>dirección IPv4</b>; puede haber varios registros A para distintos equipos.','Dirección IP de 32 bits'],['<code>AAAA</code>','Hace coincidir el nombre con una <b>dirección IPv6</b> completa.','Dirección IPv6'],['<code>CNAME</code>','Nombre canónico: define un <b>alias</b>; útil para ofrecer nombres alternativos de distintos servicios en el mismo equipo.','Nombre de dominio'],['<code>HINFO</code>','Campo descriptivo del hardware (CPU) y sistema operativo (OS). <b>Se recomienda no rellenarlo</b> para no dar información útil a atacantes.','Texto'],['<code>MX</code>','<i>Mail eXchange</i>: servidor de correo. Puede haber varios por dominio, con <b>prioridad entre 0 y 65535</b> (menor número = más preferente), para dar redundancia.','Prioridad de 16 bits + nombre del equipo'],['<code>NS</code>','Servidor de nombres con autoridad sobre el dominio.','Nombre del equipo'],['<code>PTR</code>','Puntero a otra parte del espacio de nombres; asigna una IP a un nombre. Se usa en las búsquedas inversas.','Nombre de dominio'],['<code>SOA</code>','<i>Start Of Authority</i>: servidor con autoridad en la zona y correo del contacto técnico (la arroba se sustituye por un punto).','Varios campos'],['<code>SRV</code>','Servicios que ofrece el dominio (ftp, http, ldap…).','Prioridad, peso, puerto y destino'],['<code>SPF</code> / <code>TXT</code>','Política de envío contra el spam: qué host está autorizado a enviar correo del dominio (ej. <code>"v=spf1 mx -all"</code>).','Texto']],'amber')+
 H.dia('<rect x="290" y="70" width="180" height="70" rx="14" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="2.5" class="pulse"/><text x="380" y="100" text-anchor="middle" class="svg-t" fill="var(--acc)" font-size="15">Zona maestre.lan</text><text x="380" y="122" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11.5">fichero db.maestre</text>'+
  nd(110,34,'A / AAAA · nombre → IP','sky',200)+nd(110,106,'CNAME · alias','violet',200)+nd(110,178,'PTR · IP → nombre','rose',200)+nd(650,34,'NS · servidores de la zona','amber',210)+nd(650,106,'MX · servidor de correo','acc',210)+nd(650,178,'SOA · parámetros · SRV · TXT','sky',230)+
  ln(210,34,290,84,'sky')+ln(210,106,290,105,'violet')+ln(210,178,290,128,'rose')+ln(545,34,470,84,'amber')+ln(545,106,470,105,'acc')+ln(535,178,470,128,'sky'),
  'Qué guarda una zona: cada fila del fichero db.* es un registro de recursos.','0 0 760 215','Registros dentro de una zona')+
 H.h3('Ejemplos')+
 H.code(`juan-cliente      IN  A      192.168.2.2
clienteubuntu     IN  CNAME  juan-cliente
es.maestre.net.   IN  MX     10 mail.maestre.net.
_http._tcp.maestre.es.  IN  SRV  0 0 80 www.maestre.es.
_ftp._tcp.maestre.es.   IN  SRV  0 0 21 ftp.maestre.es.`,'ejemplos de registros')+
 H.h3('El registro SRV: localizar servicios, no solo equipos')+
 H.p('El registro SRV tiene el formato <code>_servicio._protocolo.nombre</code> e incluye <b>prioridad, peso, puerto y destino</b>. Permite preguntar «¿qué equipo ofrece este servicio y en qué puerto?». <b>Active Directory</b> lo usa para localizar los controladores de dominio (por ejemplo <code>_ldap._tcp</code> → dc01).')+
 H.lab('labRr','Constructor de registros',
  '<div class="row">'+H.seg('rcT',[['A','A'],['AAAA','AAAA'],['CNAME','CNAME'],['MX','MX'],['NS','NS'],['PTR','PTR'],['SRV','SRV'],['TXT','TXT']])+'</div><div class="row"><label>Nombre</label><input type="text" id="rcName" value="servidor" spellcheck="false" style="max-width:190px"><label>TTL</label><input type="text" id="rcTtl" value="3H" spellcheck="false" style="max-width:90px"><label id="rcLab">Datos</label><input type="text" id="rcData" value="192.168.2.1" spellcheck="false"></div><div class="term-out" id="rcOut"></div>')+
 H.posts([['','Punto final','<code>mail.maestre.lan.</code> (con punto) es absoluto; <code>mail</code> (sin punto) se completa con el dominio: <code>mail.maestre.lan.</code>'],['blue','CNAME apunta a un nombre','Nunca a una IP. Y un nombre con CNAME no debe tener más registros.'],['pink','Error típico','En un MX o NS poner una IP en lugar de un nombre: el destino debe ser un nombre con su registro A.']])},

/* 12 */{id:'t-soa',title:'El registro SOA',short:'Registro SOA',sub:'Serial, refresh, retry, expire y TTL negativo: cómo viven las zonas secundarias.',c:'#d93b55',html:
 H.p('El <b>SOA</b> (<i>Start Of Authority</i>) es el <b>primer registro de toda zona</b> y contiene los parámetros de la misma: el servidor primario, el correo del contacto técnico (la arroba <code>@</code> se sustituye por un punto: <code>admin.iesmaestre.com.</code>) y los números y tiempos que controlan cuándo y cómo se actualizan los secundarios.')+
 H.code(`@   IN  SOA  iesmaestre.com. admin.iesmaestre.com. (
            1        ; Serial
            604800   ; Refresh   (7 días)
            86400    ; Retry     (1 día)
            2419200  ; Expire    (28 días)
            604800 ) ; Default TTL / Negative TTL`,'SOA de la zona')+
 H.tbl(['Campo','Valor del ejemplo','Significado'],[['<b>Serial</b>','1','Número de versión de la zona; <b>hay que subirlo en cada cambio</b>. Si no sube, los secundarios no se enteran'],['<b>Refresh</b>','604800 (o 6H)','Cada cuánto consulta el secundario al primario si el serial ha cambiado'],['<b>Retry</b>','86400 (o 1H)','Cada cuánto reintenta el secundario si el primario no responde'],['<b>Expire</b>','2419200 (o 2W)','Pasado este tiempo sin contacto, el secundario <b>deja de responder</b> por esa zona'],['<b>Minimum / TTL negativo</b>','604800 (o 3H)','Tiempo que se cachea un «no existe» (en el apunte: Default TTL)']],'rose')+
 H.dia('<text x="20" y="22" class="svg-t" fill="var(--acc)" font-size="13">Funcionamiento normal</text>'+
  [60,210,360,510].map((x,i)=>'<rect x="'+x+'" y="34" width="120" height="30" rx="8" fill="var(--acc-soft)" stroke="var(--acc)"/><text x="'+(x+60)+'" y="54" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11.5">Refresh · ¿serial?</text>'+(i<3?'<path d="M'+(x+124)+' 49H'+(x+144)+'" stroke="var(--muted)" stroke-width="2" class="flow"/>':'')).join('')+
  '<text x="60" y="88" class="svg-m" fill="var(--muted)" font-size="11">si el serial del primario es mayor → transfiere la zona</text>'+
  '<text x="20" y="110" class="svg-t" fill="var(--rose)" font-size="13">El primario no responde</text>'+
  [60,170,280,390].map((x,i)=>'<rect x="'+x+'" y="122" width="96" height="30" rx="8" fill="var(--amber-soft)" stroke="var(--amber)"/><text x="'+(x+48)+'" y="142" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11.5">Retry</text>'+(i<3?'<path d="M'+(x+100)+' 137H'+(x+106)+'" stroke="var(--muted)" stroke-width="2"/>':'')).join('')+
  '<text x="500" y="142" class="svg-m" fill="var(--muted)" font-size="12">…</text><rect x="600" y="122" width="120" height="30" rx="8" fill="var(--rose-soft)" stroke="var(--rose)" stroke-width="2" class="pulse"/><text x="660" y="142" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11.5">Expire: deja de servir</text>',
  'Si falla la transferencia, el secundario reintenta cada <i>retry</i>. Si pasa el tiempo de <i>expire</i> sin contacto, deja de servir la zona.','0 0 760 175','Tiempos del SOA')+
 H.lab('labSoa','Simulador de refresh, retry y expire',
  '<div class="row"><label>Serial primario</label><input type="text" id="soP" value="3" style="max-width:90px"><label>Serial secundario</label><input type="text" id="soS" value="2" style="max-width:90px"><label>¿Primario accesible?</label>'+H.seg('soUp',[['s','sí'],['n','no']])+'</div><div class="row"><label>Refresh</label><input type="text" id="soRef" value="6H" style="max-width:90px"><label>Retry</label><input type="text" id="soRet" value="1H" style="max-width:90px"><label>Expire</label><input type="text" id="soExp" value="2W" style="max-width:90px"></div><div class="term-out" id="soOut"></div>')+
 H.note('warn','El serial manda','Si en el primario <b>bajas</b> el serial o lo dejas igual tras un cambio, el secundario piensa que ya está al día y <b>no transfiere</b>. Convención habitual: <code>AAAAMMDDnn</code> (por ejemplo 2026120101).')},

/* 13 */{id:'t-bind',title:'Configurar BIND: maestro, esclavo y caché',short:'Configurar BIND',sub:'named.conf.local, ficheros db, resolv.conf, esclavos con also-notify y forwarders.',c:'#4f46e5',html:
 H.p('Vamos a montar los tres tipos de servidor con <b>BIND</b> en Linux, siguiendo el ejemplo de los apuntes: un aula con 12 PC con IP de <code>192.168.0.101</code> a <code>192.168.0.112</code>: <code>aula5pc1</code> a <code>aula5pc10</code>, un servidor web (<code>pc11</code>) y un servidor de correo que además es DNS (<code>pc12</code>).')+
 H.h3('Servidor maestro (primario)')+
 H.p('Para dar nombre a todos los equipos de nuestra red instalamos un <b>servidor DNS privado con un dominio ficticio</b>, por ejemplo <code>iesmaestre.com</code>, que solo funciona en la red interna. Los PC pertenecerán al dominio (<code>aula5pc2.iesmaestre.com</code>) y el servidor será <b>maestro</b> del dominio, resolviendo en sentido directo e inverso.')+
 H.flow([['1 · Zonas','named.conf.local|directa e inversa','acc',true],['2 · Ficheros','db.iesmaestre|db.192','sky'],['3 · Comprobar','named-checkconf|named-checkzone','amber'],['4 · resolv.conf','nameserver propio|o del servidor','violet'],['5 · Arrancar','service bind9|restart','rose']],'Orden de trabajo para un maestro.',{gap:28})+
 H.p('En <code>/etc/bind/named.conf.local</code> se declaran el dominio y la resolución inversa:')+
 H.code(`// Añadir en /etc/bind/named.conf.local
// Archivo para búsquedas directas
zone "iesmaestre.com" {
        type master;
        file "db.iesmaestre";
};
// Archivo para búsquedas inversas
zone "0.168.192.in-addr.arpa" {
        type master;
        file "db.192";
};`,'/etc/bind/named.conf.local')+
 H.note('tip','Ruta del fichero en Ubuntu','En el apunte el <code>file</code> es relativo (<code>db.iesmaestre</code>). En Ubuntu/Debian actuales BIND busca los ficheros relativos en el <code>directory</code> de <code>named.conf.options</code> (normalmente <code>/var/cache/bind</code>). Si guardas las zonas en <code>/etc/bind/</code>, escribe la <b>ruta completa</b>: <code>file "/etc/bind/db.iesmaestre";</code>.')+
 H.p('Hay que crear los archivos <code>db.iesmaestre</code> y <code>db.192</code> con la asociación entre nombres y direcciones IP en un sentido y en otro. <b>Zona directa:</b>')+
 H.code(`;
; BIND data file for iesmaestre.com
;
@     IN  SOA   iesmaestre.com. admin.iesmaestre.com. (
                1        ; Serial
                604800   ; Refresh
                86400    ; Retry
                2419200  ; Expire
                604800 ) ; Default TTL
      IN  NS    dns.iesmaestre.com.
      IN  MX 10 mail.iesmaestre.com.
aula5pc1  IN  A   192.168.0.101
aula5pc2  IN  A   192.168.0.102
; ... hasta aula5pc10 (192.168.0.110)
www       IN  A   192.168.0.111
dns       IN  A   192.168.0.112
mail      IN  A   192.168.0.112`,'/etc/bind/db.iesmaestre')+
 H.p('Las primeras líneas (SOA) son los parámetros de actualización del DNS (número de serie y periodos). Las dos siguientes indican el <b>servidor de nombres (NS)</b> y quién procesa el <b>correo (MX)</b> del dominio. Después, las IP de cada equipo (<b>A</b> = Address). <b>Si olvidamos algún punto y coma, dará errores.</b> <b>Zona inversa:</b>')+
 H.code(`;
; BIND reverse data file for 192.168.0.0
;
@     IN  SOA   0.168.192.in-addr.arpa. admin.iesmaestre.com. (
                1        ; Serial
                604800   ; Refresh
                86400    ; Retry
                2419200  ; Expire
                604800 ) ; Default TTL
      IN  NS    dns.iesmaestre.com.
101   IN  PTR   aula5pc1.iesmaestre.com.
102   IN  PTR   aula5pc2.iesmaestre.com.
; ... hasta 110
111   IN  PTR   www.iesmaestre.com.
112   IN  PTR   dns.iesmaestre.com.
112   IN  PTR   mail.iesmaestre.com.`,'/etc/bind/db.192')+
 H.p('Para revisar los archivos tenemos <code>named-checkconf</code> y <code>named-checkzone</code>, que comprueban la <b>sintaxis</b>. Después indicamos al servidor Linux que su servidor DNS es él mismo, y en el resto de PC de la red el servidor DNS es 192.168.0.112:')+
 H.code(`# /etc/resolv.conf del servidor DNS
nameserver 127.0.0.1
search iesmaestre.com

# /etc/resolv.conf del resto de PCs
nameserver 192.168.0.112`,'resolv.conf')+
 H.code(`sudo named-checkconf
sudo named-checkzone iesmaestre.com /etc/bind/db.iesmaestre
sudo named-checkzone 0.168.192.in-addr.arpa /etc/bind/db.192
sudo service bind9 restart
host aula5pc2.iesmaestre.com      # o dig / nslookup`,'Servidor DNS')+
 H.lab('labZona','Generador de zona directa e inversa',
  '<div class="row"><label>Dominio</label><input type="text" id="zgDom" value="iesmaestre.com" spellcheck="false" style="max-width:190px"><label>Red /24</label><input type="text" id="zgNet" value="192.168.0" spellcheck="false" style="max-width:130px"><label>Serial</label><input type="text" id="zgSer" value="1" style="max-width:90px"></div><div class="row"><label>IP del esclavo (opcional)</label><input type="text" id="zgSec" value="" placeholder="192.168.0.113" spellcheck="false" style="max-width:190px"></div><div class="row"><textarea id="zgHosts" spellcheck="false" aria-label="Hosts" style="font:500 .9rem var(--f-m);padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:var(--ink);width:100%;min-height:118px">aula5pc1 101\naula5pc2 102\nwww 111\ndns 112\nmail 112</textarea></div><p class="muted" style="margin:0 0 8px;font-size:.85rem">Una línea por equipo: <code>nombre último-octeto</code>. Los nombres <code>dns</code> y <code>mail</code> se usan para el NS y el MX.</p><div class="term-out" id="zgOut"></div>')+
 H.h3('Servidor esclavo (secundario)')+
 H.p('Basta indicar <b>en el esclavo quién es el maestro</b> y <b>en el maestro la IP del esclavo</b>. Ejemplo: maestro <code>dns.iesmaestre.com</code> (192.168.0.112) y esclavo <code>dns2.iesmaestre.com</code>. En <code>db.iesmaestre</code> y en <code>db.192</code> del maestro se añade la línea del segundo DNS bajo la del primero (y su registro A):')+
 H.code(`      IN  NS  dns.iesmaestre.com.
      IN  NS  dns2.iesmaestre.com.   ; nueva línea
dns2  IN  A   192.168.0.113          ; solo en la zona directa`,'maestro · db.iesmaestre y db.192')+
 H.p('En <code>/etc/bind/named.conf.local</code> del <b>esclavo</b>:')+
 H.code(`zone "iesmaestre.com" {
        type slave;
        file "db.iesmaestre";
        masters { 192.168.0.112; };
};
zone "0.168.192.in-addr.arpa" {
        type slave;
        file "db.192";
        masters { 192.168.0.112; };
};`,'esclavo · named.conf.local')+
 H.p('En el <b>maestro</b> podemos usar <code>also-notify</code> para mantener los DNS sincronizados (pasa los cambios de zona al esclavo en cuanto se producen):')+
 H.code(`zone "iesmaestre.com" {
        type master;
        file "db.iesmaestre";
        also-notify { 192.168.0.113; };     // IP del esclavo
};
zone "0.168.192.in-addr.arpa" {
        type master;
        file "db.192";
        also-notify { 192.168.0.113; };
};`,'maestro · named.conf.local')+
 H.cards([['⚖️','Reparto de carga','El esclavo atiende peticiones como el maestro: útil si hay muchas.','sky'],['🛟','Alta disponibilidad','Si el maestro deja de funcionar, el esclavo sigue ofreciendo el servicio.','acc'],['🔢','Serial +1','Cada cambio en db.iesmaestre o db.192 del maestro exige subir el serial.','rose']])+
 H.note('info','master / slave y secondary','Las versiones modernas de BIND aceptan también <code>type primary;</code> y <code>type secondary;</code>, nombres actuales de <i>master</i> y <i>slave</i>. En los apuntes se usan los clásicos y siguen funcionando.')+
 H.h3('Servidor caché (hint) y forwarders')+
 H.p('Se usa cuando <b>no tenemos delegada ninguna zona o dominio</b>. Funciona con el mismo software pero no contiene base de datos de resolución: hace copia de los nombres más usados durante un tiempo para acelerar las consultas y minimizar el tráfico de red. Por defecto BIND se instala <b>preconfigurado como caché DNS</b>. Solo hay que editar <code>/etc/bind/named.conf.options</code> y añadir en <b>forwarders</b> las IP de los DNS donde redirigir las peticiones (por ejemplo los de nuestro proveedor):')+
 H.code(`options {
        forwarders {
                80.58.0.33;
                80.58.32.97;
        };
};`,'/etc/bind/named.conf.options')+
 H.note('vio','Maestro para lo nuestro, forwarders para lo demás','Un mismo servidor puede ser maestro de <code>iesmaestre.com</code> y a la vez reenviar a los forwarders cualquier otro nombre (por ejemplo <code>www.google.es</code>), guardándolo en caché.')},

/* 14 */{id:'t-ddns',title:'DNS dinámico (DDNS)',short:'DNS dinámico',sub:'Registros que se actualizan solos cuando cambia la IP.',c:'#0c9a6a',html:
 H.p('Un <b>DNS dinámico</b> resuelve el nombre de una máquina a su dirección IP <b>aunque esta cambie de forma dinámica</b>, de manera automática cada vez que el cliente se conecta a Internet. Consiste en un servidor DNS que permite la <b>actualización del registro en tiempo real</b>.')+
 H.p('Su uso más común es asignar un nombre de dominio de Internet a un dispositivo con IP variable (dinámica), para conectarse a él sin conocer su IP actual; si esta cambia, el servicio la actualiza inmediatamente. Un ejemplo es un <b>router doméstico</b>: podemos asociar un nombre de dominio a su IP pública mediante DDNS.')+
 seq([[120,'Cliente','sky'],[380,'Servidor DHCP','amber'],[640,'Servidor DNS','acc']],[[0,1,'1 · pide IP (DHCP)'],[1,0,'2 · concede la IP'],[1,2,'3 · actualiza A y PTR']],'DDNS con DHCP: el servidor DHCP (o el propio cliente) registra su nombre e IP en la zona.','DNS dinámico y DHCP')+
 H.cards([['✋➡️🤖','Evita editar a mano','Los registros <b>A</b> y <b>PTR</b> se crean y modifican solos cuando la IP cambia.','acc'],['🪟','En Windows','«Actualizaciones dinámicas» <b>seguras</b> con Active Directory: solo los equipos del dominio pueden actualizarse.','sky'],['🌍','En Internet','Servicios tipo <b>No-IP</b> o <b>DynDNS</b> para IP públicas cambiantes (router doméstico, cámaras, servidores caseros).','amber']])+
 H.note('warn','Seguridad de las actualizaciones','Permitir actualizaciones dinámicas sin control deja a cualquiera modificar la zona. Se protegen con <b>actualizaciones seguras</b> (Active Directory) o con <b>TSIG</b> (clave compartida) entre servidores.')},

/* 15 */{id:'t-seguridad',title:'Seguridad en DNS',short:'Seguridad',sub:'Obtención de datos, DoS, redirección, envenenamiento de caché y defensas.',c:'#d93b55',html:
 H.p('DNS se diseñó originalmente como un <b>protocolo abierto</b> y por tanto es vulnerable a intrusos. Como cualquier servicio de red puede ser víctima de ataques; conocerlos ayuda a entender mejor el servicio.')+
 H.h3('Amenazas genéricas')+
 H.cards([['🕵️','Obtención de datos','Un intruso consigue los datos de zona DNS (nombres de dominio, de equipo y direcciones IP de recursos importantes) para <b>dibujar un diagrama de la red</b>. Con los nombres puede deducir la función o ubicación de los equipos: puede ser el preludio de otro ataque. Típico: transferencias de zona abiertas o consultas masivas.','sky'],['💥','Denegación de servicio (DoS)','El intruso intenta echar abajo la disponibilidad <b>desbordando</b> uno o varios servidores DNS con consultas recursivas. La CPU llega al máximo y el servicio deja de estar disponible, y con él los servicios de red que usan DNS. También la <b>amplificación DNS</b>.','rose'],['🔀','Redirección','El intruso redirige consultas de nombres DNS a servidores que él controla: cambiando el DNS del cliente o del router, o con malware, para llevar al usuario a webs falsas. Se explica mejor con el envenenamiento.','amber']])+
 H.dia('<rect x="40" y="14" width="140" height="34" rx="9" fill="var(--sky-soft)" stroke="var(--sky)" stroke-width="2"/><text x="110" y="36" text-anchor="middle" class="svg-t" fill="var(--sky)" font-size="12">Atacante</text><rect x="40" y="74" width="140" height="40" rx="9" fill="var(--panel)" stroke="var(--sky)"/><text x="110" y="92" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11">AXFR</text><text x="110" y="107" text-anchor="middle" class="svg-m" fill="var(--muted)" font-size="10.5">pide toda la zona</text><path d="M184 94H300" stroke="var(--sky)" stroke-width="2.6" class="flow"/><rect x="304" y="74" width="130" height="40" rx="9" fill="var(--acc-soft)" stroke="var(--acc)" stroke-width="2"/><text x="369" y="98" text-anchor="middle" class="svg-t" fill="var(--acc)" font-size="12">Servidor DNS</text><text x="369" y="140" text-anchor="middle" class="svg-m" fill="var(--rose)" font-size="11">allow-transfer abierto</text><text x="369" y="156" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11">→ conoce los equipos internos</text>'+
  '<rect x="500" y="14" width="80" height="30" rx="9" fill="var(--rose-soft)" stroke="var(--rose)"/><text x="540" y="34" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11">Bot</text><rect x="500" y="54" width="80" height="30" rx="9" fill="var(--rose-soft)" stroke="var(--rose)"/><text x="540" y="74" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11">Bot</text><rect x="500" y="94" width="80" height="30" rx="9" fill="var(--rose-soft)" stroke="var(--rose)"/><text x="540" y="114" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11">Bot</text><path d="M584 29L650 70M584 69L650 74M584 109L650 80" stroke="var(--rose)" stroke-width="2.4" class="flow"/><rect x="652" y="54" width="90" height="40" rx="9" fill="var(--amber-soft)" stroke="var(--amber)" stroke-width="2"/><text x="697" y="78" text-anchor="middle" class="svg-t" fill="var(--amber)" font-size="11.5">DNS saturado</text><text x="620" y="156" text-anchor="middle" class="svg-m" fill="var(--ink)" font-size="11">miles de consultas = DoS</text>',
  'Dos de las amenazas: obtención de datos con una transferencia de zona abierta, y denegación de servicio con miles de consultas.','0 0 760 175','Obtención de datos y denegación de servicio')+
 H.h3('DNS poisoning (envenenamiento de caché)')+
 H.p('También llamado <b>DNS cache poisoning</b> o <b>DNS spoofing</b> (suplantación DNS): un ataque que explota vulnerabilidades de DNS para <b>desviar el tráfico</b> de servidores legítimos a servidores falsos. El atacante intenta insertar en la caché del servidor DNS un registro de dirección falsa para un dominio de Internet. Si el servidor lo acepta, <b>la caché queda envenenada</b> y las solicitudes posteriores de ese dominio se responden con la dirección de un servidor controlado por el atacante. Es muy peligroso porque el envenenamiento puede <b>propagarse de servidor DNS a servidor DNS</b> a través de solicitudes recursivas.')+
 seq([[110,'Atacante','rose'],[380,'Servidor DNS','acc'],[650,'Clientes','sky']],[[0,1,'1 · provoca una consulta de banco.es'],[0,1,'2 · responde antes que el autoritativo con IP falsa'],[1,2,'3 · guarda en caché y sirve la IP falsa'],[2,0,'4 · los clientes acaban en la web del atacante']],'Así se envenena la caché de un servidor: la respuesta falsa llega antes y se queda guardada hasta que caduque el TTL.','DNS poisoning')+
 H.h3('Defensas')+
 H.cards([['🏰','Fortificar el servidor','Actualizar BIND, <b>ocultar la versión</b>, <b>limitar la recursión</b> y <code>allow-transfer</code>, ejecutar con <b>usuario sin privilegios</b>.','acc'],['✍️','DNSSEC','<b>Firma digital de las zonas</b>: el cliente puede comprobar que la respuesta es auténtica y no ha sido alterada.','violet'],['🔑','TSIG','Firma con <b>clave compartida</b> las transferencias de zona y las actualizaciones dinámicas entre servidores.','amber']])+
 H.code(`options {
        version "none";                          // oculta la versión de BIND
        allow-recursion { 192.168.0.0/24; };     // recursión solo para nuestra red
        allow-transfer  { 192.168.0.113; };      // solo el esclavo puede pedir la zona
};`,'/etc/bind/named.conf.options (endurecido)')+
 H.note('tip','Comprobar que no regalas la zona','Desde otra máquina: <code>dig @192.168.0.112 iesmaestre.com AXFR</code>. Si devuelve todos los registros, tu <code>allow-transfer</code> está abierto; debe responder «Transfer failed».')},

/* 16 */{id:'t-cliente',title:'Cliente DNS y diagnóstico',short:'Cliente y diagnóstico',sub:'Configurar el resolver en Windows y Linux y comprobar la resolución.',c:'#8b3fc9',html:
 H.p('Un <b>cliente DNS</b> (<i>resolver</i>) es un programa que se ejecuta en el equipo del usuario y genera peticiones de resolución de nombres a un servidor DNS: «¿qué IP corresponde al nombre de dominio…?». Formalmente, las aplicaciones que lo usan no son lo mismo: un navegador es una aplicación que <b>llama al resolver</b> para que le dé una respuesta.')+
 H.h3('Cliente DNS en Windows')+
 H.flow([['1 · Propiedades','Protocolo Internet|(TCP/IP)','sky'],['2 · Avanzadas','Opciones avanzadas|→ pestaña DNS','amber'],['3 · Servidores','Agregar las IP|por orden de uso','acc',true],['4 · Sufijos','Anexar sufijos DNS|(nombre del dominio)','violet'],['5 · Registro','DESMARCAR registrar|direcciones en DNS','rose']],'Configuración avanzada de TCP/IP en Windows.',{gap:26})+
 H.tbl(['Paso','Acción'],[['1','En las Propiedades del «Protocolo Internet (TCP/IP)»'],['2','Pulsar «Opciones avanzadas…» y, en la nueva ventana, la pestaña «DNS»'],['3','En «Direcciones de servidores DNS, por orden de utilización» pulsar «Agregar…» e introducir las IP de los servidores DNS'],['4','Marcar «Anexar estos sufijos DNS (en este orden)», pulsar «Agregar…» e introducir el nombre del dominio'],['5','<b>Importante:</b> desmarcar «Registrar estas direcciones de conexiones en DNS» (para el laboratorio)'],['6','Aceptar en todas las ventanas para que los cambios surtan efecto']],'violet')+
 H.h3('Cliente DNS en Linux: tres ficheros')+
 H.cards([['🔀','/etc/host.conf','Establece el <b>orden de búsqueda</b> al resolver nombres a IP. La instrucción <code>order</code> indica que primero se mire <code>/etc/hosts</code> (<i>hosts</i>) y, si no se puede, se pregunte al servidor DNS (<i>bind</i>).','sky'],['📒','/etc/hosts','Tabla <b>estática</b> de nombres locales: información de nuestra máquina, dirección IP y dirección de <i>loopback</i> (127.0.0.1). Cada equipo tendrá la suya, con el nombre del equipo.','amber'],['🧭','/etc/resolv.conf','Las IP de los <b>servidores DNS</b> del aula y el <b>sufijo de búsqueda</b> del dominio. <b>No se debe modificar directamente</b>: en cada reinicio recibe los datos de resolvconf.','acc']])+
 H.code(`# /etc/host.conf
order hosts,bind

# /etc/hosts
127.0.0.1   localhost
127.0.1.1   maestre

# /etc/resolv.conf  (lo gestiona el sistema)
nameserver 192.168.0.112
search iesmaestre.com`,'ficheros del cliente Linux')+
 H.note('info','En sistemas modernos','El orden de resolución lo marca hoy <code>/etc/nsswitch.conf</code> (línea <code>hosts: files dns</code>) y <code>resolv.conf</code> suele ser un enlace gestionado por <code>systemd-resolved</code>. El concepto es el mismo: primero el fichero hosts, después el DNS.')+
 H.h3('Comandos de diagnóstico')+
 H.tbl(['Comando','Para qué sirve','Ejemplo'],[['<code>nslookup nombre</code>','Consulta DNS interactiva (Windows y Linux)','<code>nslookup www.iesmaestre.com</code>'],['<code>dig nombre</code> / <code>dig -x IP</code>','Consulta detallada, directa e inversa (Linux)','<code>dig maestre.lan</code> · <code>dig -x 192.168.2.1</code>'],['<code>host nombre</code>','Consulta corta (Linux)','<code>host servidor.maestre.lan</code>'],['<code>ping nombre</code>','Comprueba también la resolución del nombre','<code>ping servidor</code>'],['<code>ipconfig /flushdns</code>','Vacía la caché DNS del cliente Windows','<code>ipconfig /flushdns</code>'],['<code>named-checkconf</code> · <code>named-checkzone</code>','Validan la sintaxis de la configuración y de las zonas de BIND','<code>named-checkzone maestre.lan /etc/bind/db.maestre</code>']],'violet')+
 H.code(`dig iesmaestre.com MX              # ¿quién recibe el correo?
dig @192.168.0.112 www.iesmaestre.com   # preguntar a un servidor concreto
dig -x 192.168.0.111               # resolución inversa (PTR)
dig iesmaestre.com SOA +short      # serial de la zona`,'dig · ejemplos')+
 H.posts([['','Para comprobar que todo fue bien','Se ejecuta <code>dig</code> sobre un dominio o <code>ping</code> sobre el nombre del servidor DNS.'],['blue','hosts gana al DNS','Si un nombre está en <code>/etc/hosts</code>, el cliente ni pregunta al servidor: útil en pruebas, peligroso si te olvidas.'],['pink','Error típico','Probar con ping a una IP y creer que «DNS funciona»: hay que probar con un <b>nombre</b>.']])}
];
})();
