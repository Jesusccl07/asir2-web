/* ASGBD · Tema 3 — teoría (1): usuarios, autenticación, privilegios, roles, perfiles y sinónimos.
   Mensajes y salidas principales comprobados en Oracle Database Free 26ai (la imagen Docker de clase).
   Sin ejecutar: los DROP y sus errores, IDENTIFIED EXTERNALLY/GLOBALLY, SPOOL a ruta de Windows y EDIT. */
(function(){
const H=window.H;
const E=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const T=(x,y,t,o={})=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(o.a||'middle')+'" class="'+(o.b?'svg-t':'svg-m')+'" fill="var(--'+(o.c||'ink')+')" font-size="'+(o.s||12)+'">'+E(t)+'</text>';
const B=(x,y,w,h,c,lines,o={})=>'<g'+(o.p?' class="pulse"':'')+'><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="var(--'+c+'-soft)" stroke="var(--'+c+')" stroke-width="'+(o.p?2.8:1.6)+'"/>'+lines.map((l,i)=>T(x+w/2,y+h/2+5+(i-(lines.length-1)/2)*17,l,i===0?{b:1,c:c,s:o.s||13}:{s:11})).join('')+'</g>';
const L=(d,o={})=>'<path d="'+d+'" fill="none" stroke="var(--'+(o.c||'muted')+')" stroke-width="2.5"'+(o.still?'':' class="flow"')+(o.m?' marker-end="url(#'+o.m+')"':'')+'/>';
const OJO=(a,b)=>H.note('warn','⚠️ Ojo con los apuntes',a+(b?'<br><br><b>En el examen:</b> '+b:''));
window.T3={T,B,L,OJO};

window.T3_SEC1=[
/* 1 */{id:'t-dcl',title:'Qué es el DCL',short:'DCL: panorama',sub:'El lenguaje que decide quién entra en la base de datos y qué puede tocar.',c:'#b8860b',html:
 H.p('<b>DCL</b> (<i>Data Control Language</i>, lenguaje de control de datos) es la parte de SQL que sirve para <b>controlar el acceso a los objetos de la base de datos</b>. Ya conoces las otras dos: el <b>DDL</b> crea y cambia la estructura (tablas, vistas…) y el <b>DML</b> trabaja con los datos. El DCL no toca ni una cosa ni la otra: <b>reparte permisos</b>.')+
 H.p('Para conectarte a una base de datos necesitas <b>un usuario y una contraseña</b>. Ese usuario tendrá derecho a usar ciertos objetos y tendrá <b>restringido</b> el uso de otros.')+
 H.p('<b>En cristiano:</b> la base de datos es un edificio de oficinas. El <b>usuario</b> es tu tarjeta de empleado; la <b>autenticación</b> es el torno que comprueba que la tarjeta es tuya; los <b>privilegios</b> son las puertas que abre; un <b>rol</b> es una tarjeta ya preparada («Contabilidad») con varias puertas a la vez; el <b>perfil</b> son las normas de uso (cuántas horas puedes estar, cuántas veces puedes fallar el PIN); y un <b>sinónimo</b> es un cartel corto que te lleva a un despacho con nombre largo.')+
 H.dia(H.marker('d1')+B(10,66,110,74,'sky',['Usuario','¿quién eres?'])+B(158,66,124,74,'amber',['Autenticación','¿de verdad?'])+B(320,14,150,56,'acc',['Privilegios','¿qué puedes hacer?'],{p:1})+B(320,78,150,52,'violet',['Roles','privilegios en lote'])+B(320,138,150,56,'rose',['Perfil','¿con qué límites?'])+B(520,66,110,74,'sky',['Sinónimo','nombre corto'])+B(662,66,90,74,'acc',['Tabla','SCOTT.EMP'])+
  L('M124 103H152',{m:'d1'})+L('M286 103H314',{m:'d1'})+L('M474 103H514',{m:'d1'})+L('M634 103H656',{m:'d1'}),
  'El recorrido del tema: desde que escribes tu usuario hasta que llegas a los datos de una tabla.','0 0 760 208','Recorrido desde el usuario hasta la tabla')+
 H.h3('Las sentencias del tema en una tabla')+
 H.tbl(['Quiero…','Sentencia'],[['Crear, cambiar o borrar un usuario','<code>CREATE USER</code> · <code>ALTER USER</code> · <code>DROP USER</code>'],['Dar un permiso o un rol','<code>GRANT … TO …</code>'],['Quitar un permiso o un rol','<code>REVOKE … FROM …</code>'],['Agrupar permisos','<code>CREATE ROLE</code> · <code>DROP ROLE</code>'],['Limitar recursos y contraseñas','<code>CREATE PROFILE</code> · <code>ALTER PROFILE</code> · <code>DROP PROFILE</code>'],['Poner un «acceso directo» a una tabla','<code>CREATE SYNONYM</code> · <code>DROP SYNONYM</code>']],'acc')+
 H.h3('Dónde encaja en el trabajo del DBA')+
 H.p('Las funciones del administrador de bases de datos son: <b>diseñar</b> la BBDD, <b>instalarla y configurarla</b>, <b>administrarla</b>, <b>manipular la información</b> (DDL y DML) y encargarse de la <b>seguridad</b>. La primera mitad de este tema es seguridad; la segunda (los <b>informes</b> con SQL*Plus) es manipular la información y presentarla bien.')+
 H.posts([['','Truco','<b>GRANT</b> va con <b>TO</b> (dar <i>a</i>) y <b>REVOKE</b> va con <b>FROM</b> (quitar <i>de</i>).'],['blue','Dónde trabajar','Haz todos los ejercicios en la PDB (<code>freepdb1</code>), no en la raíz del contenedor.'],['pink','Error típico','<code>ORA-65096</code>: estás creando un usuario en la <b>CDB raíz</b>. Allí los nombres deben empezar por <code>C##</code>.']])},

/* 2 */{id:'t-admin',title:'Cuentas y privilegios administrativos',short:'SYS, SYSTEM y SYSDBA',sub:'Los usuarios que vienen de fábrica y los dos privilegios más potentes.',c:'#c2410c',html:
 H.p('Al instalar Oracle se crean solas varias cuentas. Las dos primeras son las que vas a usar siempre:')+
 H.tbl(['Cuenta','Qué es','Para qué se usa','Clave por defecto'],[
  ['<code>SYS</code>','Rol DBA. <b>Propietario del diccionario de datos</b>','<b>Arrancar y parar</b> la base de datos y modificar sus componentes','<code>change_on_install</code>'],
  ['<code>SYSTEM</code>','Rol DBA. <b>El DBA por excelencia</b>','Tareas administrativas <b>habituales</b>: alta de usuarios, crear tablespaces…','<code>manager</code>'],
  ['<code>SYSMAN</code>','Usuario de Enterprise Manager','Administrar con la aplicación <b>Database Control</b>','—'],
  ['<code>DBSNMP</code>','Usuario de <b>monitorización</b>','Vigilar la base de datos desde Enterprise Manager','—']],'amber')+
 H.p('<b>¿Por qué no usar siempre SYS?</b> Porque SYS es el dueño del diccionario de datos, las tablas internas de las que depende todo. Un despiste con SYS puede dejar la base de datos inservible. La regla: <b>SYS para arrancar, parar y operaciones gordas; SYSTEM para el día a día</b>.')+
 OJO('La diapositiva escribe <code>DBSMNP</code>; el nombre real de la cuenta es <code>DBSNMP</code> (viene de SNMP, el protocolo de monitorización). Además, las claves <code>change_on_install</code> y <code>manager</code> son las <b>históricas</b>: en las versiones actuales la contraseña se elige al instalar. Y <code>SYSMAN</code> con Database Control pertenece a versiones antiguas (hasta la 11g).','apréndete las claves por defecto tal y como las da el profe: es una pregunta de test muy fácil de poner.')+
 H.h3('SYSDBA y SYSOPER: privilegios administrativos')+
 H.p('No son usuarios, son <b>privilegios especiales</b> que permiten trabajar con la base de datos <b>incluso cuando está apagada</b>. Por eso se escriben al conectar: <code>AS SYSDBA</code> o <code>AS SYSOPER</code>.')+
 H.tbl(['Operación','SYSDBA','SYSOPER'],[
  ['Iniciar y parar la base de datos','✅','✅'],['Modificar la base de datos (abrir, montar…)','✅','✅'],['Crear el archivo de parámetros','✅','✅'],['Cambiar el modo de archivado','✅','✅'],['Incluye el privilegio <code>RESTRICTED SESSION</code>','✅','✅'],['<b>Crear y borrar</b> bases de datos','✅','❌'],['<b>Recuperar</b> la base de datos en todas sus formas','✅','❌ (solo recuperación completa)']],'rose')+
 H.p('<b>RESTRICTED SESSION</b> permite conectarse cuando la base de datos está en modo restringido, es decir, abierta solo para tareas de mantenimiento.')+
 H.note('info','¿Con qué usuario acabas conectado?','Da igual con qué cuenta entres: si lo haces <code>AS SYSDBA</code> trabajas como <b>SYS</b>, y si lo haces <code>AS SYSOPER</code> trabajas como <b>PUBLIC</b>. Compruébalo con <code>SHOW USER</code>. Por eso SYSOPER puede arrancar y parar la base de datos, pero no curiosear los datos de los usuarios.')+
 H.code('CONNECT / AS SYSDBA\nSHOW USER\n-- USER is "SYS"\nCONNECT / AS SYSOPER\nSHOW USER\n-- USER is "PUBLIC"','SQL*Plus')+
 H.posts([['','Regla fácil','SYS<b>DBA</b> = jefe total. SYS<b>OPER</b> = operador: enciende y apaga, pero no crea, ni borra, ni recupera a un punto concreto.'],['green','Para el examen','«Propietario del diccionario de datos» → <b>SYS</b>. «DBA por excelencia» → <b>SYSTEM</b>.']])},

/* 3 */{id:'t-auth',title:'Modos de autenticación',short:'Autenticación',sub:'Cinco formas de demostrar que eres quien dices ser.',c:'#1a6fd6',html:
 H.p('La <b>autenticación</b> es el modo en el que un usuario <b>verifica quién es</b>. No confundas: <b>autenticar</b> es «demuéstrame quién eres»; <b>autorizar</b> (los privilegios) es «vale, ¿y qué puedes hacer?».')+
 H.tbl(['Modo','¿Quién comprueba la identidad?','¿Para quién?'],[['<b>1. Por el sistema operativo</b>','Windows o Linux, por el grupo al que perteneces','Administradores'],['<b>2. Por archivo de contraseñas</b>','Un fichero de password fuera de la base de datos','Administradores'],['<b>3. Por servicios externos</b>','Kerberos o RADIUS','Usuarios de la organización'],['<b>4. Global</b>','Un servicio LDAP (Oracle Internet Directory)','Usuarios de la organización'],['<b>5. Por contraseña en el diccionario</b>','La propia base de datos','<b>Usuarios normales</b> (lo habitual)']],'sky')+
 H.p('<b>¿Por qué los administradores necesitan un método aparte?</b> Porque el diccionario de datos vive <b>dentro</b> de la base de datos. Si está apagada no se puede leer, así que nadie podría entrar… ni siquiera para encenderla. Los dos primeros modos guardan la comprobación <b>fuera</b>.')+
 H.dia(H.marker('d3')+B(14,24,180,62,'amber',['BBDD apagada','no hay diccionario'])+B(14,124,180,62,'sky',['BBDD abierta','hay diccionario'])+B(290,10,190,42,'acc',['Sistema operativo'],{p:1})+B(290,62,190,42,'acc',['Archivo de contraseñas'],{p:1})+B(290,134,190,42,'sky',['Contraseña en el DD'])+B(580,36,166,42,'amber',['SYSDBA / SYSOPER'])+B(580,134,166,42,'sky',['SCOTT, USU1…'])+
  L('M198 46H284',{m:'d3'})+L('M198 64H240V84H284',{m:'d3'})+L('M198 155H284',{m:'d3'})+L('M484 32H530V52H574',{m:'d3'})+L('M484 84H530V62H574',{m:'d3'})+L('M484 155H574',{m:'d3'}),
  'Con la base de datos apagada solo se puede entrar por los métodos que no dependen del diccionario.','0 0 760 200','Qué método funciona con la base de datos apagada')+
 H.h3('1. Por el sistema operativo')+
 H.p('Se usa para usuarios con permisos de administrador. Tras instalar Oracle, en el sistema operativo se crean <b>dos grupos</b> relacionados con SYSDBA y SYSOPER. Si tu usuario del sistema está en ese grupo, Oracle se fía: entras <b>sin escribir usuario ni contraseña</b>.')+
 H.tbl(['Privilegio','Grupo en Windows','Grupo en Linux (normalmente)','Conexión'],[['SYSDBA','<code>ORA_DBA</code>','<code>dba</code>','<code>CONNECT / AS SYSDBA</code>'],['SYSOPER','<code>ORA_OPER</code>','<code>oper</code>','<code>CONNECT / AS SYSOPER</code>']],'acc')+
 H.p('La barra <code>/</code> significa justamente eso: «no te doy usuario ni contraseña, pregúntale al sistema operativo».')+
 H.h3('2. Por archivo de contraseñas')+
 H.p('Se usa <b>cuando no se confía en el método anterior</b> y para validar a los <b>administradores</b> (por ejemplo, cuando se conectan desde otro equipo). Los usuarios SYSDBA o SYSOPER <b>sí tienen que escribir usuario y contraseña</b>, y los datos se validan con un <b>fichero de password</b>. Si no existe, se crea desde la terminal del sistema (no desde SQL) con <code>orapwd</code>:')+
 H.code('ORAPWD FILE=ruta [ENTRIES=n [FORCE=y|n [IGNORECASE=y|n]]]','Terminal · sintaxis de los apuntes')+
 H.tbl(['Opción','Qué hace'],[['<code>FILE</code>','Nombre (ruta) del archivo de contraseñas'],['<code>ENTRIES</code>','Máximo número de contraseñas que admitirá el archivo'],['<code>FORCE</code>','Con <code>y</code> permite <b>sobrescribir</b> el archivo si ya existe'],['<code>IGNORECASE</code>','No tiene en cuenta mayúsculas ni minúsculas']],'acc')+
 OJO('<code>ENTRIES</code> e <code>IGNORECASE</code> son de versiones antiguas. En el Oracle Free de clase, la ayuda de <code>orapwd</code> ya no los ofrece: quedan <code>file</code>, <code>force</code>, <code>format</code>, <code>input_file</code>… Si copias la sintaxis de la diapositiva, no te extrañe que falle.','contesta con las cuatro opciones de los apuntes.')+
 H.p('El parámetro <code>REMOTE_LOGIN_PASSWORDFILE</code> dice <b>cómo funciona</b> ese archivo:')+
 H.tbl(['Valor','Significado'],[['<code>NONE</code>','<b>No permite</b> usar el archivo de contraseñas'],['<code>EXCLUSIVE</code>','El archivo se usa <b>solo en la instancia actual</b> (es el valor que trae Oracle Free)'],['<code>SHARED</code>','El archivo se <b>comparte entre varias instancias</b> (Real Application Cluster, bases de datos distribuidas). En este caso <b>no se pueden cambiar</b> las contraseñas de los usuarios administrativos']],'violet')+
 H.code('SHOW PARAMETER remote_login_passwordfile','SQL*Plus')+
 H.h3('3 y 4. Servicios externos y global')+
 H.cards([['🎫','Por servicios externos','Un servicio externo asociado a Oracle hace la comprobación. Ejemplos: <b>Kerberos</b> o <b>RADIUS</b>. Se crea con <code>IDENTIFIED EXTERNALLY</code>.','violet'],['🌐','Global','Se usa un servicio <b>LDAP</b>. Oracle tiene uno propio llamado <b>Oracle Internet Directory</b>. Se crea con <code>IDENTIFIED GLOBALLY</code>.','sky']])+
 H.p('<b>En cristiano:</b> es como «iniciar sesión con Google». La base de datos no guarda tu contraseña; confía en otro servicio que ya te ha identificado. Ventaja: una sola cuenta para toda la empresa.')+
 H.h3('5. Por contraseña en el diccionario de datos')+
 H.p('Es la <b>forma habitual</b> de los usuarios normales (<code>IDENTIFIED BY</code>). La contraseña se verifica en el <b>diccionario de datos</b>, así que la base de datos tiene que estar <b>montada y abierta</b>. La contraseña viaja <b>encriptada</b> del cliente al servidor con el algoritmo <b>AES</b>.')+
 H.flips('f-auth',[]).replace('id="f-auth"','data-flips="auth"')},

/* 4 */{id:'t-crear',title:'Consultar y crear usuarios',short:'Crear usuarios',sub:'DBA_USERS y todas las cláusulas de CREATE USER.',c:'#0e7bbd',html:
 H.h3('Ver los usuarios que hay')+
 H.p('Todos los usuarios están en la vista <code>DBA_USERS</code>. Esta es la consulta de clase:')+
 H.code('SELECT username, account_status, lock_date, expiry_date,\n       default_tablespace, temporary_tablespace, profile, created,\n       authentication_type, last_login\nFROM dba_users\nORDER BY username;','SQL')+
 H.tbl(['Columna','Qué te dice'],[['<code>USERNAME</code>','Nombre del usuario (siempre en MAYÚSCULAS)'],['<code>ACCOUNT_STATUS</code>','<code>OPEN</code> (abierta), <code>LOCKED</code> (bloqueada), <code>EXPIRED</code> (contraseña caducada), <code>EXPIRED &amp; LOCKED</code> (las dos cosas)'],['<code>LOCK_DATE</code>','Cuándo se bloqueó'],['<code>EXPIRY_DATE</code>','Cuándo caduca la contraseña'],['<code>DEFAULT_TABLESPACE</code>','Dónde se guardan sus tablas si no dice otra cosa'],['<code>TEMPORARY_TABLESPACE</code>','Espacio de trabajo para ordenaciones grandes (normalmente <code>TEMP</code>)'],['<code>PROFILE</code>','Perfil de límites que tiene'],['<code>CREATED</code>','Fecha de creación'],['<code>AUTHENTICATION_TYPE</code>','Cómo se identifica: <code>PASSWORD</code>, <code>EXTERNAL</code>, <code>GLOBAL</code>…'],['<code>LAST_LOGIN</code>','Última vez que entró']],'sky')+
 H.h3('Crear un usuario')+
 H.code('CREATE USER usu1 IDENTIFIED BY oracle\nDEFAULT TABLESPACE users\nQUOTA 30M ON users\nACCOUNT LOCK;','SQL · ejemplo de clase')+
 H.p('El esquema de tren de la diapositiva dice qué piezas admite. Traducido:')+
 H.tbl(['Cláusula','Qué hace','Si no la pones'],[
  ['<code>IDENTIFIED BY clave</code>','Contraseña guardada en el diccionario','Tienes que elegir un modo de identificación'],
  ['<code>IDENTIFIED EXTERNALLY [AS \'…\']</code>','Lo valida un servicio externo (o el sistema operativo)','—'],
  ['<code>IDENTIFIED GLOBALLY [AS \'…\']</code>','Lo valida un directorio LDAP','—'],
  ['<code>DEFAULT TABLESPACE ts</code>','Dónde se crean sus objetos','El tablespace por defecto de la base de datos'],
  ['<code>TEMPORARY TABLESPACE ts</code>','Espacio temporal (también un grupo de tablespaces)','El temporal por defecto'],
  ['<code>QUOTA 30M ON ts</code><br><code>QUOTA UNLIMITED ON ts</code>','Cuánto puede ocupar en ese tablespace. Se puede repetir para varios','<b>Cuota 0</b>: no puede guardar datos'],
  ['<code>PROFILE perfil</code>','Límites que se le aplican','Perfil <code>DEFAULT</code>'],
  ['<code>PASSWORD EXPIRE</code>','Le obliga a cambiar la contraseña al entrar por primera vez','La contraseña vale desde el principio'],
  ['<code>ACCOUNT LOCK | UNLOCK</code>','Cuenta bloqueada o desbloqueada','<code>UNLOCK</code>']],'acc')+
 H.lab('lab-user','🧪 Generador de CREATE USER','<p>Cambia las opciones y mira la sentencia y lo que pasará cuando intente entrar.</p><div class="row"><input id="cuN" type="text" value="usu1" aria-label="Nombre de usuario"><select id="cuQ" aria-label="Cuota"><option value="">Sin cuota</option><option value="30M" selected>QUOTA 30M</option><option value="UNLIMITED">QUOTA UNLIMITED</option></select><select id="cuA" aria-label="Estado"><option value="UNLOCK">ACCOUNT UNLOCK</option><option value="LOCK" selected>ACCOUNT LOCK</option></select><label><input type="checkbox" id="cuE"> PASSWORD EXPIRE</label> <label><input type="checkbox" id="cuS"> dar CREATE SESSION</label> <label><input type="checkbox" id="cuT"> dar CREATE TABLE</label></div>'+H.term('cuOut'))+
 H.note('bad','Crear el usuario NO basta para entrar','Un usuario recién creado <b>no tiene ningún privilegio</b>. Si intenta conectarse sale <code>ORA-01045</code> (le falta <code>CREATE SESSION</code>). Hay que darle permiso: <code>GRANT CREATE SESSION TO usu1;</code>. En clase suele usarse <code>GRANT CONNECT, RESOURCE TO usu1;</code>, que son dos roles ya preparados.')+
 H.h3('Cuota y privilegio son cosas distintas')+
 H.p('<b>CREATE TABLE</b> te deja <b>crear</b> tablas; la <b>QUOTA</b> te da <b>sitio</b> para los datos. Con el permiso pero sin cuota pasa algo curioso: la tabla se crea, porque vacía no ocupa, pero el primer <code>INSERT</code> falla con <code>ORA-01950</code>. Es como tener permiso para aparcar en un garaje donde no te han dado plaza.')+
 H.posts([['','Mayúsculas','Al consultar el diccionario, los nombres van en mayúsculas: <code>WHERE username=\'USU1\'</code>.'],['orange','ORA-28000','«The account is locked»: se creó con <code>ACCOUNT LOCK</code> o se ha bloqueado por fallar la contraseña.'],['green','Ver cuotas','<code>SELECT * FROM dba_ts_quotas;</code> En <code>MAX_BYTES</code>, <b>-1</b> significa ilimitado.']])},

/* 5 */{id:'t-modif',title:'Modificar y borrar usuarios',short:'Modificar y borrar',sub:'ALTER USER para casi todo y DROP USER con cuidado.',c:'#6a48d6',html:
 H.p('Para cambiar algo de un usuario que ya existe se usa <code>ALTER USER</code>. Admite <b>las mismas cláusulas</b> que <code>CREATE USER</code>; solo escribes las que quieras cambiar y el resto se queda igual.')+
 H.code('ALTER USER usu1 IDENTIFIED BY oracle;\nALTER USER usu1 QUOTA UNLIMITED ON users;','SQL · ejemplos de clase')+
 H.tbl(['Quiero…','Sentencia'],[
  ['Cambiar la contraseña','<code>ALTER USER usu1 IDENTIFIED BY nueva;</code>'],
  ['Cambiar <b>mi propia</b> contraseña indicando la vieja','<code>ALTER USER usu1 IDENTIFIED BY nueva REPLACE vieja;</code>'],
  ['Desbloquear la cuenta','<code>ALTER USER usu1 ACCOUNT UNLOCK;</code>'],
  ['Bloquearla','<code>ALTER USER usu1 ACCOUNT LOCK;</code>'],
  ['Obligar a cambiar la contraseña','<code>ALTER USER usu1 PASSWORD EXPIRE;</code>'],
  ['Cambiar la cuota','<code>ALTER USER usu1 QUOTA 50M ON users;</code>'],
  ['Cambiar el perfil','<code>ALTER USER usu1 PROFILE lectura;</code>'],
  ['Elegir qué roles se activan al entrar','<code>ALTER USER usu1 DEFAULT ROLE rol1;</code><br><code>… DEFAULT ROLE ALL EXCEPT rol2;</code><br><code>… DEFAULT ROLE NONE;</code>']],'violet')+
 H.p('La cláusula <code>DEFAULT ROLE</code> es la <b>única novedad importante</b> frente a <code>CREATE USER</code>: tiene sentido que solo esté aquí, porque al crear un usuario todavía no tiene ningún rol.')+
 H.h3('Borrar un usuario')+
 H.vs('Tiene objetos y no pones CASCADE','DROP USER usu1;','Solo vale si el usuario está <b>vacío</b>. Si tiene tablas, Oracle se niega (<code>ORA-01922</code>).','Tiene objetos','DROP USER usu1 CASCADE;','Borra el usuario <b>y todo su esquema</b>: tablas, vistas, índices, datos…')+
 H.dia(H.marker('d5')+B(20,50,150,74,'violet',['USU1','DROP USER'])+B(260,14,210,60,'acc',['¿Está vacío? → se borra','DROP USER usu1;'])+B(260,104,210,60,'rose',['¿Tiene tablas?','hace falta CASCADE'],{p:1})+B(560,104,180,60,'rose',['Se borra TODO','usuario + tablas + datos'])+
  L('M174 74H214V44H254',{m:'d5'})+L('M174 98H214V134H254',{m:'d5'})+L('M474 134H554',{m:'d5'}),
  'CASCADE significa «y todo lo que cuelgue de él».','0 0 760 180','Borrado de un usuario con y sin objetos')+
 H.note('bad','No hay papelera','<code>DROP USER … CASCADE</code> es DDL: hace <b>commit</b> automático y no se deshace con <code>ROLLBACK</code>. En un trabajo real, lo prudente es <b>bloquear la cuenta</b> (<code>ACCOUNT LOCK</code>) y borrarla cuando sea seguro que nadie la necesita. Tampoco se puede borrar un usuario que esté <b>conectado</b> (<code>ORA-01940</code>).')},

/* 6 */{id:'t-sistema',title:'Privilegios del sistema',short:'Privilegios del sistema',sub:'Permiso para hacer operaciones en la base de datos.',c:'#13893f',html:
 H.p('Un <b>privilegio</b> es la <b>capacidad de un usuario, dentro de la base de datos, de realizar determinadas operaciones o acceder a determinados objetos de otros usuarios</b>. A cada usuario se le asigna una serie de privilegios. Hay <b>dos tipos</b>, y distinguirlos es la mitad del tema:')+
 H.cards([['⚙️','Del sistema','Permiten realizar <b>operaciones en la BBDD</b>: conectarse, crear tablas, crear usuarios… Los da normalmente el <b>administrador</b>.','acc','ACCIONES'],['📄','Sobre objetos','Permiten consultar y cambiar <b>LOS DATOS</b> de objetos de <b>OTROS USUARIOS</b>. Los da normalmente el <b>dueño</b> del objeto.','sky','DATOS']])+
 H.p('<b>Truco para no fallar:</b> mira si la frase lleva <b>ON</b>. <code>GRANT CREATE TABLE TO usu1</code> no habla de ninguna tabla en concreto → <b>sistema</b>. <code>GRANT SELECT <b>ON emp</b> TO usu1</code> → <b>objeto</b>.')+
 H.h3('Conceder: GRANT')+
 H.code('GRANT permiso1 [, permiso2, …]\nTO {USUARIO | ROL} [, {USUARIO | ROL} …]\n[WITH ADMIN OPTION];','Sintaxis')+
 H.tbl(['Privilegio','Permite'],[['<code>CREATE SESSION</code>','Conectarse'],['<code>CREATE TABLE</code>','Crear tablas en su esquema'],['<code>CREATE VIEW</code> · <code>CREATE SEQUENCE</code> · <code>CREATE PROCEDURE</code>','Crear vistas, secuencias y procedimientos'],['<code>CREATE SYNONYM</code> · <code>CREATE PUBLIC SYNONYM</code>','Crear sinónimos privados y públicos'],['<code>CREATE USER</code> · <code>ALTER USER</code> · <code>DROP USER</code>','Gestionar usuarios'],['<code>CREATE ROLE</code> · <code>DROP ANY ROLE</code>','Crear roles y borrar cualquier rol'],['<code>CREATE PROFILE</code>','Crear perfiles'],['<code>SELECT ANY TABLE</code>','Consultar las tablas de <b>cualquier</b> usuario']],'acc')+
 H.note('warn','La palabra ANY es dinamita','Un privilegio con <code>ANY</code> vale para los objetos de <b>cualquier esquema</b>, no solo el propio. <code>DROP ANY TABLE</code> deja borrar las tablas de todo el mundo. Se da con cuentagotas.')+
 H.p('<code>WITH ADMIN OPTION</code> añade un extra: quien recibe el permiso puede <b>dárselo a otros</b> (y quitárselo).')+
 H.code('GRANT CREATE SESSION, CREATE TABLE TO usu1;\nGRANT CREATE TABLE TO usu1 WITH ADMIN OPTION;','SQL')+
 H.h3('Quitar: REVOKE')+
 H.code('REVOKE privilegio1 [, privilegio2 [, …]] FROM usuario;','Sintaxis')+
 H.note('info','Lo importante: ADMIN OPTION no arrastra','Si SYSTEM se lo da a USU1 <code>WITH ADMIN OPTION</code>, USU1 se lo da a USU2 y luego SYSTEM se lo quita a USU1… <b>USU2 lo conserva</b>. En los privilegios del sistema <b>no hay efecto cascada</b>. Luego verás que con los objetos pasa justo lo contrario.')+
 H.h3('Vistas con información')+
 H.tbl(['Vista','Qué enseña'],[['<code>DBA_SYS_PRIVS</code>','Privilegios del sistema otorgados a <b>los usuarios</b> (y roles)'],['<code>USER_SYS_PRIVS</code>','Privilegios del sistema otorgados al <b>usuario actual</b>']],'sky')+
 OJO('La diapositiva consulta <code>dba_sys_privs where <b>username</b>=…</code>. Esa vista no tiene columna <code>USERNAME</code>: se llama <code>GRANTEE</code> («el que recibe»). Con la versión de la diapositiva sale <code>ORA-00904: "USERNAME": invalid identifier</code>. En <code>USER_SYS_PRIVS</code> sí existe <code>USERNAME</code>, de ahí el lío.')+
 H.code("SELECT * FROM dba_sys_privs WHERE grantee='USU1';\nSELECT * FROM user_sys_privs;",'SQL · versión que funciona')+
 H.out('GRANTEE  PRIVILEGE         ADM COM INH\n-------- ----------------- --- --- ---\nUSU1     CREATE SESSION    NO  NO  NO')+
 H.p('La columna <code>ADM</code> (<code>ADMIN_OPTION</code>) dice <code>YES</code> si lo recibió <code>WITH ADMIN OPTION</code>.')},

/* 7 */{id:'t-objetos',title:'Privilegios sobre objetos',short:'Privilegios sobre objetos',sub:'Dejar que otros usen los datos de tus tablas.',c:'#1a6fd6',html:
 H.p('Los privilegios sobre objetos permiten <b>acceder y realizar cambios y consultas en LOS DATOS de los objetos de OTROS USUARIOS</b>. Por ejemplo, consultar las tablas de SCOTT desde USU1. Sobre <b>tus propios</b> objetos no necesitas nada: eres el dueño y ya los tienes todos.')+
 H.h3('Qué privilegio vale para cada objeto')+
 H.tbl(['Privilegio','Tabla','Vista','Secuencia','Procedimiento','Para qué'],[
  ['<code>ALTER</code>','✅','','✅','','Cambiar su definición'],['<code>DELETE</code>','✅','✅','','','Borrar filas'],['<code>EXECUTE</code>','','','','✅','Ejecutarlo'],['<code>INDEX</code>','✅','','','','Crear índices sobre la tabla'],['<code>INSERT</code>','✅','✅','','','Insertar filas'],['<code>REFERENCES</code>','✅','','','','Crear claves ajenas que apunten a ella'],['<code>SELECT</code>','✅','✅','✅','','Consultar (en la secuencia, <code>NEXTVAL</code> y <code>CURRVAL</code>)'],['<code>UPDATE</code>','✅','✅','','','Modificar filas']],'sky')+
 H.p('<b>Cómo recordarla:</b> la <b>tabla</b> los admite todos menos <code>EXECUTE</code>; la <b>vista</b>, solo los cuatro de datos (SELECT, INSERT, UPDATE, DELETE); la <b>secuencia</b>, <code>ALTER</code> y <code>SELECT</code>; el <b>procedimiento</b>, solo <code>EXECUTE</code>.')+
 H.h3('Conceder: GRANT … ON … TO')+
 H.code('GRANT {priv_objeto [, priv_objeto] … | ALL [PRIVILEGES]}\n      [(COLUMNA [, COLUMNA] …)]\nON [USUARIO.]OBJETO\nTO {USUARIO | ROL | PUBLIC} [, {USUARIO | ROL | PUBLIC} …]\n[WITH GRANT OPTION];','Sintaxis')+
 H.tbl(['Pieza','Significado'],[['<code>ALL [PRIVILEGES]</code>','Todos los privilegios de ese objeto'],['<code>(COLUMNA, …)</code>','Solo para esas columnas. Vale con <code>INSERT</code>, <code>UPDATE</code> y <code>REFERENCES</code>, <b>no con SELECT</b>'],['<code>ON USUARIO.OBJETO</code>','Sobre qué objeto. Si es tuyo, sobra el usuario'],['<code>PUBLIC</code>','<b>Todos</b> los usuarios, presentes y futuros'],['<code>WITH GRANT OPTION</code>','Quien lo recibe puede <b>pasárselo a otros</b>. No se puede dar a un rol (<code>ORA-01926</code>)']],'acc')+
 H.h3('Los cuatro ejemplos de clase')+
 H.p('<b>Ejemplo 1.</b> SCOTT deja a USU1 consultar e insertar en EMP:')+
 H.code("-- Como SCOTT\nGRANT SELECT, INSERT ON emp TO usu1;\n-- Como USU1: hay que poner el dueño delante\nSELECT * FROM scott.emp;\nINSERT INTO scott.emp (empno, ename, deptno) VALUES (9000, 'PEPE', 10);\nDELETE FROM scott.emp WHERE empno=9000;   -- ✗ no te deja: falta DELETE",'SQL')+
 H.p('<b>Ejemplo 2.</b> Todos los permisos sobre DEPT para todo el mundo:')+
 H.code('GRANT ALL ON dept TO PUBLIC;\n-- Como USU1\nDELETE FROM scott.dept WHERE deptno=40;   -- ✓ ahora sí','SQL')+
 H.note('info','«Tengo permiso y aun así no me deja borrar»','Si intentas borrar el departamento 10, 20 o 30 (o todos) sale <code>ORA-02292</code>. <b>No es un problema de permisos</b>: hay empleados en esos departamentos y la clave ajena de EMP lo impide. Prueba con el 40, que está vacío, y haz <code>ROLLBACK</code> después.')+
 H.p('<b>Ejemplo 3.</b> Permiso para modificar <b>solo una columna</b>:')+
 H.code("GRANT UPDATE (ename) ON emp TO usu1;\n-- Como USU1\nUPDATE scott.emp SET ename='MiNombre' WHERE empno=9000;  -- ✓\nUPDATE scott.emp SET job='CLERK' WHERE empno=9000;       -- ✗ JOB no está permitido",'SQL')+
 H.p('<b>Ejemplo 4.</b> Un permiso que se puede <b>transmitir</b>:')+
 H.code('-- Como SCOTT\nGRANT SELECT ON dept TO usu1 WITH GRANT OPTION;\n-- Como USU1\nGRANT SELECT ON scott.dept TO usu2;\n-- Como USU2\nSELECT * FROM scott.dept;','SQL')+
 OJO('En el ejemplo 4 el enunciado dice «permiso de <b>insertar</b>», pero la solución de la diapositiva concede <b>SELECT</b>. El mecanismo es el mismo. Y en el ejemplo 3, el texto va entre comillas: <code>ename=\'MiNombre\'</code>.')+
 H.lab('lab-priv','🧪 ¿Le deja o no le deja?','<p>Marca lo que SCOTT concede a USU1 sobre <code>EMP</code> y elige qué sentencia lanza USU1.</p><div class="row" id="pvG"></div><div class="row"><select id="pvS" aria-label="Sentencia que lanza USU1"></select></div>'+H.term('pvOut'))+
 H.note('warn','DELETE y UPDATE con WHERE también piden SELECT','Para ejecutar <code>DELETE … WHERE deptno=40</code>, Oracle tiene que <b>leer</b> la columna del WHERE. En las versiones actuales (parámetro <code>sql92_security=TRUE</code>) hace falta además el permiso <code>SELECT</code>; si no, sale «missing SELECT privilege». Tiene lógica: sin eso podrías adivinar datos probando condiciones.')+
 H.note('info','Dos mensajes para lo mismo','Sin <b>ningún</b> permiso sobre la tabla, Oracle responde <code>ORA-00942: table or view does not exist</code>: ni siquiera te confirma que existe. Si tienes <b>algún</b> permiso pero no el necesario, en el Oracle de clase sale <code>ORA-41900: missing … privilege</code>; en versiones anteriores, <code>ORA-01031: insufficient privileges</code>.')},

/* 8 */{id:'t-revocar',title:'Revocar permisos y ver quién tiene qué',short:'Revocar y vistas',sub:'REVOKE, el efecto cascada y las vistas de privilegios.',c:'#d93b55',html:
 H.code('REVOKE {priv_objeto [, priv_objeto] … | ALL [PRIVILEGES]}\nON [USUARIO.]OBJETO\nFROM {USUARIO | ROL | PUBLIC} [, {USUARIO | ROL | PUBLIC} …];','Sintaxis')+
 H.p('<b>Ejemplo 1.</b> Quitar a todo el mundo los permisos sobre DEPT. Si después USU1 intenta borrar, ya no puede:')+
 H.code('REVOKE ALL ON dept FROM PUBLIC;','SQL')+
 H.p('<b>Ejemplo 2.</b> Quitar el permiso de modificar ENAME. Aquí está la trampa del tema:')+
 H.vs('Por columna: no existe','REVOKE UPDATE (ename) ON emp FROM usu1;','<code>ORA-01750</code>: UPDATE solo se puede revocar de la tabla entera.','De toda la tabla','REVOKE UPDATE ON emp FROM usu1;','El <b>GRANT</b> puede ser por columna; el <b>REVOKE</b>, nunca.')+
 H.p('Si habías dado UPDATE sobre dos columnas y quieres quitar una, tienes que revocarlo entero y volver a conceder la que quieras mantener.')+
 H.p('<b>Ejemplo 3.</b> Quitar un permiso que se dio <code>WITH GRANT OPTION</code>. Pregunta de clase: <b>¿puede USU2 seguir accediendo?</b>')+
 H.code('REVOKE SELECT ON dept FROM usu1;','SQL')+
 H.note('bad','Respuesta: no. Cae en cascada','Al quitárselo a USU1, se le quita también a <b>USU2</b>, porque su permiso colgaba del de USU1. Comprobado: a USU2 le sale <code>ORA-00942</code>.')+
 H.lab('lab-casc','🧪 ¿Hay efecto cascada?','<p>A da un permiso a B, B se lo pasa a C. Después A se lo quita a B. ¿Qué le queda a C?</p>'+H.seg('caSeg',[['obj','Objeto · WITH GRANT OPTION'],['sys','Sistema · WITH ADMIN OPTION']])+' <button class="btn sm pri" type="button" id="caBtn">Siguiente paso</button><div class="tf" id="caBox" style="margin-top:12px"></div>'+H.term('caOut'))+
 H.tbl(['','<code>WITH GRANT OPTION</code>','<code>WITH ADMIN OPTION</code>'],[['Se usa con','Privilegios sobre <b>objetos</b>','Privilegios del <b>sistema</b> (y roles)'],['Permite','Pasar el permiso a otros','Pasar el permiso a otros'],['Al revocar al intermediario','<b>Cae en cascada</b>','<b>No</b> hay cascada'],['¿Quién puede revocar?','Quien lo concedió (si no: <code>ORA-01927</code>)','Cualquiera con ADMIN OPTION']],'rose')+
 H.h3('Vistas con información de los privilegios')+
 H.tbl(['Vista','Qué enseña'],[['<code>SESSION_PRIVS</code>','Privilegios (del sistema) del <b>usuario activo</b> en esta sesión, incluidos los que le llegan por roles'],['<code>USER_TAB_PRIVS</code>','Concesiones sobre <b>objetos</b> que son propiedad del usuario, o que ha dado o recibido'],['<code>USER_COL_PRIVS</code>','Lo mismo, pero de permisos sobre <b>columnas</b>']],'violet')+
 H.code('SELECT * FROM session_privs;\n\nSELECT owner, table_name, grantor, grantee, privilege, grantable\nFROM user_tab_privs;\n\nSELECT owner, table_name, column_name, grantor, grantee, privilege, grantable\nFROM user_col_privs;','SQL')+
 H.out('OWNER    TABLE_NAME GRANTOR  GRANTEE  PRIVILEGE  GRANTABLE\n-------- ---------- -------- -------- ---------- ---------\nSCOTT    EMP        SCOTT    USU1     INSERT     NO\nSCOTT    EMP        SCOTT    USU1     SELECT     NO\nSCOTT    DEPT       SCOTT    USU1     SELECT     YES\nSCOTT    DEPT       USU1     USU2     SELECT     NO')+
 H.tbl(['Columna','Significado'],[['<code>OWNER</code>','<b>Propietario</b> de la tabla'],['<code>TABLE_NAME</code>','Nombre de la tabla'],['<code>COLUMN_NAME</code>','Nombre de la columna (solo en <code>USER_COL_PRIVS</code>)'],['<code>GRANTOR</code>','Usuario que <b>da</b> el permiso'],['<code>GRANTEE</code>','Usuario que <b>recibe</b> el permiso'],['<code>PRIVILEGE</code>','Permiso concedido'],['<code>GRANTABLE</code>','Si puede <b>transmitir</b> el permiso recibido (<code>YES</code> = tiene <code>WITH GRANT OPTION</code>)']],'sky')+
 H.p('Lee la última fila de la salida: el dueño es SCOTT, pero el <code>GRANTOR</code> es USU1. Esa es la «huella» de una transmisión, y por eso Oracle sabe qué tiene que borrar en cascada.')+
 H.posts([['','Grant<b>or</b> / grant<b>ee</b>','Como <i>employer</i> y <i>employee</i>: el <b>-or</b> da y el <b>-ee</b> recibe.'],['green','Para el examen','«El revoke no se puede hacer de un campo, hay que hacerlo de toda la tabla». Frase literal de la diapositiva.']])},

/* 9 */{id:'t-roles',title:'Roles',short:'Roles',sub:'Un paquete de privilegios con nombre propio.',c:'#8b3fc9',html:
 H.p('Un <b>rol</b> es la <b>agrupación de un conjunto de privilegios</b>. En lugar de dar 10 permisos a cada uno de los 30 empleados (300 sentencias), creas un rol con los 10 permisos y se lo das a los 30.')+
 H.dia(H.marker('d9')+B(10,14,170,42,'sky',['SELECT ON emp'])+B(10,70,170,42,'sky',['INSERT ON emp'])+B(10,126,170,42,'sky',['CREATE SESSION'])+B(300,50,160,82,'violet',['ROL','ROLE_PERMISOS'],{p:1,s:15})+B(580,14,160,42,'acc',['USU1'])+B(580,70,160,42,'acc',['USU2'])+B(580,126,160,42,'acc',['USU3'])+
  L('M184 35H240V74H294',{m:'d9'})+L('M184 91H294',{m:'d9'})+L('M184 147H240V108H294',{m:'d9'})+L('M464 74H520V35H574',{m:'d9'})+L('M464 91H574',{m:'d9'})+L('M464 108H520V147H574',{m:'d9'}),
  'Los privilegios se dan al rol y el rol a los usuarios. Si mañana cambia un permiso, lo tocas una sola vez.','0 0 760 182','Un rol agrupa privilegios para varios usuarios')+
 H.tbl(['Paso','Sentencia','Permiso necesario'],[['1. Crear','<code>CREATE ROLE nombre_rol;</code>','<code>CREATE ROLE</code>'],['2. Meterle privilegios','<code>GRANT privilegio [ON objeto] TO nombre_rol;</code>','Ser dueño del objeto o poder conceder el privilegio'],['3. Asignarlo','<code>GRANT nombre_rol TO {usuario | rol | PUBLIC};</code>','Haber creado el rol o tenerlo con ADMIN OPTION'],['4. Revocarlo','<code>REVOKE nombre_rol FROM {usuario | rol | PUBLIC};</code>','Igual que el anterior'],['5. Borrarlo','<code>DROP ROLE nombre_rol;</code>','<code>DROP ANY ROLE</code>']],'violet')+
 H.p('Fíjate en que un rol se puede dar <b>a otro rol</b>: así se construyen jerarquías (EMPLEADO → JEFE → DIRECTOR). Al <b>borrar</b> un rol, todos los que lo tenían pierden de golpe esos permisos.')+
 H.h3('Vistas de roles')+
 H.tbl(['Vista','Qué enseña'],[['<code>ROLE_TAB_PRIVS</code>','Privilegios sobre <b>tablas</b> aplicados a roles'],['<code>ROLE_ROLE_PRIVS</code>','Roles asignados a <b>otros roles</b>'],['<code>USER_ROLE_PRIVS</code>','Roles asignados al <b>usuario</b>']],'sky')+
 H.h3('El ejercicio de clase, resuelto')+
 H.p('<i>Crea el rol ROLE_PERMISOS y concédele insertar en EMP y borrar datos de DEPT. Crea USU2, dale el rol y comprueba que puede hacerlo.</i>')+
 H.code("-- Como SYSTEM\nCREATE ROLE role_permisos;\nGRANT INSERT ON scott.emp TO role_permisos;\nGRANT DELETE ON scott.dept TO role_permisos;\nGRANT SELECT ON scott.dept TO role_permisos;   -- para poder usar WHERE (ver nota)\nCREATE USER usu2 IDENTIFIED BY oracle;\nGRANT CREATE SESSION TO usu2;\nGRANT role_permisos TO usu2;\n\n-- Como USU2\nINSERT INTO scott.emp (empno, ename, deptno) VALUES (9001, 'ANA', 20);\nDELETE FROM scott.dept WHERE deptno=40;\nSELECT granted_role FROM user_role_privs;\nROLLBACK;",'SQL')+
 OJO('Si das <b>solo</b> lo que pide el enunciado (INSERT en EMP y DELETE en DEPT), el <code>INSERT</code> funciona pero <code>DELETE FROM scott.dept WHERE deptno=40</code> falla con «missing SELECT privilege», por lo que viste en el bloque de objetos. Y sin <code>WHERE</code> choca con la clave ajena. Por eso la solución añade el <code>SELECT</code>.')+
 H.h3('Roles que ya vienen hechos')+
 H.cards([['🔌','CONNECT','Lo mínimo para conectarse: incluye <code>CREATE SESSION</code>.','sky'],['🧰','RESOURCE','Para desarrollar: crear tablas, secuencias, procedimientos, triggers…','acc'],['👑','DBA','Casi todos los privilegios del sistema. Solo para administradores.','rose']])+
 H.note('tip','«Le he dado el rol y no le funciona»','Los roles se activan <b>al iniciar sesión</b>. Si el usuario ya estaba conectado, tiene que <b>volver a conectarse</b> (o usar <code>SET ROLE</code>). Los privilegios dados directamente, en cambio, se notan al momento.')},

/* 10 */{id:'t-perfiles',title:'Perfiles: qué se puede limitar',short:'Perfiles: parámetros',sub:'Límites de contraseña y de consumo de recursos.',c:'#c2410c',html:
 H.p('Los <b>perfiles</b> permiten <b>limitar los recursos</b> que los usuarios usan de la base de datos. Por defecto, a los usuarios nuevos se les asigna el perfil <code>DEFAULT</code>, que da <b>recursos ilimitados</b>.')+
 H.p('<b>En cristiano:</b> los privilegios dicen <b>qué</b> puedes hacer; el perfil dice <b>cuánto</b>. Es la tarifa del móvil: puedes llamar (privilegio), pero con 100 minutos (perfil).')+
 H.h3('Activar los límites')+
 H.p('Para que se apliquen los límites de recursos tiene que estar activa la variable del sistema <code>RESOURCE_LIMIT</code>:')+
 H.code('SHOW PARAMETER resource_limit\nALTER SYSTEM SET RESOURCE_LIMIT=TRUE;','SQL · como administrador')+
 OJO('La diapositiva dice que <code>RESOURCE_LIMIT</code> está por defecto a <b>FALSE</b>. Era así en versiones antiguas; en el Oracle Free de clase ya viene a <b>TRUE</b>. Además, esa variable solo afecta a los límites <b>de recursos</b>: los de <b>contraseña</b> se aplican siempre. Y el perfil DEFAULT es ilimitado en recursos, pero <b>sí</b> limita las contraseñas (10 intentos, 180 días…).','por defecto <b>FALSE</b>, como dicen los apuntes.')+
 H.h3('Parámetros de contraseña')+
 H.tbl(['Variable','Significado','Defecto'],[
  ['<code>FAILED_LOGIN_ATTEMPTS</code>','Número <b>consecutivo</b> de errores de contraseña antes de bloquear la cuenta','<b>10</b>'],
  ['<code>PASSWORD_LOCK_TIME</code>','<b>Días</b> que permanece bloqueada la cuenta si se supera el límite de intentos','<b>1</b>'],
  ['<code>PASSWORD_LIFE_TIME</code>','<b>Días</b> de vigencia de una contraseña','<b>180</b>'],
  ['<code>PASSWORD_GRACE_TIME</code>','Días extra <b>de gracia</b> tras consumir su tiempo de vida','<b>7</b>'],
  ['<code>PASSWORD_REUSE_TIME</code>','Días relacionados con volver a usar una contraseña antigua','ilimitado'],
  ['<code>PASSWORD_VERIFY_FUNCTION</code>','<b>Función</b> que se invoca al cambiar la contraseña para comprobar que cumple las reglas de complejidad','ninguna']],'amber')+
 H.note('info','PASSWORD_REUSE_TIME, bien explicado','Los apuntes dicen «número de días que una contraseña puede ser reutilizada». En realidad son los días que <b>tienen que pasar antes de poder repetir</b> una contraseña antigua, y trabaja en pareja con <code>PASSWORD_REUSE_MAX</code> (cuántos cambios tiene que haber en medio).')+
 H.flow([['Día 0','cambias la|contraseña','acc'],['Día 180','LIFE_TIME:|caduca','amber',true],['Días 181-187','GRACE_TIME:|entras con aviso','rose'],['Después','obligado a|cambiarla','violet']],'La vida de una contraseña con los valores por defecto. El periodo de gracia empieza cuando el usuario entra por primera vez tras caducar.')+
 H.h3('Parámetros de uso de recursos')+
 H.tbl(['Variable','Significado','Unidad'],[
  ['<code>SESSIONS_PER_USER</code>','Conexiones <b>concurrentes</b> de un usuario','sesiones'],
  ['<code>CPU_PER_SESSION</code>','Tiempo de CPU que puede usar la sesión antes de ser echada del sistema','<b>centésimas de segundo</b>'],
  ['<code>CPU_PER_CALL</code>','Como la anterior, pero para cada proceso (cada llamada)','centésimas de segundo'],
  ['<code>PRIVATE_SGA</code>','Memoria de la SGA que puede consumir cada sesión en <b>servidor compartido</b>','KB'],
  ['<code>CONNECT_TIME</code>','Duración máxima de una sesión','<b>minutos</b>'],
  ['<code>IDLE_TIME</code>','Inactividad máxima de una sesión','<b>minutos</b>'],
  ['<code>LOGICAL_READS_PER_SESSION</code>','Bloques leídos como máximo en una sesión','bloques'],
  ['<code>LOGICAL_READS_PER_CALL</code>','Bloques leídos como máximo por un proceso','bloques'],
  ['<code>COMPOSITE_LIMIT</code>','Máximo de recursos consumidos por una sesión: media ponderada de varios parámetros anteriores','unidades']],'sky')+
 H.posts([['','SESSION vs CALL','<b>SESSION</b> = el total desde que entras. <b>CALL</b> = cada orden por separado.'],['blue','Unidades','Contraseñas en <b>días</b>, tiempos de sesión en <b>minutos</b> y CPU en <b>centésimas</b> de segundo. Es la trampa típica.'],['pink','CONNECT vs IDLE','<code>CONNECT_TIME</code> te echa aunque trabajes; <code>IDLE_TIME</code>, solo si estás parado.']])},

/* 11 */{id:'t-perfiles2',title:'Crear, cambiar, borrar y asignar perfiles',short:'Gestionar perfiles',sub:'CREATE, ALTER y DROP PROFILE, y el ejercicio del perfil «lectura».',c:'#13893f',html:
 H.p('Para crear perfiles necesitas el permiso <code>CREATE PROFILE</code>.')+
 H.code('CREATE PROFILE nombre_perfil LIMIT parámetro1 valor1 [parámetro2 valor2 […]];\nALTER  PROFILE nombre_perfil LIMIT parámetro1 valor1 [parámetro2 valor2 […]];\nDROP   PROFILE nombre_perfil [CASCADE];\nALTER  USER nombre_usuario PROFILE nombre_perfil;','Sintaxis')+
 H.p('Como <b>valor</b> puedes poner un número, <code>DEFAULT</code> (el valor que tenga el perfil DEFAULT) o <code>UNLIMITED</code> (sin límite). Los parámetros que no nombres quedan en <code>DEFAULT</code>.')+
 H.code('CREATE PROFILE becario LIMIT\n  SESSIONS_PER_USER     2\n  IDLE_TIME             15\n  CONNECT_TIME          UNLIMITED\n  FAILED_LOGIN_ATTEMPTS 3\n  PASSWORD_LIFE_TIME    90;','SQL')+
 H.cards([['👤','Un usuario, un perfil','Un usuario <b>solo puede tener un perfil</b>. Al asignar otro, se sustituye el anterior. (Roles, en cambio, puede tener muchos.)','acc'],['🧨','DROP … CASCADE','Si el perfil está asignado a alguien hay que poner <code>CASCADE</code>. Esos usuarios <b>no se borran</b>: vuelven al perfil <code>DEFAULT</code>.','rose']])+
 H.h3('El ejercicio de clase: perfil «lectura»')+
 H.p('<i>Número de sesiones: 1. Bloqueo de la contraseña después de 2 intentos. Asígnalo a SCOTT, abre dos SQL*Plus y después falla la contraseña. ¿Qué ocurre?</i>')+
 H.code('-- Como SYSTEM, en la PDB\nALTER SYSTEM SET RESOURCE_LIMIT=TRUE;\nCREATE PROFILE lectura LIMIT SESSIONS_PER_USER 1 FAILED_LOGIN_ATTEMPTS 2;\nALTER USER scott PROFILE lectura;','SQL')+
 H.tbl(['Prueba','Qué ocurre'],[['Primer SQL*Plus con SCOTT','Entra'],['<b>Segundo</b> SQL*Plus a la vez','<code>ORA-02391: exceeded simultaneous SESSIONS_PER_USER limit</code>'],['Contraseña mal, 1.ª y 2.ª vez','<code>ORA-01017: invalid credential…</code> (no avisa de que se ha bloqueado)'],['Tercera vez, ¡aunque ahora la pongas bien!','<code>ORA-28000: The account is locked</code>'],['Estado en <code>DBA_USERS</code>','<code>LOCKED(TIMED)</code>: se desbloquea sola al pasar <code>PASSWORD_LOCK_TIME</code> (1 día)']],'amber')+
 H.code("SELECT username, account_status, lock_date FROM dba_users WHERE username='SCOTT';\nALTER USER scott ACCOUNT UNLOCK;","SQL · comprobar y arreglar")+
 H.lab('lab-perf','🧪 Simulador del perfil «lectura»','<p>Haz de SCOTT: abre sesiones y equivócate con la contraseña. Puedes cambiar los límites del perfil.</p><div class="row"><label>SESSIONS_PER_USER <input type="number" id="pfS" min="1" max="5" value="1" style="width:70px"></label> <label>FAILED_LOGIN_ATTEMPTS <input type="number" id="pfF" min="1" max="10" value="2" style="width:70px"></label></div><div class="row"><button class="btn sm pri" type="button" data-pf="ok">Entrar (clave buena)</button> <button class="btn sm" type="button" data-pf="bad">Entrar (clave mala)</button> <button class="btn sm" type="button" data-pf="exit">Cerrar una sesión</button> <button class="btn sm" type="button" data-pf="unlock">DBA: ACCOUNT UNLOCK</button> <button class="btn sm" type="button" data-pf="reset">Reiniciar</button></div>'+H.term('pfOut'))+
 H.code("SELECT resource_name, resource_type, limit\nFROM dba_profiles WHERE profile='LECTURA';",'SQL · ver un perfil')+
 H.note('warn','En la raíz del contenedor no','Si creas el perfil desde <code>sqlplus / as sysdba</code> sin cambiar a la PDB sale <code>ORA-65140: invalid common profile name</code>. Haz antes <code>ALTER SESSION SET CONTAINER=freepdb1;</code>.')},

/* 12 */{id:'t-sinonimos',title:'Sinónimos',short:'Sinónimos',sub:'Un acceso directo a la tabla de otro usuario.',c:'#0e7bbd',html:
 H.p('Para acceder a la tabla de otro usuario hay que teclear <code>USUARIO.NOMBRE_TABLA</code>, por ejemplo <code>JUAN.EMPLE</code>. Un <b>sinónimo</b> es una especie de <b>«acceso directo»</b> a esa tabla: creas <code>EMPLE_DE_JUAN</code>, que apunta a <code>JUAN.EMPLE</code>, y ya no tienes que acordarte del dueño.')+
 H.p('<b>Igual que un acceso directo de Windows:</b> no es una copia (los datos son los originales), si borras el acceso directo el fichero sigue ahí, y <b>tener el acceso directo no te da permiso</b> para abrir el fichero.')+
 H.dia(H.marker('d12')+B(14,50,130,70,'sky',['SCOTT2','SELECT * FROM…'])+B(212,50,170,70,'acc',['ACCESO_A_DEPT','el sinónimo'],{p:1})+B(450,50,130,70,'amber',['¿Permiso?','SELECT sobre DEPT'])+B(644,50,104,70,'violet',['SCOTT.DEPT','la tabla'])+L('M148 85H206',{m:'d12'})+L('M386 85H444',{m:'d12'})+L('M584 85H638',{m:'d12'}),
  'El sinónimo solo traduce el nombre. El permiso se comprueba después, sobre la tabla real.','0 0 760 150','El sinónimo traduce el nombre y luego se comprueba el permiso')+
 H.h3('Privado o público')+
 H.tbl(['','Privado','Público'],[['¿Quién lo puede usar?','Su dueño (otros, poniendo el dueño delante)','<b>Todos</b> los usuarios'],['Permiso para crearlo','<code>CREATE SYNONYM</code>','<code>CREATE PUBLIC SYNONYM</code>'],['Permiso para borrarlo','Es tuyo: ninguno más','<code>DROP PUBLIC SYNONYM</code>'],['Propietario en <code>DBA_SYNONYMS</code>','El usuario que lo tiene','<code>PUBLIC</code>']],'sky')+
 H.code('CREATE [PUBLIC] SYNONYM nombre_sinónimo\n   FOR [usuario.]nombre_tabla;\n\nDROP [PUBLIC] SYNONYM [usuario.]nombre_sinónimo;','Sintaxis')+
 H.note('info','Detalle al borrar','Si el sinónimo es público, se escribe <b>sin</b> usuario delante: <code>DROP PUBLIC SYNONYM nombre;</code>.')+
 H.h3('Los pasos para que funcione')+
 H.p('La pregunta de clase «¿qué pasos tenemos que seguir para acceder a la tabla de otro usuario utilizando un sinónimo?» se contesta así. El orden de los pasos 2 y 3 da igual, pero hacen falta <b>los dos</b>:')+
 H.code('-- 1. El administrador deja crear sinónimos a SCOTT2\nGRANT CREATE SYNONYM TO scott2;\n-- 2. SCOTT2 crea el sinónimo\nCREATE SYNONYM acceso_a_dept FOR scott.dept;\n-- 3. SCOTT (el dueño) da permiso sobre la TABLA\nGRANT SELECT ON dept TO scott2;\n-- 4. SCOTT2 lo usa\nSELECT * FROM acceso_a_dept;','SQL')+
 H.lab('lab-sin','🧪 ¿Funciona el sinónimo?','<p>Marca lo que ya se ha hecho y mira qué responde Oracle a SCOTT2.</p><div class="row"><label><input type="checkbox" id="snC" checked> existe el sinónimo</label> <label><input type="checkbox" id="snG"> tiene SELECT sobre SCOTT.DEPT</label> <label><input type="checkbox" id="snT" checked> existe la tabla</label></div>'+H.term('snOut'))+
 H.p('A través del sinónimo también se puede <b>insertar, modificar y borrar</b>, siempre que tengas <code>INSERT</code>, <code>UPDATE</code> y <code>DELETE</code> sobre la tabla real. Los cambios se hacen en la tabla de SCOTT.')+
 OJO('En el ejercicio del sinónimo público, <code>ACCESO_PUBLICO_DEPART</code> se crea sobre <b>EMP</b>, pero luego pide dar permisos sobre <b>dept</b> a PUBLIC. Con eso <b>sigue sin funcionar</b> (<code>ORA-00942</code>): el permiso tiene que ser sobre la tabla a la que apunta, <code>GRANT SELECT ON emp TO PUBLIC;</code>. El nombre «DEPART» despista a propósito o por errata.')+
 H.h3('¿Qué pasa al borrar el sinónimo?')+
 H.tbl(['Después del DROP','Resultado'],[['<code>SELECT * FROM acceso_a_dept;</code>','❌ <code>ORA-00942</code>: ese nombre ya no existe'],['<code>SELECT * FROM scott.dept;</code>','✅ Sigue funcionando: <b>la tabla y el permiso no se tocan</b>']],'rose')+
 H.h3('Consultas sobre sinónimos')+
 H.code("-- Sinónimos creados\nSELECT owner, synonym_name, table_owner, table_name\nFROM dba_synonyms\nWHERE synonym_name='ACCESO_A_DEPT';\n\n-- Solo los públicos\nSELECT owner, synonym_name, table_owner, table_name\nFROM dba_synonyms\nWHERE synonym_name='ACCESO_PUBLICO_DEPART' AND owner='PUBLIC';\n\n-- Estado del sinónimo\nSELECT object_name, status\nFROM dba_objects\nWHERE object_name='ACCESO_A_DEPT';",'SQL')+
 H.out('OWNER      SYNONYM_NAME             TABLE_OWNER TABLE_NAME\n---------- ------------------------ ----------- ----------\nSCOTT2     ACCESO_A_DEPT            SCOTT       DEPT\nPUBLIC     ACCESO_PUBLICO_DEPART    SCOTT       EMP')+
 H.note('warn','Oracle no comprueba el destino al crearlo','Puedes crear un sinónimo hacia una tabla que <b>no existe</b> y responderá «Synonym created». El error llega al usarlo: <code>ORA-00980: synonym translation is no longer valid</code>.')}
];
})();
