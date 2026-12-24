---
title: "CLI de WeChat para Mac: leer y buscar chats (co wechat) | ConnectOnion"
description: "Una CLI de WeChat de solo lectura para Mac. Lista los chats recientes, lee uno, busca en tus mensajes y encuentra contactos desde la terminal. No puede enviar."
heading: "CLI de WeChat (`co wechat`)"
source: "c4084c054d56"
anchors: ["quick-start","commands","before-you-capture-keys","privacy","missing-messages"]
---

Lee desde la terminal tus propios chats de WeChat para Mac: lista los recientes, lee uno, busca en todos y consulta contactos. Es de solo lectura. No puede enviar, responder ni eliminar, y solo funciona en macOS.

Para dar los primeros pasos con Claude Code o Codex, consulta [Leer y resumir el historial de WeChat con Claude Code o Codex](/guides/claude-code-wechat) ([en chino](/zh/guides/claude-code-wechat)).

## Inicio rápido

```bash
co wechat doctor           # what is missing: macOS, folder access, saved keys
co wechat key capture      # once, and again when WeChat adds databases
co wechat                  # recent chats, numbered
co wechat read 1 --limit 50
co wechat search invoice
```

Un número de la lista sirve durante 15 minutos. También puedes usar el nombre del chat.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `co wechat [--limit N]` | Lista los chats recientes, 20 por defecto |
| `co wechat read WHO [--limit N]` | Muestra los mensajes recientes de un chat, del más antiguo al más reciente |
| `co wechat search WORDS [--limit N]` | Busca mensajes de texto en todos los chats, del más reciente al más antiguo |
| `co wechat contacts [--friends] [--search TEXT] [--json]` | Cuenta y busca contactos |
| `co wechat doctor` | Comprueba si se pueden leer los chats e indica el paso que falta |
| `co wechat key` | Dice cuántas claves de base de datos hay guardadas |
| `co wechat key capture` | Guarda la clave de cada base de datos; cierra y vuelve a abrir WeChat |
| `co wechat tables [--json]` | Lista cada base de datos, sus tablas y el número de filas |
| `co wechat export --db FILE --table NAME [--format json\|md] [--out FILE]` | Escribe una tabla en JSON o Markdown |
| `co wechat decrypt [--out DIR]` | Escribe copias sin cifrar de todas las bases de datos |

## Antes de capturar claves

WeChat cifra cada base de datos con su propia clave. `co wechat key capture` pregunta antes; después cierra WeChat y abre una copia temporal, firmada de nuevo, con el depurador de Apple. Inicias sesión en esa copia con tu teléfono. Las claves se guardan en `~/.co/wechat/keys.json`, que solo tú puedes leer, y la copia se elimina.

Tencent no admite esto y puede que sus términos no lo permitan. Decide si aceptas ese riesgo para tu cuenta.

## Privacidad

- Los archivos de WeChat nunca se modifican.
- `decrypt` escribe todo tu historial sin cifrar. Elimina las copias cuando termines.
- Cuando un agente de IA ejecuta estos comandos, el texto que lee va al modelo que usa ese agente.

## Mensajes que faltan

La lista de chats termina con una línea que dice cuántas bases de datos existen y cuántas se abren con una clave. Ahí se nombra cada base de datos sin clave. Pasar el historial desde tu teléfono crea bases de datos nuevas, así que ejecuta `co wechat key capture` otra vez después.
