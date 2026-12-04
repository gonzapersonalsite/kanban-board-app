---
title: Los archivos informativos usan una caché de navegador de 120 segundos
state: confirmed
date: 2026-12-04
domain: interface
phase: F2
---
**Los archivos informativos usan una caché de navegador de 120 segundos.**
robots.txt, sitemap.xml y llms.txt se sirven con
`public, max-age=120`; la política evita solicitudes repetidas del mismo
navegador durante esa ventana. Los shells HTML siguen revalidándose y los
assets versionados conservan un año de caché inmutable.

El dueño aceptó `max-age=120` para estos tres archivos tras conocer que un
navegador puede reutilizarlos durante dos minutos y que el edge cache no cambia.

## Refutación

- **Evidencia en contra:** una actualización puede tardar hasta dos minutos en
  verse en navegadores y crawlers que ya guardaron el archivo.
- **Lo que se mantiene y por qué:** los tres archivos cambian con el build y
  toleran una frescura breve; Vercel recomienda un TTL de navegador de 60 a
  120 segundos para contenido semiestático cuando se busca reducir solicitudes
  de visitantes recurrentes.
