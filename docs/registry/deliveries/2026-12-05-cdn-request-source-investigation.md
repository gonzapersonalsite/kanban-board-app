---
title: CDN Requests identifica solicitudes de Reflectionbot en Kanban
date: 2026-12-05
---
**Objetivo y dueño:** producto; investigar el volumen CDN de Kanban sin cambiar
el despliegue.

**Qué cambió.** Se actualizó `#cdn-request-volume-lacks-source-attribution`
con evidencia de la vista CDN Requests. En dos solicitudes distintas, el
cliente se identificó como Reflectionbot/1.0 y pidió rutas únicas de tableros
en idiomas distintos. Ambas devolvieron 200, como contenido estático desde
caché HIT en `cle1`; el firewall las permitió. La vista mostró también país
US. La identidad verificada del bot requiere Pro. El dato agregado de 30 días
fue de unas 793.000 solicitudes para el proyecto, pero la muestra de 30
minutos no permite atribuirle ese total. No se cambió código ni configuración
de Vercel.

**Cómo se verificó.** Se inspeccionaron los detalles en Vercel > Logs >
CDN Requests; Request Logs es otra fuente y no mostraba eventos. El desglose
por proyecto situó `cle1` en 791.573 de 791.992 solicitudes de Kanban
(99,95 % dentro del proyecto). El porcentaje no corresponde al equipo.
No se creó un test de regresión: la parte mide tráfico real del proveedor y
no modifica lógica. La puerta `documents` valida el registro y sus citas.

Al arrancar, `.\dev.cmd verify` sobre `55fb61a` dio 9 puertas verdes:
830 comprobaciones del tablero y 591 tests del producto, sin fallos.
Al terminar, la primera corrida dio 9 puertas verdes, 28 comprobaciones de
documentos, 830 comprobaciones del tablero y 591 tests del producto, sin
fallos; regeneró los derivados. La segunda dio `BOARD_OK, sin cambios` y
`RESULT: 9 puertas, 0 en rojo`.

**Pendiente.** Medir cuánto del volumen mensual explica cada tipo de cliente
con datos que cubran los picos y decidir una mitigación sin bloquear tráfico
legítimo: `#cdn-request-volume-lacks-source-attribution`.
