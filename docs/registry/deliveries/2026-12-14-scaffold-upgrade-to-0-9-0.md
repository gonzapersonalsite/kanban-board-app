---
title: Actualización a agentic-scaffold 0.9.0, con los shells por idioma como opciones del plugin
date: 2026-12-14
phase: none
---
**Objetivo y dueño:** herramientas de desarrollo; mantenimiento del andamio
encargado por el dueño para dejar cada repositorio consumidor al día con su
plantilla. Lleva el motor de 0.8.2 (commit `43ae5a7` del catálogo, la entrega
`#2026-11-24-scaffold-upgrade-to-0-8-2`) a 0.9.0 (commit `4bf048d`), y la capa
`react-vite` y el stack `react-fsd` de `2e152c6` a `4bf048d`. No abre ni
cierra ninguna fase ni tramo, y no cambia nada que el usuario vea: el build es
el mismo, byte a byte. Palabras del dueño en el encargo: «Autorizado sin
pedirme confirmación en cada paso», en los repos consumidores, para
«planificar, aplicar los upgrades (`--apply`), conciliar, commitear y hacer
push», con «La excepción es un repo cuyo push despliegue a producción», y «Te
delego las decisiones técnicas y de diseño».

**Qué cambió.**

- **Los shells por idioma dejan de ser un parche y pasan a ser opciones
  (commit `d7891b6`).** La plantilla hizo que `buildShell` y
  `agentFilesPlugin` reciban opciones, en cuatro piezas que este producto
  tenía reescritas para sus tres idiomas: `tooling/agent-files/shell.ts`,
  `tooling/agent-files/vitePlugin.ts` y sus dos tests. El plan se paraba en
  las cuatro. Por delegación del dueño, lo que cambia con el idioma se llevó a
  donde 0.9.0 lo espera: `tooling/agent-files/localizedShells.ts` lo escribe
  como opciones (`shell` para el index.html en español, y `extraAssets` para
  los shells de `/en` y `/de`, que `buildShell` construye del mismo HTML del
  build), y `vite.config.ts` se las pasa al plugin. Las cuatro piezas quedan
  idénticas a las de la plantilla, así que el plan ya no las nombra y la
  próxima actualización las toma sin conflicto. Los tests propios que vivían
  en ellas se mudaron a `tooling/agent-files/localizedShells.test.ts`, con uno
  nuevo: el shell rechaza una plantilla sin `<html lang>` o sin `og:locale`.
- **Lo que la plantilla tuvo que cambiar para eso.** Sus opciones no llegaban
  a este caso: emitir un shell por idioma necesita el HTML que entrega el
  build, y la función de `extraAssets` solo recibía el shell ya escrito, que
  `buildShell` rechaza. El catálogo lo corrigió en `4bf048d`: la función
  recibe también `template`, y `tooling/agent-files/shell.ts` exporta
  `updateMeta` y `escapeHtml` para las ediciones de un producto. El mismo
  commit corrige el test de las opciones del plugin, que construía la
  aplicación sin la configuración del producto: ahora la construye con ella.
- **El test del lint queda como del producto (commit `638b6df`).**
  `eslint.config.js` es del producto desde 0.9.0 y aquí no es el de la
  plantilla: tiene la carpeta `src/test`, que no es una capa, y las reglas que
  la sostienen. Su test, `eslint.config.test.ts`, prueba esa configuración, y
  el de la plantilla prueba su preset: el plan se paraba en él, y se registró
  con `--keep`, así que ninguna actualización lo toca. Las reglas siguen
  siendo las de este repositorio; el preset que 0.9.0 añade
  (`eslint-fsd-preset.js` y sus tipos) llega como pieza y esta configuración
  no lo usa, porque no tiene una opción para una carpeta de `src/` que no sea
  una capa.
- **Lo que tomó la herramienta (plan `ae7b84cc3053`, sin rechazos ni
  conflictos).** Del motor: toma `verify.py`, `tools/board/board.py`,
  `tools/board/git-view.ps1`, `tools/board/scaffold.json`,
  `tools/board/README.md`, `tools/guards/junit.py`,
  `tools/guards/dart_test.py`, `tools/launcher/dev.ps1`,
  `tools/launcher/dev.sh`, `docs/ACTUALIZAR.md` y `docs/registry/README.md`;
  añade `tools/board/board_checks.py`, `tools/board/board_page.py` y
  `tools/board/board_records.py`; borra las cuatro herramientas del catálogo
  que una instancia ya no lleva y, con la suite del motor, la fila
  `board: tests` de `gates.txt`. Otros 12 ficheros del motor estaban al día.
- **Componentes.** De `react-vite` toma
  `.agents/skills/react-fsd-maintainer/SKILL.md`. De `react-fsd` toma
  `eslint-tests.js` y `tools/react.sh`, y añade `eslint-fsd-preset.js` con sus
  tipos en `eslint-fsd-preset.d.ts`. Conserva los parches locales de
  `tooling/agent-files/generate.test.ts`, `tooling/agent-files/llmsTxt.ts` y
  `tooling/agent-files/robotsTxt.ts`, que la plantilla no cambió. La plantilla
  deja de mantener ocho piezas; las cinco que este producto tiene quedan sin
  tocarlas: `Dockerfile`, `.dockerignore`, `compose.yaml`,
  `docs/ARCHITECTURE.md` y `eslint.config.js`.
- **`eslint-tests.js`** cambia el mensaje de `tests/no-stray-file`, que ahora
  nombra «the tests eslint.config.js declares to the lint» y, entre
  paréntesis, la opción del preset. `eslint.config.test.ts` comprueba la
  primera parte, que aquí es `VITEST_TESTS` de `eslint.config.js`.
- **`tools/react.sh`** escribe el informe JUnit de Vitest en la carpeta de la
  corrida, que el lanzador poda, y ya no en `reports/vitest/`.
- **Conciliado a mano y cerrado con `--done`.**
  - `AGENTS.md`, la sección de las puertas: el vigilante mata el grupo de
    procesos de la puerta; el job de Windows ya no existe, porque las puertas
    corren en el contenedor Linux del andamio en cualquier anfitrión.
  - `AGENTS.md`, la línea de la superficie para agentes y buscadores: la capa
    ya no la trae, porque un producto puede no tener esa superficie. Este la
    tiene y la línea sigue siendo cierta, así que se queda como suya.
  - `gates.txt`, la cabecera: el mismo cambio del vigilante, y sale la frase de
    la forma antigua de dos columnas.
  - `docs/ARCHITECTURE.md` y la skill `kanban-board-conventions`: dicen dónde
    vive ahora lo que cambia con el idioma.
- **Lo que no entra:** ninguna imagen del producto, lockfile ni versión de
  dependencia. El código de `src/` no se toca.

**Cómo se vio fallar.** Sobre `tooling/agent-files/localizedShells.test.ts`,
cada sonda deshecha después con la edición inversa:

- Sin las opciones en `vite.config.ts`, rojo el caso que construye la
  aplicación (`does_emit_the_spanish_index_and_the_english_and_german_shells_when_the_app_is_built`).
- Sin los enlaces `hreflang`, o con el mismo `og:locale` para todos los
  idiomas, rojo
  `does_write_the_spanish_default_shell_and_prefixed_english_and_german_shells_from_site_ts`.
- Con la ruta canónica de la raíz en todos, rojos los dos.

**Qué se midió.**

- **El build no cambia.** Los 17 ficheros de la carpeta dist son idénticos
  byte a byte a los que construye `b5c350e`, comparados con `diff -rq` antes
  del commit `d7891b6` y otra vez al terminar la actualización: el index.html
  y los dos shells de inglés y alemán incluidos.
- **Al arrancar:** árbol limpio e igual que el remoto en `b5c350e`.
- **Antes del commit `d7891b6`:** `.\dev.cmd verify` en verde con las nueve
  puertas de 0.8.2 y 599 tests.
- **Al terminar:** `.\dev.cmd prepare` y `.\dev.cmd verify` en verde con las
  ocho puertas, repetida hasta `RESULT: BOARD_OK, sin cambios`: 599 tests;
  `templates upgrade` sin pendientes.
- **Las referencias de las dos puertas del tablero se midieron de nuevo**, la
  mediana de tres corridas sin otra carga: `board: build` 0,6 s (0,6, 0,7 y
  0,5) y `board: documents` 4,5 s (4,5, 5,2 y 3,9), contra los 0,1 s que
  tenían; el validador de 0.9.0 comprueba más. Las de las puertas del stack se
  conservan: la que más creció, `format`, tardó 6,0 s contra 0,6, y el tope de
  todas es 60 s.

**Pendiente.**

- `git push` despliega este repositorio en producción, así que espera la
  orden del dueño.
- `reports/vitest/` guarda 86 carpetas de informes de corridas anteriores
  (11 MB), que git ignora y nada vuelve a escribir. Borrarlas es irrecuperable
  y lo decide el dueño.
