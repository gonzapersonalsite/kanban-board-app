---
title: robots.txt pide a los rastreadores que se salten las direcciones por visitante
state: provisional
date: 2026-12-05
domain: interface
phase: none
criterion: Se revisa cuando se mida, con el Disallow desplegado, cuánto del volumen de solicitudes CDN por visitante explica y si las rutas públicas conservan su SEO.
---
**robots.txt pide a los rastreadores que se salten las direcciones por
visitante.** El fichero mantiene `Allow: /` para las rutas públicas y añade una
línea Disallow por cada dirección de tablero y calendario —`/board`,
`/calendar` y sus variantes `/en` y `/de`—, derivadas de `VISITOR_ROUTES`. Esas
direcciones nombran los tableros que cada visitante guarda en su propio
navegador, así que no llevan contenido público que indexar.

El dueño eligió esta opción entre las que planteó el agente. Es una mitigación
de `#cdn-request-volume-lacks-source-attribution`, que sigue abierto: con qué
clientes se reparte el volumen seguirá sin medirse.

`phase: none` porque F0-F2 están cerradas y ningún plan recoge una fase para el
rastreo de esas direcciones.

## Refutación

- **Evidencia en contra:** un Disallow es una petición, no una barrera: solo la
  respetan los rastreadores bien portados, no borra las solicitudes ya hechas
  ni prueba que el tráfico observado viniera de esas direcciones.
- **Lo que se mantiene y por qué:** las direcciones por visitante no aportan
  contenido público, así que pedir que no se rastreen no cuesta SEO y puede
  reducir solicitudes si el cliente las respeta.
