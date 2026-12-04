---
title: Calendar se precarga solo ante intención de navegar
state: confirmed
date: 2026-12-04
domain: interface
phase: F2
---
**Calendar se precarga solo ante intención de navegar.** La página Calendar se
precarga al recibir puntero o foco sobre un enlace interno a esa ruta. Not Found
solo se carga al navegar. `saveData` y las conexiones lentas omiten la
precarga. Sin interacción, la carga inicial no pide esos chunks.

El dueño eligió «Solo por intención (Recomendado)».

## Refutación

- **Evidencia en contra:** pasar el puntero sobre el enlace sin hacer clic aún
  puede descargar Calendar y sumar una solicitud CDN a quien abandone la
  navegación.
- **Lo que se mantiene y por qué:** la carga bajo demanda evita descargar
  páginas no vistas; Calendar sí tiene un enlace de navegación y la precarga
  por intención reduce la latencia percibida de quienes sí navegan. Not Found
  no tiene un enlace normal desde la cabecera.
