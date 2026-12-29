---
title: El dueño confirma las tres decisiones de las direcciones públicas, ya servidas en producción
date: 2026-12-29
phase: none
---
**Objetivo y dueño:** registro; confirmación de
`#unknown-addresses-answer-a-real-404`,
`#every-view-names-the-entry-of-its-language` y
`#the-browser-language-does-not-choose-the-language`, provisionales desde
`#2026-12-29-public-addresses-for-search-engines`. No abre ni cierra ninguna fase
ni tramo y no toca código.

**Qué cambió.** Las tres decisiones pasan a `confirmed` y pierden su criterio de
revisión, que pedía que el dueño releyera la refutación con la web publicada
delante. Sus enunciados no cambian.

**Las palabras del dueño.** Con el despliegue comprobado, el agente que hizo la
auditoría le puso delante las tres con su objeción principal: quien entre en la
raíz con el navegador en inglés o en alemán tendrá que cambiar el idioma una vez;
una pantalla nueva hay que apuntarla también en `vercel.json`, y un test avisa si
se olvida; y el calendario declara la entrada de su idioma aunque no sea igual
que ella. A «¿Confirmas las tres decisiones de Kanban?» respondió de viva voz
«Vale, confirmo todo».

**Cómo se verificó.**

- **El despliegue.** El estado de Vercel en `c990665` es `success`.
- **Las respuestas, pedidas a producción con curl.** 200 en las tres entradas, en
  el calendario y en un tablero cualquiera, en los tres idiomas; 404 en
  `/no-such-page`, `/board`, `/fr` y los dos manifiestos de `/.well-known/`, con
  `noindex` en el cuerpo; y 308 de `/calendar/` a `/calendar` y de `/en/` a `/en`.
- **La sonda, con navegador en español y en inglés y perfil vacío.** La raíz se
  queda en español con los dos, `/en` y `/de` se abren en el suyo, y el tablero y
  el calendario declaran como `canonical` la entrada de su idioma.
- **La página 404,** a 390 por 844 y a 1366 por 657 píxeles: el título se ve
  entero al abrir.
- **PageSpeed.** La raíz y `/en` dan 100 en las cuatro notas y 3/3 en Agentic
  Browsing, en móvil y en escritorio; antes, Agentic daba 3/4.
- **Google Search Console.** La etiqueta verifica la propiedad, sitemap.xml figura
  como correcto con sus tres páginas, y la prueba en vivo de Google da la portada
  por indexable y lee la raíz como la dirección que declara.
- **Al arrancar:** árbol limpio sobre `c990665`, publicado y por tanto verificado
  por el hook `pre-push`.
- **Al terminar:** `./dev verify` en verde con las ocho puertas y sin cambiar el
  veredicto.

**Pendiente.** Nada.
