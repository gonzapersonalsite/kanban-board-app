---
title: El sitio contesta 404 a lo que no existe, declara direcciones fijas y no salta al inglés
date: 2026-12-29
phase: none
---
**Objetivo y dueño:** producto; tres defectos de las direcciones públicas que
encontró una auditoría de las webs del dueño, hecha ese día en otra
conversación, y dos encargos que llegaron de ella después: la etiqueta de Google
Search Console y el título de la página 404, que no se podía leer en una
pantalla baja. No abre fase.

**Quién decidió qué.** El dueño pidió allí que quedara «todo arreglado y subido y
al día», y después autorizó la etiqueta «con tal de que dejemos todas nuestras
webs correctamente». La forma de cada arreglo la propuso el agente, y el dueño
aceptó el enfoque de los tres primeros después de leer el motivo. Lo ha contado
la conversación de la auditoría; en la de esta entrega el dueño no ha escrito.
Las tres decisiones quedan provisionales hasta que relea sus refutaciones con la
web publicada delante: `#unknown-addresses-answer-a-real-404`,
`#every-view-names-the-entry-of-its-language` y
`#the-browser-language-does-not-choose-the-language`.

**Qué pasaba.** Producción contestaba con la portada y estado 200 a cualquier
dirección, también a la de un manifiesto JSON que no existe, y Lighthouse lo
descontaba en Agentic Browsing. Al abrir la raíz, `canonical`, `og:url` y los
`hreflang` pasaban a nombrar el tablero recién creado, con otro identificador en
cada visita. Y con un navegador en inglés la raíz acababa en `/en`. La página 404
centraba su contenido en la misma caja que lo desplaza: cuando no cabía, su
principio quedaba bajo la cabecera, donde ningún desplazamiento llega.

**Qué cambió.**

- **`vercel.json`:** las tres reescrituras generales dejan sitio a nueve, las de
  las rutas de la aplicación en cada idioma, y entra `trailingSlash` en `false`:
  Vercel casa las rutas en modo estricto, y sin él una dirección de la
  aplicación acabada en barra habría pasado de 200 a 404.
- **`tooling/notFoundPage.ts`, nuevo:** escribe 404.html a partir del shell de la
  raíz; `tooling/agent-files/localizedShells.ts` lo emite con los demás.
- **`src/app/router/model/routePaths.ts`, nuevo:** las direcciones de la
  aplicación pasan a ser datos. El router las toma de ahí y
  `tooling/vercelConfig.test.ts` exige esas mismas en `vercel.json`.
- **`src/shared/i18n/model/store.ts`:** el idioma del navegador deja de contar, y
  `canonical` y `og:url` van a la entrada del idioma activo.
- **`src/shared/lib/usePageMeta.ts`:** deja de escribir direcciones. Las retira
  mientras una vista pide `noindex`, como antes, y las devuelve tal cual. Los dos
  ficheros pierden un `catch` que se tragaba el error.
- **`index.html`:** entra la etiqueta `google-site-verification`, que heredan los
  shells y 404.html. Su valor es público.
- **`src/pages/not-found/ui/NotFoundPage.module.css`:** centra con
  `justify-content: safe center`, que deja arriba lo que no cabe. Lo entienden
  Chrome 115, Firefox 63 y Safari 17.6, según los datos de compatibilidad de MDN;
  uno anterior descarta la línea y empieza arriba, que también se lee. Esa caja
  era la única de `src/` con el fallo, y `tooling/styles/stylesheets.test.ts` lo
  impide ahora en todas.
- **Documentos:** `README.md`, `docs/ARCHITECTURE.md`, `DESIGN.md`, la skill de
  convenciones y `#localized-spanish-routes-and-shells`.

**Los tests que cambian de opinión.**

- `updates_canonical_and_og_url_to_current_pathname_and_removes_canonical_on_noindex`
  exigía el defecto: que la dirección declarada fuera la de la vista. Pasa a ser
  dos, uno que pide que no se toque y otro con lo que sí valía, retirarla con
  `noindex`. El de i18n comprobaba el cambio de idioma solo desde la raíz, donde
  el defecto no se ve: ahora lo hace desde un tablero.
- Los que pedían detectar el idioma del navegador piden ahora lo contrario, y
  sobran doce líneas que lo forzaban a español.
- jsdom se declara en inglés, y 48 tests nombraban textos en inglés sin decir de
  dónde salía el idioma. Lo dice ahora `src/test/setup/vitestSetup.ts`, y los dos
  que cargan la aplicación de nuevo esperan el español de una primera visita.
- Otros dos de `src/shared/api/store.test.ts` se habrían quedado en verde sin
  probar nada, porque cambiaban a español una aplicación que ya abre en español:
  ahora cambian a inglés.

**Cómo se verificó.**

- **Al arrancar:** árbol limpio sobre `b448be6`, publicado; los 637 tests en
  verde.
- **Los tests se vieron fallar.** Escritos antes que el código, 26 en rojo con el
  de producción: el idioma abría en `en` y `de`, la dirección declarada era la
  del tablero, las reescrituras eran tres generales y no había 404.html. Los de
  la etiqueta y la hoja de la página 404, también en rojo antes de su arreglo. Y
  el que lee las hojas, otra vez, con una caja que se desplaza en una regla y se
  centra en otra: se le escapaba.
- **Los controles nuevos, con un defecto cada uno.** Una reescritura con la ruta
  cambiada, 404.html emitido con otro nombre, `noindex` leído como otro valor y
  una ruta añadida solo al router dejaron en rojo cada uno su test; la última,
  también la puerta `typecheck`.
- **En un navegador, con el build servido en local** por un servidor que aplica
  `vercel.json` como Vercel: 200 en las tres entradas y en las rutas de la
  aplicación, 404 en `/no-such-page`, `/board` y los dos manifiestos de
  `/.well-known/`, y 308 en las acabadas en barra. Con navegador en español y en
  inglés y perfil vacío, la raíz abre en español y cada vista declara la entrada
  de su idioma. Cambiar de idioma en Ajustes, recargar y salir de la 404
  funcionan, y la consola no enseña más error que el 404 pedido.
- **La página 404, medida antes y después.** A 1366 por 657 píxeles se perdían los
  115 primeros del contenido: la etiqueta y la primera línea del título. A 390 por
  844, los 329 primeros: la etiqueta, el título, el texto y el principio de la
  primera columna. Ahora, a esos dos tamaños y a 1920 por 945, la etiqueta empieza
  32 por debajo de la cabecera, el título se ve entero al abrir y el pie se
  alcanza desplazando.
- **Al terminar:** `./dev verify` en verde con las ocho puertas y sin cambiar el
  veredicto, con 659 tests, 22 más que antes. Una corrida anterior mató
  `board: documents` por tiempo con la máquina ocupada por otros trabajos; en la
  siguiente tardó 3,8 s, así que su tope no se toca.
- **Lo que esto no prueba.** Ese servidor imita a Vercel, no es Vercel. Lo que
  contesta producción se comprueba tras el push
  (`#lesson-a-pushed-commit-is-not-a-deployed-one`). Y ningún navegador anterior a
  los que entienden `safe center` ha abierto la página: que descarte la línea es
  lo que manda CSS, no algo visto.

**Pendiente.**

- Publicarlo y comprobar en producción el despliegue, las respuestas, la sonda y
  que la portada sirve la etiqueta de Search Console.
- Que el dueño relea las refutaciones y confirme o cambie las tres decisiones.
