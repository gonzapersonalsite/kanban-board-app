---
title: Solo las rutas de la aplicación se reescriben, y cualquier otra dirección responde 404
state: provisional
date: 2026-12-29
domain: localization
phase: none
criterion: Se confirma cuando el dueño relea la refutación con la web publicada delante, que responde 404 a una dirección que no existe y 200 a las de la aplicación.
---
**Solo las rutas de la aplicación se reescriben, y cualquier otra dirección
responde 404.** `vercel.json` reescribe las direcciones de `APP_ROUTE_PATHS`, en
la raíz y bajo `/en` y `/de`, al shell de su idioma. Lo que no es una de ellas
ni un fichero lo contesta Vercel con 404.html y estado 404: es el shell de la
raíz con `noindex` y sin `canonical`, `og:url` ni `hreflang`, así que la
aplicación arranca y dibuja su vista de página no encontrada.

Reescribirlo todo a la portada es lo habitual en una aplicación de una sola
página, y volver a ello parecería una simplificación. Contesta con estado 200 a
cualquier cosa: un buscador ve páginas que no existen, y quien pide un
manifiesto JSON o una imagen recibe HTML.

`trailingSlash` vale `false` porque Vercel no casa una dirección acabada en
barra con la misma sin ella, y la aplicación abre las dos: la redirige a la que
no la lleva, en vez de contestarle un 404.

El dueño pidió arreglar el falso 404, que salió en una auditoría de sus webs.
Esta forma la propuso el agente, y el dueño aceptó el enfoque en esa misma
conversación, después de leer el motivo.

`phase: none` porque F0-F2 están cerradas y ningún plan recoge una fase para lo
que el sitio contesta a los buscadores.

## Refutación

- **Evidencia en contra:** una ruta nueva pide ahora dos cambios, y a quien
  olvide el de `vercel.json` le funcionará en local y le dará 404 al recargar en
  producción. Además 404.html es uno solo, en español: bajo `/en` y `/de` el
  indicador de arranque sale en español hasta que carga la aplicación. Vercel
  distingue mayúsculas y el router no, así que el calendario pedido con la
  inicial en mayúscula se abre, pero con estado 404. Y quien sale de la página
  no encontrada con sus botones sigue en ese documento, con `noindex` y sin
  dirección declarada hasta que recarga.
- **Lo que se mantiene y por qué:** el olvido lo pone en rojo
  `tooling/vercelConfig.test.ts`, que cruza las dos listas, y el indicador dura
  lo que tarda en llegar el código. La aplicación no enlaza ninguna dirección
  con mayúsculas, y quien la escriba ve la vista que pidió. Lo que declara el
  documento lo lee un buscador, que no pulsa botones. Un 200 para lo que no
  existe no tiene arreglo del lado de quien lo recibe.
