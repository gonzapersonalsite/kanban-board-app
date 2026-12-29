---
title: El idioma del navegador no decide en qué idioma se abre la aplicación
state: provisional
date: 2026-12-29
domain: localization
phase: none
criterion: Se confirma cuando el dueño relea la refutación con la web publicada delante, donde la raíz se queda en español con un navegador en inglés.
---
**El idioma del navegador no decide en qué idioma se abre la aplicación.** Sin
`?lang=`, sin prefijo en la dirección y sin una elección guardada se abre en
español, hable lo que hable el navegador.

Detectarlo parece una cortesía, y escondía la versión española: con un
navegador en inglés la raíz saltaba a `/en`, así que un rastreador que se
presenta en inglés no llegaba a verla. Google pide no redirigir por el idioma
que se le supone a la visita, porque puede dejar versiones sin rastrear, y dar
a cada idioma su dirección, enlazadas con `hreflang`
(https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).

El dueño pidió el arreglo, que salió en una auditoría de sus webs, y preguntó
por este salto. Esta forma la propuso el agente, y el dueño aceptó el enfoque en
esa misma conversación, después de leer el motivo.

`phase: none` porque F0-F2 están cerradas y ningún plan recoge una fase para lo
que el sitio enseña a los buscadores.

## Refutación

- **Evidencia en contra:** quien llega a la raíz con el navegador en inglés o en
  alemán ve español y tiene que cambiarlo en Ajustes, cuando antes lo
  encontraba hecho; también quien ya usaba así la aplicación sin haber elegido
  nunca un idioma.
- **Lo que se mantiene y por qué:** cada idioma conserva su dirección, `/en` y
  `/de` se abren en el suyo, y lo que se elige una vez queda guardado. Una
  versión que el buscador no ve no la encuentra nadie.
