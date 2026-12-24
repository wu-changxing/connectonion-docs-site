---
title: "Subir videos a YouTube con Claude Code o Codex | ConnectOnion"
description: "Usa co youtube para subir videos, editar títulos y leer las cifras de un canal desde la terminal. Cada subida necesita el código de una vista previa, así que nada sale por accidente."
heading: "Cómo subir videos a YouTube con Claude Code o Codex"
lead: "Usa co youtube para subir videos, editar títulos y leer las cifras de un canal desde la terminal. Cada subida necesita el código de una vista previa, así que nada sale por accidente."
source: "e5315cad9f0b"
anchors: ["install-co-and-connect-google","find-your-channel-id","preview-the-upload","upload-it","ask-your-agent","faq","can-it-publish-a-video-as-public","can-it-upload-shorts","can-it-upload-to-tiktok-as-well","can-it-read-another-channel","do-i-need-a-youtube-mcp-server","is-there-a-skill-for-youtube","related"]
---

Ejecuta `co auth google` y pídele a Claude Code o Codex que prepare una subida con `co youtube put --dry-run`. Imprime el plan exacto y un código de confirmación. La subida solo se hace cuando se repite el comando con ese código, y los videos nuevos son privados por defecto. El mismo comando lee los datos del canal y edita títulos y descripciones.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y conecta Google

Si conectaste Google antes de que se añadiera YouTube, ejecuta `co auth google` de nuevo.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Busca el ID de tu canal

Es el `id` que empieza por `UC`. Las subidas lo necesitan, así que un video no puede acabar en el canal equivocado.

```bash
co youtube channel @yourhandle
```

## 3. Mira la vista previa de la subida

No se envía nada. Comprueba en el plan el archivo, el título, el canal y la privacidad.

```bash
co youtube put clip.mp4 --title "Demo" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run
```

![co youtube muestra los datos del canal y luego una vista previa de la subida con la privacidad en private y un código de confirmación](/guides-img/youtube.png)

## 4. Súbelo

Copia el comando que imprime la vista previa. Termina con `--confirm` y un código. Si cambias el título o el archivo, el código anterior deja de funcionar y tienes que generar otra vista previa.

## 5. Pídeselo a tu agente

Prueba con: "Escribe tres títulos para clip.mp4, déjame elegir uno y luego enséñame la vista previa de la subida". Haz público el video tú en YouTube Studio, después de haberlo visto.

## Preguntas frecuentes

### ¿Puede publicar un video como público?

La subida tiene una opción `--privacy`, y el valor predeterminado es privado. Google puede limitar a privado las subidas de apps que no ha verificado, así que comprueba el resultado en YouTube Studio.

### ¿Puede subir Shorts?

Sube el archivo tal como está. YouTube decide si un video cuenta como Short según su formato y duración.

### ¿Puede subir también a TikTok?

No. [co tiktok](/cli/tiktok) puede comprobar un plan de publicación, pero no sube nada.

### ¿Puede leer otro canal?

Sí, los datos públicos y las subidas recientes: `co youtube list @YouTube`.

### ¿Necesito un servidor MCP de YouTube?

No. `co youtube` es un comando normal. `co youtube --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para YouTube?

Sí, `co-google`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co youtube`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [Referencia de co youtube](/cli/youtube)
- [Referencia de co tiktok](/cli/tiktok)
- [Conectar Claude Code o Codex con Google Drive](/guides/claude-code-google-drive)

Actualizado el 2026-12-22. Las capturas son de ConnectOnion 1.9.9a5 en un Mac. Los comandos se comprobaron con la ayuda de la versión estable 1.9.8.
