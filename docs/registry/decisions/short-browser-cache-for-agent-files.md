---
title: Los archivos informativos y las imágenes usan una caché de navegador de un día
state: provisional
date: 2026-12-05
domain: interface
phase: none
criterion: Se revisa cuando el dueño la confirme y, tras el despliegue, se compruebe con curl -I la caché de un día en robots.txt, sitemap.xml, llms.txt y las imágenes.
---
**Los archivos informativos y las imágenes usan una caché de navegador de un
día.** robots.txt, sitemap.xml y llms.txt, y las imágenes e iconos con
extensión ico, svg, png, jpg, jpeg o webp, se sirven con
`public, max-age=86400, stale-while-revalidate=86400` desde `vercel.json`: la
ventana en que un navegador reutiliza el recurso sin volver a pedirlo pasa de
dos minutos a un día, y la revalidación en segundo plano la cubre la directiva
de revalidación obsoleta. Los shells HTML siguen revalidándose y los assets
versionados conservan un año de caché inmutable.

Sustituye la caché de 120 segundos que regía para los tres archivos
informativos. El dueño eligió mantener los valores que ya estaban en el árbol
entre las opciones que planteó el agente.

`phase: none` porque F0-F2 están cerradas y ningún plan recoge una fase para la
caché de estos ficheros.

## Refutación

- **Evidencia en contra:** un cambio de robots.txt, del sitemap o de una imagen
  tarda hasta un día en llegar a los navegadores que ya guardaron el recurso, y
  el edge cache no cambia.
- **Lo que se mantiene y por qué:** estos ficheros cambian con el build y no
  llevan contenido por visitante, así que alargar su caché de navegador reduce
  las solicitudes repetidas sin ocultar contenido indexable que deba refrescarse
  de inmediato.
