/* Catálogo: asignatura → temas → materiales. Para añadir material: copia su .html a /temas/<asignatura>/ y añádelo en items. */
window.ASIR = {
  subjects: [
    { slug:'sad',  code:'SAD',  name:'Seguridad y Alta Disponibilidad', teacher:'Óscar Gómez García', color:'#FF3B30', icon:'shield',
      blurb:'Seguridad informática, amenazas y protección de sistemas.',
      topics:[ { n:1, title:'Tema 1', items:[ { id:'examen-tema-1', title:'Examen Tema 1', type:'Examen', desc:'Examen de repaso del Tema 1, con preguntas y autocorrección.', file:'temas/sad/examen-tema-1.html' } ] },
        { n:2, title:'Tema 2 · Cortafuegos', items:[
        { id:'tema-2', title:'Teoría del Tema 2', type:'Apuntes', desc:'Filtrado de paquetes, DMZ, nftables (hooks, cadenas, reglas, NAT, límites y logs), netplan y el cortafuegos de Windows, con laboratorios.', file:'temas/sad/tema-2.html#teoria' },
        { id:'tema-2-practica', title:'Práctica del Tema 2', type:'Práctica', desc:'Ubuntu como router y cortafuegos paso a paso, y los 5 requisitos de la oficina resueltos.', file:'temas/sad/tema-2.html#practica' },
        { id:'tema-2-test', title:'Test Tema 2', type:'Test', desc:'Casi 150 preguntas en 3 niveles con rachas, XP, modo examen y ranking.', file:'temas/sad/tema-2.html#test' } ] } ] },
    { slug:'ipei', code:'IPEII', name:'Itinerario Personal para la Empleabilidad II', teacher:'Gema Abad Rubio', color:'#FF9500', icon:'brief', blurb:'Orientación laboral y empleabilidad.', topics:[] },
    { slug:'ialp', code:'IALP', name:'Implantación de Aplicaciones Web — Lenguajes de Programación', teacher:'Alfonso José Padilla Navarrete', color:'#AF52DE', icon:'code', blurb:'Algoritmos, PSeInt y fundamentos de programación.',
      topics:[
        { n:1, title:'Tema 1 · Estructura de un programa', items:[
        { id:'tema-1', title:'Teoría del Tema 1', type:'Apuntes', desc:'Algoritmos, datos, variables, expresiones, prioridad de operadores, PSeInt y Python, con laboratorios.', file:'temas/ialp/tema-1.html#teoria' },
        { id:'tema-1-practica', title:'Práctica del Tema 1', type:'Práctica', desc:'Preparar PSeInt, Python y VS Code, y los 6 ejercicios resueltos en los dos lenguajes.', file:'temas/ialp/tema-1.html#practica' },
        { id:'tema-1-test', title:'Test Tema 1', type:'Test', desc:'Preguntas en 3 niveles con rachas, XP, modo examen y ranking.', file:'temas/ialp/tema-1.html#test' } ] },
        { n:2, title:'Tema 2 · Estructuras de control', items:[
        { id:'tema-2', title:'Teoría del Tema 2', type:'Apuntes', desc:'Secuencias, if/elif, match y los bucles while y for, con laboratorios paso a paso.', file:'temas/ialp/tema-2.html#teoria' },
        { id:'tema-2-practica', title:'Práctica del Tema 2', type:'Práctica', desc:'Los 15 ejercicios de PSeInt y los 7 de Python con solución en los dos lenguajes.', file:'temas/ialp/tema-2.html#practica' },
        { id:'tema-2-test', title:'Test Tema 2', type:'Test', desc:'Preguntas en 3 niveles con rachas, XP, modo examen y ranking.', file:'temas/ialp/tema-2.html#test' } ] },
        { n:3, title:'Tema 3 · Programación modular', items:[
        { id:'tema-3', title:'Teoría del Tema 3', type:'Apuntes', desc:'Subprogramas, parámetros, ámbito, librerías y depuración, con laboratorios y un depurador simulado.', file:'temas/ialp/tema-3.html#teoria' },
        { id:'tema-3-practica', title:'Práctica del Tema 3', type:'Práctica', desc:'Batería de ejercicios 1: calculadora, primos, fuerza bruta, adivina el número y piedra-papel-tijera.', file:'temas/ialp/tema-3.html#practica' },
        { id:'tema-3-test', title:'Test Tema 3', type:'Test', desc:'Preguntas en 3 niveles con rachas, XP, modo examen y ranking.', file:'temas/ialp/tema-3.html#test' } ] } ] },
    { slug:'pima', code:'PIMAS', name:'Proyecto Intermodular', teacher:'Manuel Peña Villanueva', color:'#FF2D78', icon:'rocket', blurb:'Proyecto final de ciclo.', topics:[] },
    { slug:'aso',  code:'ASO',  name:'Administración de Sistemas Operativos', teacher:'Alberto Montoro Gavilán', color:'#0A84FF', icon:'term',
      blurb:'Sistemas operativos, shell script y administración.',
      topics:[ { n:1, title:'Tema 1', items:[ { id:'tema-1', title:'Conceptos del Tema 1', type:'Apuntes', desc:'Conceptos del Tema 1 de Administración de Sistemas Operativos.', file:'temas/aso/tema-1.html' } ] },
        { n:2, title:'Tema 2 · Shell Script', items:[
        { id:'tema-2', title:'Teoría de Shell Script', type:'Apuntes', desc:'Bash de cero a funciones: esquemas, posits, tarjetas y laboratorios interactivos.', file:'temas/aso/tema-2.html#teoria' },
        { id:'tema-2-practica', title:'Red, SSH y configuración', type:'Práctica', desc:'Checklist de la MV, la red Host-Only, SSH y VS Code, y los 23 ejercicios resueltos.', file:'temas/aso/tema-2.html#practica' },
        { id:'tema-2-test', title:'Test Tema 2', type:'Test', desc:'Más de 200 preguntas en 3 niveles, con rachas, XP, modo examen y ranking.', file:'temas/aso/tema-2.html#test' } ] } ] },
    { slug:'sri',  code:'SRI',  name:'Servicios de Red e Internet', teacher:'Raúl', color:'#28B850', icon:'net', blurb:'Servicios de red, DNS, DHCP y más.',
      topics:[
        { n:1, title:'Tema 1 · Redes, direccionamiento y DHCP', items:[
        { id:'tema-1', title:'Teoría del Tema 1', type:'Apuntes', desc:'TCP/IP, IPv4 e IPv6, máscaras, subredes y DHCP con esquemas y laboratorios (calculadora de red, simulador DORA, generador de dhcpd.conf).', file:'temas/sri/tema-1.html#teoria' },
        { id:'tema-1-practica', title:'Práctica del Tema 1', type:'Práctica', desc:'Servidor DHCP en Ubuntu y Windows Server paso a paso, la Práctica 1 y los ejercicios de direccionamiento resueltos.', file:'temas/sri/tema-1.html#practica' },
        { id:'tema-1-test', title:'Test Tema 1', type:'Test', desc:'Más de 150 preguntas en 3 niveles con rachas, XP, modo examen y ranking.', file:'temas/sri/tema-1.html#test' } ] },
        { n:2, title:'Tema 2 · DNS: el sistema de nombres de dominio', items:[
        { id:'tema-2', title:'Teoría del Tema 2', type:'Apuntes', desc:'DNS completo: espacio de nombres y FQDN, consultas recursivas e iterativas, resolución inversa, caché y TTL, zonas, registros, SOA, BIND, DDNS y seguridad, con laboratorios interactivos.', file:'temas/sri/tema-2.html#teoria' },
        { id:'tema-2-practica', title:'Práctica del Tema 2', type:'Práctica', desc:'Servidor DNS maestro, esclavo y caché con BIND paso a paso, clientes Linux y Windows y ejercicios resueltos.', file:'temas/sri/tema-2.html#practica' },
        { id:'tema-2-test', title:'Test Tema 2', type:'Test', desc:'Más de 160 preguntas en 3 niveles con rachas, XP, modo examen y ranking.', file:'temas/sri/tema-2.html#test' },
        { id:'tema-2-examenes', title:'Exámenes Tema 2 (teoría)', type:'Examen', desc:'Diez exámenes de teoría de DNS (test y preguntas cortas), con temporizador, nota sobre 10 y ranking.', file:'temas/sri/tema-2-examenes.html' } ] } ] },
    { slug:'iaw',  code:'IAW',  name:'Implantación de Aplicaciones Web', teacher:'Raúl', color:'#00B8D9', icon:'globe',
      blurb:'Servidores web, XAMPP, PHP y aplicaciones en la nube.',
      topics:[ { n:1, title:'Tema 1', items:[ { id:'test-tema-1', title:'Test Tema 1', type:'Test', desc:'Test del Tema 1 con ranking de puntuaciones.', file:'temas/iaw/test-tema-1.html' } ] } ] },
    { slug:'asgbd',code:'ASGBD',name:'Administración de Sistemas Gestores de Bases de Datos', teacher:'Javier García-Retamero Redondo', color:'#F2A900', icon:'db',
      blurb:'Oracle: arquitectura, instancia, usuarios y permisos, e informes.',
      topics:[ { n:1, title:'Tema 1', items:[
        { id:'apuntes-oracle', title:'Apuntes Oracle', type:'Apuntes', desc:'Apuntes de teoría para el examen: arquitectura, CDB y PDB, espacio.', file:'temas/asgbd/apuntes-oracle.html' },
        { id:'oracle-docker', title:'Oracle en Docker', type:'Práctica', desc:'Instalación, arranque y parada de Oracle en Docker, con test y ranking.', file:'temas/asgbd/oracle-docker.html' },
        { id:'test-oracle', title:'Test Oracle', type:'Test', desc:'Test tipo examen con arquitectura, tests y ranking.', file:'temas/asgbd/test-oracle.html' } ] },
        { n:2, title:'Tema 2 · Administración de la instancia', items:[
        { id:'tema-2', title:'Teoría del Tema 2', type:'Apuntes', desc:'Arranque y parada, cuentas de administrador, parámetros, listener, clientes, diccionario de datos y trazas, con laboratorios interactivos.', file:'temas/asgbd/tema-2.html#teoria' },
        { id:'tema-2-practica', title:'Práctica del Tema 2', type:'Práctica', desc:'Checklist por fases, chuleta de comandos y los ejercicios resueltos con el usuario SCOTT.', file:'temas/asgbd/tema-2.html#practica' },
        { id:'tema-2-test', title:'Test Tema 2', type:'Test', desc:'Preguntas en 3 niveles con rachas, XP, modo examen y ranking.', file:'temas/asgbd/tema-2.html#test' } ] },
        { n:3, title:'Tema 3 · Usuarios, permisos e informes', items:[
        { id:'tema-3', title:'Teoría del Tema 3', type:'Apuntes', desc:'Usuarios, autenticación, privilegios, roles, perfiles, sinónimos e informes con SQL*Plus, con laboratorios interactivos.', file:'temas/asgbd/tema-3.html#teoria' },
        { id:'tema-3-practica', title:'Práctica del Tema 3', type:'Práctica', desc:'Los ejercicios de clase con SCOTT, USU1 y USU2 paso a paso, chuleta de comandos y errores típicos.', file:'temas/asgbd/tema-3.html#practica' },
        { id:'tema-3-test', title:'Test Tema 3', type:'Test', desc:'Más de 180 preguntas en 3 niveles con rachas, XP, modo examen y ranking.', file:'temas/asgbd/tema-3.html#test' } ] },
        { n:4, title:'Tema 4 · Automatización: planificador, scripts y disparadores', items:[
        { id:'tema-4', title:'Teoría del Tema 4', type:'Apuntes', desc:'DBMS_SCHEDULER, scripts de shell con SQL*Plus y cron, y disparadores de tabla, sustitución y sistema, comprobado en Oracle.', file:'temas/asgbd/tema-4.html#teoria' },
        { id:'tema-4-practica', title:'Práctica del Tema 4', type:'Práctica', desc:'Job de los tablespaces, scripts de log y triggers de la práctica en casa, paso a paso y con solución.', file:'temas/asgbd/tema-4.html#practica' },
        { id:'tema-4-test', title:'Test Tema 4', type:'Test', desc:'160 preguntas en 3 niveles con modo examen, repaso de fallos y ranking.', file:'temas/asgbd/tema-4.html#test' } ] } ] },
    { slug:'herramientas', code:'EXTRA', name:'Herramientas', teacher:'', color:'#5E5CE6', icon:'cal',
      blurb:'Utilidades para organizar el curso.',
      topics:[ { n:1, title:'Organización', items:[ { id:'examenes', title:'Exámenes', type:'Herramienta', desc:'Agenda de exámenes con autorrelleno según tu horario.', file:'temas/herramientas/examenes.html', offset:84 } ] } ] }
  ]
};
