---
title: Se alarga la caché de navegador de los ficheros estáticos
date: 2026-12-05
phase: none
---
**Objetivo y dueño:** producto; parte que alarga la caché de navegador de los
ficheros estáticos. Decisión: `#short-browser-cache-for-agent-files`.

**Qué cambió.** `vercel.json` sirve `/robots.txt`, `/sitemap.xml` y
`/llms.txt` con `public, max-age=86400, stale-while-revalidate=86400` en lugar
de `public, max-age=120`, y añade esa misma cabecera a las imágenes e iconos
(ico, svg, png, jpg, jpeg, webp). `tooling/vercelConfig.test.ts` comprueba los
valores nuevos y el caso de las imágenes. Los shells HTML y los assets
versionados mantienen sus cabeceras. La decisión se reescribió con el valor de
hoy y quedó `provisional`, a la espera de que el dueño la confirme.

**Cómo se verificó.** Se devolvió la cabecera de `/robots.txt` a
`public, max-age=120` y la puerta `tests` quedó en rojo:
`tooling/vercelConfig.test.ts` fallaba en
`sets_a_longer_browser_cache_for_/robots.txt` con `592 tests, 1 fallidos`; con
el parche inverso el árbol volvió a verde. Las pruebas de shells y assets no se
movieron.

Al terminar, la verificación completa del árbol cerró con
`RESULT: 9 puertas, 0 en rojo`: 592 tests del producto, 830 comprobaciones del
tablero y 28 de documentos. La primera corrida reescribió los índices del
registro; se repitió hasta que una corrida no cambió el veredicto.

**Pendiente.** El dueño eligió mantener los valores y registrarlos; la decisión
queda `provisional` hasta su confirmación en un turno posterior. Tras el
despliegue hay que comprobar con curl -I la caché de un día y medir su efecto
sobre las solicitudes CDN: `#short-browser-cache-for-agent-files`.
