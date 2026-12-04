---
title: Reflectionbot aparece en las solicitudes CDN de Kanban, sin peso mensual medido
state: open
date: 2026-12-05
domain: interface
phase: none
---
**Reflectionbot aparece en las solicitudes CDN de Kanban, sin peso mensual
medido.** Usage > CDN Requests mostró aproximadamente 793.000 solicitudes del
proyecto en 30 días, el 99,4 % del total del equipo. En la vista filtrada por
proyecto, `cle1` concentró 791.573 de 791.992 solicitudes de Kanban (99,95 %).
Es un porcentaje del proyecto, no del equipo.

La fuente CDN Requests, distinta de Request Logs, mostró en su ventana de 30
minutos muchos GET 200 a rutas de tableros y calendarios con IDs diferentes.
Dos detalles de solicitud se identifican como Reflectionbot/1.0; ambos son
respuestas estáticas con caché HIT desde `cle1`, con país de cliente US y
acción de firewall Allowed. Bot Identity, Bot Category y Bot Name requieren
Pro. Esto atribuye parte del tráfico observado a un cliente que se declara
Reflectionbot, pero no prueba qué proporción del total mensual genera, ni que
su identidad esté verificada. La arquitectura declara que la aplicación no
usa la red ni tiene backend.

`phase: none` porque F0-F2 están cerradas y ningún plan recoge una fase de
atribución de tráfico. La investigación se cierra cuando se mide, con datos
que cubran los picos del periodo, cuánto aporta cada tipo de cliente y qué
cambio concreto procede sin bloquear tráfico legítimo.

## Refutación

- **Evidencia en contra:** los eventos de CDN Requests identifican un patrón
  de Reflectionbot en una ventana reciente, pero no hay historial suficiente
  para vincularlo con el volumen agregado de 30 días. El User-Agent se declara
  desde el cliente y la verificación de bot requiere Pro.
- **Lo que se mantiene y por qué:** Reflectionbot explica parte del tráfico
  observado, no está medido como causa del volumen mensual. La mitigación de
  las direcciones por visitante se registró aparte, en
  `#robots-txt-skips-visitor-routes`; el peso de cada cliente sigue sin
  medirse.
