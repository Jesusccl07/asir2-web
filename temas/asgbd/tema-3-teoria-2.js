/* ASGBD · Tema 3 — teoría (2): generación de informes con SQL*Plus.
   Salidas obtenidas en el SQL*Plus de Oracle Database Free 26ai con las tablas de SCOTT. */
(function(){
const H=window.H,{T,B,L,OJO}=window.T3;

window.T3_SEC2=[
/* 13 */{id:'t-scripts',title:'Informes: scripts y variables de entorno',short:'Scripts y SET',sub:'Crear ficheros .sql, ejecutarlos y configurar SQL*Plus.',c:'#6a48d6',html:
 H.p('Segunda parte del tema: la <b>generación de informes</b>. Los objetivos son dos: <b>construir listados formateados</b> al gusto del usuario con sentencias de SQL*Plus y <b>usar bien las órdenes</b> con las que se obtienen.')+
 H.p('<b>Idea clave:</b> hay dos idiomas mezclados. El <code>SELECT</code> es <b>SQL</b> y lo ejecuta el <b>servidor</b>. Órdenes como <code>SET</code>, <code>COLUMN</code>, <code>TTITLE</code>, <code>BREAK</code> o <code>SPOOL</code> son de <b>SQL*Plus</b>, el programa cliente, y solo cambian <b>cómo se pinta</b> el resultado. Por eso no llevan punto y coma obligatorio y no modifican ningún dato.')+
 H.dia(H.marker('d13')+B(10,56,130,74,'sky',['LISTADO.SQL','el script'])+B(190,30,170,126,'acc',['SQL*Plus','SET · COLUMN','TTITLE · BREAK','COMPUTE'],{p:1,s:15})+B(420,56,130,74,'violet',['Oracle','SELECT …'])+B(610,56,140,74,'amber',['LISTADO.LST','informe final'])+L('M144 93H184',{m:'d13'})+L('M364 80H414',{m:'d13'})+L('M414 106H364',{m:'d13'})+L('M275 160V182H680V136',{m:'d13'})+T(480,200,'SPOOL guarda la salida ya formateada',{c:'muted'}),
  'El servidor devuelve filas sin adornos; SQL*Plus les pone títulos, columnas, cortes y totales.','0 0 760 212','Del script al informe')+
 H.h3('Crear scripts')+
 H.code('SQL> EDIT LISTADO\nSQL> EDIT C:\\SQL\\LISTADO.SQL','SQL*Plus')+
 H.p('<code>EDIT</code> abre el editor de texto. Con solo el nombre, el archivo se crea con <b>extensión .SQL</b> y, según los apuntes, se guarda en la <b>carpeta BIN</b> de Oracle (es la carpeta desde la que trabaja SQL*Plus). Con la <b>ruta completa</b> decides tú dónde va: es lo recomendable. Para usar otro editor: menú <b>Editar / Editor / Definir editor</b>.')+
 H.note('info','Si usas SQL*Plus en la terminal','Los menús «Editar/Editor» y «Opciones/Entorno» eran de la versión con ventanas, que ya no existe. En la actual, el editor se cambia con <code>DEFINE _EDITOR=notepad</code> (en Linux, por ejemplo, <code>nano</code>).')+
 H.h3('Ejecutar scripts')+
 H.code('SQL> START C:\\SQL\\LISTADO.SQL\nSQL> @ C:\\SQL\\LISTADO.SQL','SQL*Plus')+
 H.p('<code>START</code> y <code>@</code> hacen <b>lo mismo</b>: leen el fichero y ejecutan sus líneas una a una.')+
 H.h3('Variables de entorno: SET y SHOW')+
 H.p('SQL*Plus tiene una serie de «ajustes». Se cambian con <code>SET</code> (o desde el menú Opciones/Entorno) y se consultan con <code>SHOW</code>:')+
 H.code("SQL> SET HEADSEP '-'\nSQL> SHOW HEADSEP",'SQL*Plus')+
 H.tbl(['Variable','Para qué sirve','Valor inicial'],[
  ['<code>SET HEADSEP |</code>','Carácter que <b>divide</b> una cabecera de columna (o un título) en <b>varias líneas</b>','<code>|</code>'],
  ['<code>SET LINESIZE 50</code>','Máximo de <b>caracteres por línea</b>','80'],
  ['<code>SET PAGESIZE 50</code>','<b>Líneas por página</b>, incluyendo TTITLE, BTITLE, cabeceras y líneas en blanco','14 (en papel, normalmente 66)'],
  ['<code>SET NEWPAGE 10</code>','<b>Líneas en blanco</b> antes de la línea superior de cada página (donde van la fecha y el número de página)','1'],
  ['<code>SET TERMOUT OFF | ON</code>','<b>OFF</b>: el resultado de un script no sale por pantalla. <b>ON</b>: sí sale','ON'],
  ['<code>SET SQLCASE UPPER</code>','Convierte el texto a <b>mayúsculas</b>','MIXED'],
  ['<code>SET ECHO OFF | ON</code>','Muestra o no las <b>sentencias</b> del script mientras se ejecutan','OFF']],'violet')+
 H.h3('PAGESIZE y NEWPAGE juntos')+
 H.p('<b>Ejemplo de clase:</b> un informe que empieza con <b>10 líneas en blanco</b> seguidas de <b>50 con información</b>.')+
 H.code('SET PAGESIZE 60\nSET NEWPAGE 10','SQL*Plus')+
 H.p('La cuenta es <b>60 = 10 + 50</b>: las líneas en blanco de NEWPAGE están <b>incluidas</b> en PAGESIZE.')+
 H.lab('lab-page','🧪 Calculadora de página','<div class="row"><label>PAGESIZE <input type="range" id="pgP" min="10" max="66" value="60"> <b id="pgPv"></b></label> <label>NEWPAGE <input type="range" id="pgN" min="0" max="20" value="10"> <b id="pgNv"></b></label></div>'+H.term('pgOut'))+
 H.note('warn','TERMOUT OFF solo funciona en scripts','Si lo escribes a mano en la consola no notarás nada. Solo oculta la salida de lo que se lanza con <code>START</code> o <code>@</code>. Se usa junto a SPOOL: el informe va al fichero y no llena la pantalla.')+
 H.note('info','Qué convierte de verdad SQLCASE UPPER','Los apuntes lo ligan a lo que se teclea con <code>ACCEPT</code>. En realidad pasa a mayúsculas <b>toda la sentencia SQL</b> justo antes de ejecutarla, textos incluidos (y, por tanto, también el valor de la variable). Comprobado: con <code>UPPER</code>, <code>WHERE ename=\'king\'</code> encuentra a KING. <b>En el examen</b>, usa la definición de los apuntes.')},

/* 14 */{id:'t-titulos',title:'Comentarios y títulos',short:'REM, TTITLE y BTITLE',sub:'La cabecera y el pie de cada página.',c:'#b8860b',html:
 H.h3('Comentarios: REMARK')+
 H.p('<code>REMARK</code> (abreviado <code>REM</code>) añade comentarios. Un buen script empieza diciendo qué es:')+
 H.code('REM Nombre: LISTADO.SQL\nREM Descripción: Informe de ventas por artículos durante el mes de Mayo','LISTADO.SQL')+
 H.h3('TTITLE y BTITLE')+
 H.cards([['⬆️','TTITLE','<b>T</b>op title: pone el título en la parte <b>superior</b> de la página.','acc'],['⬇️','BTITLE','<b>B</b>ottom title: pone el título en la parte <b>inferior</b>.','sky']])+
 H.code("TTITLE CENTER 'Listado de los empleados de la empresa'\nBTITLE RIGHT 'Por cada departamento'",'SQL*Plus')+
 H.tbl(['Pieza','Qué hace'],[['<code>LEFT</code> · <code>CENTER</code> · <code>RIGHT</code>','Alinean el texto que va detrás'],['<code>SKIP n</code>','Salta líneas. <b>SKIP n+1</b> deja <b>n</b> líneas en blanco'],['<code>FORMAT 999</code>','Formato del número que va detrás'],['<code>TTITLE OFF</code> · <code>BTITLE OFF</code>','Desactivan los títulos'],['<code>TTITLE ON</code> · <code>BTITLE ON</code>','Los vuelven a activar']],'acc')+
 H.p('<b>¿Por qué SKIP n+1?</b> Porque el primer salto solo <b>termina la línea actual</b>, como un Intro. <code>SKIP 1</code> pasa a la línea siguiente (cero en blanco); <code>SKIP 2</code> deja <b>una</b> en blanco.')+
 OJO('En la diapositiva, <code>SKIP 2</code> aparece <b>en otra línea</b>, como si fuera una orden suelta. No lo es: da <code>SP2-0042: unknown command "SKIP 2"</code>. Forma parte del TTITLE, así que va en la misma línea o se parte con un <b>guion al final</b>, que en SQL*Plus significa «sigue abajo».')+
 H.vs('SKIP suelto',"TTITLE CENTER 'Listado'\nSKIP 2",'SQL*Plus cree que SKIP es una orden nueva.','Con guion de continuación',"TTITLE CENTER 'Listado' -\nSKIP 2",'Las dos líneas son una sola orden.')+
 H.h3('La fecha y el número de página')+
 H.p('Con un título sencillo (<code>TTITLE \'Listado\'</code>, sin alineación), por defecto aparecen en la <b>primera línea la fecha y el número de página</b>. En cuanto usas <code>LEFT</code>, <code>CENTER</code>, <code>RIGHT</code> o <code>SKIP</code>, el control es tuyo y ya no salen solos: si los quieres, los pones con variables.')+
 H.tbl(['Variable','Devuelve'],[['<code>SQL.LNO</code>','Número de la <b>línea</b> actual'],['<code>SQL.PNO</code>','Número de la <b>página</b> actual'],['<code>SQL.RELEASE</code>','<b>Versión</b> de Oracle'],['<code>SQL.USER</code>','Nombre del <b>usuario</b> actual']],'violet')+
 H.code("SET LINESIZE 80\nTTITLE LEFT 'Apellido de los empleados' CENTER 'Usuario: ' SQL.USER -\nSKIP 1 LEFT 'Página: ' FORMAT 999 SQL.PNO\nSELECT ename FROM emp;",'SQL*Plus · ejemplo de clase')+
 H.out('Apellido de los empleados         Usuario: SCOTT\nPágina:    1')+
 H.note('tip','Si los textos se pisan','Con una <code>LINESIZE</code> pequeña, el texto de la izquierda y el del centro no caben y <b>uno tapa al otro</b>. Sube la <code>LINESIZE</code>.')+
 H.note('warn','HEADSEP y los títulos no se llevan bien','Los apuntes avisan de que TTITLE <b>no se debe utilizar con SET HEADSEP</b>, porque la salida sale mal. La razón: con <code>CENTER</code>, <code>LEFT</code> o <code>RIGHT</code> el carácter <code>|</code> <b>no parte el título</b>, se imprime tal cual («Uno|Dos»). Para varias líneas en un título, usa <code>SKIP</code>.')+
 H.posts([['','PNO / LNO','<b>P</b>NO = <b>p</b>ágina. <b>L</b>NO = <b>l</b>ínea.'],['pink','Error típico','Los títulos se quedan puestos para <b>todas</b> las consultas siguientes. Acaba el script con <code>TTITLE OFF</code> y <code>BTITLE OFF</code>.']])},

/* 15 */{id:'t-columnas',title:'Formato de columnas',short:'COLUMN',sub:'Cabeceras bonitas, anchos y números con decimales.',c:'#1a6fd6',html:
 H.p('<code>COLUMN</code> da formato a <b>una columna</b> y a su <b>cabecera</b>. Se escribe <b>antes</b> del SELECT y se queda guardado hasta que lo limpies.')+
 H.code("COLUMN sal FORMAT 99G999D99 HEADING 'Salario del empleado'\nSELECT ename, sal FROM emp;\nCLEAR COLUMNS",'SQL*Plus')+
 OJO('En la diapositiva se formatea la columna <code>SALARIO</code>, pero la consulta pide <code>salar</code>. El nombre que va detrás de COLUMN tiene que ser <b>exactamente</b> el de la columna del SELECT (o su alias); si no, SQL*Plus ni se queja ni hace nada. Y las comillas son simples o dobles normales, no «angulares».')+
 H.tbl(['Opción','Qué hace','Ejemplo'],[
  ['<code>HEADING</code>','Define la <b>cabecera</b>. Con <code>|</code> se parte en dos líneas',"<code>COLUMN denom HEADING 'Artículo|Vendido'</code>"],
  ['<code>FORMAT A15</code>','<b>Alfanumérico</b> de 15 caracteres. Si el texto es más largo, <b>se divide en dos líneas</b>','<code>COLUMN denom FORMAT A15</code>'],
  ['<code>FORMAT 99G999D99</code>','<b>Número</b>: cada <code>9</code> es una cifra, <code>G</code> el separador de miles y <code>D</code> el decimal','<code>COLUMN sal FORMAT 99G999D99</code>'],
  ['<code>TRUNCATED</code>','Si no cabe, <b>corta</b> el texto en vez de usar otra línea: los caracteres que sobran <b>se pierden</b>','<code>COLUMN denom TRUNCATED</code>']],'sky')+
 H.p('<b>G y D</b> usan el idioma de la sesión: en español verás <code>2.450,00</code> y en inglés <code>2,450.00</code>. Los datos de la tabla no cambian; solo cambia <b>lo que se ve</b>.')+
 H.lab('lab-col','🧪 Prueba formatos de columna','<p>Cambia el ancho y mira cómo queda la columna <code>DNAME</code>; y luego el formato numérico de <code>SAL</code>.</p><div class="row"><label>FORMAT A<input type="number" id="coA" min="3" max="20" value="5" style="width:70px"></label> <label><input type="checkbox" id="coT"> TRUNCATED</label> <label>HEADING <input type="text" id="coH" value="Nombre|Depto" style="width:150px"></label> <label>Formato de SAL <select id="coN"><option>99G999D99</option><option>9999</option><option>999</option></select></label></div>'+H.term('coOut'))+
 H.note('bad','¿Salen almohadillas ####?','El número <b>no cabe</b> en el formato. Con <code>FORMAT 999</code>, el salario 5000 tiene cuatro cifras y SQL*Plus pinta <code>####</code> en lugar de engañarte con un número cortado. Pon más nueves.')+
 H.h3('Columnas calculadas: hace falta un ALIAS')+
 H.p('Las columnas que salen de un cálculo (<code>SUM</code>, <code>MIN</code>, <code>MAX</code>…) <b>deben tener un alias</b> para poder darles formato, porque si no, no hay un nombre cómodo con el que llamarlas:')+
 H.code("COLUMN total FORMAT 99G999D99 HEADING 'Suma salarios'\nSELECT deptno, SUM(sal) total FROM emp GROUP BY deptno ORDER BY deptno;",'SQL*Plus')+
 H.out('    DEPTNO Suma salarios\n---------- -------------\n        10      8,750.00\n        20     10,875.00\n        30      9,400.00')+
 H.posts([['','Limpiar','<code>CLEAR COLUMNS</code> quita el formato de <b>todas</b> las columnas.'],['blue','Ver un formato','<code>COLUMN sal</code> sin nada más enseña cómo está configurada.'],['orange','Texto vs número','<code>A15</code> para texto y fechas, nueves para números.']])},

/* 16 */{id:'t-break',title:'Ruptura de control: BREAK y COMPUTE',short:'BREAK y COMPUTE',sub:'Agrupar filas en el listado y sacar subtotales.',c:'#13893f',html:
 H.p('Una <b>ruptura de control</b> permite obtener uno o varios resultados sobre <b>algo que tienen en común varias filas</b>. Es lo que ves en una factura: los productos agrupados por tipo, con un subtotal en cada grupo y un total al final.')+
 H.h3('BREAK ON: dónde se corta')+
 H.code('BREAK ON denom SKIP 2','SQL*Plus')+
 H.p('Cada vez que <b>cambia el valor</b> de la columna se produce una ruptura. Efectos: el valor repetido <b>solo se escribe la primera vez</b> y <code>SKIP 2</code> deja 2 líneas en blanco entre grupos. Esta es la salida de la diapositiva:')+
 H.out('Artículo        Fecha       Unidades\nvendido         venta       Vendidas    IMPORTE\n--------------- ---------- ---------- ---------\nCEBOLLAS        10/05/2005          5      4,60\n                28/05/2005          6      5,52\n                30/05/2005         14     12,88\n***************            ---------- ---------\nsum                                25     23,00\n\nGARBANZOS       07/05/2005         11     24,20\n                10/05/2005          5     11,00\n***************            ---------- ---------\nsum                                16     35,20')+
 H.note('bad','Siempre con ORDER BY','BREAK solo compara cada fila con la <b>anterior</b>. Si los registros salen desordenados, los CEBOLLAS repartidos por el listado forman varios grupos y los totales <b>no tienen sentido</b>. Ordena por la misma columna del BREAK.')+
 H.tbl(['Orden','Para qué'],[['<code>BREAK ON denom DUPLICATE SKIP 2</code>','Que <b>sí</b> aparezca repetido el nombre en cada fila'],['<code>BREAK</code>','<b>Consultar</b> los breaks definidos'],['<code>CLEAR BREAKS</code>','<b>Eliminarlos</b>'],['<code>BREAK ON dname SKIP 1 ON REPORT</code>','Varias rupturas a la vez. Van todas en <b>una sola orden</b>: un BREAK nuevo sustituye al anterior']],'acc')+
 H.h3('COMPUTE: qué se calcula en cada corte')+
 H.code('COMPUTE {SUM | AVG | COUNT | MAX | MIN | STD | VAR | NUM}\nOF {expresión | columna}\nON {expresión | ROW | PAGE | REPORT}','Sintaxis')+
 H.tbl(['Función','Calcula'],[['<code>SUM</code> · <code>AVG</code> · <code>MAX</code> · <code>MIN</code>','Suma, media, máximo y mínimo'],['<code>COUNT</code>','Cuenta los valores <b>no nulos</b>'],['<code>NUM</code>','Cuenta las filas, <b>incluidas las nulas</b>'],['<code>STD</code>','Desviación estándar'],['<code>VAR</code>','Varianza']],'sky')+
 H.p('Con la comisión de EMP se ve la diferencia: 14 empleados, pero solo 4 tienen comisión. <code>COUNT</code> da <b>4</b> y <code>NUM</code> da <b>14</b>.')+
 H.p('<b>OF</b> dice <b>sobre qué columna</b> se hace el cálculo y <b>ON</b>, <b>en qué punto de BREAK</b> se escribe:')+
 H.tbl(['ON…','Cuándo aparece el cálculo'],[['<code>expresión</code> o columna','Cuando <b>cambia su valor</b> (subtotal de cada grupo)'],['<code>ROW</code>','En cada cambio de <b>fila</b>'],['<code>PAGE</code>','En cada final de <b>página</b>'],['<code>REPORT</code>','Al <b>final</b> del informe (total general)']],'violet')+
 H.note('warn','COMPUTE no funciona solo','Necesita un <code>BREAK</code> sobre <b>el mismo punto</b>. <code>COMPUTE … ON dname</code> pide <code>BREAK ON dname</code>, y <code>COMPUTE … ON REPORT</code> pide <code>BREAK ON REPORT</code>. Si falta, no da error: simplemente el total <b>no aparece</b>.')+
 H.tbl(['Orden','Para qué'],[["<code>COMPUTE SUM LABEL 'SUMA IMPORTES' OF importe ON REPORT</code>",'Poner <b>etiqueta</b> al resultado (en lugar de «sum»)'],['<code>COMPUTE</code>','<b>Consultar</b> los definidos'],['<code>CLEAR COMPUTES</code>','<b>Limpiarlos</b>']],'acc')+
 H.lab('lab-break','🧪 Monta tu informe','<p>Empleados de SCOTT de los departamentos 10 y 20. Activa y desactiva órdenes para ver qué cambia. Prueba a quitar el ORDER BY.</p><div class="row"><label><input type="checkbox" id="brO" checked> ORDER BY dname</label> <label><input type="checkbox" id="brB" checked> BREAK ON dname SKIP 1</label> <label><input type="checkbox" id="brD"> DUPLICATE</label> <label><input type="checkbox" id="brR"> ON REPORT</label></div><div class="row"><select id="brF" aria-label="Función de COMPUTE"><option value="">sin COMPUTE</option><option value="sum" selected>COMPUTE SUM</option><option value="avg">COMPUTE AVG</option><option value="max">COMPUTE MAX</option><option value="count">COMPUTE COUNT</option></select><label>LABEL <input type="text" id="brL" value="Suma" maxlength="12" style="width:120px"></label></div>'+H.term('brOut'))},

/* 17 */{id:'t-spool',title:'Guardar el informe y usar variables',short:'SPOOL, DEFINE y ACCEPT',sub:'Del informe en pantalla al fichero, y scripts que preguntan.',c:'#c2410c',html:
 H.h3('SPOOL: guardar en un archivo')+
 H.p('<code>SPOOL</code> guarda en un archivo <b>toda la salida</b> de SQL*Plus que se vaya produciendo, <b>hasta que le digas que pare</b>. Es como darle a grabar: si no pulsas stop, el archivo no queda cerrado.')+
 H.code('SET ECHO OFF\nSPOOL C:\\LISTADO.LST\nSELECT ename, sal FROM emp;\nSPOOL OFF','LISTADO.SQL')+
 H.p('<code>SET ECHO OFF</code> se pone <b>antes</b> del SPOOL: así en el archivo <b>no aparecen las sentencias</b>, pero sí el resultado.')+
 H.cards([['🔇','SET ECHO OFF','Esconde las <b>órdenes</b> del script.','sky'],['📺','SET TERMOUT OFF','Esconde el <b>resultado</b> en pantalla (al archivo sí llega).','amber']])+
 H.h3('DEFINE: variables de usuario')+
 H.p('<code>DEFINE</code> a secas <b>muestra</b> las variables definidas. Hay algunas que ya vienen puestas:')+
 H.tbl(['Variable','Contiene'],[['<code>_O_VERSION</code> y <code>_O_RELEASE</code>','La <b>versión</b> de Oracle'],['<code>_USER</code>','El <b>usuario</b> conectado'],['<code>_DATE</code>','La <b>fecha</b> del sistema'],['<code>_CONNECT_IDENTIFIER</code>','La <b>base de datos</b> a la que estás conectado']],'violet')+
 OJO('Las diapositivas las escriben todo junto (<code>DEFINE_USER</code>, <code>DEFINE_DATE</code>…) porque en pantalla salen así: <code>DEFINE _USER = "SCOTT" (CHAR)</code>. <code>DEFINE</code> es la orden; el nombre de la variable empieza por <b>guion bajo</b>.')+
 H.p('También puedes <b>definir las tuyas</b>, usarlas en los títulos y eliminarlas con <code>UNDEFINE</code>:')+
 H.code('DEFINE CABECERA="VENTAS POR ARTÍCULOS DURANTE MAYO"\nDEFINE RAYA="================================="\nDEFINE PIE="Sólo Mayo de 2006"\n\nTTITLE CENTER CABECERA SKIP 1 CENTER RAYA\nBTITLE LEFT PIE\n\nUNDEFINE CABECERA','SQL*Plus')+
 H.h3('ACCEPT: preguntar al usuario')+
 H.code('ACCEPT variable [NUMBER | CHAR] [PROMPT texto | NOPROMPT] [HIDE]','Sintaxis')+
 H.tbl(['Opción','Qué hace'],[['<code>NUMBER</code> | <code>CHAR</code>','<b>Tipo de dato</b> que se va a introducir. Con NUMBER, si escribes letras avisa y vuelve a preguntar'],["<code>PROMPT 'texto'</code>",'<b>Muestra un texto</b> al usuario'],['<code>NOPROMPT</code>','<b>Salta una línea</b> y espera la entrada'],['<code>HIDE</code>','<b>Oculta</b> lo introducido. Para <b>contraseñas</b>']],'amber')+
 H.code("ACCEPT DEPAR NUMBER PROMPT 'Departamento: '\nSELECT * FROM temple WHERE numde=&DEPAR;\n\nACCEPT DEPAR CHAR PROMPT 'Departamento: '\nSELECT * FROM tdeptr WHERE nomde='&DEPAR';",'LISTADO.SQL')+
 H.p('El símbolo <code>&amp;</code> significa «pon aquí el valor de la variable». SQL*Plus <b>sustituye el texto</b> antes de enviar la consulta. Por eso los <b>números</b> van sin comillas (<code>=&amp;DEPAR</code>) y los <b>textos</b>, con ellas (<code>=\'&amp;DEPAR\'</code>).')+
 H.vs('En un SELECT, sin &','SELECT * FROM emp WHERE deptno=DEPAR;','Oracle busca una columna llamada DEPAR y falla.','En un SELECT, con &','SELECT * FROM emp WHERE deptno=&DEPAR;','SQL*Plus cambia &DEPAR por su valor.')+
 H.p('En <code>TTITLE</code> y <code>BTITLE</code>, en cambio, la variable se escribe <b>sin</b> el símbolo:')+
 H.code("TTITLE CENTER 'Listado del departamento: ' DEPAR SKIP 1",'SQL*Plus')+
 H.note('tip','Quitar las líneas «old / new»','Al usar <code>&amp;</code>, SQL*Plus enseña la línea antes y después de sustituir. Con <code>SET VERIFY OFF</code> desaparecen, y con <code>SET FEEDBACK OFF</code> también el «14 rows selected».')+
 H.h3('Todo junto: un informe completo')+
 H.p('Este script usa casi todo lo del tema y está <b>probado</b> con las tablas de SCOTT:')+
 H.code("REM Nombre: LISTADO.SQL\nREM Descripción: Salarios por departamento\nSET ECHO OFF\nSET FEEDBACK OFF\nSET LINESIZE 60\nSET PAGESIZE 40\n\nDEFINE CABECERA=\"EMPLEADOS POR DEPARTAMENTO\"\nDEFINE RAYA=\"==========================\"\nTTITLE CENTER CABECERA SKIP 1 CENTER RAYA SKIP 2\nBTITLE LEFT 'Usuario: ' SQL.USER RIGHT 'Pag. ' FORMAT 999 SQL.PNO\n\nCOLUMN dname FORMAT A14 HEADING 'Departamento'\nCOLUMN ename FORMAT A10 HEADING 'Nombre|empleado'\nCOLUMN sal FORMAT 99G999D99 HEADING 'Salario|mensual'\n\nBREAK ON dname SKIP 1 ON REPORT\nCOMPUTE SUM LABEL 'Suma' OF sal ON dname\nCOMPUTE SUM LABEL 'TOTAL' OF sal ON REPORT\n\nSPOOL C:\\SQL\\LISTADO.LST\nSELECT d.dname, e.ename, e.sal\nFROM dept d JOIN emp e ON d.deptno=e.deptno\nORDER BY d.dname, e.ename;\nSPOOL OFF\n\nTTITLE OFF\nBTITLE OFF\nCLEAR COLUMNS\nCLEAR BREAKS\nCLEAR COMPUTES",'LISTADO.SQL')+
 H.out('                 EMPLEADOS POR DEPARTAMENTO\n                 ==========================\n\n               Nombre        Salario\nDepartamento   empleado      mensual\n-------------- ---------- ----------\nACCOUNTING     CLARK        2,450.00\n               KING         5,000.00\n               MILLER       1,300.00\n**************            ----------\nSuma                        8,750.00\n\nRESEARCH       ADAMS        1,100.00\n               FORD         3,000.00\n               JONES        2,975.00\n               SCOTT        3,000.00\n               SMITH          800.00\n**************            ----------\nSuma                       10,875.00\n\nSALES          ALLEN        1,600.00\n               BLAKE        2,850.00\n               JAMES          950.00\n               MARTIN       1,250.00\n               TURNER       1,500.00\n               WARD         1,250.00\n**************            ----------\nSuma                        9,400.00\n\n                          ----------\nTOTAL                      29,025.00\n\nUsuario: SCOTT                                     Pag.    1')+
 H.posts([['green','Limpia al acabar','Los formatos, títulos y cortes se quedan en la sesión y «ensucian» la siguiente consulta.'],['pink','El fichero sale vacío','Falta <code>SPOOL OFF</code>.'],['blue','Orden del script','Ajustes → títulos → columnas → break/compute → spool → <b>select</b> → spool off → limpiar.']])}
];
})();
