# Plan del producto (ordenado por dependencias)

**Principio de ordenación:** cada fase depende SOLO de lo ya construido (cero
trabajo especulativo). Cada fase añade una capa que las siguientes consumen.

**Fuente de decisiones:** `registry/README.md` (un fichero por decisión, citada
por identidad).

## Cómo leer este plan

- **El orden de trabajo, en una línea.** Los números son IDENTIDAD, no
  secuencia; aquí solo entran fases con número:

  **F0 ✔ → F1 ✔ → F2 (IN PROGRESS)**

  Esta línea es la única que enuncia la secuencia y lleva el cursor: en negrita,
  las fases unidas por `→` (o por `·`, que separa igual), y nada que no sea una
  fase de este plan con su marca; una candidata a fase o una duda se escriben en
  prosa o en su registro, y una puerta rechaza la línea que las nombra. La única
  marca de una fase hecha es `✔`, y la de la que está en curso,
  `(IN PROGRESS)`. **Cada fase se abre por orden explícita del dueño:** su
  cabecera pasa a `(IN PROGRESS)` y la línea lo dice.
  Renumerar está descartado: un número nuevo encaja en medio sin mover ninguno.
- **El marcador de estado de cada fase:** toda cabecera de fase termina en una
  sola palabra canónica entre paréntesis, `(DONE)`, `(IN PROGRESS)` o
  `(PENDING)`. `(DONE)` significa puertas en verde. Es lo ÚNICO que el
  validador de `../tools/board/` exige de las cabeceras de este documento.
- **Las partes las decide el dueño.** Un encargo que decide una parte no
  autoriza a inventar la siguiente para rellenar la forma: la fase lleva las
  partes decididas y una viñeta que diga qué sigue siendo suyo.
- **Lo que el dueño no dio se propone aparte.** Un corte de partes o un
  criterio de cierre que el encargo no trae entra como decisión `provisional`
  propia, citada desde la parte, nunca dentro del registro de lo dictado.
- **Una parte pasa a DONE con su entrega.** La marca quien entrega, en su
  nombre en negrita (`**Nombre — DONE.**`) y citando la entrega del registro en
  la misma viñeta; el dueño la revisa con el diff. La que se está haciendo
  lleva `— IN PROGRESS` en el nombre, y una sin marca está pendiente: lo que la
  prosa de la viñeta diga después no cuenta como marca, y una parte sin nombre
  en negrita no tiene dónde llevarla.
- **El plan lleva el alcance; el porqué de cada cifra o forma va a un
  registro** que la viñeta cita.
- **Lo que cierra se archiva y deja lápida:** una fase DONE deja aquí su
  cabecera y una sola viñeta que cita `archive/ROADMAP.md`, donde va su cuerpo.
- **Frentes sin fase:** un hueco que no caería en ninguna fase se escribe en su
  registro con `phase: none` y el motivo, y el tablero lo lista aparte (regla
  dura 5 de `../AGENTS.md`).

## F0 — Línea base de la aplicación Kanban Board (DONE)

- Cuerpo y entregas archivados en `archive/ROADMAP.md`.

## F1 — Español como idioma raíz por defecto y rutas prefijadas en `/en` y `/de` (DONE)

- Cuerpo y entregas archivados en `archive/ROADMAP.md`.

## F2 — Reducir solicitudes CDN sin sacrificar la navegación (IN PROGRESS)

- **F2.1 — Precarga por intención y caché breve de archivos informativos — DONE.**
  Calendar se precarga al recibir intención de navegación, Not Found queda bajo
  demanda y los archivos de agentes aceptan una caché de navegador de 120
  segundos (`#calendar-prefetch-on-navigation-intent`,
  `#short-browser-cache-for-agent-files`,
  `#2026-12-04-cdn-request-optimization`).
- **Sigue siendo del dueño:** revisar las refutaciones de ambas decisiones con
  el diff y confirmarlas o descartarlas antes de cerrar F2.
