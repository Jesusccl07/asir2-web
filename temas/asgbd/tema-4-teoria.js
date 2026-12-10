/* ASGBD · Tema 4 — teoría. Fuentes: «Planificación de tareas», «Scripts desde shell», «Disparadores (Triggers)»
   y los comentarios del profesor en Classroom. Comprobado en Oracle Database Free 26ai (23.26.3) en un contenedor
   temporal: planificador, triggers de tabla, de sustitución y de sistema, errores, scripts con oraenv, spool y CSV.
   Sin ejecutar: las órdenes DROP (drop_job, drop_program, drop_schedule, DROP TRIGGER, DROP TABLE) y cron. */
(function(){
const {p,h3,note,code,out,tbl,dl,steps,vs,dia,lab,seg,term,sum}=window.H;
const D=window.D;

/* ════════════════ PARTE 1 · PLANIFICADOR ════════════════ */
const P1=[
{id:'t-concepto',title:'Qué es el planificador de tareas',short:'Qué es el planificador',sub:'La pieza de Oracle que ejecuta trabajo administrativo sin que nadie esté delante.',html:
 p('El <b>planificador de tareas</b> (<i>Oracle Scheduler</i>) sirve para <b>crear y ejecutar de forma automática</b> muchas de las tareas administrativas de una base de datos: guardar estadísticas cada pocos minutos, comprobar el espacio libre todas las noches, limpiar tablas de registro el primer día de cada mes…')+
 p('La idea es la misma que la del programador de tareas de Windows o el <code>cron</code> de Linux, pero <b>dentro de la propia base de datos</b>: la tarea se guarda en el diccionario de datos, se ejecuta aunque no haya nadie conectado y deja un historial que se puede consultar con SQL.')+
 h3('Arquitectura: quién ejecuta las tareas')+
 p('Entre todos los procesos de segundo plano de la instancia, los encargados de las tareas son los <b>job queue processes</b> (procesos de la cola de trabajos). Hay dos clases:')+
 dl([['CJQ0','El <b>coordinador de tareas</b> (<i>job queue coordinator</i>). Consulta periódicamente la tabla interna <code>JOB$</code> del diccionario, ve qué tareas tocan y reparte el trabajo.'],
     ['J000, J001, J002…','Los <b>procesos hijos</b> (<i>Jnnn</i>). El coordinador arranca uno por cada tarea que tiene que ejecutarse a la vez; cuando la tarea termina, el proceso queda libre.']])+
 dia(D.defs+
   D.cyl(30,40,170,150,['BBDD','Tabla JOB$','Tarea 1','Tarea 2','Tarea n'])+
   D.box(330,30,190,56,['Coordinador (CJQ0)','lee JOB$ y reparte'],{k:'b'})+
   D.box(250,150,100,44,['J001','tarea 2'],{k:'o'})+D.box(375,150,100,44,['J002','tarea 5'],{k:'o'})+D.box(500,150,100,44,['J003','tarea 8'],{k:'o'})+
   D.ln('M202 92C260 92 280 58 326 58',{k:'b'})+D.ln('M380 88L310 146')+D.ln('M425 88V146')+D.ln('M470 88L545 146')+
   D.t(560,48,'Job queue processes',{a:'start',s:12})+D.t(620,176,'Procesos hijos',{a:'start',s:12}),
   'El coordinador CJQ0 lee las tareas de JOB$ y lanza un proceso Jnnn por cada ejecución.','0 0 760 210')+
 p('Si miras los procesos del servidor los verás con el nombre de la instancia. En el contenedor de clase (Oracle 26ai) se llaman <code>db_cjq0_FREE</code>, <code>db_j000_FREE</code>…; en versiones anteriores, <code>ora_cjq0_FREE</code>. El número máximo de procesos Jnnn lo fija el parámetro <code>job_queue_processes</code>.')+
 code("SHOW PARAMETER job_queue_processes\n\n-- desde Linux, dentro del contenedor\nps -ef | grep cjq0",'SQL*Plus y terminal')+
 out("NAME                    TYPE     VALUE\n----------------------- -------- -----\njob_queue_processes     integer  4",'Salida en Oracle Free 26ai')+
 note('warn','<p>Si <code>job_queue_processes</code> vale <b>0</b>, no se ejecuta ninguna tarea programada: las tareas existen, pero nadie las lanza. Es lo primero que hay que mirar cuando un job no se ejecuta nunca.</p>')+
 h3('DBMS_SCHEDULER, no DBMS_JOB')+
 p('Todo se hace con el paquete PL/SQL <code>DBMS_SCHEDULER</code>, que <b>reemplaza al antiguo paquete <code>DBMS_JOB</code></b>. DBMS_JOB sigue existiendo por compatibilidad, pero es más limitado (solo ejecuta PL/SQL y con una sintaxis de fechas incómoda). En clase y en el examen se usa DBMS_SCHEDULER.')},

{id:'t-quecuando',title:'Qué puede ejecutar y qué lo pone en marcha',short:'Qué ejecuta y cuándo',sub:'Los cuatro tipos de trabajo y los tres tipos de disparo de una tarea.',html:
 p('El planificador puede ejecutar cuatro clases de trabajo:')+
 tbl(['Qué ejecuta','Ejemplo','Tipo en DBMS_SCHEDULER'],[
   ['Procedimientos PL/SQL almacenados','<code>insert_session_count</code>','<code>STORED_PROCEDURE</code>'],
   ['Bloques anónimos PL/SQL','<code>BEGIN ... END;</code> escrito en la propia tarea','<code>PLSQL_BLOCK</code>'],
   ['Programas Java almacenados','Una clase Java cargada en la base de datos','<code>STORED_PROCEDURE</code> (envoltorio PL/SQL)'],
   ['Programas externos, locales o remotos','Un script de shell o un ejecutable','<code>EXECUTABLE</code>']])+
 p('Y la ejecución de una tarea puede provocarla:')+
 dl([['Tiempo','Se lanza a una hora determinada, en días y meses determinados: «cada 2 minutos de lunes a viernes», «todos los días a las 23:59». Es el caso más habitual y el que se practica en clase.'],
     ['Eventos','Se lanza cuando ocurre un determinado evento o se cumplen una serie de condiciones. Útil cuando hay que <b>esperar a que otros procesos terminen</b> antes de ejecutar un trabajo (por ejemplo, que llegue un fichero).'],
     ['Dependencia','Se ejecuta una tarea u otra <b>según el resultado</b> (éxito o fracaso) de un trabajo anterior. Oracle lo resuelve con <i>cadenas</i> (<i>chains</i>) de pasos.']])+
 note('exam','<p>Tres disparadores de una tarea: <b>tiempo, eventos y dependencia</b>. Cuatro cosas que puede ejecutar: <b>procedimientos almacenados, bloques anónimos, programas Java y programas externos</b>.</p>')},

{id:'t-componentes',title:'Los componentes del planificador',short:'Job, program, schedule…',sub:'Separar el qué del cuándo para reutilizar las piezas.',html:
 p('El planificador se monta con cinco tipos de objeto. El central es el <b>job</b>; los demás son piezas que el job usa:')+
 dia(D.defs+
   D.box(300,84,160,56,['JOB','qué hacer y cuándo'],{k:'k',s:15})+
   D.box(40,84,170,56,['PROGRAM','qué hacer'],{k:'b'})+
   D.box(550,84,170,56,['SCHEDULE','cuándo hacerlo'],{k:'o'})+
   D.box(300,6,160,50,['WINDOW','franja horaria'],{})+
   D.box(300,168,160,50,['JOB CLASS','grupo de recursos'],{})+
   D.ln('M296 112H214',{k:'b'})+D.ln('M464 112H546',{k:'o'})+D.ln('M380 80V60',{dash:1})+D.ln('M380 144V164',{dash:1}),
   'El job une un program (qué) con un schedule (cuándo). Window y job class son opcionales.','0 0 760 226')+
 dl([['Job','<p>La tarea en sí: <b>qué hacer y cuándo</b>. Puede llevar todo escrito dentro (la acción y la periodicidad), pero <b>es mejor especificarlo en un program y un schedule</b>, porque así se reutilizan: varios jobs pueden compartir el mismo program o el mismo schedule.</p>'],
     ['Program','<b>Qué hacer</b>: el procedimiento, bloque PL/SQL o ejecutable, con su tipo.'],
     ['Schedule','<b>Cuándo hacerlo</b>: fecha de inicio, periodicidad (<code>repeat_interval</code>) y fecha de fin.'],
     ['Window','Le damos a Oracle la posibilidad de <b>decidir cuándo</b> ejecutar una tarea. Una ventana se abre en un horario y se extiende durante un tiempo; la tarea asignada a la ventana se ejecuta en el momento que Oracle decida dentro de esa franja. Oracle ya trae ventanas de mantenimiento nocturnas para sus propias tareas (estadísticas del optimizador, por ejemplo).'],
     ['Job class','Asocia una o más tareas con un <b>grupo de consumo del Resource Manager</b>, para limitar los recursos (CPU, sesiones) que pueden gastar. Si no se indica, el job usa <code>DEFAULT_JOB_CLASS</code>.']])+
 note('info','<p>En SQL Developer, al abrir un job se ve exactamente este esquema: el schedule arriba, el job en medio y debajo el program y la job class (<code>DEFAULT_JOB_CLASS</code>).</p>')},

{id:'t-plsql',title:'El PL/SQL mínimo que necesitas',short:'PL/SQL mínimo',sub:'Lo justo para entender los procedimientos y disparadores del tema.',html:
 p('El planificador y los disparadores ejecutan <b>PL/SQL</b>, el lenguaje procedimental de Oracle. No hace falta dominarlo, pero sí leer sin miedo cuatro construcciones.')+
 h3('El bloque')+
 p('Todo código PL/SQL va en un bloque con tres zonas. Solo <code>BEGIN ... END;</code> es obligatoria:')+
 code("DECLARE            -- variables y cursores (opcional)\n  v_total NUMBER;\nBEGIN              -- las instrucciones\n  SELECT count(*) INTO v_total FROM emp;\n  DBMS_OUTPUT.PUT_LINE('Empleados: '||v_total);\nEXCEPTION          -- qué hacer si algo falla (opcional)\n  WHEN OTHERS THEN\n    DBMS_OUTPUT.PUT_LINE('Error: '||SQLERRM);\nEND;\n/",'Bloque anónimo')+
 dl([['SELECT … INTO','Dentro de PL/SQL un SELECT tiene que guardar el resultado en variables. Si devuelve más de una fila, da error (para eso están los cursores).'],
     ['La barra /','En SQL*Plus, una línea con solo <code>/</code> envía el bloque a Oracle para que lo ejecute o compile. Sin ella, SQL*Plus se queda esperando.'],
     ['||','Concatena textos: <code>\'Subida \'||:old.empno</code>.'],
     ['DBMS_OUTPUT.PUT_LINE','Escribe un mensaje. Para verlo en SQL*Plus antes hay que activar <code>SET SERVEROUTPUT ON</code>.']])+
 h3('El procedimiento')+
 p('Un procedimiento es un bloque con nombre <b>guardado en la base de datos</b>. Se crea una vez y se ejecuta cuando se quiera con <code>EXEC</code> o desde un job:')+
 code("CREATE OR REPLACE PROCEDURE saluda AS\n  v_hoy DATE := SYSDATE;     -- las variables van entre AS y BEGIN\nBEGIN\n  DBMS_OUTPUT.PUT_LINE('Hoy es '||TO_CHAR(v_hoy,'DD/MM/YYYY'));\nEND;\n/\n\nSET SERVEROUTPUT ON\nEXEC saluda",'Procedimiento')+
 p('Si al crearlo sale <code>Warning: Procedure created with compilation errors.</code>, el procedimiento existe pero <b>no funciona</b>. Para ver el fallo: <code>SHOW ERRORS</code>.')+
 h3('El cursor con FOR')+
 p('Para recorrer varias filas se declara un cursor (una consulta con nombre) y se recorre con un bucle <code>FOR</code>. En cada vuelta, la variable del bucle tiene una fila y se accede a sus columnas con un punto. Es lo que usa el procedimiento <code>LOGS_TABLESPACES</code> que puso el profesor en Classroom:')+
 code("CURSOR mi_cursor IS\n  SELECT tablespace_name, ROUND(sum(bytes)/1024/1024,0) AS megas\n  FROM user_free_space GROUP BY tablespace_name;\n...\nFOR v_reg IN mi_cursor LOOP\n  INSERT INTO logs_tablespaces_prueba VALUES (v_reg.tablespace_name, v_reg.megas);\nEND LOOP;",'Fragmento')+
 note('doc','<p>La palabra <code>NONEDITIONABLE</code> que aparece en el procedimiento del profesor la añade SQL Developer al exportar código. Tiene que ver con la «redefinición basada en ediciones» (cambiar código sin parar la aplicación) y aquí no afecta a nada: el procedimiento se crea igual con o sin ella.</p>')},

{id:'t-ejemplo',title:'Ejemplo completo: contar sesiones cada 2 minutos',short:'Ejemplo: preparar',sub:'El ejemplo de clase, paso a paso. Primero la tabla, el permiso y el procedimiento.',html:
 p('Queremos que <b>cada cierto tiempo se guarde el número de sesiones abiertas</b> en la base de datos. Así, al cabo de unos días, tendremos una tabla con la evolución de las conexiones. Hacen falta cinco piezas, y se crean en este orden:')+
 dia(D.defs+
   D.box(10,70,130,56,['Tabla','session_count'],{k:'g',mono:1})+
   D.box(170,70,150,56,['Procedimiento','insert_session_count'],{mono:1})+
   D.box(350,10,170,56,['Program','PROG_INSERT_…'],{k:'b',mono:1})+
   D.box(350,130,170,56,['Schedule','my_daily_2min_…'],{k:'o',mono:1})+
   D.box(570,70,175,56,['Job','my_session_count_job'],{k:'k',mono:1})+
   D.ln('M166 98H144',{k:'g'})+D.ln('M346 40C330 40 330 70 322 82',{end:true})+D.ln('M524 38C552 38 560 66 600 66',{k:'b'})+D.ln('M524 158C552 158 560 130 600 130',{k:'o'}),
   'El procedimiento escribe en la tabla; el program apunta al procedimiento; el job junta program y schedule.','0 0 760 196')+
 h3('1. La tabla donde guardar los datos')+
 code("CREATE TABLE session_count (\n  number_of_sessions NUMBER(4),\n  time_of_day        TIMESTAMP);",'SQL · SYSTEM')+
 h3('2. El permiso sobre V$SESSION')+
 p('El procedimiento va a consultar la vista dinámica <code>V$SESSION</code>, que tiene una fila por cada sesión abierta. Aquí está la trampa del ejemplo: aunque SYSTEM puede hacer <code>SELECT * FROM v$session</code> sin problema desde SQL*Plus, <b>dentro de un procedimiento no puede</b>.')+
 code("CREATE OR REPLACE PROCEDURE insert_session_count AS\n  v_session_count NUMBER(4);\nBEGIN\n  SELECT count(*) INTO v_session_count FROM v$session;\n  INSERT INTO session_count VALUES (v_session_count, systimestamp);\n  COMMIT;\nEND;\n/\nSHOW ERRORS",'SQL · SYSTEM, sin el permiso')+
 out("Warning: Procedure created with compilation errors.\n\nErrors for PROCEDURE INSERT_SESSION_COUNT:\n\nLINE/COL ERROR\n-------- -----------------------------------------------------------------\n4/3      PL/SQL: SQL Statement ignored\n4/45     PL/SQL: ORA-00942: table or view \"SYS\".\"V_$SESSION\" does not exist",'Salida real')+
 p('¿Por qué? Porque un procedimiento almacenado se ejecuta con los permisos de su dueño, pero <b>solo con los que tiene concedidos directamente</b>: los que le llegan a través de un <b>rol</b> (SYSTEM ve <code>V$SESSION</code> gracias al rol DBA) no cuentan dentro de PL/SQL. La solución es que SYS le dé el permiso directamente. Y como <code>V$SESSION</code> es un sinónimo público, el permiso se da sobre el objeto real, la vista <code>V_$SESSION</code>:')+
 code("-- conectado como SYS (en la PDB)\nALTER SESSION SET CONTAINER = freepdb1;\nGRANT SELECT ON v_$session TO system;\n\n-- de vuelta como SYSTEM: recompilar\nALTER PROCEDURE insert_session_count COMPILE;",'SQL · SYS AS SYSDBA')+
 note('bad','<p>Pasa exactamente lo mismo en la práctica de los tablespaces con <code>DBA_FREE_SPACE</code>: <code>ORA-00942: table or view "SYS"."DBA_FREE_SPACE" does not exist</code> al compilar. Solución: <code>GRANT SELECT ON dba_free_space TO system;</code> desde SYS, o usar <code>USER_FREE_SPACE</code>, que es lo que hizo el profesor en su versión.</p>','El mismo error, otra vez')+
 h3('3. Probar el procedimiento a mano')+
 p('Antes de programarlo, comprueba que funciona solo. Si falla aquí, fallará en el job y será más difícil de ver por qué:')+
 code("EXEC insert_session_count\nSELECT * FROM session_count;",'SQL · SYSTEM')+
 out("NUMBER_OF_SESSIONS TIME_OF_DAY\n------------------ ------------------------------\n                91 10-DEC-26 10.03.59.903139 AM",'Salida real')+
 note('info','<p>Fíjate en el <code>COMMIT</code> del procedimiento: el job se ejecuta en su propia sesión, y si no confirma, al terminar la sesión los datos se pierden.</p>')},

{id:'t-program',title:'El program: qué hacer',short:'CREATE_PROGRAM',sub:'Darle un nombre a la acción para que la usen uno o varios jobs.',html:
 p('El program apunta al código que queremos ejecutar, que en este caso es el procedimiento creado antes:')+
 code("BEGIN\n  DBMS_SCHEDULER.CREATE_PROGRAM (\n    program_name   => 'PROG_INSERT_SESSION_COUNT',\n    program_action => 'INSERT_SESSION_COUNT',\n    program_type   => 'STORED_PROCEDURE');\nEND;\n/",'SQL · SYSTEM')+
 tbl(['Parámetro','Qué indica'],[
   ['<code>program_name</code>','El nombre del program. Se guarda en mayúsculas.'],
   ['<code>program_action</code>','Qué ejecuta: el nombre del procedimiento, el texto del bloque PL/SQL o la ruta del ejecutable.'],
   ['<code>program_type</code>','<code>STORED_PROCEDURE</code>, <code>PLSQL_BLOCK</code> o <code>EXECUTABLE</code>.'],
   ['<code>enabled</code>','Opcional. Por defecto <code>FALSE</code>: el program nace <b>deshabilitado</b>.']])+
 p('La notación <code>parámetro => valor</code> es la forma de PL/SQL de pasar parámetros por nombre: no importa el orden en que se escriban.')+
 h3('Habilitarlo')+
 p('Un program recién creado está deshabilitado y un job no puede usarlo así. Se habilita con <code>ENABLE</code>:')+
 code("EXEC dbms_scheduler.enable('PROG_INSERT_SESSION_COUNT');",'SQL · SYSTEM')+
 h3('Comprobar que existe')+
 code("SELECT program_name, program_type, program_action, enabled\nFROM dba_scheduler_programs\nWHERE program_name = 'PROG_INSERT_SESSION_COUNT';",'SQL · SYSTEM')+
 out("PROGRAM_NAME               PROGRAM_TYPE     PROGRAM_ACTION        ENABLED\n-------------------------- ---------------- --------------------- -------\nPROG_INSERT_SESSION_COUNT  STORED_PROCEDURE INSERT_SESSION_COUNT  TRUE",'Salida real, después del enable')+
 note('warn','<p>En el <code>WHERE</code> el nombre va <b>en mayúsculas</b>: Oracle lo guarda así aunque lo escribieras en minúsculas. Con <code>\'prog_insert_session_count\'</code> la consulta no devuelve nada.</p>')+
 note('ok','<p>Oracle <b>no comprueba</b> al habilitar un program que el procedimiento exista: un program que apunta a <code>NO_EXISTE</code> se habilita sin error. El fallo aparecerá cuando el job intente ejecutarlo, en <code>user_scheduler_job_log</code> con estado <code>FAILED</code>.</p>','Comprobado en Oracle 26ai')},

{id:'t-schedule',title:'El schedule: cuándo hacerlo',short:'CREATE_SCHEDULE',sub:'Fecha de inicio, periodicidad y fecha de fin.',html:
 p('El schedule (en SQL Developer, «programación») dice cada cuánto se ejecuta la tarea:')+
 code("BEGIN\n  DBMS_SCHEDULER.CREATE_SCHEDULE (\n    schedule_name   => 'my_daily_2min_schedule',\n    start_date      => SYSTIMESTAMP,\n    repeat_interval => 'FREQ=MINUTELY; INTERVAL=2; BYDAY=MON,TUE,WED,THU,FRI',\n    end_date        => SYSTIMESTAMP + INTERVAL '30' day,\n    comments        => 'Every 2 minutes');\nEND;\n/",'SQL · SYSTEM')+
 dl([['start_date','Desde cuándo vale. <code>SYSTIMESTAMP</code> es «ahora mismo» (fecha y hora del servidor con zona horaria). También sirve como <b>ancla</b>: «cada 6 horas» empezando a las 10:00 da 16:00, 22:00, 04:00…'],
     ['repeat_interval','Cada cuánto se repite, con la sintaxis de calendario de Oracle que se explica justo abajo.'],
     ['end_date','Hasta cuándo. <code>SYSTIMESTAMP + INTERVAL \'30\' day</code> es dentro de 30 días. Si se omite, se repite para siempre.'],
     ['comments','Un texto libre que explica la tarea.']])+
 p('Se comprueba en <code>DBA_SCHEDULER_SCHEDULES</code>:')+
 code("SELECT schedule_name, repeat_interval\nFROM dba_scheduler_schedules\nWHERE schedule_name = 'MY_DAILY_2MIN_SCHEDULE';",'SQL · SYSTEM')+
 h3('La sintaxis de repeat_interval')+
 p('Es una lista de pares <code>CLAVE=valor</code> separados por punto y coma. Siempre empieza por <code>FREQ</code>, y el resto <b>filtra o concreta</b> esa frecuencia:')+
 tbl(['Clave','Valores','Para qué'],[
   ['<code>FREQ</code>','<code>YEARLY</code>, <code>MONTHLY</code>, <code>WEEKLY</code>, <code>DAILY</code>, <code>HOURLY</code>, <code>MINUTELY</code>, <code>SECONDLY</code>','La unidad de repetición. Obligatoria.'],
   ['<code>INTERVAL</code>','1 a 999 (por defecto 1)','Cada cuántas unidades: <code>FREQ=MINUTELY; INTERVAL=2</code> es cada 2 minutos.'],
   ['<code>BYMONTH</code>','<code>JAN</code>…<code>DEC</code> o 1–12','Solo en esos meses.'],
   ['<code>BYMONTHDAY</code>','1–31, o negativos','Ese día del mes. <code>-1</code> es el último día del mes.'],
   ['<code>BYDAY</code>','<code>MON,TUE,WED,THU,FRI,SAT,SUN</code>','Solo esos días de la semana.'],
   ['<code>BYHOUR</code>','0–23','A esa hora (o esas horas, separadas por comas).'],
   ['<code>BYMINUTE</code>','0–59','En ese minuto.'],
   ['<code>BYSECOND</code>','0–59','En ese segundo. Ponlo a 0 para que no herede los segundos de <code>start_date</code>.']],'mono')+
 p('Cómo se lee el del ejemplo: <code>FREQ=MINUTELY; INTERVAL=2; BYDAY=MON,TUE,WED,THU,FRI</code> es «cada dos minutos, pero solo de lunes a viernes». Los fines de semana no se ejecuta. Más ejemplos, todos calculados por Oracle con <code>DBMS_SCHEDULER.EVALUATE_CALENDAR_STRING</code>:')+
 tbl(['repeat_interval','Significa'],[
   ['FREQ=DAILY; BYHOUR=23; BYMINUTE=59; BYSECOND=0','Todos los días a las 23:59:00.'],
   ['FREQ=WEEKLY; BYDAY=MON; BYHOUR=8; BYMINUTE=30; BYSECOND=0','Los lunes a las 8:30.'],
   ['FREQ=MONTHLY; BYMONTHDAY=-1; BYHOUR=22; BYMINUTE=0; BYSECOND=0','El último día de cada mes a las 22:00 (31/12, 31/01, 28/02…).'],
   ['FREQ=HOURLY; INTERVAL=6','Cada 6 horas, contando desde la hora de start_date.'],
   ['FREQ=YEARLY; BYMONTH=JAN; BYMONTHDAY=1; BYHOUR=0','El 1 de enero de cada año a las 00:00.'],
   ['FREQ=DAILY; BYDAY=SAT,SUN; BYHOUR=10,18; BYMINUTE=0; BYSECOND=0','Sábados y domingos, a las 10:00 y a las 18:00.']],'mono')+
 lab('labCal','Construye un repeat_interval','Elige las piezas y mira la expresión que resulta y sus próximas ejecuciones. Es una simulación en el navegador que sigue las reglas de Oracle; la tira de la portada funciona igual.',
   '<div class="lb"><div class="row"><label>Frecuencia <select id="bFreq"><option>MINUTELY</option><option>HOURLY</option><option selected>DAILY</option><option>WEEKLY</option><option>MONTHLY</option></select></label><label>Cada <input id="bInt" type="number" min="1" max="99" value="1" style="width:64px"></label></div>'+
   '<div class="row" id="bDays">'+['MON','TUE','WED','THU','FRI','SAT','SUN'].map(d=>'<label><input type="checkbox" value="'+d+'">'+d+'</label>').join('')+'</div>'+
   '<div class="row"><label>Hora <input id="bHour" type="text" value="23" style="width:90px" placeholder="vacío = todas"></label><label>Minuto <input id="bMin" type="text" value="59" style="width:90px"></label><label>Día del mes <input id="bMday" type="text" value="" style="width:90px" placeholder="p. ej. 1 o -1"></label></div>'+
   term('bOut')+'</div>')+
 note('exam','<p>Con <code>FREQ=DAILY</code> y sin <code>BYHOUR</code>, la tarea se ejecuta cada día <b>a la misma hora que start_date</b>. Por eso, si quieres una hora fija, pon siempre <code>BYHOUR</code>, <code>BYMINUTE</code> y <code>BYSECOND</code>.</p>')+
 note('doc','<p>La sintaxis completa está en la documentación de Oracle, en el capítulo «Scheduling Jobs with Oracle Scheduler» de la guía del administrador (el enlace que da el profesor en la diapositiva).</p>')},

{id:'t-job',title:'El job: juntar el qué y el cuándo',short:'CREATE_JOB',sub:'Crear, habilitar y comprobar la tarea.',html:
 p('Con el program y el schedule hechos, el job solo tiene que unirlos:')+
 code("BEGIN\n  DBMS_SCHEDULER.CREATE_JOB (\n    job_name      => 'my_session_count_job',\n    program_name  => 'prog_insert_session_count',\n    schedule_name => 'my_daily_2min_schedule');\nEND;\n/",'SQL · SYSTEM')+
 p('Como el program, el job <b>nace deshabilitado</b> (estado <code>DISABLED</code>) y hay que habilitarlo. En ese momento Oracle calcula la próxima ejecución y el estado pasa a <code>SCHEDULED</code>:')+
 code("EXEC dbms_scheduler.enable('my_session_count_job');\n\nSELECT job_name, state, start_date, last_start_date,\n       last_run_duration, failure_count\nFROM dba_scheduler_jobs\nWHERE job_name = 'MY_SESSION_COUNT_JOB';",'SQL · SYSTEM')+
 out("JOB_NAME              STATE      START_DATE                           FAILURE_COUNT\n--------------------- ---------- ------------------------------------ -------------\nMY_SESSION_COUNT_JOB  SCHEDULED  10-DEC-26 10.06.00.146463 AM +00:00              0",'Salida real (resumida)')+
 tbl(['Columna de DBA_SCHEDULER_JOBS','Qué cuenta'],[
   ['<code>STATE</code>','<code>DISABLED</code>, <code>SCHEDULED</code> (esperando su hora), <code>RUNNING</code>, <code>COMPLETED</code> (pasó su end_date), <code>FAILED</code>…'],
   ['<code>ENABLED</code>','<code>TRUE</code> o <code>FALSE</code>.'],
   ['<code>START_DATE</code>','Cuándo empieza a valer.'],
   ['<code>LAST_START_DATE</code>','Cuándo empezó la última ejecución.'],
   ['<code>LAST_RUN_DURATION</code>','Cuánto tardó la última ejecución.'],
   ['<code>NEXT_RUN_DATE</code>','Cuándo será la siguiente.'],
   ['<code>RUN_COUNT</code>, <code>FAILURE_COUNT</code>','Cuántas veces se ha ejecutado y cuántas ha fallado.']])+
 h3('Atajo: un job con todo dentro')+
 p('Para pruebas rápidas se puede crear el job sin program ni schedule, escribiendo la acción y la periodicidad en el propio job. Con <code>enabled => TRUE</code> se ahorra además el <code>ENABLE</code>:')+
 code("BEGIN\n  DBMS_SCHEDULER.CREATE_JOB (\n    job_name        => 'JOB_INLINE',\n    job_type        => 'PLSQL_BLOCK',\n    job_action      => 'BEGIN insert_session_count; END;',\n    start_date      => SYSTIMESTAMP,\n    repeat_interval => 'FREQ=MINUTELY;INTERVAL=5',\n    enabled         => TRUE);\nEND;\n/",'SQL · SYSTEM')+
 p('Funciona igual, pero el program y el schedule no se pueden reutilizar en otros jobs. Fíjate en que <code>job_action</code> es un texto: las comillas de dentro del bloque, si las hubiera, se escriben dobles (<code>\'\'</code>).')+
 h3('Ejecutarlo ya, sin esperar')+
 code("EXEC dbms_scheduler.run_job('my_session_count_job');",'SQL · SYSTEM')+
 p('Lanza el job en ese momento, en tu propia sesión, sin tocar su planificación. Es la forma más rápida de comprobar que funciona.')+
 note('ok','<p>Una ejecución con <code>RUN_JOB</code> en tu sesión <b>no suma</b> en <code>RUN_COUNT</code> ni queda como <code>LAST_START_DATE</code>: esas columnas solo cuentan las ejecuciones que lanza el coordinador. Las ejecuciones programadas sí aparecen en el log.</p>','Comprobado en Oracle 26ai')},

{id:'t-consultas',title:'Consultar el historial y gestionar los jobs',short:'Historial, disable y borrar',sub:'Dónde mirar si se ha ejecutado, y cómo pararlo o eliminarlo.',html:
 h3('Las vistas del planificador')+
 tbl(['Vista','Qué contiene'],[
   ['<code>DBA_SCHEDULER_PROGRAMS</code>','Los programs.'],
   ['<code>DBA_SCHEDULER_SCHEDULES</code>','Los schedules.'],
   ['<code>DBA_SCHEDULER_JOBS</code>','Los jobs: estado, próxima ejecución, contadores.'],
   ['<code>USER_SCHEDULER_JOB_LOG</code>','Una fila por operación de tus jobs: cada ejecución (<code>RUN</code>) con su estado <code>SUCCEEDED</code> o <code>FAILED</code>.'],
   ['<code>USER_SCHEDULER_JOB_RUN_DETAILS</code>','El detalle de cada ejecución: duración, error y mensaje.']])+
 p('Recuerda el prefijo de siempre: <code>DBA_</code> son todos los de la base de datos, <code>ALL_</code> los que puedes ver y <code>USER_</code> los tuyos.')+
 code("-- ejecuciones del job\nSELECT log_date, operation, status\nFROM user_scheduler_job_log\nWHERE job_name = 'MY_SESSION_COUNT_JOB';\n\n-- próxima ejecución\nSELECT job_name, next_run_date\nFROM dba_scheduler_jobs\nWHERE job_name = 'MY_SESSION_COUNT_JOB';",'SQL · SYSTEM')+
 out("LOG_DATE                              OPERATION  STATUS\n------------------------------------- ---------- ----------\n10-DEC-26 10.04.00.467861 AM +00:00   RUN        SUCCEEDED",'Salida real')+
 h3('Deshabilitar')+
 p('Para que deje de ejecutarse sin perder nada:')+
 code("EXEC dbms_scheduler.disable('my_session_count_job');",'SQL · SYSTEM')+
 p('El estado vuelve a <code>DISABLED</code>. Con <code>ENABLE</code> se reactiva y recalcula la siguiente ejecución.')+
 h3('Eliminar')+
 code("EXEC dbms_scheduler.drop_job('my_session_count_job');\nEXEC dbms_scheduler.drop_program('PROG_INSERT_SESSION_COUNT');\nEXEC dbms_scheduler.drop_schedule('MY_DAILY_2MIN_SCHEDULE');",'SQL · SYSTEM')+
 p('El orden importa: primero el <b>job</b>, luego el program y el schedule. Mientras un job use un program o un schedule, Oracle no deja borrarlos sin forzarlo (<code>force => TRUE</code>), porque dejaría el job roto.')+
 note('warn','<p>Las órdenes de borrado de este apartado no se han ejecutado al preparar estos apuntes; están tal cual las da el profesor y coinciden con la documentación de Oracle.</p>','Sin probar aquí')+
 h3('Desde SQL Developer')+
 p('En el árbol de la conexión, <b>Programador</b> agrupa todo: <i>Trabajos</i> (jobs), <i>Programas</i>, <i>Programaciones</i> (schedules), <i>Ventanas</i>… Al abrir un trabajo, la pestaña <i>Estructura</i> dibuja el schedule, el job, el program y la job class unidos.')}
];

/* ════════════════ PARTE 2 · SCRIPTS DESDE LA SHELL ════════════════ */
const P2=[
{id:'t-shell',title:'Por qué lanzar SQL desde la shell',short:'Concepto y arquitectura',sub:'La alternativa al planificador cuando el trabajo empieza fuera de la base de datos.',html:
 p('Los scripts hechos desde la <b>shell del sistema operativo</b> nos permiten lanzar comandos hacia una o varias bases de datos y <b>automatizar</b> así algunas tareas con el planificador del propio sistema operativo (<code>cron</code> en Linux). De esta forma recuperamos información de las bases de datos <b>sin conectarnos a mano</b> a cada una.')+
 dia(D.defs+
   D.box(10,80,110,52,['cron','23:59 cada día'],{})+
   D.box(160,80,160,52,['script.sh','en la shell de Linux'],{k:'k'})+
   D.box(360,80,130,52,['sqlplus -s','con un here-doc'],{k:'b'})+
   D.cyl(540,14,120,78,['BBDD 1','FREE'])+D.cyl(540,118,120,78,['BBDD 2','otra'])+
   D.box(160,170,160,40,['fichero .log'],{k:'o'})+
   D.ln('M124 106H156')+D.ln('M324 106H356',{k:'b'})+D.ln('M494 96L536 62')+D.ln('M494 116L536 150')+D.ln('M420 136C420 190 360 190 324 190',{k:'o'}),
   'Desde el sistema operativo nos conectamos a varias bases de datos, ejecutamos tareas y guardamos los resultados.','0 0 760 216')+
 tbl(['','Planificador (DBMS_SCHEDULER)','Script + cron'],[
   ['Dónde vive','Dentro de la base de datos','En el sistema operativo'],
   ['Si la base de datos está parada','No se ejecuta','Se ejecuta (puede arrancarla)'],
   ['Varias bases de datos','Una por job','Un script puede recorrer varias'],
   ['Resultado','En tablas, consultable con SQL','En ficheros de texto (log, CSV)'],
   ['Ejemplo típico','Guardar estadísticas cada 2 minutos','Parar y arrancar la base de datos, informes diarios']])+
 note('exam','<p>Arrancar y parar la base de datos <b>solo puede hacerse desde fuera</b>: un job interno no puede encender una instancia apagada. Por eso los dos primeros scripts del tema son <code>bajarbbdd.sh</code> y <code>levantarbbdd.sh</code>.</p>')},

{id:'t-script',title:'Anatomía de un script: parar y arrancar la base de datos',short:'bajarbbdd y levantarbbdd',sub:'Línea a línea, qué hace cada parte.',html:
 p('Se crea el fichero con un editor y se le dan permisos de ejecución:')+
 code("nano bajarbbdd.sh\nchmod +x bajarbbdd.sh\n./bajarbbdd.sh",'Terminal · usuario oracle')+
 h3('bajarbbdd.sh')+
 code("export ORACLE_SID=FREE\nexport ORAENV_ASK=NO\n. oraenv\nsqlplus -s '/ as sysdba' << eof\nshutdown immediate\nexit\neof\nlsnrctl stop",'bajarbbdd.sh')+
 dl([['export ORACLE_SID=FREE','Qué instancia vamos a usar. En las diapositivas es <code>ds01</code>; en el contenedor de clase, <code>FREE</code>.'],
     ['export ORAENV_ASK=NO','Para que <code>oraenv</code> <b>no pregunte</b> qué SID queremos: lo toma de <code>ORACLE_SID</code>. Sin esto, el script se quedaría esperando a que alguien escriba.'],
     ['. oraenv','Ejecuta el script <code>oraenv</code> <b>en la shell actual</b> (por eso el punto y el espacio) y deja preparadas las variables de entorno: <code>ORACLE_HOME</code>, <code>PATH</code>… Si lo lanzaras sin el punto, las variables se quedarían en una shell hija y se perderían.'],
     ['sqlplus -s \'/ as sysdba\'','Abre SQL*Plus en modo silencioso (<code>-s</code>: sin cabecera ni banner) conectado como SYSDBA por autenticación del sistema operativo.'],
     ['<< eof … eof','Un <b>here-document</b>: todo lo que hay entre <code>&lt;&lt; eof</code> y la línea <code>eof</code> se le pasa a SQL*Plus como si lo escribieras tú. La palabra puede ser cualquiera, pero la de cierre tiene que ir sola en su línea y al principio.'],
     ['shutdown immediate / exit','Los comandos que se ejecutan dentro de SQL*Plus. El <code>exit</code> cierra SQL*Plus para que el script continúe.'],
     ['lsnrctl stop','Ya fuera de SQL*Plus, para el listener.']])+
 h3('levantarbbdd.sh')+
 p('El orden se invierte: primero el listener, luego la base de datos.')+
 code("lsnrctl start\nexport ORACLE_SID=FREE\nexport ORAENV_ASK=NO\n. oraenv\nsqlplus -s '/ as sysdba' << eof\nstartup\nexit\neof",'levantarbbdd.sh')+
 out("Database closed.\nDatabase dismounted.\nORACLE instance shut down.\n...\nORACLE instance started.\nDatabase mounted.\nDatabase opened.",'Salida real de los dos scripts, uno detrás de otro')+
 note('ok','<p>Los dos scripts se han ejecutado en un contenedor de prueba con la imagen de clase. La única línea que escribe <code>oraenv</code> es <code>The Oracle base remains unchanged with value /opt/oracle</code>, que es normal.</p>','Comprobado en Oracle 26ai')+
 note('warn','<p>En Docker no hace falta (ni conviene) parar la base de datos así para apagar el equipo: <code>docker stop Oracle-ASIR2</code> ya la para de forma ordenada. Los scripts sirven para entender el mecanismo y para servidores reales.</p>')},

{id:'t-pdb',title:'Ejecutar contra una PDB',short:'Scripts contra la PDB',sub:'Por qué tus tablas no aparecen si te conectas como SYSDBA sin más.',html:
 p('Al conectar con <code>\'/ as sysdba\'</code> entras en el <b>contenedor raíz</b> (<code>CDB$ROOT</code>). Pero los usuarios y las tablas de clase (SCOTT, las de los logs…) están en la base de datos conectable <code>FREEPDB1</code>. Antes de consultar nada hay que cambiar de contenedor, como puso el profesor en Classroom:')+
 code("export ORACLE_SID=FREE\nexport ORAENV_ASK=NO\n. oraenv\nsqlplus -s '/ as sysdba' << eof\nalter session set container=freepdb1;\nselect * from dba_tablespaces;\nexit\neof",'Script contra la PDB')+
 p('La otra opción es conectar directamente a la PDB con usuario y contraseña a través del listener: <code>sqlplus -s system/contraseña@localhost/freepdb1</code>. Funciona, pero deja la contraseña escrita en el script, que cualquiera con acceso al fichero puede leer.')+
 note('info','<p>Si el script muestra «Session altered.» en el resultado, es el mensaje del <code>ALTER SESSION</code>. Para que no ensucie el log, pon <code>set feedback off</code> justo antes.</p>')},

{id:'t-salida',title:'Guardar el resultado en un fichero',short:'Logs, SPOOL y CSV',sub:'Redirección, SPOOL, formato de salida y CSV.',html:
 h3('Redirigir la salida del script')+
 p('Lo más sencillo es redirigir todo lo que escribe SQL*Plus a un fichero con <code>&gt;</code> (sobrescribe) o <code>&gt;&gt;</code> (añade al final). Poner la fecha en el nombre evita machacar el log del día anterior:')+
 code("LOG=/home/oracle/logs/usuarios_$(date +%Y%m%d_%H%M).log\nsqlplus -s '/ as sysdba' << eof > \"$LOG\"\nset feedback off\nalter session set container=freepdb1;\nset pagesize 100 linesize 120\ncol username format a25\nselect username, created, account_status\nfrom dba_users\nwhere oracle_maintained = 'N'\norder by created;\nexit\neof",'usuarios.sh')+
 out("USERNAME                  CREATED   ACCOUNT_STATUS\n------------------------- --------- --------------\nPDBADMIN                  05-JUL-26 OPEN\nSCOTT                     10-DEC-26 OPEN",'Contenido del log (real)')+
 p('<code>oracle_maintained = \'N\'</code> deja fuera las decenas de usuarios internos de Oracle (SYS, SYSTEM, AUDSYS…) y muestra solo los creados por nosotros.')+
 h3('SPOOL, desde dentro de SQL*Plus')+
 p('Lo que el profesor indicó en Classroom: <code>SPOOL</code> copia en un fichero todo lo que aparece en pantalla desde ese momento, hasta <code>SPOOL OFF</code>.')+
 code("spool /home/oracle/logs/resultado.log\nselect count(*) sinonimos_publicos from dba_synonyms where owner = 'PUBLIC';\nspool off",'SQL*Plus')+
 p('En Windows, con SQL*Plus instalado en el equipo, la ruta es de Windows: <code>spool C:\\resultado.log</code>.')+
 note('bad','<p><code>SP2-0606: Cannot create SPOOL file "/tmp/t4/sinonimos.log"</code>: el usuario del sistema que ejecuta SQL*Plus (en Docker, <code>oracle</code>) no tiene permiso para escribir en esa carpeta, o la carpeta no existe. Usa una carpeta suya, como <code>/home/oracle</code> o <code>/tmp</code>.</p>')+
 h3('Ajustar el formato')+
 tbl(['Orden de SQL*Plus','Efecto'],[
   ['<code>set pagesize 100</code>','Filas por página; la cabecera se repite en cada página. <code>0</code> quita cabeceras y saltos.'],
   ['<code>set linesize 150</code>','Ancho de línea, para que las columnas no se partan.'],
   ['<code>set feedback off</code>','Quita los «N rows selected», «Session altered»…'],
   ['<code>set heading off</code>','Quita los nombres de columna.'],
   ['<code>col nombre format a20</code>','Ancho de una columna de texto.']])+
 h3('Exportar en CSV')+
 p('El profesor dio este truco: <code>select /*csv*/ username, user_id, created from dba_users;</code>. Ese comentario especial lo entiende <b>SQL Developer</b> (y SQLcl), que devuelve el resultado separado por comas al ejecutarlo como script (F5).')+
 p('En SQL*Plus, que es lo que lanzan los scripts de la shell, el comentario <b>se ignora</b>. Allí se usa <code>set markup csv on</code> (desde la versión 12.2):')+
 code("set markup csv on\nset feedback off\nselect username, user_id, created from dba_users where oracle_maintained = 'N';",'SQL*Plus')+
 out("\"USERNAME\",\"USER_ID\",\"CREATED\"\n\"PDBADMIN\",135,\"05-JUL-26\"\n\"SCOTT\",136,\"10-DEC-26\"",'Salida real')+
 note('ok','<p>Con <code>select /*csv*/</code> en SQL*Plus 23.26 la salida sale en columnas normales, no en CSV. Con <code>set markup csv on</code> sale el CSV de arriba.</p>','Comprobado en Oracle 26ai')},

{id:'t-cron',title:'Programar el script con cron',short:'cron',sub:'El planificador del sistema operativo.',html:
 p('Un script que hay que lanzar a mano no automatiza nada. En Linux se programa con <b>cron</b>: cada usuario tiene una tabla (<i>crontab</i>) con una línea por tarea. Se edita con <code>crontab -e</code> y se consulta con <code>crontab -l</code>.')+
 p('Cada línea tiene <b>cinco campos de tiempo</b> y después la orden:')+
 code("# min  hora  día-mes  mes  día-semana   orden\n  59   23    *        *    *            /home/oracle/scripts/usuarios.sh\n  0    7     *        *    1-5          /home/oracle/scripts/levantarbbdd.sh\n  */10 *     *        *    *            /home/oracle/scripts/espacio.sh >> /home/oracle/logs/espacio.log 2>&1",'crontab -e')+
 tbl(['Campo','Valores','Ejemplo'],[
   ['Minuto','0–59','<code>59</code>'],['Hora','0–23','<code>23</code>'],['Día del mes','1–31','<code>1</code>'],['Mes','1–12','<code>*</code> (todos)'],['Día de la semana','0–7 (0 y 7 son domingo)','<code>1-5</code> (lunes a viernes)']])+
 p('<code>*</code> significa «todos», <code>1-5</code> un rango, <code>1,15</code> una lista y <code>*/10</code> «cada 10».')+
 lab('labCron','Lee una línea de crontab','Escribe los cinco campos y mira cómo se interpretan.',
   '<div class="lb"><div class="row"><label>Línea <input id="crIn" type="text" value="59 23 * * *" style="width:220px"></label></div>'+term('crOut')+'</div>')+
 note('bad','<p>Cron ejecuta el script <b>con un entorno casi vacío</b>: no carga el perfil del usuario, así que no conoce <code>ORACLE_HOME</code> ni dónde está <code>sqlplus</code>. Por eso los scripts empiezan con <code>export ORACLE_SID</code>, <code>ORAENV_ASK=NO</code> y <code>. oraenv</code>: el script se prepara el entorno él solo y funciona igual desde cron que a mano.</p>','El fallo más típico con cron')+
 note('warn','<p>La imagen de Docker de Oracle no trae cron instalado: en clase se programa en la máquina virtual o en el servidor, no dentro del contenedor. Las líneas de crontab de este apartado no se han ejecutado al preparar los apuntes.</p>','Sin probar aquí')}
];

/* ════════════════ PARTE 3 · DISPARADORES ════════════════ */
const P3=[
{id:'t-trigconcepto',title:'Qué es un disparador',short:'Concepto, usos y tipos',sub:'Código que se ejecuta solo cuando ocurre un evento.',html:
 p('Un <b>disparador</b> (<i>trigger</i>) es un <b>bloque PL/SQL almacenado que se ejecuta automáticamente cuando se producen ciertos eventos</b>: alguien modifica una tabla, un usuario se conecta, se borra un objeto… Nadie lo llama: el evento lo dispara.')+
 p('Es la diferencia con el planificador. Un job se ejecuta <b>por tiempo</b> («a las 23:59»); un trigger, <b>por lo que pasa</b> («cada vez que alguien cambie un salario»).')+
 h3('Para qué se usan')+
 '<ul><li>Implementar restricciones de <b>seguridad</b> o de <b>integridad</b> que no se pueden expresar con una constraint.</li><li><b>Prevenir transacciones erróneas</b>.</li><li>Aplicar <b>reglas administrativas complejas</b>.</li><li><b>Generar automáticamente</b> valores determinados (una fecha de alta, un código).</li><li><b>Auditar</b> actualizaciones y enviar alertas.</li><li>Gestionar <b>réplicas</b> remotas de tablas.</li></ul>'+
 note('warn','<p><b>No abusar.</b> Cada trigger añade trabajo a la operación que lo dispara: un trigger <code>FOR EACH ROW</code> en una tabla grande se ejecuta millones de veces. Muchos triggers degradan el rendimiento del sistema y hacen difícil entender por qué pasa lo que pasa.</p>')+
 h3('Tres tipos')+
 dl([['De tabla','Asociados a una <b>tabla</b>. Se disparan con una operación DML (<code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>) sobre ella.'],
     ['De sustitución','Asociados a una <b>vista</b>. Se disparan con una operación DML sobre la vista y la <b>sustituyen</b> (<code>INSTEAD OF</code>).'],
     ['De sistema','Se disparan con <b>eventos del sistema</b> (arranque, parada, conexión, errores) o con <b>instrucciones DDL</b> (<code>CREATE</code>, <code>DROP</code>, <code>ALTER</code>…).']])+
 h3('Permisos')+
 tbl(['Para…','Privilegio'],[
   ['Crear triggers en tu propio esquema','<code>CREATE TRIGGER</code>'],
   ['Crear triggers en esquemas de otros usuarios','<code>CREATE ANY TRIGGER</code>'],
   ['Crear triggers de sistema <code>ON DATABASE</code>','<code>ADMINISTER DATABASE TRIGGER</code>']])+
 note('exam','<p><b>Si un trigger falla, se hace ROLLBACK de todo</b>: de lo que hizo el trigger y también de la instrucción que lo disparó. Si un trigger de auditoría da error, el <code>UPDATE</code> del usuario tampoco se hace.</p>')},

{id:'t-trigtabla',title:'Disparadores de tabla: la sintaxis',short:'Sintaxis de tabla',sub:'Cuándo, con qué operación, sobre qué columnas y cuántas veces.',html:
 code("CREATE [OR REPLACE] TRIGGER nombre_trigger\n{BEFORE | AFTER}\n{DELETE | INSERT | UPDATE [OF lista_columnas]}\nON nombre_tabla\n[FOR EACH {STATEMENT | ROW [WHEN (condición)]}]\n-- cuerpo del trigger\n[DECLARE ...]\nBEGIN\n  ...\n[EXCEPTION ...]\nEND;\n/",'Sintaxis')+
 dl([['BEFORE | AFTER','<b>Cuándo</b>: antes o después de que se haga la operación. Con <code>BEFORE</code> aún puedes cambiar los valores que se van a guardar o impedir la operación; con <code>AFTER</code> el cambio ya está hecho (típico de auditoría).'],
     ['DELETE | INSERT | UPDATE','<b>En qué operación</b>. Es el evento de disparo.'],
     ['UPDATE OF columnas','<b>Sobre qué columnas</b>: solo se dispara si el <code>UPDATE</code> toca alguna de ellas. <code>UPDATE OF sal</code> no salta con <code>UPDATE emp SET comm = 10</code>.'],
     ['ON tabla','La tabla vigilada.'],
     ['FOR EACH STATEMENT','Es el valor <b>por defecto</b>: el trigger se ejecuta <b>una vez</b> por sentencia, afecte a 0, 1 o 1000 filas.'],
     ['FOR EACH ROW','Se ejecuta <b>una vez por cada fila afectada</b>. Es el único en el que existen <code>:old</code> y <code>:new</code>.'],
     ['WHEN (condición)','Solo con <code>FOR EACH ROW</code>. El trigger se ejecuta solo para las filas que cumplen la condición. Es una condición <b>SQL</b>, no PL/SQL, y <b>no puede incluir una consulta</b>.']])+
 note('bad','<p>Tres errores que da Oracle si te saltas las reglas de <code>WHEN</code>, todos comprobados:</p><ul><li><code>WHEN (:old.job=\'SALESMAN\')</code> → <code>ORA-25000: invalid use of bind variable in trigger WHEN clause</code>. Dentro de <code>WHEN</code>, <code>old</code> y <code>new</code> van <b>sin los dos puntos</b>.</li><li><code>WHEN (old.deptno IN (SELECT deptno FROM dept))</code> → <code>ORA-02251: subquery not allowed here</code>.</li><li><code>WHEN</code> en un trigger sin <code>FOR EACH ROW</code> → <code>ORA-04077: WHEN clause cannot be used with table level triggers</code>.</li></ul>','Errores con WHEN')+
 h3('Primer ejemplo: auditar subidas de salario')+
 p('Creamos una tabla de auditoría con una sola columna de texto y un trigger que apunte en ella cada cambio de salario:')+
 code("CREATE TABLE auditaremple (col1 VARCHAR2(200));\n\nCREATE OR REPLACE TRIGGER audit_subida_salario\nAFTER UPDATE OF sal\nON emp\nFOR EACH ROW\nBEGIN\n  INSERT INTO auditaremple VALUES ('Subida salario empleado'||:old.empno);\nEND;\n/",'SQL · SCOTT')+
 code("UPDATE emp SET sal = sal*1.02 WHERE deptno = 10;   -- 3 filas\nUPDATE emp SET comm = 10 WHERE empno = 7369;        -- no toca sal\nSELECT * FROM auditaremple;",'Prueba')+
 out("COL1\n-------------------------------\nSubida salario empleado7782\nSubida salario empleado7839\nSubida salario empleado7934",'Salida real')+
 p('Tres filas en la auditoría, una por cada empleado del departamento 10, porque es <code>FOR EACH ROW</code>. El cambio de comisión no aparece: no toca la columna <code>sal</code>.')+
 h3('Auditar borrados, solo de vendedores')+
 code("CREATE OR REPLACE TRIGGER audit_borrado_emple_cond\nBEFORE DELETE\nON emp\nFOR EACH ROW\nWHEN (old.job = 'SALESMAN')\nBEGIN\n  INSERT INTO auditaremple VALUES ('Borrado empleado'||'*'||:old.empno||\n         '*'||:old.ename||'*dpto:'||:old.deptno);\nEND;\n/",'SQL · SCOTT')+
 code("DELETE FROM emp WHERE deptno = 30;   -- borra 6 empleados",'Prueba')+
 out("6 rows deleted.\n\nCOL1\n-------------------------------------\nBorrado empleado*7499*ALLEN*dpto:30\nBorrado empleado*7521*WARD*dpto:30\nBorrado empleado*7654*MARTIN*dpto:30\nBorrado empleado*7844*TURNER*dpto:30",'Salida real')+
 p('Se borran seis empleados, pero solo se auditan los cuatro <code>SALESMAN</code>: BLAKE (MANAGER) y JAMES (CLERK) no cumplen el <code>WHEN</code>. Sin el <code>WHEN</code> (la versión <code>audit_borrado_emple</code> de las diapositivas) se apuntarían los seis.')+
 note('warn','<p>En la diapositiva la condición aparece como <code>WHEN (old.job=`SALESMAN\')</code>, con una comilla invertida al principio: es un fallo de PowerPoint. Hay que escribir comillas simples normales, <code>\'SALESMAN\'</code>.</p>','Ojo con los apuntes')},

{id:'t-oldnew',title:':OLD y :NEW',short:':OLD y :NEW',sub:'El valor de la fila antes y después del cambio.',html:
 p('En un trigger <code>FOR EACH ROW</code>, Oracle deja ver la fila que se está tratando con dos registros:')+
 dl([['<code>:old.columna</code>','El valor <b>anterior</b> a la operación.'],['<code>:new.columna</code>','El valor <b>posterior</b>, el que va a quedar guardado.']])+
 p('Lo que contienen depende de la operación, porque no siempre hay un «antes» o un «después»:')+
 tbl(['Operación',':old.columna',':new.columna'],[
   ['<code>INSERT</code>','<code>NULL</code> (la fila no existía)','El valor nuevo'],
   ['<code>UPDATE</code>','El valor anterior','El valor nuevo'],
   ['<code>DELETE</code>','El valor anterior','<code>NULL</code> (la fila deja de existir)']])+
 note('warn','<p>La tabla de la diapositiva 13 sale descolocada al exportarla a PDF. La correcta es esta: en <code>INSERT</code> no hay valor anterior y en <code>DELETE</code> no hay valor nuevo.</p>','Ojo con los apuntes')+
 lab('labOldNew','Mira qué ve el trigger','Elige una operación sobre SMITH (empno 7369, sal 800) y comprueba qué valen :old y :new en un trigger de fila.',
   '<div class="lb"><div class="row">'+seg('onOp',[['ins','INSERT'],['upd','UPDATE sal = 880'],['del','DELETE']])+'</div>'+term('onOut')+'</div>')+
 h3('Reglas que hay que saber')+
 '<ul><li>Solo existen en triggers de fila. En uno de sentencia, Oracle no compila: <code>ORA-04082: NEW or OLD references not allowed in table level triggers</code>.</li><li>Dentro del <code>WHEN</code> se escriben sin los dos puntos: <code>WHEN (new.sal &gt; old.sal)</code>.</li><li>En un trigger <b>BEFORE</b> de fila se puede <b>modificar <code>:new</code></b> y así cambiar lo que se guarda. En uno <b>AFTER</b> ya es tarde: <code>ORA-04084: cannot change NEW values for this trigger type</code>.</li></ul>'+
 code("CREATE OR REPLACE TRIGGER t_mayus\nBEFORE INSERT OR UPDATE ON dept\nFOR EACH ROW\nBEGIN\n  :new.dname := UPPER(:new.dname);\nEND;\n/\nINSERT INTO dept VALUES (70, 'marketing', 'madrid');\nSELECT * FROM dept WHERE deptno = 70;",'SQL · SCOTT')+
 out("    DEPTNO DNAME          LOC\n---------- -------------- -------\n        70 MARKETING      madrid",'Salida real')+
 h3('El ejercicio del 5 %')+
 p('Insertar en <code>auditaremple</code> cualquier cambio de salario que supere el 5 %, con fecha y hora, usuario, empleado y salarios anterior y posterior:')+
 code("CREATE OR REPLACE TRIGGER auditar_salario_pct\nAFTER UPDATE OF sal\nON emp\nFOR EACH ROW\nWHEN (ABS(new.sal - old.sal) > 0.05 * old.sal)\nBEGIN\n  INSERT INTO auditaremple VALUES (\n    TO_CHAR(SYSDATE,'DD/MM/YY*HH24:MI*')||USER||'*'||:old.empno||\n    ' Cambio salario supera 5% '||:old.sal||'*'||:new.sal);\nEND;\n/",'SQL · SCOTT')+
 code("UPDATE emp SET sal = sal*1.03 WHERE empno = 7369;   -- 3 %: no se apunta\nUPDATE emp SET sal = sal*1.10 WHERE empno = 7499;   -- 10 %: sí",'Prueba')+
 out("10/12/26*10:05*SCOTT*7499 Cambio salario supera 5% 1600*1760",'La fila que deja el trigger')+
 p('<code>ABS</code> hace que cuente también una bajada de más del 5 %. <code>USER</code> devuelve el usuario conectado.')+
 note('warn','<p>En la diapositiva, el paréntesis de cierre del <code>VALUES</code> está en la línea equivocada y al bloque le falta la <code>/</code> final. La versión de arriba es la que compila.</p>','Ojo con los apuntes')},

{id:'t-orden',title:'Orden de ejecución',short:'Orden de ejecución',sub:'Qué se ejecuta antes cuando hay varios triggers sobre la misma tabla.',html:
 p('Si sobre una tabla hay triggers de los cuatro tipos posibles, una sentencia DML los ejecuta siempre en este orden:')+
 steps([['BEFORE … FOR EACH STATEMENT','Una vez, antes de tocar ninguna fila.'],['BEFORE … FOR EACH ROW','Para cada fila, justo antes de cambiarla.'],['Se hace el INSERT, UPDATE o DELETE de esa fila',''],['AFTER … FOR EACH ROW','Para cada fila, justo después de cambiarla.'],['AFTER … FOR EACH STATEMENT','Una vez, al final de todo.']])+
 p('Los pasos 2 a 4 se repiten <b>por cada fila</b>, así que con tres filas el orden real es el siguiente. Es la salida de Oracle con cuatro triggers que escriben su nombre con <code>DBMS_OUTPUT</code>:')+
 code("UPDATE emp SET sal = sal WHERE deptno = 10;",'SQL · SCOTT, con SERVEROUTPUT ON')+
 out("1 BEFORE sentencia\n2 BEFORE fila CLARK\n3 AFTER fila CLARK\n2 BEFORE fila KING\n3 AFTER fila KING\n2 BEFORE fila MILLER\n3 AFTER fila MILLER\n4 AFTER sentencia\n\n3 rows updated.",'Salida real')+
 lab('labOrden','Simula una sentencia','Elige la sentencia y los triggers que existen sobre EMP.',
   '<div class="lb"><div class="row"><label>Sentencia <select id="orSt"><option value="10">UPDATE emp SET sal = sal WHERE deptno = 10 (3 filas)</option><option value="20">DELETE FROM emp WHERE deptno = 20 (5 filas)</option><option value="1">INSERT INTO emp … (1 fila)</option><option value="0">UPDATE emp SET sal = sal WHERE deptno = 99 (0 filas)</option></select></label></div>'+
   '<div class="row"><label><input type="checkbox" id="or1" checked>BEFORE sentencia</label><label><input type="checkbox" id="or2" checked>BEFORE fila</label><label><input type="checkbox" id="or3" checked>AFTER fila</label><label><input type="checkbox" id="or4" checked>AFTER sentencia</label></div>'+term('orOut')+'</div>')+
 note('exam','<p>Con una sentencia que no afecta a ninguna fila (<code>WHERE deptno = 99</code>), los triggers <b>de sentencia se ejecutan igualmente</b> y los de fila no se ejecutan ninguna vez. Comprobado: salen «1 BEFORE sentencia» y «4 AFTER sentencia» y luego «0 rows updated».</p>')},

{id:'t-predicados',title:'Varios eventos en un trigger',short:'INSERTING, UPDATING…',sub:'Unir eventos con OR y saber cuál lo ha disparado.',html:
 p('Un mismo trigger puede vigilar varios eventos uniéndolos con <code>OR</code>: <code>BEFORE DELETE OR UPDATE ON emp</code>. Dentro del cuerpo, unos <b>predicados</b> dicen qué operación lo ha disparado:')+
 tbl(['Predicado','Es TRUE si el trigger lo ha disparado…'],[
   ['<code>INSERTING</code>','un INSERT'],['<code>DELETING</code>','un DELETE'],['<code>UPDATING</code>','cualquier UPDATE'],['<code>UPDATING(\'SAL\')</code>','un UPDATE que modifica la columna SAL']])+
 code("CREATE OR REPLACE TRIGGER prueba\nBEFORE INSERT OR UPDATE OR DELETE ON emp\nBEGIN\n  IF INSERTING THEN\n    DBMS_OUTPUT.PUT_LINE('Alta');\n  ELSIF DELETING THEN\n    DBMS_OUTPUT.PUT_LINE('Baja');\n  ELSIF UPDATING('SAL') THEN\n    DBMS_OUTPUT.PUT_LINE('Cambio de salario');\n  ELSIF UPDATING THEN\n    DBMS_OUTPUT.PUT_LINE('Otro cambio');\n  END IF;\nEND;\n/",'SQL · SCOTT')+
 h3('Las dos preguntas de la práctica en casa')+
 p('<b>¿Al modificar el salario se entra por <code>UPDATING(\'SAL\')</code> y por <code>UPDATING</code>?</b> Los dos predicados son verdaderos a la vez. Pero en una cadena <code>IF … ELSIF</code> solo se ejecuta la <b>primera rama</b> que se cumple, así que el orden importa: <code>UPDATING(\'SAL\')</code> tiene que ir <b>antes</b> que <code>UPDATING</code>; al revés, nunca se llegaría a la rama del salario.')+
 out("UPDATE emp SET sal = sal WHERE empno = 7369\n  updating('SAL')  = TRUE\n  updating         = TRUE\n  -> en el IF/ELSIF entra solo por: UPDATING('SAL')\n\nUPDATE emp SET comm = comm WHERE empno = 7369\n  updating         = TRUE\n  updating('COMM') = TRUE",'Comprobado con IF independientes')+
 p('Otra cosa comprobada al hacer la práctica: si el evento se escribe <code>BEFORE INSERT OR DELETE OR UPDATE OF sal OR UPDATE ON emp</code>, Oracle lo acepta, pero <b>se queda con <code>UPDATE OF sal</code></b> (en <code>USER_TRIGGER_COLS</code> aparece la columna SAL) y el trigger <b>no salta</b> con un UPDATE que solo toca COMM. Si quieres que salte con cualquier UPDATE, pon solo <code>UPDATE</code> y distingue después con <code>UPDATING(\'SAL\')</code>.')+
 lab('labPred','¿Qué predicados son verdaderos?','Elige qué columnas cambia el UPDATE.',
   '<div class="lb"><div class="row"><label><input type="checkbox" id="prSal" checked>SET sal = …</label><label><input type="checkbox" id="prComm">SET comm = …</label><label><input type="checkbox" id="prOf">el trigger es <code>UPDATE OF sal</code></label></div><div class="flags" id="prFlags"></div>'+term('prOut')+'</div>')+
 p('<b>¿Se pueden mezclar BEFORE y AFTER en los eventos</b> (<code>BEFORE INSERT OR AFTER DELETE…</code>)? <b>No.</b> Un trigger tiene un único momento; la mezcla no compila:')+
 out("before insert or after delete on emp\n                 *\nERROR at line 2:\nORA-04072: invalid trigger type",'Salida real')+
 p('Si necesitas las dos cosas, se hacen dos triggers (uno BEFORE INSERT y otro AFTER DELETE).')+
 note('doc','<p>Oracle tiene además los <b>triggers compuestos</b> (<code>COMPOUND TRIGGER</code>), que reúnen en un solo objeto secciones BEFORE y AFTER, de sentencia y de fila. No entran en el tema, pero es lo que se usa en la vida real para esquivar el error de tabla mutante del apartado siguiente.</p>')},

{id:'t-restric',title:'Lo que no se puede hacer dentro de un trigger',short:'Restricciones',sub:'COMMIT, DDL y tablas mutantes.',html:
 h3('En todos los triggers')+
 '<ul><li><b>Ni COMMIT, ni ROLLBACK, ni SAVEPOINT</b>, salvo con el <code>PRAGMA</code> que se explica abajo. El trigger forma parte de la transacción de quien lo disparó; confirmarla a medias rompería esa transacción.</li><li><b>Ni llamadas a procedimientos</b> que hagan lo anterior.</li><li><b>Ni comandos DDL</b> (<code>CREATE</code>, <code>DROP</code>, <code>ALTER</code>), porque en Oracle todo DDL hace un COMMIT implícito.</li></ul>'+
 code("CREATE OR REPLACE TRIGGER t_commit\nAFTER INSERT ON dept FOR EACH ROW\nBEGIN\n  COMMIT;\nEND;\n/\nINSERT INTO dept VALUES (50, 'X', 'Y');",'SQL · SCOTT')+
 out("ORA-04092: cannot COMMIT in a trigger\nORA-06512: at \"SCOTT.T_COMMIT\", line 1\nORA-04088: error during execution of trigger 'SCOTT.T_COMMIT'",'Salida real: se crea, pero falla al dispararse')+
 h3('La excepción: PRAGMA AUTONOMOUS_TRANSACTION')+
 p('Con esta directiva en el <code>DECLARE</code>, el trigger trabaja en una <b>transacción autónoma</b>, independiente de la principal, y entonces sí puede (y debe) hacer COMMIT. Lo que guarda <b>se queda aunque la operación principal se deshaga</b>, que es justo lo que se quiere en una auditoría de intentos:')+
 code("CREATE OR REPLACE TRIGGER t_auton\nAFTER INSERT ON dept FOR EACH ROW\nDECLARE\n  PRAGMA AUTONOMOUS_TRANSACTION;\nBEGIN\n  INSERT INTO auditaremple VALUES ('alta dept '||:new.deptno);\n  COMMIT;\nEND;\n/\nINSERT INTO dept VALUES (60, 'X', 'Y');\nROLLBACK;\nSELECT * FROM auditaremple;",'SQL · SCOTT')+
 out("COL1\n-------------\nalta dept 60",'Salida real: el departamento 60 no existe, pero la auditoría sí quedó')+
 h3('Solo en triggers de fila')+
 p('En los triggers <code>FOR EACH ROW</code> (y en los de sentencia disparados por un <code>ON DELETE CASCADE</code>):')+
 '<ul><li>No se pueden <b>consultar ni modificar las tablas que se están modificando</b> en esa misma sesión. Oracle llama a esa tabla <b>tabla mutante</b>.</li><li>No se pueden cambiar columnas que sean <b>clave primaria, única o ajena</b> de tablas que la sentencia original tenga que consultar o actualizar.</li></ul>'+
 code("CREATE OR REPLACE TRIGGER t_mutante\nAFTER UPDATE OF sal ON emp FOR EACH ROW\nDECLARE\n  n NUMBER;\nBEGIN\n  SELECT count(*) INTO n FROM emp;   -- consulta la tabla que está cambiando\nEND;\n/\nUPDATE emp SET sal = sal WHERE empno = 7369;",'SQL · SCOTT')+
 out("ORA-04091: table SCOTT.EMP is mutating, trigger/function may not see it\nORA-06512: at \"SCOTT.T_MUTANTE\", line 2\nORA-04088: error during execution of trigger 'SCOTT.T_MUTANTE'",'Salida real')+
 p('El razonamiento: a mitad de un UPDATE de varias filas, la tabla está a medio cambiar, y un SELECT sobre ella daría un resultado que depende del orden en que Oracle procese las filas. Oracle prefiere dar error. La salida sencilla es hacer esa consulta en un trigger <b>de sentencia</b>, que se ejecuta cuando la tabla ya está estable.')+
 note('exam','<p>Tres números para reconocer: <b>ORA-04092</b> (COMMIT en un trigger), <b>ORA-04091</b> (tabla mutante) y <b>ORA-04088</b> (la línea que acompaña a todo error producido dentro de un trigger).</p>')},

{id:'t-instead',title:'Disparadores de sustitución (INSTEAD OF)',short:'De sustitución',sub:'Hacer modificable una vista que Oracle no sabe modificar.',html:
 p('Los disparadores de sustitución:')+
 '<ul><li>Van asociados a <b>vistas</b>, nunca a tablas (<code>ORA-25002: cannot create INSTEAD OF triggers on tables</code>).</li><li>Se ejecutan <b>en lugar de</b> la instrucción que los provoca (<code>INSTEAD OF</code>).</li><li>Siempre son <b>FOR EACH ROW</b>.</li></ul>'+
 code("CREATE [OR REPLACE] TRIGGER nombre_trigger\nINSTEAD OF {DELETE | INSERT | UPDATE [OF lista_columnas]}\nON nombre_vista\n-- cuerpo del trigger",'Sintaxis')+
 h3('Para qué sirven')+
 p('Una vista que junta dos tablas no se puede modificar directamente: Oracle no sabe en cuál de las dos meter cada dato.')+
 code("CREATE OR REPLACE VIEW v_emp_dept AS\n  SELECT e.empno, e.ename, d.deptno, d.dname\n  FROM emp e JOIN dept d ON e.deptno = d.deptno;\n\nINSERT INTO v_emp_dept VALUES (8000, 'NUEVO', 80, 'NUEVODEP');",'SQL · SCOTT')+
 out("ORA-01776: cannot modify more than one base table through a join view",'Salida real')+
 p('Con un trigger <code>INSTEAD OF</code> le explicamos qué hacer: crear el departamento si no existe y después el empleado.')+
 dia(D.defs+D.box(10,60,190,54,['INSERT INTO v_emp_dept'],{mono:1})+D.box(250,60,190,54,['t_v_emp_dept','INSTEAD OF INSERT'],{k:'v'})+D.box(500,10,240,46,['INSERT INTO dept','si el 80 no existe'],{k:'b'})+D.box(500,118,240,46,['INSERT INTO emp','el empleado 8000'],{k:'g'})+
   D.ln('M204 87H246')+D.ln('M444 80C470 70 470 40 496 36',{k:'b'})+D.ln('M444 96C470 104 470 136 496 140',{k:'g'}),
   'La inserción en la vista no se hace: en su lugar se ejecuta el trigger, que inserta en las dos tablas.','0 0 760 176')+
 code("CREATE OR REPLACE TRIGGER t_v_emp_dept\nINSTEAD OF INSERT ON v_emp_dept\nFOR EACH ROW\nDECLARE\n  n NUMBER;\nBEGIN\n  SELECT count(*) INTO n FROM dept WHERE deptno = :new.deptno;\n  IF n = 0 THEN\n    INSERT INTO dept (deptno, dname) VALUES (:new.deptno, :new.dname);\n  END IF;\n  INSERT INTO emp (empno, ename, deptno) VALUES (:new.empno, :new.ename, :new.deptno);\nEND;\n/\nINSERT INTO v_emp_dept VALUES (8000, 'NUEVO', 80, 'NUEVODEP');\nSELECT * FROM v_emp_dept WHERE empno = 8000;",'SQL · SCOTT')+
 out("     EMPNO ENAME          DEPTNO DNAME\n---------- ---------- ---------- --------------\n      8000 NUEVO              80 NUEVODEP",'Salida real')+
 note('info','<p>Aquí el trigger sí puede consultar <code>dept</code>: la tabla que «se modifica» para Oracle es la vista, no <code>dept</code>, así que no hay tabla mutante.</p>')},

{id:'t-sistema',title:'Disparadores de sistema',short:'De sistema',sub:'Eventos de la instancia, de las sesiones y del DDL.',html:
 p('Se asocian a <b>eventos del sistema</b> o a una instrucción <b>DDL</b>:')+
 code("CREATE [OR REPLACE] TRIGGER nombre_trigger\n{BEFORE | AFTER} {lista de eventos DDL | lista de eventos del sistema}\nON {DATABASE | SCHEMA}\n[WHEN (condición)]\n-- cuerpo del trigger",'Sintaxis')+
 dl([['ON DATABASE','Se dispara siempre que ocurra el evento, lo haga quien lo haga. Necesita el privilegio <b>ADMINISTER DATABASE TRIGGER</b>.'],
     ['ON SCHEMA','Se dispara si el evento ocurre en el esquema del dueño del trigger. Con <code>ON otro_usuario.SCHEMA</code>, en el de ese usuario.']])+
 note('ok','<p>Los apuntes dicen que los triggers de sistema necesitan <code>ADMINISTER DATABASE TRIGGER</code>. Al probarlo, ese privilegio solo se exige para los <code>ON DATABASE</code>: SCOTT, con solo <code>CREATE TRIGGER</code>, recibe <code>ORA-01031: insufficient privileges</code> al crear uno <code>AFTER LOGON ON DATABASE</code>, pero sí puede crear uno <code>AFTER CREATE ON SCHEMA</code>.</p>','Comprobado en Oracle 26ai')+
 h3('Los eventos')+
 tbl(['Evento','Momento','Se dispara'],[
   ['<code>STARTUP</code>','AFTER','Después de arrancar la instancia.'],
   ['<code>SHUTDOWN</code>','BEFORE','Antes de apagar la instancia.'],
   ['<code>LOGON</code>','AFTER','Después de que un usuario se conecte.'],
   ['<code>LOGOFF</code>','BEFORE','Antes de que un usuario se desconecte.'],
   ['<code>SERVERERROR</code>','AFTER','Cuando ocurre un error en el servidor.'],
   ['<code>CREATE</code>','BEFORE o AFTER','Al crear un objeto.'],
   ['<code>DROP</code>','BEFORE o AFTER','Al borrar un objeto.'],
   ['<code>ALTER</code>','BEFORE o AFTER','Al modificar un objeto.'],
   ['<code>TRUNCATE</code>','BEFORE o AFTER','Al ejecutar un TRUNCATE.'],
   ['<code>GRANT</code> / <code>REVOKE</code>','BEFORE o AFTER','Al dar o quitar permisos.'],
   ['<code>DDL</code>','BEFORE o AFTER','Con cualquier instrucción de definición de datos.']])+
 p('El sentido común explica la columna «Momento»: no se puede hacer nada <i>antes</i> de arrancar (aún no hay instancia que ejecute el trigger), ni <i>después</i> de apagar, ni <i>después</i> de desconectarse.')+
 note('warn','<p>En la tabla de las diapositivas el último evento aparece como «DLL»: es <b>DDL</b>. Y según los apuntes, <code>STARTUP</code> y <code>SHUTDOWN</code> no pueden llevar <code>WHEN</code> porque no admiten condiciones. En Oracle 26ai el <code>CREATE</code> con <code>WHEN</code> en un STARTUP no da error, pero en el examen la respuesta es la de los apuntes: sin <code>WHEN</code>.</p>','Ojo con los apuntes')+
 h3('Funciones de atributo del evento')+
 p('Dentro del trigger, unas funciones cuentan qué ha pasado:')+
 tbl(['Función','Devuelve'],[
   ['<code>ORA_SYSEVENT</code>','El evento que lo disparó: <code>LOGON</code>, <code>DROP</code>…'],
   ['<code>ORA_LOGIN_USER</code>','El usuario de la sesión.'],
   ['<code>ORA_DICT_OBJ_NAME</code>','El nombre del objeto afectado por el DDL.'],
   ['<code>ORA_DICT_OBJ_TYPE</code>','Su tipo: <code>TABLE</code>, <code>VIEW</code>, <code>INDEX</code>…'],
   ['<code>ORA_DICT_OBJ_OWNER</code>','Su propietario.']])+
 h3('Ejemplo: registrar quién se conecta')+
 code("CREATE TABLE control_acceso (usuario VARCHAR2(50), momento DATE, evento VARCHAR2(50));\n\nCREATE OR REPLACE TRIGGER control_acceso\nAFTER LOGON\nON DATABASE\nBEGIN\n  INSERT INTO control_acceso (usuario, momento, evento)\n  VALUES (ORA_LOGIN_USER, SYSTIMESTAMP, ORA_SYSEVENT);\nEND;\n/",'SQL · SYSTEM')+
 out("USUARIO      MOMENTO         EVENTO\n------------ --------------- ------\nSCOTT        10/12 10:05:28  LOGON\nSYSTEM       10/12 10:05:28  LOGON",'Salida real tras conectar como SCOTT y como SYSTEM')+
 p('La tabla y el trigger se llaman igual y no hay conflicto: los triggers tienen su propio espacio de nombres. El trigger inserta aunque SCOTT no tenga permisos sobre la tabla, porque se ejecuta con los permisos de SYSTEM, su dueño.')+
 note('warn','<p>En la diapositiva el <code>VALUES</code> empieza con una llave, <code>VALUES {ORA_LOGIN_USER…</code>: es un paréntesis.</p>','Ojo con los apuntes')+
 note('bad','<p>Un trigger <code>AFTER LOGON ON DATABASE</code> que da error impide conectarse <b>a todos los usuarios</b> que no tengan <code>ADMINISTER DATABASE TRIGGER</code>. Si lo haces mal, entra como SYSTEM o SYS (que sí lo tienen) y deshabilítalo: <code>ALTER TRIGGER control_acceso DISABLE;</code></p>','Peligro')+
 h3('La práctica: ¿quién borra las tablas?')+
 p('«Están desapareciendo tablas de un usuario»: un trigger de sistema guarda cuándo se borra una tabla. Y la pregunta del final, <b>¿se puede guardar el nombre de la tabla borrada?</b> Sí, con <code>ORA_DICT_OBJ_NAME</code>:')+
 code("CREATE TABLE tablas_borradas (\n  propietario VARCHAR2(128), objeto VARCHAR2(128),\n  tipo VARCHAR2(30), momento DATE);\n\nCREATE OR REPLACE TRIGGER trg_tablas_borradas\nAFTER DROP ON scott.SCHEMA\nBEGIN\n  IF ORA_DICT_OBJ_TYPE = 'TABLE' THEN\n    INSERT INTO tablas_borradas\n    VALUES (ORA_DICT_OBJ_OWNER, ORA_DICT_OBJ_NAME, ORA_DICT_OBJ_TYPE, SYSDATE);\n  END IF;\nEND;\n/",'SQL · SYSTEM')+
 note('ok','<p>El trigger compila. Para no ejecutar un <code>DROP TABLE</code> al preparar los apuntes, se probó la misma idea con <code>AFTER CREATE ON scott.SCHEMA</code>: al crear SCOTT la tabla PRUEBA_DDL, se guardó la fila <code>SCOTT · PRUEBA_DDL · TABLE</code>. El <code>DROP</code> usa exactamente las mismas funciones.</p>','Comprobado en Oracle 26ai')},

{id:'t-gestion',title:'Gestionar los disparadores',short:'Activar, compilar, borrar',sub:'Activar, desactivar, compilar, borrar y consultar.',html:
 code("ALTER TRIGGER nombre_trigger DISABLE;   -- deja de dispararse, pero sigue existiendo\nALTER TRIGGER nombre_trigger ENABLE;    -- vuelve a funcionar\nALTER TRIGGER nombre_trigger COMPILE;   -- lo recompila (tras cambiar algo de lo que depende)\nDROP TRIGGER nombre_trigger;            -- lo elimina\n\n-- todos los triggers de una tabla de golpe\nALTER TABLE emp DISABLE ALL TRIGGERS;\nALTER TABLE emp ENABLE ALL TRIGGERS;",'SQL')+
 note('ok','<p><code>ALTER TABLE emp ENABLE ALL TRIGGERS</code> habilita <b>todos</b>, también los que estaban deshabilitados antes por otro motivo. Al probarlo, los 10 triggers de EMP quedaron <code>ENABLED</code>.</p>','Comprobado en Oracle 26ai')+
 p('Deshabilitar es lo habitual en cargas masivas de datos: si cargas un millón de filas con un trigger de auditoría activo, se ejecuta un millón de veces.')+
 h3('Vistas con información')+
 p('<code>DBA_TRIGGERS</code> (todos) y <code>USER_TRIGGERS</code> (los tuyos):')+
 code("SELECT trigger_name, trigger_type, triggering_event, table_name, status\nFROM user_triggers;\n\n-- el código del trigger\nSELECT trigger_body FROM user_triggers WHERE trigger_name = 'AUDIT_SUBIDA_SALARIO';\n\n-- columnas de un UPDATE OF\nSELECT trigger_name, column_name FROM user_trigger_cols;",'SQL · SCOTT')+
 out("TRIGGER_NAME              TRIGGER_TYPE      TRIGGERING_EVENT           TABLE_NAME  STATUS\n------------------------- ----------------- -------------------------- ----------- --------\nAUDIT_SUBIDA_SALARIO      AFTER EACH ROW    UPDATE                     EMP         ENABLED\nO1                        BEFORE STATEMENT  UPDATE                     EMP         DISABLED\nT_MAYUS                   BEFORE EACH ROW   INSERT OR UPDATE           DEPT        ENABLED\nT_V_EMP_DEPT              INSTEAD OF        INSERT                     V_EMP_DEPT  ENABLED",'Salida real (extracto)')+
 p('Si al crear un trigger sale <code>Warning: Trigger created with compilation errors.</code>, el trigger existe pero está inválido, y <b>cualquier operación sobre su tabla fallará</b> hasta que lo arregles o lo deshabilites. Para ver el error: <code>SHOW ERRORS TRIGGER nombre</code>.')+
 note('warn','<p>El <code>DROP TRIGGER</code> no se ha ejecutado al preparar los apuntes.</p>','Sin probar aquí')}
];

/* ════════════════ PARTE 4 · REPASO ════════════════ */
const P4=[
{id:'t-resumen',title:'Lo esencial para el examen',short:'Resumen',sub:'Si solo tienes diez minutos, lee esto.',html:
 h3('Planificador')+
 sum(['Lo ejecutan los <b>job queue processes</b>: el coordinador <b>CJQ0</b> y los hijos <b>Jnnn</b>; las tareas están en la tabla <b>JOB$</b>.',
   'Paquete <b>DBMS_SCHEDULER</b>, que sustituye a DBMS_JOB.',
   'Ejecuta procedimientos almacenados, bloques anónimos, programas Java y programas externos.',
   'Se dispara por <b>tiempo</b>, <b>eventos</b> o <b>dependencia</b>.',
   'Componentes: <b>job</b> (qué y cuándo), <b>program</b> (qué), <b>schedule</b> (cuándo), <b>window</b> (Oracle decide dentro de una franja), <b>job class</b> (grupo del Resource Manager).',
   'Orden: tabla → procedimiento → <code>CREATE_PROGRAM</code> → <code>ENABLE</code> → <code>CREATE_SCHEDULE</code> → <code>CREATE_JOB</code> → <code>ENABLE</code>.',
   'Programs y jobs nacen <b>deshabilitados</b>.',
   'Un procedimiento no ve lo que su dueño recibe por roles: <code>GRANT SELECT ON v_$session TO system</code>.',
   'Vistas: <code>dba_scheduler_programs</code>, <code>dba_scheduler_schedules</code>, <code>dba_scheduler_jobs</code>, <code>user_scheduler_job_log</code>.',
   'Borrar: <code>drop_job</code>, <code>drop_program</code>, <code>drop_schedule</code>, en ese orden.'])+
 h3('Scripts desde la shell')+
 sum(['<code>export ORACLE_SID</code>, <code>export ORAENV_ASK=NO</code> y <code>. oraenv</code> preparan el entorno sin preguntar.',
   '<code>sqlplus -s \'/ as sysdba\' &lt;&lt; eof … eof</code>: los comandos entre las dos marcas se ejecutan en SQL*Plus.',
   'Parar: <code>shutdown immediate</code> y luego <code>lsnrctl stop</code>. Arrancar: <code>lsnrctl start</code> y luego <code>startup</code>.',
   'Para la PDB: <code>alter session set container=freepdb1;</code>.',
   'Al fichero: redirección <code>&gt;</code>, o <code>spool fichero</code> … <code>spool off</code>. CSV: <code>/*csv*/</code> en SQL Developer, <code>set markup csv on</code> en SQL*Plus.',
   'Se programa con <code>crontab -e</code>: minuto, hora, día del mes, mes y día de la semana.'])+
 h3('Disparadores')+
 sum(['Bloque PL/SQL almacenado que se ejecuta solo ante un evento. Si falla, <b>ROLLBACK de todo</b>.',
   'Tipos: <b>de tabla</b> (DML sobre tabla), <b>de sustitución</b> (INSTEAD OF, sobre vistas, siempre por fila) y <b>de sistema</b> (eventos y DDL).',
   'Permisos: <code>CREATE TRIGGER</code>, <code>CREATE ANY TRIGGER</code>, <code>ADMINISTER DATABASE TRIGGER</code>.',
   '<b>FOR EACH STATEMENT</b> es el defecto (una vez); <b>FOR EACH ROW</b> se ejecuta por fila y tiene <code>:old</code> y <code>:new</code>.',
   '<code>WHEN</code>: solo por fila, condición SQL sin subconsultas y <code>old</code>/<code>new</code> sin dos puntos.',
   'Orden: BEFORE sentencia, BEFORE fila, la operación, AFTER fila, AFTER sentencia.',
   'INSERT: <code>:old</code> es NULL. DELETE: <code>:new</code> es NULL.',
   'Predicados <code>INSERTING</code>, <code>DELETING</code>, <code>UPDATING</code>, <code>UPDATING(\'col\')</code>. No se mezclan BEFORE y AFTER en un trigger.',
   'Prohibido COMMIT/ROLLBACK/SAVEPOINT (salvo <code>PRAGMA AUTONOMOUS_TRANSACTION</code>) y DDL. En triggers de fila, nada de tablas mutantes.',
   'Eventos de sistema: STARTUP (after), SHUTDOWN (before), LOGON (after), LOGOFF (before), SERVERERROR (after) y los DDL (before o after).',
   'Gestión: <code>ALTER TRIGGER … ENABLE | DISABLE | COMPILE</code>, <code>DROP TRIGGER</code>; vistas <code>DBA_TRIGGERS</code> y <code>USER_TRIGGERS</code>.'])}
];

window.T4_PARTS=[
 {id:'parte1',n:1,title:'El planificador de tareas',short:'Planificador',sub:'Oracle ejecuta tareas solo, a la hora indicada, con el paquete DBMS_SCHEDULER.',sections:P1},
 {id:'parte2',n:2,title:'Scripts desde la shell',short:'Scripts desde la shell',sub:'El sistema operativo lanza SQL*Plus, guarda el resultado y lo programa con cron.',sections:P2},
 {id:'parte3',n:3,title:'Disparadores (triggers)',short:'Disparadores',sub:'Código PL/SQL que se ejecuta solo cuando ocurre un evento.',sections:P3},
 {id:'parte4',n:4,title:'Repaso',short:'Repaso',sub:'Todo el tema en una página.',sections:P4}];
})();
