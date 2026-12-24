---
title: "Enviar correo de Outlook desde la CLI | ConnectOnion"
description: "Inicia sesión con co auth microsoft y envía, guarda borradores, programa o responde con co outlook. Un agente de IA usa los mismos comandos. Empieza con --draft si quieres enviarlo tú."
heading: "Cómo enviar correo de Outlook desde la CLI o con un agente de IA"
lead: "Inicia sesión con co auth microsoft y envía, guarda borradores, programa o responde con co outlook. Un agente de IA usa los mismos comandos. Empieza con --draft si quieres enviarlo tú."
source: "5575ffe9d4b5"
anchors: ["install-co-and-sign-in","send-a-message","save-a-draft-instead","schedule-or-cancel","reply-in-the-thread","let-an-agent-draft-and-keep-send-behind-approval","faq","how-do-i-send-outlook-email-from-the-terminal","can-an-ai-agent-send-the-mail","how-do-i-send-a-saved-draft","does-a-personal-outlookcom-account-work","related"]
---

Ejecuta `co auth microsoft` y luego `co outlook send` con el destinatario, el asunto y el cuerpo. Añade `--draft` para guardar el mensaje en Borradores de Outlook sin enviarlo. `--at` programa un envío. `co outlook reply` contesta en el hilo. Un agente de IA que pueda ejecutar un comando de terminal usa esos mismos comandos. `co outlook send` sin `--draft` envía en tu nombre.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co e inicia sesión

`--core` pide solo correo, calendario, contactos y personas. El inicio de sesión completo pide también OneNote, OneDrive, Teams y To Do. Para enviar un borrador o un mensaje programado hace falta el permiso Mail.ReadWrite de `co auth microsoft`.

```bash
pip install connectonion
co init
co auth microsoft --core
```

## 2. Envía un mensaje

Los tres argumentos son obligatorios: destinatario, asunto y cuerpo. `--cc` y `--bcc` aceptan direcciones separadas por comas. `--attach` se puede repetir. El límite de envío de Graph es de unos 3 MB entre todos los adjuntos.

```bash
co outlook send bob@example.com "Subject line" "Body text"
co outlook send bob@example.com "Report" "See attached." --attach report.pdf
```

## 3. O guarda un borrador

`--draft` deja el mensaje en Borradores de Outlook e imprime un enlace. Ese comando nunca lo envía. `--draft` junto con `--at` se rechaza. Lista los borradores y envía o elimina uno por el número que da `co outlook drafts`.

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook drafts
co outlook send-draft 1
co outlook delete-draft 2
```

## 4. Programa o cancela

`--at` acepta `+30m`, `+2h` o una hora ISO en UTC. El mensaje espera entre los envíos programados hasta que lo canceles o Exchange lo envíe.

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook scheduled
co outlook cancel 1
```

## 5. Responde en el hilo

Un número de fila necesita el ID de listado de `inbox` o `search`. `--all` responde a todas las personas que estaban en Para y Cc en el original. `reply --draft` deja la respuesta sin enviar.

```bash
co outlook inbox
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
```

## 6. Deja que un agente cree borradores y exige aprobación para enviar

Pídele al agente que use `--draft` y que te enseñe el comando. Un cuerpo largo se puede pasar como `-` para que el comando lea stdin: `co outlook send alice@example.com "Weekly update" - < body.txt`.

## Preguntas frecuentes

### ¿Cómo envío un correo de Outlook desde la terminal?

Después de `co auth microsoft`, ejecuta `co outlook send` con el destinatario, el asunto y el cuerpo. Eso lo envía de inmediato, salvo que añadas `--draft` o `--at`.

### ¿Puede un agente de IA enviar el correo?

Sí, si puede ejecutar `co outlook send`. El correo sale desde la cuenta con la sesión iniciada. Es mejor usar `--draft` hasta que hayas revisado el texto.

### ¿Cómo envío un borrador guardado?

`co outlook drafts` lista los borradores sin enviar. `co outlook send-draft 1` envía el borrador 1 tal como está ahora en Outlook. Añade `--at +2h` para programar ese borrador.

### ¿Funciona con una cuenta personal de Outlook.com?

Sí, para el correo. La excepción son las reuniones de Teams, que necesitan una cuenta profesional o educativa. Consulta la [guía de Outlook](/guides/claude-code-outlook).

## Relacionado

- [Conectar Claude Code o Codex con Outlook](/guides/claude-code-outlook)
- [Referencia de co outlook](/cli/outlook)
- [Conectar un agente de IA con Gmail y Outlook](/guides/ai-agent-gmail)
- [Versión en chino: enviar correo de Outlook desde la línea de comandos](/zh/guides/send-outlook-email-cli)

Actualizado el 2026-12-23. Los comandos se comprobaron con public/cli/outlook.md y la guía de Outlook de este sitio. No enviamos ningún mensaje real para esta página.
