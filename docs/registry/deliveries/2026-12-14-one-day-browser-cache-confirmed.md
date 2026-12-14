---
title: El dueño confirma la caché de un día, ya servida en producción
date: 2026-12-14
phase: none
---
**Objetivo y dueño:** registro; confirmación de
`#short-browser-cache-for-agent-files`, provisional desde
`#2026-12-05-longer-browser-cache-for-static-files`. No abre ni cierra
ninguna fase ni tramo y no toca código.

**Qué cambió.** La decisión pasa a `confirmed` y pierde su criterio de
revisión, que pedía dos cosas y ya tiene las dos. Su enunciado no cambia.

**Las palabras del dueño.** Con el despliegue comprobado, el agente le puso
delante la refutación de la decisión: en contra, que un cambio de robots.txt,
del sitemap o de una imagen tarda hasta un día en llegar a quien ya lo
guardó; se mantiene, porque esos ficheros cambian con el build y no llevan
contenido por visitante. A «¿La confirmo en el registro de kanban y lo
publico?» respondió «Sí, confirma y publica».

**Cómo se verificó.**

- **El despliegue.** El estado de Vercel en `e9cfb5a` es `success`,
  «Deployment has completed», y es el primer despliegue de producción que
  GitHub guarda desde el de `ced3886`:
  `#2026-12-14-vercel-reads-the-image-cache-route` cuenta por qué los de en
  medio fallaron.
- **Las cabeceras, pedidas a producción con curl -I.** robots.txt,
  sitemap.xml, llms.txt, el favicon y la imagen de portada responden
  `public, max-age=86400, stale-while-revalidate=86400`. Los shells HTML de
  la raíz y de inglés siguen con `public, max-age=0, must-revalidate`, y un
  asset versionado con
  `public, max-age=31536000, s-maxage=31536000, immutable`.
- **Al arrancar:** árbol limpio sobre `e9cfb5a`, publicado.
- **Al terminar:** `.\dev.cmd verify` dos veces, en verde con las ocho puertas
  y `RESULT: BOARD_OK, sin cambios`: 637 tests.
- **Lo que esto no mide.** El efecto de la caché sobre las solicitudes CDN,
  que aquella entrega dejó por medir: sigue en
  `#cdn-request-volume-lacks-source-attribution`.

**Pendiente.**

- Tras el push de esta entrega se lee otra vez el estado del despliegue,
  como manda `#lesson-a-pushed-commit-is-not-a-deployed-one`.
- `#robots-txt-skips-visitor-routes` sigue provisional: su criterio pide una
  medición que nadie ha hecho.
