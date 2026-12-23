---
title: "Dale a un agente de IA su propio correo electrónico | ConnectOnion"
description: "co init le da a un agente de IA su propio buzón en 0x…@mail.openonion.ai, sin registros DNS ni proveedor de correo. Envía con co email send, lee con co email inbox y reserva un nombre legible."
heading: "Cómo darle a un agente de IA su propia dirección de correo"
lead: "co init le da a un agente de IA su propio buzón en 0x…@mail.openonion.ai, sin registros DNS ni proveedor de correo. Envía con co email send, lee con co email inbox y reserva un nombre legible."
source: "4411b8e87c36"
anchors: ["create-the-agent39s-identity","find-its-address","send-an-email","read-what-arrives","claim-a-readable-name-optional","faq","do-i-need-to-set-up-dns-or-an-email-provider","can-people-reply-to-the-agent","can-another-account-use-the-same-address","how-is-this-different-from-connecting-gmail","related"]
---

Ejecuta `co init`. El agente obtiene un par de claves, una dirección 0x y un buzón en `0x…@mail.openonion.ai`. El buzón lo aloja OpenOnion, así que no necesitas una cuenta en un proveedor de correo ni registros DNS. El agente envía con `co email send` y lee con `co email inbox`. Para tener una dirección legible, `co email name <name> --buy` reserva `name@openonion.ai` a cargo de tus créditos.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Crea la identidad del agente

`co init` genera el par de claves e inicia sesión, lo que activa el buzón.

```bash
pip install connectonion
co init
```

## 2. Consulta su dirección

`co status` muestra la dirección del agente, su correo electrónico y el saldo de créditos.

```bash
co status
# │ Email: 0xcbef…@mail.openonion.ai
```

## 3. Envía un correo

Destinatario, asunto y cuerpo.

```bash
co email send alice@example.com "Hello" "Sent by my agent."
```

## 4. Lee lo que llega

Leer un mensaje no lo marca como leído, salvo que pases `--mark-read`.

```bash
co email inbox --unread
co email read 42
```

## 5. Reserva un nombre legible (opcional)

Comprueba si un nombre está libre y cuánto cuesta, y luego resérvalo. El importe se descuenta de tus créditos de OpenOnion.

```bash
co email name support
co email name support --buy
```

## Preguntas frecuentes

### ¿Tengo que configurar DNS o un proveedor de correo?

No. El buzón es un servicio alojado por OpenOnion, así que no hay registros SPF, DKIM ni MX, ni cuenta de SendGrid o Resend.

### ¿Se le puede responder al agente?

Sí. Las respuestas llegan a la bandeja de entrada del agente: `co email inbox` las lista y `co email read` muestra el cuerpo.

### ¿Puede otra cuenta usar la misma dirección?

Sí. `co email share` permite que otra cuenta envíe, lea o haga ambas cosas con una de tus direcciones sin transferirla, y `co email unshare` retira ese permiso.

### ¿En qué se diferencia de conectar Gmail?

Esta es la dirección propia del agente. Si conectas Gmail con `co auth google`, el agente trabaja en tu buzón.

## Relacionado

- [Referencia de co email](/cli/email)
- [Conectar un agente de IA con Gmail y Outlook](/guides/ai-agent-gmail)

Actualizado el 2026-09-26. Comandos comprobados con ConnectOnion 1.8.8.
