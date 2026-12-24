---
title: "Conectar Claude Code o Codex con Gmail | ConnectOnion"
description: "Instala ConnectOnion, inicia sesión, autoriza Google y enlaza la skill de Gmail. Primero lee tú un mensaje y después deja que Claude Code o Codex use tu bandeja de entrada."
heading: "Cómo conectar Claude Code o Codex con Gmail"
lead: "Instala ConnectOnion, inicia sesión, autoriza Google y enlaza la skill de Gmail. Primero lee tú un mensaje y después deja que Claude Code o Codex use tu bandeja de entrada."
source: "b1f41157bdeb"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","link-the-skills-into-claude-code-and-codex","list-your-inbox-and-copy-the-listing-line","read-that-message","if-the-listing-has-expired","ask-your-agent","optional-send-mail","faq","does-this-work-with-outlook-too","where-are-the-gmail-credentials-stored","can-i-limit-what-the-agent-can-access","does-it-also-work-with-google-calendar-and-drive","do-i-need-a-google-cloud-project-or-oauth-client","how-is-this-different-from-gmail39s-mcp-server-or-connector","is-there-a-skill-for-gmail","related"]
---

En una instalación nueva bastan cuatro comandos: `pip install connectonion`, `co init` para iniciar sesión en OpenOnion, `co auth google` para conectar tu cuenta de Google y `co skills link` para enlazar en Claude Code y Codex las skills incluidas en ConnectOnion, entre ellas co-google. Después lee tú un mensaje con `co gmail inbox` y `co gmail read`; así sabrás que la conexión funciona antes de que la use un agente. No tienes que crear un proyecto de Google Cloud, y las credenciales se guardan solo en tu equipo.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala ConnectOnion e inicia sesión

`co init` crea tu identidad e inicia sesión en OpenOnion, algo que la conexión con Google necesita. Omítelo si ya lo has ejecutado antes en este equipo.

```bash
pip install connectonion
co init
```

## 2. Conecta tu cuenta de Google

La autorización pasa por la app de Google de OpenOnion. Las credenciales vuelven cifradas con una clave de un solo uso que generó tu CLI. Por defecto pide acceso a Gmail, Calendar, Drive y YouTube; usa `--scopes` para pedir menos. La [referencia de co auth](/cli/auth) detalla los permisos y cómo volver a conectar.

```bash
co auth google
# Opening Google consent. Credentials will be saved only on this computer.
# Google connected. Actual granted scopes saved locally. Next: co status
```

## 3. Enlaza las skills en Claude Code y Codex

Esto enlaza las skills incluidas en ambos agentes. co-google dirige el trabajo con la cuenta de Google a los comandos de Gmail, Drive, Calendar y YouTube.

```bash
co skills link
```

## 4. Lista tu bandeja de entrada y copia la línea Listing

`co gmail inbox` imprime una línea `Listing:` encima de las filas. Un número de fila solo funciona junto con ese ID de listado. La salida de abajo es un ejemplo; tus filas y tu ID serán distintos.

```bash
co gmail inbox --unread
# Listing: 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 (expires in 15 minutes; use --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 with a row number)
#  #  From                 Subject              Received
#  1  Alice <alice@…>      ● Notes from today   Dec 21 09:14
```

## 5. Lee ese mensaje

Pasa el número de fila y el ID del listado de la línea que acabas de copiar. Leer no cambia el buzón: el mensaje sigue sin leer, salvo que añadas `--mark-read`. Si este comando imprime el mensaje, Gmail está conectado.

```bash
co gmail read 1 --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3
```

## 6. Si el listado ha caducado

Un listado dura 15 minutos. Pasado ese tiempo, `read` avisa de que el listado no está disponible o ha caducado. Vuelve a ejecutar `co gmail inbox` y elige la fila del nuevo listado, o usa el ID completo del mensaje, que no necesita listado. No reutilices un número de fila de un listado antiguo.

```bash
co gmail inbox --unread
co gmail read <message-id>
```

## 7. Pídeselo a tu agente

En Claude Code o Codex, pide algo como "resume los correos de Gmail de hoy que no he leído". El agente ejecuta `co gmail` con su herramienta de shell habitual, así que se aplican sus ajustes normales de aprobación de comandos.

## 8. Opcional: envía correo

El envío es independiente de la primera lectura. Crea un borrador, míralo y envíalo solo después de revisarlo; la [referencia de co gmail](/cli/gmail) explica al completo el borrador, la revisión y el envío.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for today."
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## Preguntas frecuentes

### ¿Funciona también con Outlook?

Sí. Ejecuta `co auth microsoft` y sigue [la guía de Outlook](/guides/claude-code-outlook).

### ¿Dónde se guardan las credenciales de Gmail?

Por defecto, en tu archivo global `~/.co/keys.env`, en tu equipo. Para mantener un proyecto aparte, pon `--env-file /absolute/path/.env` antes del comando.

### ¿Puedo limitar a qué accede el agente?

Sí. `co auth google --scopes` acepta una lista de permisos limitados, separados por comas, en lugar de los predeterminados de Gmail, Calendar, Drive y YouTube.

### ¿Funciona también con Google Calendar y Drive?

Sí. El mismo inicio de sesión cubre `co gcalendar` (eventos y enlaces de Meet) y `co gdrive` (listar, buscar, descargar y subir).

### ¿Necesito un proyecto de Google Cloud o un cliente OAuth?

No. La autorización pasa por la app de Google de OpenOnion, así que no hay proyecto en la nube, pantalla de consentimiento ni proceso de verificación por tu parte.

### ¿En qué se diferencia del servidor MCP o el conector de Gmail?

Un servidor MCP o un conector se configura en cada cliente. `co gmail` es un solo comando que puede ejecutar cualquier agente con un shell. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Gmail?

Sí, `co-google`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co gmail`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [Resumen diario del correo con Claude Code o Codex](/guides/daily-email-summary-claude-code)
- [CLI de Gmail](/cli/gmail)
- [Conectar un agente de IA con Gmail y Outlook](/guides/ai-agent-gmail)

Actualizado el 2026-09-26. Comandos comprobados con ConnectOnion 1.8.8.
