---
title: "CLI de TikTok para Claude Code y Codex: qué funciona | ConnectOnion"
description: "co tiktok comprueba un archivo de video y su descripción e imprime un plan de publicación. Todavía no sube ni publica. Mira qué funciona hoy y cómo publicar con seguridad."
heading: "¿Pueden Claude Code o Codex publicar en TikTok? Qué hace hoy la CLI"
lead: "co tiktok comprueba un archivo de video y su descripción e imprime un plan de publicación. Todavía no sube ni publica. Mira qué funciona hoy y cómo publicar con seguridad."
source: "f42f1fd0957a"
anchors: ["install-co","check-the-file-and-caption","ask-your-agent-for-captions","upload-it-yourself","faq","why-doesn39t-it-upload","can-it-read-views-or-comments","which-video-site-can-it-upload-to","is-there-an-official-tiktok-api","do-i-need-a-tiktok-mcp-server","is-there-a-skill-for-tiktok","related"]
---

Con `co tiktok`, todavía no. Hoy comprueba un archivo de video y una descripción, e imprime un plan de publicación. No sube videos, no guarda borradores ni publica. Claude Code o Codex puede escribir la descripción y comprobar el plan, y tú subes el video en TikTok Studio. `co tiktok` es experimental.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co

Para esto no necesitas iniciar sesión en TikTok.

```bash
pip install connectonion
co init
co skills link
```

## 2. Comprueba el archivo y la descripción

El plan muestra el tamaño del archivo, una huella digital del archivo y la descripción exacta. Las descripciones pueden tener hasta 2200 caracteres. El nombre de la cuenta no se comprueba.

```bash
co tiktok post clip.mp4 --caption "Lantern launch day" --account @yourhandle
```

![co tiktok post imprime un plan local e indica que no se creó ningún borrador, subida ni publicación en TikTok](/guides-img/tiktok.png)

## 3. Pídele descripciones a tu agente

Por ejemplo: "Escribe tres descripciones de menos de 150 caracteres para clip.mp4, déjame elegir una y luego ejecuta co tiktok post para comprobarla".

## 4. Súbelo tú

Abre TikTok Studio, elige el archivo, pega la descripción y define quién puede verlo. Ves la publicación final antes de que salga.

```bash
co browser tab open tiktok --who me --for "upload one video"
co browser -t tiktok go_to https://www.tiktok.com/tiktokstudio/upload
```

## Preguntas frecuentes

### ¿Por qué no sube el video?

No hemos probado la publicación con una cuenta real hasta un nivel que nos dé confianza. Hasta entonces el comando se niega, incluso con `--confirm`.

### ¿Puede leer visualizaciones o comentarios?

No.

### ¿A qué sitio de video puede subir?

A YouTube. [co youtube](/guides/claude-code-youtube) sube después de una vista previa, y los videos nuevos son privados por defecto.

### ¿Existe una API oficial de TikTok?

TikTok tiene una Content Posting API, y las apps deben superar su revisión antes de poder publicar de forma pública. `co tiktok` no la usa.

### ¿Necesito un servidor MCP de TikTok?

No. `co tiktok` es un comando normal. `co tiktok --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para TikTok?

Sí, `co-tiktok`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co tiktok`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [Referencia de co tiktok](/cli/tiktok)
- [Subir videos a YouTube con Claude Code o Codex](/guides/claude-code-youtube)
- [Darle a un agente de IA un navegador con sesión iniciada](/guides/ai-agent-browser)

Actualizado el 2026-12-23. Generamos el plan de publicación con ConnectOnion 1.9.9a5. No se subió nada.
