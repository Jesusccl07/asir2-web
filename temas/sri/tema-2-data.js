/* SRI · Tema 2 — contenido: DNS, el sistema de nombres de dominio (UT2). La teoría está en tema-2-teoria-1.js y tema-2-teoria-2.js */
(function(){
const H=window.H;
window.TEMA={
key:'sri2',rank:'sri2-ranking',
allDone:'🏆 ¡Servidor DNS montado y probado!',
typer:[['p','$ ','dig -x 192.168.0.111 +short'],['o','','www.iesmaestre.com.'],
  ['p','$ ','dig @192.168.0.112 iesmaestre.com SOA +short'],['o','','iesmaestre.com. admin.iesmaestre.com. 2 604800 86400 2419200 604800'],
  ['p','C:\\> ','nslookup www.iesmaestre.com'],['o','','Address:  192.168.0.111'],
  ['c','','# recursiva, iterativa, TTL, serial…'],['c','','# ¿Listo para el test? 🔥']],
levels:[[0,'Navegante sin rumbo','🧭'],[120,'Aprendiz de resolver','🔍'],[300,'Lector de FQDN','🏷️'],[600,'Cazador de registros','📌'],[1000,'Maestro de zonas','🗺️'],[1600,'Secundario fiel','🪞'],[2400,'Domador de BIND','🐂'],[3400,'Guardián de la caché','🛡️'],[4800,'Arquitecto del árbol','🌳'],[6500,'Servidor raíz','👑']],
where:{srv:['w-vb','Servidor DNS','Terminal'],esc:['w-vs','Esclavo','Terminal'],cli:['w-xu','Cliente Linux','Terminal'],win:['w-win','Cliente Windows','cmd'],vbx:['w-gh','VirtualBox','Notas'],doc:['w-xu','Informe','Notas']},

sections:[...window.T2A,...window.T2B],

flips:{},
datos:[['Dominio del ejemplo','iesmaestre.com'],['Red del aula','192.168.0.0/24'],['Servidor DNS maestro','192.168.0.112 (dns y mail)'],['Servidor DNS esclavo','192.168.0.113 (dns2)'],['Zona inversa','0.168.192.in-addr.arpa'],['Forwarders de ejemplo','80.58.0.33 y 80.58.32.97'],['Zona de las diapositivas','maestre.lan · 2.168.192.in-addr.arpa']],
pDiagram:H.flow([['Servidor DNS','BIND maestro|192.168.0.112','acc',true],['Esclavo','BIND secundario|192.168.0.113','violet'],['Switch','red interna|VirtualBox','amber'],['Clientes','Linux y Windows|nameserver .112','sky'],['Pruebas','dig · host|nslookup','rose']],'Laboratorio: un maestro, un esclavo y clientes en la misma red interna con el dominio ficticio iesmaestre.com.',{gap:26}),
phases:[
 {t:'Preparar las máquinas virtuales',c:'#13893f',s:[
  ['a1','vbx','Crear la VM del servidor','VirtualBox → Nueva. Ubuntu Server, 1024 MB, 1 CPU, 10 GB, un adaptador NAT para poder instalar paquetes.',''],
  ['a2','srv','Instalar BIND y las herramientas','bind9 es el servidor; bind9utils trae named-checkconf y named-checkzone; dnsutils trae dig, host y nslookup. Hazlo con internet (NAT).','sudo apt-get update\nsudo apt-get install bind9 bind9utils dnsutils\nsudo systemctl status bind9'],
  ['a3','vbx','Pasar a red interna','Con las VM apagadas: Configuración → Red → Adaptador 1 → Red interna (mismo nombre en todas las VM).',''],
  ['a4','srv','IP fija 192.168.0.112/24','Con netplan, igual que en el tema anterior. Comprueba con ip a.','sudo nano /etc/netplan/*.yaml\nsudo netplan apply\nip -4 a'],
  ['a5','vbx','Clonar el esclavo y un cliente','Clon completo con «Reinicializar la dirección MAC». El esclavo tendrá la 192.168.0.113 y el cliente tomará 192.168.0.101.','']]},
 {t:'Servidor maestro (primario)',c:'#1a6fd6',s:[
  ['b1','srv','Copia de seguridad de la configuración','Antes de tocar nada.','sudo cp -r /etc/bind /etc/bind.orig'],
  ['b2','srv','Declarar las dos zonas','En named.conf.local: zona directa iesmaestre.com y zona inversa 0.168.192.in-addr.arpa, ambas type master.','sudo nano /etc/bind/named.conf.local\n\nzone "iesmaestre.com" {\n  type master;\n  file "/etc/bind/db.iesmaestre";\n};\nzone "0.168.192.in-addr.arpa" {\n  type master;\n  file "/etc/bind/db.192";\n};'],
  ['b3','srv','Crear la zona directa','SOA, NS, MX y un registro A por equipo. Ojo con los punto y coma y con el punto final de los nombres.','sudo nano /etc/bind/db.iesmaestre'],
  ['b4','srv','Crear la zona inversa','SOA, NS y un PTR por equipo (solo el último octeto).','sudo nano /etc/bind/db.192'],
  ['b5','srv','Comprobar la sintaxis','named-checkconf revisa named.conf; named-checkzone revisa cada fichero de zona. Debe decir OK.','sudo named-checkconf\nsudo named-checkzone iesmaestre.com /etc/bind/db.iesmaestre\nsudo named-checkzone 0.168.192.in-addr.arpa /etc/bind/db.192'],
  ['b6','srv','Indicarle que su DNS es él mismo','nameserver 127.0.0.1 y search iesmaestre.com. En Ubuntu moderno el fichero lo gestiona systemd-resolved: el apunte lo edita a mano.','sudo nano /etc/resolv.conf\nnameserver 127.0.0.1\nsearch iesmaestre.com'],
  ['b7','srv','Arrancar el servicio','Debe quedar active (running).','sudo service bind9 restart\nsudo systemctl status bind9']]},
 {t:'Probar la resolución',c:'#c76a05',s:[
  ['c1','srv','Resolución directa','Tres formas de preguntar lo mismo.','host aula5pc2.iesmaestre.com\nnslookup www.iesmaestre.com\ndig www.iesmaestre.com'],
  ['c2','srv','Resolución inversa','Pregunta por la IP: debe salir el nombre (registro PTR).','dig -x 192.168.0.111\nhost 192.168.0.112'],
  ['c3','srv','Otros registros: NS, MX y SOA','Comprueba los registros del dominio y el serial.','dig iesmaestre.com NS\ndig iesmaestre.com MX\ndig iesmaestre.com SOA +short'],
  ['c4','srv','Ping a un nombre','Comprueba que se resuelve el nombre y que hay respuesta.','ping -c 3 www.iesmaestre.com'],
  ['c5','srv','Mirar el registro del servicio','Si algo falla, aquí aparece la línea del error.','sudo journalctl -u bind9 -n 30']]},
 {t:'Servidor esclavo (secundario)',c:'#4f46e5',s:[
  ['d1','esc','IP 192.168.0.113 e instalar BIND','Mismo proceso que en el maestro, pero sin crear los ficheros de zona.','sudo apt-get install bind9 bind9utils dnsutils\nip -4 a'],
  ['d2','srv','Dar de alta al esclavo en el maestro','Añade la línea NS de dns2 en las dos zonas, el registro A de dns2 y SUBE EL SERIAL a 2.','      IN  NS  dns2.iesmaestre.com.\ndns2  IN  A   192.168.0.113'],
  ['d3','srv','Notificar al esclavo (also-notify)','En cada zona del maestro: also-notify con la IP del esclavo. Reinicia después.','also-notify { 192.168.0.113; };\n\nsudo named-checkconf\nsudo service bind9 restart'],
  ['d4','esc','Declarar las zonas como slave','En named.conf.local del esclavo: type slave y masters con la IP del maestro. No hay que crear db.*: los copia el maestro.','zone "iesmaestre.com" {\n  type slave;\n  file "db.iesmaestre";\n  masters { 192.168.0.112; };\n};\nzone "0.168.192.in-addr.arpa" {\n  type slave;\n  file "db.192";\n  masters { 192.168.0.112; };\n};'],
  ['d5','esc','Comprobar que ha copiado la zona','Los ficheros aparecen en /var/cache/bind y el esclavo responde igual que el maestro.','sudo service bind9 restart\nls -l /var/cache/bind\ndig @192.168.0.113 www.iesmaestre.com'],
  ['d6','srv','Probar la alta disponibilidad','Para el maestro: el esclavo debe seguir respondiendo. Después vuelve a arrancarlo.','sudo service bind9 stop\n# en el cliente:  dig @192.168.0.113 www.iesmaestre.com\nsudo service bind9 start'],
  ['d7','srv','Cambiar un registro y subir el serial','Añade un host nuevo en db.iesmaestre, serial 3, recarga y comprueba que el esclavo lo recibe.','sudo nano /etc/bind/db.iesmaestre\nsudo rndc reload\n# en el esclavo:\ndig @192.168.0.113 nuevo.iesmaestre.com +short\ndig @192.168.0.113 iesmaestre.com SOA +short']]},
 {t:'Servidor caché y forwarders',c:'#0c9a6a',s:[
  ['e1','srv','Indicar los forwarders','En named.conf.options, dentro de options, los DNS donde reenviar lo que no es nuestro.','sudo nano /etc/bind/named.conf.options\n\nforwarders { 80.58.0.33; 80.58.32.97; };\n\nsudo named-checkconf\nsudo service bind9 restart'],
  ['e2','srv','Resolver un nombre de Internet','Necesita salida a Internet (adaptador NAT). La segunda vez responde desde la caché: fíjate en «Query time».','dig www.google.es\ndig www.google.es']]},
 {t:'Clientes DNS',c:'#d93b55',s:[
  ['f1','cli','Cliente Linux','El resto de PC apuntan al servidor DNS. Comprueba con dig y ping.','sudo nano /etc/resolv.conf\nnameserver 192.168.0.112\nsearch iesmaestre.com\n\ndig www.iesmaestre.com\nping -c 2 aula5pc1'],
  ['f2','win','Cliente Windows','Propiedades de TCP/IP → Opciones avanzadas → pestaña DNS: agrega 192.168.0.112, anexa el sufijo iesmaestre.com y desmarca «Registrar estas direcciones de conexiones en DNS».',''],
  ['f3','win','Probar desde Windows','Resolución directa e inversa; después vacía la caché.','nslookup www.iesmaestre.com\nnslookup 192.168.0.111\nping aula5pc1\nipconfig /flushdns']]},
 {t:'Seguridad básica',c:'#8b3fc9',s:[
  ['g1','srv','Limitar transferencias y recursión','Solo el esclavo puede pedir la zona y solo tu red usa la recursión. Añádelo dentro de options.','options {\n  version "none";\n  allow-recursion { 192.168.0.0/24; };\n  allow-transfer { 192.168.0.113; };\n};'],
  ['g2','cli','Comprobar que no regalas la zona','Desde un cliente que no es el esclavo: debe fallar («Transfer failed»).','dig @192.168.0.112 iesmaestre.com AXFR'],
  ['g3','doc','Documentar el procedimiento','Los objetivos de la unidad incluyen documentar la instalación y configuración: captura de cada fase con fecha y hora, y los ficheros finales.','']]}],
cheat:[
 ['sudo apt-get install bind9 bind9utils dnsutils','srv','Instalar BIND y las herramientas'],['/etc/bind/named.conf.local','srv','Declarar las zonas (directa e inversa)'],['/etc/bind/named.conf.options','srv','Forwarders y opciones de seguridad'],['/etc/bind/db.*','srv','Ficheros de zona con los registros'],['sudo named-checkconf','srv','Comprobar la sintaxis de la configuración'],['sudo named-checkzone zona fichero','srv','Comprobar la sintaxis de una zona'],['sudo service bind9 restart · systemctl status bind9','srv','Reiniciar y ver el estado del servicio'],['sudo rndc reload','srv','Recargar las zonas sin reiniciar'],['sudo journalctl -u bind9 -n 30','srv','Ver el registro del servicio'],
 ['type master · type slave · masters { IP; }','esc','Papel de cada servidor en la zona'],['also-notify { IP; };','srv','Avisar al esclavo cuando cambia la zona'],['ls -l /var/cache/bind','esc','Ver las zonas copiadas del maestro'],
 ['dig nombre [tipo]','cli','Consulta detallada (A, MX, NS, SOA…)'],['dig -x IP','cli','Resolución inversa (PTR)'],['dig @servidor nombre','cli','Preguntar a un servidor concreto'],['host nombre','cli','Consulta corta'],['/etc/resolv.conf','cli','nameserver y search del cliente'],['/etc/hosts · /etc/host.conf','cli','Tabla estática y orden de resolución'],
 ['nslookup nombre','win','Consulta DNS (Windows y Linux)'],['ipconfig /flushdns','win','Vaciar la caché DNS del cliente'],['ipconfig /all','win','Ver los servidores DNS configurados']],
fails:[
 ['pink','El servicio no arranca (failed)','Error de sintaxis. <code>sudo named-checkconf</code> y <code>named-checkzone</code> indican la línea; casi siempre falta un <code>;</code>, una llave o un punto final.'],
 ['','zone ... NS has no address records','El NS apunta a un nombre (<code>dns.iesmaestre.com.</code>) que no tiene registro <b>A</b> en la zona. Añade <code>dns IN A 192.168.0.112</code>.'],
 ['blue','El nombre sale duplicado: www.iesmaestre.com.iesmaestre.com','Falta el <b>punto final</b> en un FQDN del fichero de zona: sin punto se le añade el dominio otra vez.'],
 ['green','NXDOMAIN','El nombre no existe en la zona: falta el registro, está mal escrito o has consultado otro dominio.'],
 ['orange','connection timed out; no servers could be reached','El servidor está parado, el firewall bloquea UDP/TCP 53 o el cliente apunta a una IP DNS equivocada en <code>resolv.conf</code>.'],
 ['pink','dig -x no devuelve nada','La zona inversa está mal nombrada (octetos al revés: <code>0.168.192.in-addr.arpa</code>) o falta el PTR de ese host.'],
 ['blue','El esclavo no copia la zona','No subiste el <b>serial</b>, falta <code>masters</code>/<code>also-notify</code>, o el TCP 53 está cerrado entre ambos. Mira <code>journalctl -u bind9</code> en el esclavo.'],
 ['green','REFUSED','<code>allow-query</code> o <code>allow-recursion</code> no permiten a ese cliente. Revisa la red permitida en named.conf.options.'],
 ['orange','El cliente sigue viendo la IP antigua','Caché del cliente o TTL aún sin caducar: <code>ipconfig /flushdns</code> en Windows y espera al TTL en los servidores.'],
 ['pink','No encuentra el fichero de zona','En Ubuntu las rutas relativas se buscan en <code>/var/cache/bind</code>. Usa la ruta completa <code>/etc/bind/db.iesmaestre</code>.']],
exCats:{Teoría:'#13893f',Nombres:'#c76a05',Zonas:'#1a6fd6',Registros:'#d93b55',Seguridad:'#4f46e5'},
ex:[
 ['e1','Nombres','Actividad 1 · Leer nombres de dominio','Descompón www.ies.maestre.es. en etiquetas e indica TLD, dominio y host. ¿Qué es un ccTLD? Tres ejemplos. Un compañero dice que .com es «de EE. UU.»: ¿tiene razón? ¿Por qué pueden existir dos hosts llamados www en Internet?',
  'www.ies.maestre.es.\n\nEtiquetas (de derecha a izquierda): (raíz) · es · maestre · ies · www\nTLD:        es            (ccTLD de España)\nDominio:    maestre.es    (2.º nivel, registrado por la organización)\nSubdominio: ies.maestre.es\nHost:       www\n\nccTLD: dominio territorial de dos letras (ISO 3166). Ejemplos: .es (España), .fr (Francia), .de (Alemania).\n\n¿.com es de EE. UU.? No. Es un gTLD (genérico): global, pensado para empresas comerciales. El territorial de EE. UU. sería .us.\n\nDos www: el nombre completo (FQDN) es distinto en cada dominio: www.a.com. y www.b.es. son hosts diferentes.',
  '','','El FQDN completo identifica al equipo; la etiqueta www sola se puede repetir en dominios distintos.'],
 ['e2','Teoría','Actividad 2 · Teoría de DNS','1) Diferencia entre consulta recursiva e iterativa. 2) Un secundario no se actualiza: ¿qué dos cosas revisas en el primario? 3) Zona inversa y registro PTR de 192.168.2.10 (host pc10 en maestre.lan). 4) Dos medidas contra el envenenamiento de caché.',
  '1) Recursiva: el cliente pide la respuesta final a su servidor, que hace todo el trabajo. Iterativa: entre servidores, cada uno responde lo que sabe o una referencia y quien pregunta sigue la pista (raíz → TLD → autoritativo).\n\n2) a) Que el serial del SOA se haya incrementado tras el último cambio. b) Que el primario avise y permita la transferencia (also-notify / allow-transfer, TCP 53 abierto) y que la zona no tenga errores (named-checkzone).\n\n3) Zona inversa: 2.168.192.in-addr.arpa\n   Registro:     10   IN  PTR  pc10.maestre.lan.\n   Nombre completo: 10.2.168.192.in-addr.arpa.\n\n4) DNSSEC (firma de las zonas, el cliente verifica la autenticidad) y fortificar el servidor: BIND actualizado, limitar la recursión y allow-transfer, usuario sin privilegios.',
  '','','En la zona inversa el último octeto va como propietario del PTR y los otros tres, al revés, forman el nombre de la zona.'],
 ['e3','Teoría','Comprobación rápida · 6 preguntas','1 ¿Puerto y protocolos de DNS? 2 ¿Recursiva vs iterativa? 3 ¿Cómo se consulta 192.168.2.1 en la zona inversa? 4 ¿Para qué sirve el serial del SOA? 5 ¿Qué registro para un alias y cuál para el correo? 6 ¿Qué es DNS poisoning y cómo se evita?',
  '1) Puerto 53: UDP para las consultas y TCP para las transferencias de zona.\n2) Recursiva: «dame la respuesta final» (cliente → su servidor). Iterativa: «dime lo que sepas» (servidor → servidores, sigue las referencias).\n3) Se pregunta por el PTR de 1.2.168.192.in-addr.arpa. (octetos al revés).\n4) Es la versión de la zona: el secundario solo transfiere si el serial del primario es mayor. Hay que subirlo en cada cambio.\n5) Alias: CNAME. Correo: MX (con prioridad).\n6) Meter una respuesta falsa en la caché de un servidor para desviar a los usuarios a una web del atacante. Se evita con DNSSEC, limitando la recursión, actualizando BIND y fortificando el servidor.',
  '','','Las seis preguntas resumen la unidad: puerto, consultas, inversa, SOA, registros y seguridad.'],
 ['e4','Nombres','Niveles de host-a.ejemplo.microsoft.com.','Identifica cada nivel del FQDN y qué tipo de nombre es cada parte.',
  'host-a.ejemplo.microsoft.com.\n\n.          → dominio raíz (el punto final: nombre completo)\ncom        → dominio de nivel superior (TLD genérico, comercial)\nmicrosoft  → dominio de segundo nivel (la organización)\nejemplo    → subdominio (creado por la organización)\nhost-a     → nombre de host (hoja del árbol; tiene un registro A)\n\nSe lee de derecha a izquierda de lo general a lo concreto.',
  '','','Cada punto separa una etiqueta; el punto del final representa la raíz.'],
 ['e5','Nombres','Nombres inversos','Escribe el nombre in-addr.arpa de 192.168.0.101, 10.5.7.9 y 172.16.4.2, y el nombre de la zona inversa de 10.0.0.0/8, 172.16.0.0/16 y 192.168.2.0/24.',
  '192.168.0.101 → 101.0.168.192.in-addr.arpa.\n10.5.7.9      → 9.7.5.10.in-addr.arpa.\n172.16.4.2    → 2.4.16.172.in-addr.arpa.\n\nZona inversa de:\n10.0.0.0/8      → 10.in-addr.arpa\n172.16.0.0/16   → 16.172.in-addr.arpa\n192.168.2.0/24  → 2.168.192.in-addr.arpa',
  'dig -x 192.168.0.101 +short','www.iesmaestre.com.   (según los PTR de la zona)','Para el rango A.B.C.x la zona es C.B.A.in-addr.arpa.'],
 ['e6','Registros','TTL en segundos','Convierte a segundos: 1W2D5H10M, 3H, 2W, 1D, 6H y 30M.',
  '1W2D5H10M = 7·86400 + 2·86400 + 5·3600 + 10·60\n          = 604800 + 172800 + 18000 + 600 = 796200 s\n3H  = 10800 s\n2W  = 1209600 s\n1D  = 86400 s\n6H  = 21600 s\n30M = 1800 s\n\n(1 semana = 604800 s, 1 día = 86400 s, 1 hora = 3600 s)',
  '','','Usa el laboratorio «Calculadora de TTL» de la teoría para comprobarlo.'],
 ['e7','Registros','¿Qué tipo de registro uso?','Alias, servidor de correo, IP de un host, IPv6, servidor de nombres de la zona, IP→nombre, servicio con puerto y política antispam.',
  'Alias de otro nombre            → CNAME  (www IN CNAME servidor)\nServidor de correo              → MX     (10 correo.maestre.lan.)\nIP de un host (IPv4)            → A\nIP de un host (IPv6)            → AAAA\nServidores de nombres de zona   → NS\nIP → nombre (zona inversa)      → PTR\nServicio y puerto               → SRV    (_ldap._tcp)\nPolítica antispam               → SPF / TXT ("v=spf1 mx -all")\nParámetros de la zona           → SOA',
  '','','CNAME y MX apuntan siempre a un nombre, nunca a una IP.'],
 ['e8','Zonas','Escribe la zona directa de maestre.lan','Servidor 192.168.2.1 (servidor.maestre.lan), alias www, correo en 192.168.2.2 con prioridad 10, y pc10 en 192.168.2.10. Tiempos 6H/1H/2W/3H.',
  `$TTL 3H
@     IN  SOA  servidor.maestre.lan. admin.maestre.lan. (
                1      ; Serial
                6H     ; Refresh
                1H     ; Retry
                2W     ; Expire
                3H )   ; TTL negativo
      IN  NS   servidor.maestre.lan.
      IN  MX   10 correo.maestre.lan.
servidor  IN  A      192.168.2.1
correo    IN  A      192.168.2.2
www       IN  CNAME  servidor
pc10      IN  A      192.168.2.10`,
  'sudo named-checkzone maestre.lan /etc/bind/db.maestre','zone maestre.lan/IN: loaded serial 1\nOK','Los nombres sin punto final (servidor, www) se completan con maestre.lan.; los que llevan punto son absolutos.'],
 ['e9','Zonas','Zona inversa de 192.168.2.0/24','Escribe el fichero de la zona inversa con servidor (192.168.2.1), correo (.2) y pc10 (.10).',
  `$TTL 3H
@   IN  SOA  servidor.maestre.lan. admin.maestre.lan. (
              1 6H 1H 2W 3H )
    IN  NS   servidor.maestre.lan.
1   IN  PTR  servidor.maestre.lan.
2   IN  PTR  correo.maestre.lan.
10  IN  PTR  pc10.maestre.lan.`,
  'sudo named-checkzone 2.168.192.in-addr.arpa /etc/bind/db.192.2','zone 2.168.192.in-addr.arpa/IN: loaded serial 1\nOK','En la zona 2.168.192.in-addr.arpa el propietario «10» significa 10.2.168.192.in-addr.arpa.'],
 ['e10','Zonas','El serial y los tiempos del SOA','a) Cambias un registro en el maestro pero dejas el serial en 7 y el esclavo ya tiene el 7. b) Refresh 6H, retry 1H, expire 2W: el primario está apagado 3 semanas. ¿Qué pasa?',
  'a) El esclavo compara serial 7 = 7: «ya estoy al día» y NO transfiere. El esclavo sigue con el dato viejo. Solución: subir el serial (8) y recargar.\n\nb) Cuando falla un refresh, reintenta cada 1 hora (retry). A las 2 semanas sin contacto (expire) deja de responder por esa zona. A las 3 semanas el esclavo ya no sirve la zona: los clientes solo tendrían respuesta del resto de DNS.',
  '','','Refresh = cada cuánto mira; retry = cada cuánto reintenta; expire = cuándo se rinde.'],
 ['e11','Zonas','TTL de 3 horas y un cambio en t = 1 h','Un servidor guardó www a t = 0 con TTL 3 h. A t = 1 h el administrador cambia la IP. ¿Hasta cuándo ven los clientes de ese servidor el dato antiguo? ¿Y como máximo en el mundo?',
  'Ese servidor responde desde la caché hasta t = 3 h (caduca el TTL); entonces pregunta al autoritativo y ve el dato nuevo.\n\nEn el peor caso, otro servidor que guardó el dato justo antes del cambio (t ≈ 1 h) lo mantiene hasta t ≈ 4 h.\n\nConsejo: bajar el TTL unos días antes de un cambio previsto y subirlo después.',
  'ipconfig /flushdns','Solo vacía la caché del cliente Windows, no la de los servidores','El TTL acota cuánto tiempo puede verse un dato viejo.'],
 ['e12','Zonas','Configura el esclavo dns2','Maestro dns.iesmaestre.com (192.168.0.112), esclavo dns2 (192.168.0.113). Escribe lo que hay que cambiar en cada servidor.',
  'MAESTRO\n1) En db.iesmaestre y db.192, bajo el NS de dns añadir:\n      IN  NS  dns2.iesmaestre.com.\n   y en db.iesmaestre:  dns2  IN  A  192.168.0.113\n2) Subir el serial (1 → 2).\n3) En cada zona de named.conf.local: also-notify { 192.168.0.113; };\n\nESCLAVO (named.conf.local)\nzone "iesmaestre.com" { type slave; file "db.iesmaestre"; masters { 192.168.0.112; }; };\nzone "0.168.192.in-addr.arpa" { type slave; file "db.192"; masters { 192.168.0.112; }; };',
  'sudo named-checkconf\nsudo service bind9 restart\nls -l /var/cache/bind\ndig @192.168.0.113 www.iesmaestre.com','www.iesmaestre.com.  604800 IN A 192.168.0.111','Basta decir en el esclavo quién es el maestro y en el maestro la IP del esclavo.'],
 ['e13','Seguridad','Amenaza → medida','Une cada amenaza con su defensa: zona descargada por cualquiera, servidor saturado de consultas, respuesta falsa en la caché, transferencias que se quieren firmar, saber qué versión corre el servidor.',
  'Zona descargada por cualquiera      → limitar allow-transfer (solo el esclavo)\nServidor saturado de consultas       → limitar la recursión a la red propia\nRespuesta falsa en la caché          → DNSSEC (firma de zonas) y BIND actualizado\nFirmar transferencias/actualizaciones → TSIG (clave compartida)\nOcultar la versión                   → version "none"; en options',
  'dig @192.168.0.112 iesmaestre.com AXFR','; Transfer failed.','Cuatro amenazas: obtención de datos, DoS, redirección y envenenamiento.'],
 ['e14','Teoría','Cliente Linux y Windows','¿Qué tres ficheros mandan en un cliente Linux y qué hace cada uno? ¿Qué cuatro cosas se hacen en Windows para usar el servidor?',
  'LINUX\n/etc/host.conf   → orden de resolución: order hosts,bind (primero hosts, luego DNS)\n/etc/hosts       → tabla estática de nombres locales (127.0.0.1 localhost…)\n/etc/resolv.conf → nameserver (IP del DNS) y search (sufijo); no se edita a mano en sistemas modernos\n\nWINDOWS (Propiedades TCP/IP → Opciones avanzadas → DNS)\n1) Agregar las IP de los DNS por orden de utilización\n2) Anexar el sufijo DNS (nombre del dominio)\n3) Desmarcar «Registrar estas direcciones de conexiones en DNS»\n4) Aceptar todo y probar con nslookup / ping',
  'dig www.iesmaestre.com\nping aula5pc1','Una respuesta con la IP del servidor 192.168.0.112','Para comprobar: dig sobre un dominio o ping al nombre del servidor DNS.']],
qa:[
 ['¿Qué puerto y protocolo usa DNS?','El puerto 53. UDP para las consultas normales y TCP para las transferencias de zona (y respuestas grandes).'],
 ['¿Qué es un FQDN?','Un nombre de dominio completamente cualificado: host + dominio secundario + TLD unidos por puntos y terminado en punto (la raíz). Por ejemplo host-a.ejemplo.microsoft.com.'],
 ['¿Qué diferencia hay entre dominio y zona?','El dominio es una rama del árbol; la zona es la parte de esa rama cuyos datos guarda un servidor en un fichero. Si delegas un subdominio, deja de formar parte de la zona del padre.'],
 ['¿Qué diferencia hay entre consulta recursiva e iterativa?','En la recursiva el servidor hace todo el trabajo y devuelve la respuesta final (cliente → servidor local). En la iterativa el servidor responde lo que sabe o una referencia y quien pregunta sigue la pista (servidor local → raíz → TLD → autoritativo).'],
 ['¿Qué mira un cliente antes de preguntar a su DNS?','Su caché y el fichero hosts. Si no lo encuentra, pregunta al servidor DNS configurado, que a su vez usa su caché o recorre el árbol.'],
 ['¿Para qué sirve la zona inversa y cómo se llama?','Para resolver IP → nombre mediante registros PTR. Se llama C.B.A.in-addr.arpa para la red A.B.C.0/24, con los octetos al revés.'],
 ['¿Por qué un cambio de DNS no se ve al instante?','Por la caché: cada respuesta se guarda durante su TTL. Hasta que caduca y se propaga por todas las cachés pasan de 4 a 8 horas en .com y .net, y de 24 a 48 en otros dominios.'],
 ['¿Para qué sirve el serial del SOA?','Para saber si la zona ha cambiado: el secundario solo transfiere si el serial del primario es mayor que el suyo. Hay que subirlo en cada modificación.'],
 ['¿Qué hacen refresh, retry y expire?','Refresh: cada cuánto comprueba el secundario si hay cambios. Retry: cada cuánto reintenta si el primario no responde. Expire: tiempo sin contacto tras el cual deja de responder por la zona.'],
 ['¿Qué diferencia hay entre servidor primario, secundario y caché?','El primario tiene la zona original editable y es autoritativo. El secundario tiene una copia de solo lectura que obtiene por transferencia de zona. El caché no tiene zonas: resuelve por otros y guarda las respuestas (con forwarders).'],
 ['¿Qué registro uso para un alias y cuál para el correo?','CNAME para un alias (apunta a otro nombre). MX para el servidor de correo, con una prioridad (menor número = más preferente).'],
 ['¿Por qué un nombre sin punto final puede dar problemas?','Porque es relativo: el servidor le añade el dominio de la zona. Si escribes mail.iesmaestre.com sin punto, quedará mail.iesmaestre.com.iesmaestre.com.'],
 ['¿Qué es DNS poisoning?','Meter un registro falso en la caché de un servidor para que responda con la IP de un servidor del atacante y lleve a los usuarios a webs falsas. Se evita con DNSSEC, limitando la recursión y manteniendo BIND actualizado.'],
 ['¿Qué es DDNS y dónde se usa?','DNS dinámico: el registro se actualiza solo cuando cambia la IP. Se usa con DHCP en redes locales (actualiza A y PTR) y en Internet con servicios tipo No-IP o DynDNS para IP públicas cambiantes, como un router doméstico.'],
 ['¿Cómo compruebo que un cliente resuelve bien?','Con dig, nslookup o host sobre un nombre, y con ping al nombre del servidor. Probar con una IP no sirve: hay que usar un nombre.']]
};
})();
