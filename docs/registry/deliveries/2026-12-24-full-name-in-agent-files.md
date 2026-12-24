---
title: El llms.txt nombra al autor con su nombre completo
date: 2026-12-24
phase: none
---
**Objetivo y dueño:** producto; corrección pedida por el dueño el 2026-12-24,
dentro de la revisión de su presencia pública. El dueño fijó ese día que su
nombre público es «Gonzalo Martínez García», completo, en todo sitio que lo
nombre. No abre fase de producto.

**Qué cambió.**

- `tooling/agent-files/llmsTxt.ts`: la línea del portafolio del autor en la
  sección «Optional» del `llms.txt` decía «Gonzalo Martínez, Full Stack
  Developer.» y pasa a decir «Gonzalo Martínez García, Full Stack Developer.».
  Era la única aparición del nombre corto en lo que el producto publica: los
  créditos de la aplicación, la etiqueta `author` de `index.html` y el
  `README.md` ya llevaban el nombre completo.
- `tooling/agent-files/generate.test.ts`: el caso que exige esa línea pide
  ahora el nombre completo y lo dice en su nombre.

**Cómo se verificó.** El árbol arrancó limpio y con la punta en el commit que
el hook `pre-push` verificó al publicarlo
(041a42b681cbfc06ec06780d740b50b49e5f7cd8). El caso se vio fallar contra el
texto anterior: con la expectativa nueva y el generador sin tocar,
`.\dev.cmd verify -- tests` salió con 1, un caso fallido de 637, porque el
`llms.txt` construido seguía diciendo «Gonzalo Martínez, Full Stack
Developer.». Con la corrección pasan los 637.

Después del cambio, `.\dev.cmd verify` completo dio ocho puertas en verde, con
637 tests y 28 comprobaciones de documentos. Una corrida posterior dejó `tests`
en rojo por tiempo, 62,1 s contra su tope de 60 s y sin ningún caso fallido,
con la máquina ocupada por otro trabajo ajeno al repositorio; con la máquina
libre la puerta tardó 11,1 s, y la última corrida completa salió con código 0
sin cambiar el veredicto. El tablero regeneró sus índices de notas y la fecha
del veredicto; no se editaron a mano.
