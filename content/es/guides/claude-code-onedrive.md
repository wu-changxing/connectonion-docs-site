---
title: "Conectar Claude Code o Codex con OneDrive o SharePoint | ConnectOnion"
description: "Dale a Claude Code o Codex un enlace para compartir de OneDrive o SharePoint. Puede listar la carpeta, descargar un archivo y subir el resultado desde la terminal."
heading: "Cómo conectar Claude Code o Codex con OneDrive y SharePoint"
lead: "Dale a Claude Code o Codex un enlace para compartir de OneDrive o SharePoint. Puede listar la carpeta, descargar un archivo y subir el resultado desde la terminal."
source: "5acaa7428b84"
anchors: ["install-the-preview-and-sign-in","copy-a-sharing-link","list-and-download","upload-a-file","ask-your-agent","faq","does-a-personal-microsoft-account-work","why-do-i-get-a-404-or-403-error","can-it-delete-files","can-it-search-my-whole-onedrive","do-i-need-a-onedrive-mcp-server","is-there-a-skill-for-onedrive","related"]
---

Ejecuta `co auth microsoft` y pasa un enlace para compartir a `co onedrive`. Claude Code o Codex puede listar lo que contiene la carpeta, descargar un archivo y subir uno nuevo. Trabaja a partir de un enlace, así que solo llega a la carpeta compartida y no recorre toda la unidad. `co onedrive` está en la preview 1.9.9, todavía no en la versión estable.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala la preview e inicia sesión

Usa el inicio de sesión completo. `--core` deja fuera OneDrive.

```bash
pip install --pre connectonion
co init
co skills link
co auth microsoft
```

## 2. Copia un enlace para compartir

En OneDrive o SharePoint, comparte la carpeta y copia su enlace. Para listar y descargar basta con un enlace que solo permita ver.

## 3. Lista y descarga

Deja las comillas, porque estos enlaces pueden contener caracteres que tu shell trata como especiales. Nunca se reemplaza un archivo local que ya existe.

```bash
co onedrive ls "<share-link>"
co onedrive get "<share-link>" report.pdf --to ~/Downloads
```

![co onedrive --help indica que ls y get son de solo lectura y que put escribe en la carpeta compartida](/guides-img/onedrive.png)

## 4. Sube un archivo

El enlace debe permitir la edición. Si ya hay un archivo con ese nombre, no se sube nada, salvo que añadas `--replace`.

```bash
co onedrive put summary.pdf --to "<share-link>"
```

## 5. Pídeselo a tu agente

Por ejemplo: "Descarga los tres informes más recientes de este enlace de OneDrive, compara los totales y guarda aquí un resumen. No subas nada".

## Preguntas frecuentes

### ¿Funciona con una cuenta personal de Microsoft?

Sí, si el enlace le da acceso. En eso se diferencia de Teams, que necesita una cuenta profesional o educativa.

### ¿Por qué obtengo un error 404 o 403?

Un 404 suele significar que el enlace se compartió con la cuenta de otra persona. Un 403 al subir significa que el enlace solo permite ver.

### ¿Puede eliminar archivos?

No. Para deshacer una subida, elimina el archivo en OneDrive o SharePoint.

### ¿Puede buscar en todo mi OneDrive?

No. Trabaja con la carpeta o el archivo al que lleva un enlace.

### ¿Necesito un servidor MCP de OneDrive?

No. `co onedrive` es un comando normal. `co onedrive --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para OneDrive?

Todavía no. Pídele a tu agente que lea `co onedrive --help`, que explica todas las opciones.

## Relacionado

- [Referencia de co onedrive](/cli/onedrive)
- [Conectar Claude Code o Codex con Google Drive](/guides/claude-code-google-drive)
- [Conectar Claude Code o Codex con Microsoft Teams](/guides/claude-code-microsoft-teams)

Actualizado el 2026-12-23. Comprobamos todos los comandos con el texto de ayuda de ConnectOnion 1.9.9a5. Todavía no hemos seguido esta página con un enlace real.
