---
title: El proveedor de cobertura vuelve a la versión de Vitest
date: 2026-12-14
phase: none
---
**Objetivo y dueño:** herramientas de desarrollo y dependencias; mantenimiento
que el dueño ordenó. `#2026-12-14-node-types-aligned-with-the-node-24-runtime`
había dejado a su decisión el aviso de pnpm sobre `@vitest/coverage-v8`, y a
la pregunta «¿La subo a 5.1.1?», con lo que se ejecuta y lo que entra de npm
dicho antes, respondió «Subirla a 5.1.1 (Recomendado)». No abre ni cierra
ninguna fase ni tramo, y no cambia nada que el usuario vea.

**Qué cambió.**

- **`package.json`:** `@vitest/coverage-v8` pasa de 5.0.5 a 5.1.1, la versión
  de `vitest`, que lo pide exacto como peer. Solo lo usa el script
  `test:coverage`: ninguna puerta corre con cobertura.
- **`pnpm-lock.yaml`:** regenerado con pnpm 12.21.0 dentro del contenedor del
  proyecto, con los scripts de instalación desactivados. Su diff son 42
  líneas: ese paquete, sus dos dependencias propias, que pasan de 1.0.2 a
  2.1.2 (`@vitest/istanbul-lib-coverage` y `@vitest/istanbul-lib-report`), y
  los sufijos que nombran al proveedor en `vitest`. Ningún paquete nuevo y
  ningún script de instalación.
- **Lo que no entra:** ninguna otra versión. El código no se toca.

**Cómo se verificó.**

- **Al arrancar:** árbol limpio sobre `8eff15b`, todavía sin publicar.
- **Al terminar:** `.\dev.cmd prepare`, que descargó los tres paquetes, y
  `.\dev.cmd verify` dos veces, en verde con las ocho puertas y
  `RESULT: BOARD_OK, sin cambios`: 637 tests.
- **La cobertura corre.** `vitest run --coverage` dentro del contenedor, sin
  red y con el árbol montado de solo lectura, pasó los 637 tests y midió
  89,45 % de sentencias, 77,13 % de ramas, 93,33 % de funciones y 89,9 % de
  líneas, por encima del 70 % que pide la configuración.
- **El aviso ya no está.** `pnpm peers check` responde que no hay ningún peer
  sin cumplir.
- **Lo que esto no prueba.** Los tres paquetes son los que el proyecto Vitest
  publica en npm, y ninguna plantilla los tiene revisados: su integridad es
  la que dio el registro en esta descarga.

**Pendiente.**

- Nada de este cambio. El push sale con este commit, por orden del dueño
  («Publicar (Recomendado)»), y lo que hay que comprobar después lo dice
  `#2026-12-14-vercel-reads-the-image-cache-route`.
