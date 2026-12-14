---
title: Los tipos de Node vuelven a los del Node 24 que ejecuta el proyecto
date: 2026-12-14
phase: none
---
**Objetivo y dueño:** herramientas de desarrollo y dependencias; mantenimiento
que el dueño ordenó al cerrar `#2026-12-14-scaffold-upgrade-to-0-9-0`, que
había dejado fuera las versiones. A la pregunta de si alinear ahora las dos
que quedaban por detrás de la plantilla, una de ellas `@types/node` 26.6.6
con 24.19.2 en este repositorio, respondió «Sí, las dos». No abre ni cierra
ninguna fase ni tramo, y no cambia nada que el usuario vea: el build es el
mismo, byte a byte.

**Qué cambió.**

- **`package.json`:** `@types/node` pasa de 26.6.6 a 24.19.2, la última de la
  línea 24. La imagen del proyecto ejecuta Node 24.22.3, y los tipos de la 26
  declaran APIs que ese Node no tiene. El commit `f19d6f8` ya los había
  alineado por ese motivo y `3765be7` los subió otra vez al refrescar
  dependencias; desde entonces las entregas la daban por «la versión propia
  de este repositorio», sin una decisión que lo dijera.
- **`pnpm-lock.yaml`:** regenerado con pnpm 12.21.0 dentro del contenedor del
  proyecto, con los scripts de instalación desactivados. Su diff son 24
  líneas: ese paquete, `undici-types`, que es su única dependencia y pasa de
  8.9.0 a 7.24.6, y los sufijos que los nombran en los paquetes que los
  tienen de peer. La integridad de los dos es la que guarda el lockfile de la
  plantilla.
- **Lo que no entra:** ninguna otra versión, ningún paquete nuevo y ningún
  script de instalación. El código de `src/` no se toca.

**Cómo se verificó.**

- **Al arrancar:** árbol limpio, con los tres commits de la actualización del
  andamio todavía sin publicar.
- **Al terminar:** `.\dev.cmd prepare` y `.\dev.cmd verify` dos veces, en verde
  con las ocho puertas y `RESULT: BOARD_OK, sin cambios`: 599 tests, los
  mismos que antes. `typecheck` pasa con los tipos de la 24 sin tocar código.
- **El build no cambia.** Los 17 ficheros de la carpeta dist son idénticos
  byte a byte a los de antes del cambio, comparados con `diff -rq`.
- **Un aviso de pnpm que ya estaba.** Al regenerar el lockfile, pnpm avisa de
  un peer sin cumplir: `@vitest/coverage-v8` está en 5.0.5 y `vitest` en
  5.1.1. Con el `package.json` y el lockfile de antes del cambio da el mismo
  aviso, así que no es de este cambio.

**Pendiente.**

- Alinear `@vitest/coverage-v8` con `vitest` es subir una dependencia, y lo
  decide el dueño.
- De `#2026-12-14-scaffold-upgrade-to-0-9-0` no queda nada: el dueño ordenó
  en la misma conversación publicar este repositorio («Los tres») y borrar
  los informes antiguos de Vitest («Borrarlas»). Las 86 carpetas se
  borraron, y el push sale con este commit.
