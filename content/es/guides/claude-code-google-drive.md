---
title: "CLI de Google Drive para Claude Code o Codex | ConnectOnion"
description: "Usa la CLI de Google Drive (gdrive CLI) desde Claude Code o Codex para subir y descargar archivos grandes. Los documentos llegan como Markdown; los bytes de los archivos quedan fuera del contexto del modelo."
heading: "Cómo conectar Claude Code o Codex con Google Drive"
lead: "Usa la CLI de Google Drive (gdrive CLI) desde Claude Code o Codex para subir y descargar archivos grandes. Los documentos llegan como Markdown; los bytes de los archivos quedan fuera del contexto del modelo."
source: "8c871e5960c3"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","is-there-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","how-is-this-different-from-google-drive39s-mcp-server","is-there-a-skill-for-google-drive","related"]
---

Ejecuta `co auth google` una vez y Claude Code o Codex podrá usar esta CLI de Google Drive, también llamada gdrive CLI: buscar archivos con `co gdrive search`, descargarlos con `co gdrive get` y subirlos con `co gdrive put`. La CLI lee y escribe el archivo local, así que ni el tamaño de un mensaje MCP ni la ventana de contexto de un modelo limitan una subida o descarga grande. Las descargas se reanudan tras una interrupción. Un documento de Google se descarga como Markdown y una hoja de cálculo de Google como CSV, formatos que un agente de programación lee directamente. No tienes que crear un proyecto de Google Cloud.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala ConnectOnion e inicia sesión

Omite `co init` si ya lo has ejecutado antes en este equipo.

```bash
pip install connectonion
co init
```

## 2. Conecta tu cuenta de Google

El mismo inicio de sesión cubre Gmail, Calendar y YouTube. Si conectaste Google antes de que se añadiera Drive, ejecútalo de nuevo, porque una sesión antigua no obtiene accesos nuevos por sí sola.

```bash
co auth google
```

## 3. Busca un archivo

La búsqueda compara el comienzo de las palabras del nombre del archivo. Un archivo llamado HelloWorld aparece si buscas "Hello", pero no si buscas "World". No busca dentro de los documentos.

```bash
co gdrive search "Q3 budget"
```

## 4. Descárgalo

Usa el ID completo del archivo, o un número de fila junto con el ID del listado que aparece encima de las filas. El archivo se va guardando en el disco a medida que llega. Si la descarga se interrumpe, ejecuta otra vez el mismo comando para reanudarla. Nunca se reemplaza un archivo local que ya existe; la copia nueva lleva un número en el nombre.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Pídeselo a tu agente

Enlaza las skills y prueba con "descarga el resumen del proyecto de mi Drive y conviértelo en una lista de tareas".

```bash
co skills link
```

## 6. Sube el resultado

`put` sube el archivo local de inmediato con el protocolo de carga reanudable de Drive, así que revísalo antes.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Preguntas frecuentes

### ¿Existe una CLI de Google Drive?

`co gdrive` es una CLI de Google Drive, también llamada gdrive CLI. Después de `co auth google`, puedes buscar, descargar y subir desde la terminal, y también pueden hacerlo Claude Code o Codex.

### ¿Puede esta gdrive CLI subir y descargar archivos grandes?

Sí. `co gdrive get` va guardando la descarga en el disco a medida que la recibe y se reanuda tras una interrupción. `co gdrive put` sube desde el archivo local con el protocolo de carga reanudable de Drive.

### ¿Por qué usar la CLI en lugar de poner el archivo en el contexto del modelo?

La CLI lee y escribe directamente el archivo local. Ni el tamaño de un mensaje MCP ni la ventana de contexto de un modelo limitan una subida o descarga grande.

### ¿En qué formato llegan los archivos de Google?

Los documentos pasan a Markdown, las hojas de cálculo a CSV (solo la primera hoja), y las presentaciones y los dibujos a PDF. Los demás archivos se descargan sin cambios. Las carpetas y los formularios no se pueden descargar.

### ¿ChatGPT también puede usarlo?

Codex sí, porque ejecuta comandos en tu equipo. ChatGPT en un navegador no puede ejecutar `co`; usa allí su propia conexión con Google Drive.

### ¿Puede el agente eliminar mis archivos?

`co gdrive rm` mueve un archivo a la papelera de Drive de inmediato, y Drive lo elimina a los 30 días. Deja activada la aprobación de comandos si no quieres que eso se ejecute sin ti.

### ¿Puede editar una celda de una hoja de cálculo de Google?

Con `co gdrive` no, porque trabaja con archivos completos. [co gsheet](/guides/claude-code-google-sheets), en la preview 1.9.9, lee y escribe filas.

### ¿En qué se diferencia del servidor MCP de Google Drive?

Un servidor MCP se configura en cada cliente. `co gdrive` es un solo comando que puede ejecutar cualquier agente con un shell. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Google Drive?

Sí, `co-google`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co gdrive`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [CLI de Google Drive](/cli/gdrive)
- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)
- [Buscar, descargar y subir archivos de un NAS de Synology con Claude Code o Codex](/guides/claude-code-synology)

Actualizado el 2026-12-23. Comandos comprobados con el texto de ayuda de ConnectOnion 1.9.8.
