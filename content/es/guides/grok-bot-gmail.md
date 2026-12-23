---
title: "Conectar Grok Bot con Gmail | ConnectOnion"
description: "Grok Bot tiene su propia app de Gmail. co gmail es otra vía, desde la CLI: inicia sesión con co auth google y luego lista, lee, busca y crea borradores. Mejor un borrador antes de enviar nada."
heading: "Cómo conectar Grok Bot con Gmail"
lead: "Grok Bot tiene su propia app de Gmail. co gmail es otra vía, desde la CLI: inicia sesión con co auth google y luego lista, lee, busca y crea borradores. Mejor un borrador antes de enviar nada."
source: "5a22cc3b09d1"
anchors: ["choose-the-gmail-path","install-co-and-connect-google","list-and-read","draft-review-then-send","ask-the-bot-for-a-read-not-a-send","faq","does-grok-bot-already-have-a-gmail-integration","can-co-gmail-send-mail","do-i-need-a-google-cloud-project","can-the-bot-use-gmail-from-its-cloud-computer","related"]
---

La documentación de Grok Bot dice que su app de Gmail puede buscar y leer correo, crear borradores, enviar y aplicar etiquetas, con un solo buzón a la vez. Conecta Grok Bot con Gmail así si quieres el conector propio del Bot. `co gmail` es otra vía: después de `co auth google`, cualquier agente que pueda ejecutar un comando puede listar, leer y buscar en el buzón, y puede crear un borrador. `co gmail send` envía de inmediato. Usa `co gmail draft` cuando una persona deba revisar antes el mensaje. Grok Bot ejecuta un comando en tu equipo solo si se lo permites.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Elige la vía para Gmail

La página [computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) de Grok Bot describe la app de Gmail: buscar, leer, crear borradores, enviar, etiquetar, y un solo buzón conectado a la vez. Ese conector es de Grok Bot. Esta página trata de la CLI. Úsala cuando el Bot, o tú, puedan ejecutar `co` en un equipo con la sesión de Google iniciada. Las [preguntas frecuentes](https://docs.grok.com/grok-bot/faq) dicen que un Bot ejecuta un comando en tu equipo de escritorio solo si permites Execution on this computer.

## 2. Instala co y conecta Google

La autorización pasa por la app de Google de OpenOnion. No creas un proyecto de Google Cloud. Las credenciales se quedan en el equipo donde se ejecutó el comando.

```bash
pip install connectonion
co init
co auth google
```

## 3. Lista y lee

Un número de fila solo funciona con el ID de listado que aparece encima de las filas. Leer deja el mensaje sin leer, salvo que añadas `--mark-read`.

```bash
co gmail inbox --unread
co gmail read 1 --listing <listing-id>
co gmail search "from:billing@example.com newer_than:7d"
```

## 4. Crea un borrador, revísalo y envíalo

`co gmail send` envía al momento. Con el borrador no se envía nada hasta que `draft send` recibe un token de revisión o una confirmación en la terminal.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## 5. Pídele al Bot que lea, no que envíe

Por ejemplo: "Ejecuta co gmail inbox --unread y resume lo que necesita respuesta. No envíes nada". Deja activada la aprobación de comandos.

## Preguntas frecuentes

### ¿Grok Bot ya tiene una integración con Gmail?

Sí. La documentación de Grok Bot describe una app de Gmail que puede buscar, leer, crear borradores, enviar y etiquetar en un buzón. `co gmail` es la CLI de ConnectOnion, no esa app.

### ¿Puede co gmail enviar correo?

Sí. `co gmail send` envía de inmediato. Es mejor usar `co gmail draft create`, revisar y después ejecutar `co gmail draft send`.

### ¿Necesito un proyecto de Google Cloud?

No. `co auth google` usa la app de Google de OpenOnion.

### ¿Puede el Bot usar Gmail desde su equipo en la nube?

Solo si `co` está instalado y la sesión de Google está iniciada en el equipo que ejecuta el comando. Iniciar sesión en tu portátil no la inicia automáticamente en el equipo en la nube.

## Relacionado

- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)
- [Conectar cualquier agente de IA con Gmail y Outlook](/guides/ai-agent-gmail)
- [Referencia de co gmail](/cli/gmail)
- [Versión en chino: conectar Grok Bot con Gmail](/zh/guides/grok-bot-gmail)

Actualizado el 2026-12-23. Los comandos de Gmail se comprobaron con public/cli/gmail.md. La app de Gmail de Grok Bot se describe a partir de su página pública computer-and-apps. No hemos ejecutado Grok Bot con co gmail para esta página.
