---
title: "WorkBuddy y el historial de WeChat en Mac | ConnectOnion"
description: "Usa Claw para encargar tareas desde WeChat. Qué hace falta para leer tus propios chats en un Mac, los riesgos para la cuenta y cómo trata REM los chats aprobados."
heading: "WorkBuddy y WeChat: encargar tareas o leer el historial de chats"
lead: "Usa Claw para encargar tareas desde WeChat. Qué hace falta para leer tus propios chats en un Mac, los riesgos para la cuenta y cómo trata REM los chats aprobados."
source: "da2f235146a7"
anchors: ["scan-the-qr-code-to-assign-tasks","install-connectonion","check-access-in-your-local-terminal","consider-the-account-risk-before-capturing-missing-keys","check-the-group-and-message-range-yourself","ask-workbuddy-for-a-group-summary","rem-and-wechat","update-notes-on-demand","faq","why-is-wechat-missing-when-i-try-to-add-a-source","why-are-messages-from-my-phone-missing","related"]
---

**Para encargar tareas desde WeChat**, escanea el código QR en Claw (微信助理), en la app de escritorio de WorkBuddy. Nosotros no hemos probado esta configuración. El canal solo ve los mensajes que le envías al asistente.

**Para leer los chats que ya tienes**, necesitas otra herramienta. WorkBuddy no trae ninguna forma de leer el historial personal de WeChat. La mayoría de las opciones de terceros son herramientas MCP o skills para Windows. En macOS, WorkBuddy podría usar la CLI de solo lectura `co wechat` si puede ejecutar comandos de terminal en ese Mac. No hemos probado si puede.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Escanea el código QR para encargar tareas

En la app de escritorio de WorkBuddy, haz clic en tu avatar, abajo a la izquierda, abre los ajustes de Claw y elige el canal de WeChat. Escanea el código con WeChat. El [tutorial de lanzamiento de Tencent](https://ithome.com/0/931/431.htm) pedía WeChat 8.0.70 o posterior en iOS y decía que el plugin ClawBot se estaba activando de forma gradual. Si solo quieres encargar tareas, puedes parar aquí.

## 2. Instala ConnectOnion

Para el historial de chats, inicia sesión en WeChat en tu propio Mac. `co wechat` lee desde la terminal tus propios chats de WeChat para Mac: listar, leer, buscar y contactos. Es de solo lectura. No puede enviar, responder ni eliminar, y solo funciona en macOS. Solo están disponibles los mensajes guardados en este Mac. Todo el texto que lee un agente va al modelo que usa. Elige solo material que tengas permiso para compartir.

```bash
pip install connectonion
```

## 3. Comprueba el acceso en tu terminal local

Revisa antes [qué configura co init](/cli/init), REM incluido. En Ajustes del Sistema → Privacidad y seguridad → Acceso total al disco, activa tu terminal. Usa `doctor` para comprobar el acceso y las claves guardadas.

```bash
co init
co skills link
co wechat doctor
```

## 4. Valora el riesgo para tu cuenta antes de capturar las claves que falten

La captura de claves cierra WeChat y ejecuta una copia temporal firmada de nuevo. Tencent no da soporte a esto, y puede que sus condiciones lo prohíban. Lee antes los [detalles del riesgo para la cuenta](/guides/claude-code-wechat). Si aceptas el riesgo, inicia sesión en la copia con tu teléfono cuando se te pida. Puede que tengas que volver a capturar las claves después de pasar el historial desde tu teléfono.

```bash
co wechat key capture
```

## 5. Comprueba tú el grupo y el rango de mensajes

Ejecuta los comandos de uno en uno. Lista los chats recientes y sustituye 1 por el número del grupo para leer los últimos 50 mensajes. Los números duran 15 minutos. El último comando busca 合同 (contrato) en todos los chats. Omítelo si quieres quedarte en un solo grupo.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search 合同
```

## 6. Pídele a WorkBuddy un resumen del grupo

Si WorkBuddy puede ejecutar comandos en este Mac, prueba con: “Lee solo los últimos 50 mensajes de Contract Review. Lista los cambios acordados, los responsables y las fechas límite. Incluye la hora de los mensajes y marca los detalles que falten como sin confirmar”. Si no puede, revisa tú la salida y comparte solo fragmentos autorizados y sin datos privados.

## 7. REM y WeChat

[REM](https://rem.openonion.ai/zh/) (`co rem`), que es experimental, usa WeChat como fuente para crear una página de cada contacto. Por la noche o cuando se lo pides, lee los chats autorizados y guarda notas locales con referencias a los mensajes. Incluye solo los grupos que seleccionas y apruebas de forma explícita, y solo los mensajes sincronizados en este Mac.

Revisa primero las fuentes. Si WeChat ya está aprobado, usa el segundo comando para ver una vista previa de los metadatos de los mensajes pendientes. La vista previa no lee el cuerpo de los mensajes, no llama a ningún modelo y no escribe notas.

```bash
co rem sources
co rem collect --source wechat --dry-run
```

## 8. Actualiza las notas cuando quieras

Después de revisar los permisos, ejecuta el trabajo de una noche. Esto procesa también las fuentes aprobadas que no son WeChat, llama al modelo configurado y guarda notas.

```bash
co rem catchup --nights 1
```

## Preguntas frecuentes

### ¿Por qué no aparece WeChat cuando intento añadir una fuente?

Los comandos de REM varían según la versión. La salida de `co rem sources --help` que revisamos incluye WeChat, pero `co rem sources add --help` no. Comprueba qué fuentes y opciones de aprobación admite la versión que tienes instalada.

### ¿Por qué faltan los mensajes de mi teléfono?

Comprueba que los mensajes se hayan sincronizado con WeChat para Mac. Después de pasar el historial, usa la [referencia de la CLI de WeChat](/cli/wechat) para comprobar si hay bases de datos nuevas sin clave.

## Relacionado

- [Formas de conectar WeChat con agentes de IA](/guides/wechat-ai-agent)
- [Leer WeChat con Claude Code o Codex](/guides/claude-code-wechat)
- [Referencia del comando co rem](/cli/rem)

Actualizado el 2026-12-23. Los comandos se comprobaron con la documentación de ConnectOnion y la ayuda de REM. No hemos probado la vinculación por QR ni la ejecución de comandos locales con WorkBuddy.
