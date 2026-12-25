---
title: "CLI de TikTok: revisa el plan antes de subir (co tiktok) | ConnectOnion"
description: "Una CLI de TikTok experimental. Comprueba un archivo de video, su descripción y el inicio de sesión, e imprime un plan de publicación. Todavía no sube ni publica en TikTok."
heading: "CLI de TikTok (`co tiktok`)"
source: "fae219697e62"
anchors: ["status","see-also"]
---

> **Experimental.** No se sube ni se publica nada: `--confirm` comprueba el plan y después se niega.

Prepara un plan local de publicación para TikTok e inspecciona la página actual del navegador. Esta entrega no sube archivos, no crea borradores en TikTok ni publica.

```bash
co tiktok post clip.mp4 --caption "Demo #example" --account @creator --dry-run --json
co tiktok inspect --tab creator-tiktok --json
co tiktok --help
```

`post` valida que el archivo local sea normal, no esté vacío y tenga nombre de video, calcula el hash de sus bytes e incluye en un plan revisable la descripción exacta y el @handle previsto. Por defecto muestra una vista previa; `--dry-run` está disponible para pedirla de forma explícita. El límite local actual de la descripción es de 2200 caracteres: un límite prudente para la vista previa, no una afirmación sobre todas las versiones de la interfaz de TikTok. La privacidad se debe elegir más tarde, en el formulario de subida verificado. El @handle es lo que tú indicas, no una prueba de que se haya iniciado sesión.

`--confirm <plan.confirmation>` valida el resumen SHA-256 y después devuelve `submit_unavailable` con el código de salida 1. Nunca sube nada ni hace clic. La opción permite reproducir ese límite en las pruebas; no es un adaptador de publicación que funcione. Tanto la salida normal como `--json` dicen de forma explícita que es un plan local.

El siguiente comando de la vista previa, `co browser tab ls`, lista las pestañas disponibles. Para inspeccionar el navegador, usa primero la skill `co-browser` para reservar tu propia pestaña y abrir `https://www.tiktok.com/tiktokstudio/upload`. Define `CO_WHO` en todos los comandos. La CLI hace una captura del área visible y toma el contexto antes de leer nada; el script local de su skill verifica el encabezado de inicio de sesión por su texto y hash exactos. La página de inicio de sesión devuelve `ok: false, reason: login_required`, incluso cuando la propia verificación del encabezado es correcta. Cualquier otra pantalla devuelve por ahora `unverified_surface`; ver un campo de archivo no se interpreta como que esté lista.

La página real redirigió al inicio de sesión el 2026-09-05. Una implementación futura necesita una cuenta de prueba con consentimiento y la sesión iniciada a mano, el contexto guardado del formulario de subida, la identidad de la cuenta verificada, selectores semánticos para el campo de archivo y la descripción, opciones de privacidad, pruebas de que la subida terminó y una barrera final de publicación de un solo uso. No se debe inspeccionar ni automatizar ninguna credencial. Iniciar sesión no autoriza por sí solo una subida; incluso adjuntar un archivo es una acción externa que requiere un alcance aprobado.

La [skill co-tiktok](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-tiktok/SKILL.md) nombra los scripts exactos y el protocolo de pruebas. Mantén en local las capturas de pantalla y del DOM sin procesar; publica solo pruebas depuradas. No se añadió al núcleo del navegador ningún comportamiento específico de TikTok.

El enfoque con el navegador sigue [#262](https://github.com/openonion/connectonion/issues/262). La auditoría de la Content Posting API oficial y sus restricciones de cliente todavía requieren una evaluación aparte; esta CLI no llama a esa API. Tampoco implementa las consultas de perfil y videos de la Display API para apps aprobadas que se proponen en [#1426](https://github.com/openonion/connectonion/issues/1426), ni la búsqueda en toda la plataforma, los comentarios, los mensajes privados, los borradores o las analíticas.

La salida 0 significa una vista previa local; la 1, una entrada no válida, un envío no admitido, una página de inicio de sesión o desconocida, o un fallo del navegador; la 2, un error de uso de la CLI. Cada salida de una operación incluye un siguiente comando literal, también cuando va por una tubería. Los errores de uso imprimen en stderr su causa y un consejo para resolverlos, como cualquier otro comando `co`.

## Estado

Disponible en esta preview: `post` (plan local; la confirmación se niega a enviar) e `inspect` (solo pruebas del inicio de sesión). Sin implementar: subida, borrador, publicación, la Content Posting API y cualquier aceptación en vivo con una cuenta real de TikTok.

## Ver también

- [Claude Code × TikTok](/guides/claude-code-tiktok)
