---
title: "Conectar un agente de IA con Gmail y Outlook | ConnectOnion"
description: "Conecta un agente de IA con Gmail mediante co auth google o con Outlook mediante co auth microsoft. Sin registrar una app OAuth: el agente lee, busca, envía y responde con co gmail y co outlook."
heading: "Cómo conectar un agente de IA con Gmail y Outlook"
lead: "Conecta un agente de IA con Gmail mediante co auth google o con Outlook mediante co auth microsoft. No tienes que registrar una app OAuth: el agente lee, busca, envía y responde con co gmail y co outlook."
source: "f1b79e9ab246"
anchors: ["install-and-sign-in","connect-the-account","read-and-search-mail","send-and-reply","use-the-calendar","faq","do-i-need-to-register-an-oauth-app","can-the-agent-draft-without-sending","how-does-an-agent-written-in-python-use-it","can-i-use-more-than-one-google-account","related"]
---

Ejecuta `co auth google` para Gmail o `co auth microsoft` para Outlook. La autorización pasa por la app OAuth de OpenOnion, así que no registras una propia, y las credenciales se guardan solo en tu equipo. Después, cualquier agente que pueda usar un shell recurre a `co gmail` o `co outlook` para listar, leer, buscar, enviar y responder. Ambos cubren también el calendario.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala e inicia sesión

Instala el paquete y crea la identidad del agente.

```bash
pip install connectonion
co init
```

## 2. Conecta la cuenta

Elige el proveedor. Cada comando abre una vez su página de autorización.

```bash
co auth google       # Gmail, Calendar, Drive, YouTube
co auth microsoft    # Outlook mail, contacts, calendar
```

## 3. Lee y busca correo

Los listados van numerados. Para usar un número de fila, pasa el ID del listado que aparece junto a él.

```bash
co gmail inbox --unread
co gmail search "from:billing@example.com newer_than:7d"
co gmail read 2 --listing <listing-id>
co outlook inbox
co outlook search "invoice"
```

## 4. Envía y responde

Outlook puede programar un envío con `--at` y cancelarlo antes de que salga.

```bash
co gmail send alice@example.com "Weekly report" "Attached." --attach report.pdf
co gmail reply <message-id> "Thanks, on it."
co outlook send bob@example.com "Tomorrow" "See you at 10." --at +2h
```

## 5. Usa el calendario

Los mismos inicios de sesión cubren Google Calendar (con enlaces de Meet) y el calendario de Outlook (con reuniones de Teams).

```bash
co gcalendar today
co gcalendar free 2026-09-28 --minutes 30
co outlook calendar today
```

## Preguntas frecuentes

### ¿Tengo que registrar una app OAuth?

No. `co auth google` y `co auth microsoft` usan las apps OAuth de OpenOnion. Las credenciales vuelven cifradas con una clave de un solo uso que generó tu CLI y se guardan solo en tu equipo.

### ¿Puede el agente preparar borradores sin enviarlos?

Sí. `co gmail draft create` crea un borrador sin enviarlo, y `co gmail draft send` exige un token de revisión o una confirmación interactiva.

### ¿Cómo lo usa un agente escrito en Python?

Puede llamar a los mismos comandos `co` desde una herramienta de shell, o usar las herramientas de Gmail y Outlook del SDK de Python de ConnectOnion.

### ¿Puedo usar más de una cuenta de Google?

Sí. Las credenciales se guardan en el archivo env seleccionado. Pon `--env-file /absolute/path/.env` antes de un comando para usar el archivo propio de un proyecto.

## Relacionado

- [Referencia de co gmail](/cli/gmail)
- [Referencia de co outlook](/cli/outlook)
- [Referencia de co gcalendar](/cli/gcalendar)
- [Conectar Claude Code con Gmail](/guides/claude-code-gmail)

Actualizado el 2026-09-26. Comandos comprobados con ConnectOnion 1.8.8.
