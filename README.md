# ASIR 2 · Apuntes y tests

Web con todos los apuntes, tests y exámenes de 2º ASIR, organizados por asignatura y tema.

- `index.html` · portal de asignaturas
- `asignatura.html?s=<asignatura>` · temas de cada asignatura
- `perfil.html` · tu progreso: notas, tiempo de estudio e intentos en gráficos
- `temas/<asignatura>/<tema>.html` · cada tema (tal cual estaba publicado)
- `assets/data.js` · catálogo; para añadir un tema copia su `.html` a `temas/<asignatura>/` y añádelo ahí

## ASO · Tema 2 (Shell Script)

`temas/aso/tema-2.html` tiene tres vistas: `#teoria`, `#practica` y `#test`.

- `tema-2-preguntas.js` · banco de preguntas del test. Para añadir preguntas de apuntes nuevos, añade filas al bloque que toque.
- `tema-2-scripts.js` · código de los scripts e01–e23 (se genera a partir de la carpeta `aso_sh_40_clemente_j`).
- `tema-2-app.js` · laboratorios interactivos, checklist de práctica y motor del test (rachas, XP, modos y ranking).

## Puntuaciones y estadísticas

Cada usuario tiene su propio perfil: las notas, intentos y minutos de estudio se guardan en **su navegador**
y se ven como gráficos en `perfil.html` (se pueden exportar/importar para cambiar de dispositivo).

### Ranking compartido (opcional)

Para que todos los usuarios aparezcan en el mismo ranking hace falta una base de datos online:

1. Crea un proyecto en <https://console.firebase.google.com> y activa **Firestore** en modo de prueba.
2. Rellena `assets/config.js` con `projectId` y `apiKey` del proyecto.
3. Haz commit y push.

## IALP · Temas 1, 2 y 3 (PSeInt y Python)

`temas/ialp/tema-N.html` (N = 1, 2, 3) con las vistas `#teoria`, `#practica` y `#test`, igual que ASO Tema 2.

- `ialp.css` y `ialp-engine.js` · estilo y motor comunes (navegación, índice, práctica, test, ranking `ialpN-ranking`).
- `tema-N-data.js` · teoría (secciones), práctica (checklist, chuleta, ejercicios resueltos en PSeInt y Python) y preguntas de clase.
- `tema-N-preguntas.js` · banco de preguntas (la primera opción es la correcta; se mezclan al mostrarlas).
- `tema-N-labs.js` · laboratorios interactivos de cada tema.

## SAD · Tema 2 (Cortafuegos)

`temas/sad/tema-2.html` con las vistas `#teoria`, `#practica` y `#test` (ranking `sad2-ranking`).

- `sad.css` y `sad-engine.js` · estilo (acento rojo) y motor, copia adaptada de los de SRI.
- `tema-2-data.js` · teoría, práctica, ejercicios y preguntas de clase. Las correcciones a los apuntes van marcadas.
- `tema-2-preguntas.js` · banco de preguntas. `tema-2-labs.js` · laboratorios.

## ASGBD · Tema 3 (Usuarios, permisos e informes)

`temas/asgbd/tema-3.html` con las vistas `#teoria`, `#practica` y `#test` (ranking `asgbd-t3-ranking`).

- `asgbd.css` y `asgbd-engine.js` · estilo y motor, copia adaptada de los de SAD con resaltado de SQL.
- `tema-3-teoria-1.js` (usuarios a sinónimos) y `tema-3-teoria-2.js` (informes de SQL*Plus) · teoría. Las correcciones a los apuntes van marcadas.
- `tema-3-data.js` · práctica, chuleta, ejercicios y preguntas de clase.
- `tema-3-preguntas.js` · banco de preguntas. `tema-3-labs.js` · laboratorios.
