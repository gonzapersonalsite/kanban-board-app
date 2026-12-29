---
title: Toda vista declara como dirección la entrada pública de su idioma
state: provisional
date: 2026-12-29
domain: localization
phase: none
criterion: Se confirma cuando el dueño relea la refutación con la web publicada delante, donde un tablero y un calendario declaran como canonical la entrada de su idioma.
---
**Toda vista declara como dirección la entrada pública de su idioma.**
`canonical` y `og:url` valen la raíz, `/en` o `/de` según el idioma activo, esté
en pantalla un tablero o el calendario, y los `hreflang` nombran siempre las tres
entradas. Los escribe el build en cada shell; el store de i18n lleva los dos
primeros al idioma activo, y una vista solo los retira mientras pide `noindex`.

Lo habitual es que una página declare su propia dirección, y aquí sería un
error: la de un tablero lleva un identificador que nace al azar en el navegador
de cada visita, no existe para nadie más, y robots.txt pide no rastrearla
(`#robots-txt-skips-visitor-routes`). Declararla manda al buscador a una
dirección que tiene vedada y que mañana será otra.

El dueño pidió arreglar la dirección que cambiaba en cada visita, que salió en
una auditoría de sus webs. Esta forma la propuso el agente, y el dueño aceptó el
enfoque en esa misma conversación, después de leer el motivo.

`phase: none` porque F0-F2 están cerradas y ningún plan recoge una fase para lo
que el sitio declara a los buscadores.

## Refutación

- **Evidencia en contra:** una canonical une páginas equivalentes, y el
  calendario no equivale al tablero que abre la entrada: un buscador puede
  decidir no hacerle caso.
- **Lo que se mantiene y por qué:** no hay otra dirección pública que ofrecer.
  Las tres entradas son las que lista sitemap.xml y las únicas que abren para
  cualquiera.
