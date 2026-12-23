---
title: "Conectar Claude Code o Codex con Google Calendar | ConnectOnion"
description: "Deja que Claude Code o Codex lea tu Google Calendar, encuentre huecos libres y cree eventos o enlaces de Meet. Cada cambio muestra una vista previa hasta que lo confirmas."
heading: "Cómo conectar Claude Code o Codex con Google Calendar"
lead: "Deja que Claude Code o Codex lea tu Google Calendar, encuentre huecos libres y cree eventos o enlaces de Meet. Cada cambio muestra una vista previa hasta que lo confirmas."
source: "781012be1678"
anchors: ["install-co-and-connect-google","read-your-calendar","preview-an-event","create-it","ask-your-agent","faq","why-does-free-time-look-wrong","can-it-see-other-people39s-calendars","can-it-delete-events","does-it-support-outlook-calendars","how-is-this-different-from-google-calendar39s-mcp-server","is-there-a-skill-for-google-calendar","related"]
---

Ejecuta `co auth google` una vez. Claude Code o Codex puede entonces usar `co gcalendar` para leer los eventos de hoy, encontrar huecos libres y crear eventos con un enlace de Google Meet. Crear, cambiar y eliminar solo muestran una vista previa hasta que el comando incluye `--yes`, así que puedes comprobar antes la fecha y la zona horaria.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y conecta Google

El mismo inicio de sesión cubre Gmail, Drive y YouTube.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Lee tu calendario

Estos comandos no cambian nada. `co gcalendar` trabaja solo con tu calendario principal.

```bash
co gcalendar today
co gcalendar list --days 7
```

## 3. Mira la vista previa de un evento

Una hora sin desfase horario se interpreta como UTC. Añade el tuyo, por ejemplo `+11:00` para Sídney en verano, o el evento quedará a una hora equivocada.

```bash
co gcalendar create "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00
```

![co gcalendar create muestra una vista previa con el título y las horas en UTC, e indica que no se hizo ningún cambio](/guides-img/google-calendar.png)

## 4. Créalo

Ejecuta el mismo comando con `--yes`. Para una videollamada, usa `meet`, que envía una invitación por correo a cada asistente.

```bash
co gcalendar meet "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00 --attendees sam@example.com --yes
```

## 5. Pídeselo a tu agente

Indica la zona horaria en tu petición: "Busca 30 minutos libres el martes por la tarde, hora de Sídney, y enséñame el evento antes de crearlo".

## Preguntas frecuentes

### ¿Por qué parecen incorrectos los huecos libres?

`co gcalendar free` mira de 09:00 a 17:00 UTC, que en Sídney es la noche y la madrugada. Para usar tu horario local, pídele al agente que liste los eventos del día y calcule los huecos.

### ¿Puede ver los calendarios de otras personas?

No. Lee tu calendario principal, así que no puede saber si un asistente está libre.

### ¿Puede eliminar eventos?

Sí, con `co gcalendar delete` y `--yes`. Sin `--yes` ves una vista previa.

### ¿Es compatible con los calendarios de Outlook?

Usa `co outlook calendar`; consulta la [guía de Outlook](/guides/claude-code-outlook).

### ¿En qué se diferencia del servidor MCP de Google Calendar?

Un servidor MCP se configura en cada cliente. `co gcalendar` es un solo comando que puede ejecutar cualquier agente con un shell. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Google Calendar?

Sí, `co-google`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co gcalendar`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [CLI de Google Calendar](/cli/gcalendar)
- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)
- [Conectar Claude Code o Codex con Outlook](/guides/claude-code-outlook)

Actualizado el 2026-12-22. Las capturas son de ConnectOnion 1.9.9a5 en un Mac. Los comandos se comprobaron con la ayuda de la versión estable 1.9.8.
