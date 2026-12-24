---
title: "Conectar Grok Bot con Google Drive desde la CLI | ConnectOnion"
description: "La documentación de Grok Bot incluye Google Drive entre las apps conectadas. co gdrive descarga y sube archivos desde el disco, así que un archivo grande no tiene que pasar por el contexto del modelo."
heading: "Cómo puede Grok Bot usar Google Drive con co gdrive"
lead: "La documentación de Grok Bot incluye Google Drive entre las apps conectadas. co gdrive descarga y sube archivos desde el disco, así que un archivo grande no tiene que pasar por el contexto del modelo."
source: "97fc21ca4fcd"
anchors: ["know-which-drive-path-you-are-using","install-co-and-connect-google","find-a-file","download-to-disk-then-read-locally","upload-a-local-file","faq","does-grok-bot-already-connect-to-google-drive","why-download-instead-of-pasting-the-file-into-the-chat","does-upload-retry-in-chunks","what-do-google-docs-download-as","related"]
---

La página general de Grok Bot incluye Google Drive entre las herramientas que un Bot puede conectar. Aparte, `co gdrive` lista, busca, descarga y sube archivos de Drive desde una terminal después de `co auth google`. La descarga queda en el disco. Un documento de Google se convierte en Markdown, una hoja de cálculo en CSV, y los demás archivos conservan sus bytes. El archivo no tiene que pegarse en el contexto del modelo, así que el tamaño del contexto no limita la transferencia. El agente sigue leyendo solo lo que decide abrir. Esta página no afirma que haya reintentos de subida por partes: `co gdrive put` sube un archivo local, y la documentación de la CLI de Drive no documenta reintentos de subida reanudables.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Distingue qué vía de Drive estás usando

La página [overview](https://docs.grok.com/grok-bot/overview) de Grok Bot dice que los Bots funcionan mejor cuando conectas Slack, Notion, Google Drive, Teams y más. Ese conector es de Grok Bot. `co gdrive` es la CLI de ConnectOnion. Usa la CLI cuando el Bot pueda ejecutar un comando en un equipo donde `co` esté instalado y la sesión de Google iniciada. Las preguntas frecuentes de Grok Bot dicen que un comando en tu propio equipo se ejecuta solo si lo permites. El equipo en la nube también puede ejecutar un comando, pero la sesión de Google tiene que estar iniciada en el equipo que ejecuta `co`.

## 2. Instala co y conecta Google

Si iniciaste sesión antes de que Drive se añadiera a los permisos, ejecuta `co auth google` de nuevo. Renovar el token no puede añadir Drive.

```bash
pip install connectonion
co init
co auth google
```

## 3. Busca un archivo

La búsqueda compara el comienzo de las palabras del nombre del archivo. No busca dentro del documento.

```bash
co gdrive
co gdrive search "Q3 budget"
```

## 4. Descárgalo al disco y léelo en local

Pasa el ID del listado que aparece con las filas, o un ID de archivo completo. Los bytes se escriben en un archivo. El modelo ve la salida del comando, no el archivo entero, hasta que algo lea ese archivo. No se sobrescribe un archivo local que ya tenga ese nombre.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Sube un archivo local

`co gdrive put` sube a la raíz de Drive e imprime el enlace. Revisa antes el archivo. Si se pierde la respuesta de una subida, lista Drive antes de volver a subir, para no crear un duplicado. Esto no es un reintento documentado de subida por partes.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Preguntas frecuentes

### ¿Grok Bot ya se conecta con Google Drive?

Sí. La página general pública de Grok Bot incluye Google Drive entre las herramientas que puedes conectar. Esta página trata de la vía de la CLI, para cuando se puede ejecutar un comando y quieres el archivo en el disco.

### ¿Por qué descargar el archivo en lugar de pegarlo en el chat?

Una descarga escribe el archivo en local. El contexto del modelo no tiene que contener el archivo entero para que la transferencia termine. El agente sí necesita leer el archivo local si la tarea requiere su contenido.

### ¿Reintenta la subida por partes?

La documentación de la CLI de Drive describe la descarga reanudable para los archivos que tienen sus propios bytes. No documenta reintentos de subida por partes. No des por hecho que `put` reanuda una subida interrumpida.

### ¿En qué formato se descargan los documentos de Google?

En Markdown. Las hojas de cálculo pasan a CSV, solo la primera hoja. Las presentaciones y los dibujos pasan a PDF.

## Relacionado

- [Conectar Claude Code o Codex con Google Drive](/guides/claude-code-google-drive)
- [Referencia de co gdrive](/cli/gdrive)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Versión en chino: Grok Bot y Google Drive](/zh/guides/grok-bot-google-drive)

Actualizado el 2026-12-23. Los comandos de ConnectOnion se comprobaron con public/cli de este sitio (WeChat, Drive, Outlook) y con la ayuda de la versión estable 1.9.8. Grok Bot, Muse y Claude Duet se describen a partir de sus páginas públicas, enlazadas abajo. No hemos ejecutado esos agentes con co para esta página. Esta página no compara precio, velocidad ni calidad de las respuestas.
