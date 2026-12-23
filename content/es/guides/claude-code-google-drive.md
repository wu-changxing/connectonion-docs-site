---
title: "Conectar Claude Code o Codex con Google Drive | ConnectOnion"
description: "Deja que Claude Code o Codex busque, descargue y suba archivos de Google Drive. Los documentos llegan como Markdown y las hojas de cálculo como CSV, listos para un agente."
heading: "Cómo conectar Claude Code o Codex con Google Drive"
lead: "Deja que Claude Code o Codex busque, descargue y suba archivos de Google Drive. Los documentos de Google llegan como Markdown y las hojas de cálculo como CSV, listos para que los lea un agente."
source: "94827de5c78d"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","related"]
---

Ejecuta `co auth google` una vez y Claude Code o Codex podrá buscar archivos con `co gdrive search`, descargarlos con `co gdrive get` y subirlos con `co gdrive put`. Un documento de Google se descarga como Markdown y una hoja de cálculo de Google como CSV, formatos que un agente de programación lee directamente. No tienes que crear un proyecto de Google Cloud.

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

Usa el ID completo del archivo, o un número de fila junto con el ID del listado que aparece encima de las filas. Nunca se reemplaza un archivo local que ya existe; la copia nueva lleva un número en el nombre.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Pídeselo a tu agente

Enlaza las skills y prueba con "descarga el resumen del proyecto de mi Drive y conviértelo en una lista de tareas".

```bash
co skills link
```

## 6. Sube el resultado

`put` sube el archivo de inmediato, así que revísalo antes.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Preguntas frecuentes

### ¿En qué formato llegan los archivos de Google?

Los documentos pasan a Markdown, las hojas de cálculo a CSV (solo la primera hoja), y las presentaciones y los dibujos a PDF. Los demás archivos se descargan sin cambios. Las carpetas y los formularios no se pueden descargar.

### ¿ChatGPT también puede usarlo?

Codex sí, porque ejecuta comandos en tu equipo. ChatGPT en un navegador no puede ejecutar `co`; usa allí su propia conexión con Google Drive.

### ¿Puede el agente eliminar mis archivos?

`co gdrive rm` mueve un archivo a la papelera de Drive de inmediato, y Drive lo elimina a los 30 días. Deja activada la aprobación de comandos si no quieres que eso se ejecute sin ti.

### ¿Puede editar una celda de una hoja de cálculo de Google?

Con `co gdrive` no, porque trabaja con archivos completos. [co gsheet](/guides/claude-code-google-sheets), en la preview 1.9.9, lee y escribe filas.

## Relacionado

- [Referencia de co gdrive](/cli/gdrive)
- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)
- [Conectar Claude Code o Codex con un NAS de Synology](/guides/claude-code-synology)

Actualizado el 2026-12-22. Comandos comprobados con el texto de ayuda de ConnectOnion 1.9.8.
