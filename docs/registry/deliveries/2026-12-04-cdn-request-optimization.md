---
title: Se reducen las solicitudes CDN innecesarias de Kanban Board
date: 2026-12-04
phase: F2
---
**Objetivo y dueño:** producto; parte F2.1. Las decisiones de precarga y
caducidad breve están en `#calendar-prefetch-on-navigation-intent` y
`#short-browser-cache-for-agent-files`.

**Qué cambió.** Calendar se precarga al pasar el puntero o enfocar un enlace
interno localizado; Not Found solo al navegar. Las conexiones con `saveData` o
2G no precargan. `robots.txt`, `sitemap.xml` y `llms.txt` reciben
`public, max-age=120`; los shells y assets mantienen sus cabeceras anteriores.
La convención de rutas quedó actualizada.

**Cómo se verificó.** Al añadir la prueba de caché, falló con tres cabeceras
ausentes; las pruebas de shells y assets pasaron. Al reintroducir temporalmente
la precarga ociosa, falló el test de router porque se llamó a
`requestIdleCallback`; el parche inverso la retiró. La verificación completa del
árbol cerró con `RESULT: 9 puertas, 0 en rojo`: 591 tests, 0 fallidos, y la
suite del tablero con 830 comprobaciones. El primer corrido cambió el veredicto
al regenerar los derivados y el segundo ya no lo cambió. No se midieron
solicitudes de producción: no se desplegó este cambio.

**Pendiente.** El dueño revisó las refutaciones y confirmó las dos decisiones,
con lo que F2 queda `DONE`. Tras el despliegue se comprobaron las cabeceras en
producción con `curl -I`: `/robots.txt` y `/llms.txt` con `public, max-age=120`,
`/assets/index-*.js` con un año inmutable y `/` con
`public, max-age=0, must-revalidate`. Las solicitudes CDN de producción no se
midieron: el proyecto no lleva analítica instalada.
