---
title: La ruta de la caché de imágenes se escribe en la sintaxis que Vercel lee
date: 2026-12-14
phase: none
---
**Objetivo y dueño:** producto; corrección de un defecto de
`#2026-12-05-longer-browser-cache-for-static-files`. El dueño no la encargó
como tal: salió al comprobar los despliegues de producción de los
repositorios publicados ese día, que pidió con «¿y esto no lo haces?». No
abre ni cierra ninguna fase ni tramo.

**Qué pasaba.** Vercel rechazaba todos los despliegues desde el commit
`b5c350e`. GitHub guarda para ese commit y para `b878ab3` el estado `failure`
de Vercel, «Deployment failed», con el enlace a su error de patrón de ruta
inválido, y el último despliegue que consta es el de `ced3886`. Producción
seguía sirviendo aquel: robots.txt con `public, max-age=120` y el favicon con
`public, max-age=0, must-revalidate`, así que la caché de un día de aquella
entrega nunca llegó a servirse. La web no se cayó, porque Vercel conserva el
despliegue anterior, y por eso nadie lo vio:
`#lesson-a-pushed-commit-is-not-a-deployed-one`.

**La causa.** Vercel lee el `source` de una ruta con path-to-regexp 6.1.0, no
como una expresión regular, y esa librería rechaza un grupo de captura dentro
de otro. La ruta de las imágenes tenía la lista de extensiones dentro del
grupo que casa el nombre.

**Qué cambió.**

- **`vercel.json`:** la ruta de las imágenes pasa a dos grupos seguidos, el
  nombre y la extensión, con el punto entre ambos. Casa las mismas rutas y
  lleva la misma cabecera.
- **`tooling/vercelRouteSource.ts`, nuevo:** dice por qué Vercel rechaza un
  `source`, o que lo lee. Sigue el lexer y el parser de esa librería, leídos
  en su repositorio en la etiqueta de la 6.1.0, y compila lo que lleva cada
  grupo. Sus pruebas cubren cada rechazo y las formas que acepta.
- **`tooling/vercelConfig.test.ts`:** pregunta por cada `source` de las
  cabeceras y de las reescrituras. Hasta ahora buscaba la regla de las
  imágenes por su texto exacto, así que comprobaba la cabecera de una ruta
  que Vercel no podía leer.

**Cómo se verificó.**

- **Al arrancar:** árbol limpio sobre `b878ab3`, publicado.
- **El test se vio fallar.** Con la ruta original de vuelta en `vercel.json`,
  la puerta `tests` quedó en rojo con `637 tests, 2 fallidos`: el caso nuevo
  de esa ruta en `Vercel routes`, con «the group at 1 holds a capturing group
  at 6», y `sets_a_longer_browser_cache_for_images_and_icons`, que ya no
  encuentra la regla por su texto. Con la corrección vuelve a verde.
- **Al terminar:** `.\dev.cmd verify` dos veces, en verde con las ocho puertas
  y `RESULT: BOARD_OK, sin cambios`: 637 tests, 38 más que antes.
- **El build es el que ya sirve producción.** Los 17 ficheros que construye
  este árbol son idénticos byte a byte a los que responde producción, pedidos
  uno a uno. Lo que cambiará al desplegar son las cabeceras.
- **Lo que esto no prueba.** El comprobador copia las reglas de la librería,
  no es la librería: si Vercel cambia de versión, no se entera. La prueba es
  el estado del despliegue del commit, que se mira tras publicar.

**Pendiente.**

- Publicar este repositorio es desplegarlo, y lo ordena el dueño. Tras el
  push se comprueba el estado del despliegue y, con curl -I, la caché de un
  día en robots.txt, sitemap.xml, llms.txt y las imágenes, que es lo que
  `#short-browser-cache-for-agent-files` espera para que el dueño la
  confirme.
