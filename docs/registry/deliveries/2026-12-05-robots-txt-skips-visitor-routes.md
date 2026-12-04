---
title: robots.txt pide no rastrear las direcciones por visitante
date: 2026-12-05
phase: none
---
**Objetivo y dueño:** producto; parte que añade el Disallow de las direcciones
por visitante. Decisión: `#robots-txt-skips-visitor-routes`.

**Qué cambió.** `tooling/agent-files/site.ts` gana `VISITOR_ROUTES`, derivado de
`SHELL_LOCALES` y de las dos vistas de tablero y calendario; `robotsTxt.ts`
emite un Disallow por cada dirección por visitante y mantiene `Allow: /`.
`docs/ARCHITECTURE.md` y la skill de convenciones describen el fichero
actualizado.

**Cómo se verificó.** Se retiró el Disallow de `robotsTxt.ts` y la puerta
`tests` quedó en rojo: `generate.test.ts` exigía las seis líneas ausentes
(`/board/`, `/calendar/` y sus variantes `/en` y `/de`); con el parche inverso
volvió a verde. No se midió el efecto sobre el tráfico de producción, porque no
se desplegó este cambio y el Disallow es una petición que solo respetan los
rastreadores bien portados.

Al arrancar, la verificación del árbol sobre `55fb61a` cerró con 9 puertas
verdes: 830 comprobaciones del tablero y 591 tests del producto. Al terminar,
la verificación completa dio `RESULT: 9 puertas, 0 en rojo`, con las mismas
cifras tras regenerar los derivados.

**Pendiente.** Confirmar o descartar la decisión y, con el Disallow desplegado,
medir cuánto del volumen de solicitudes CDN por dirección por visitante
explica: `#robots-txt-skips-visitor-routes` y
`#cdn-request-volume-lacks-source-attribution`.
