---
title: Un commit publicado no es un commit desplegado
date: 2026-12-14
domain: verification
---
**Que el push salga en verde no dice que producción lo sirva.** Vercel valida
`vercel.json` antes de construir, con reglas que ninguna puerta de este
repositorio ejecuta, y cuando rechaza un despliegue conserva el anterior: la
web sigue respondiendo, con lo de antes, y nada en el repositorio lo cuenta.
El rechazo solo se ve en el estado que Vercel deja en el commit.

**Una prueba que busca una regla por su texto no prueba que la regla sirva.**
Comprueba que el fichero dice lo que se escribió, y lo que se escribió puede
ser algo que quien lo lee no entiende.

**Regla:** tras publicar un cambio, se lee el estado del despliegue de ese
commit y, si el cambio toca lo que el servidor responde, se pide la respuesta
a producción. Una entrega no da por servido lo que nadie ha pedido.
