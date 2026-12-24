---
title: "OpenAI Skydive vs CLI: costo en tokens al automatizar apps"
description: "Compara el video en vivo del escritorio con el resultado filtrado de un comando. Prueba un ejemplo con Gmail y decide cuándo guiar a Skydive en pantalla o guardar un script para tu equipo."
heading: "Skydive vs CLI: ¿qué necesita ver el modelo?"
lead: "Compara el video en vivo del escritorio con el resultado filtrado de un comando. Prueba un ejemplo con Gmail y decide cuándo guiar a Skydive en pantalla o guardar un script para tu equipo."
source: "928f1b0ce921"
anchors: ["skydive-vs-command-line-where-the-tokens-go","give-a-coding-agent-access-to-the-apps-it-needs","build-the-recurring-workflow-at-the-command-line","faq","what-is-openai-skydive","how-to-use-skydive-with-someone-supervising","what-are-the-skydive-alternatives-for-app-automation","skydive-vs-codex-or-skydive-vs-claude-for-inbox-work","skydive-vs-muse-or-skydive-vs-duet-for-a-team-workflow","how-do-skydive-pricing-and-usage-limits-work","is-the-command-line-cheaper-in-tokens-than-computer-use","related"]
---

Imagina que necesitas revisar el último correo sin leer. Un comando puede limitar el resultado a una sola entrada de la bandeja antes de que lo vea el modelo. Para tareas que se repiten, ese control sobre el prompt hace de la CLI nuestra primera opción para ahorrar tokens. Si necesitas ver un diseño e ir ajustándolo, la propia pantalla es un contexto útil.

## 1. Skydive vs línea de comandos: a dónde van los tokens

[OpenAI describe](https://openai.com/index/meet-skydive/) cómo Skydive transmite al modelo video en vivo de todo el escritorio, incluso mientras hace clic y escribe. La voz añade un flujo de tokens de audio. En Pro y Business Premium, Skydive consume la cuota que comparte con ChatGPT Work y Codex. [La escucha en segundo plano cuenta incluso durante el silencio](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows). Esa cuota te indica cuándo podrías llegar a un límite. No te dice cuántos tokens cuesta consultar una bandeja de entrada.

Con un shell, el modelo escribe un comando corto. El equipo puede buscar, ordenar y descartar filas en local antes de que el modelo vea el resultado. Prueba esto en un shell de Unix con [ConnectOnion instalado](/quickstart). Busca en la lista de comandos sin abrir tu bandeja de entrada. La única línea que recibe el agente debería decir `co gmail inbox List recent inbox emails, numbered for read/reply.`

```bash
co commands | grep '^co gmail inbox '
```

## 2. Dale a un agente de programación acceso a las apps que necesita

Un shell por sí solo no puede leer tu bandeja de entrada. Cuando [conectes Gmail](/guides/claude-code-gmail), el mismo agente podrá pedir un listado con un solo mensaje sin leer mediante `co gmail inbox --unread -n 1`. Deberías ver como mucho una entrada de mensaje y la información del listado. Si la entrada parece relevante, usa la [CLI de Gmail](/cli/gmail) para leer ese mensaje por su ID. Si no, el cuerpo queda fuera del prompt.

Elige el comando más limitado que permita tu cuenta.

| Tarea | Comando y acceso |
| --- | --- |
| Encontrar un archivo o ver las reuniones del día | [`co gdrive search invoice`](/guides/claude-code-google-drive) busca en los nombres de archivo. [`co gcalendar today`](/guides/claude-code-google-calendar) lista los eventos de hoy. |
| Revisar la bandeja de un bot | [`co feishu`](/guides/claude-code-feishu) y `co lark` usan el [SDK oficial de bots](https://github.com/larksuite/oapi-sdk-python). Funcionan a través del bot configurado. |
| Leer chats locales | [`co wechat`](/guides/claude-code-wechat) es solo para macOS y de solo lectura. Puedes listar chats, leer, buscar y consultar contactos. No puedes enviar, responder ni eliminar. |
| Vincular una bandeja de WhatsApp | [`co whatsapp`](/guides/ai-agent-whatsapp) vincula un dispositivo adicional. Usa un número dedicado. Revisa la [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy) antes de automatizar mensajes. Si la infringes, puedes perder el acceso. |

## 3. Construye en la línea de comandos el flujo que se repite

Un ingeniero integrado en el cliente (forward deployed engineer, FDE), en una distribuidora, podría empezar observando cómo un administrativo coteja los pedidos que llegan por correo con un ERP interno. Si el ERP no tiene API ni CLI, prueba Skydive con el administrativo supervisando. Puede señalar qué pedido es una corrección e interrumpir antes de un cambio.

Para la ejecución diaria, crea una consulta de pedidos de solo lectura sobre una fuente de datos interna aprobada. Pásale un ID de pedido y que devuelva el estado. Aquí es donde la CLI se gana su lugar como estándar de ingeniería.

- **Atómica.** Prueba la consulta de pedidos por separado de la búsqueda en la bandeja.
- **Extremadamente eficiente en tokens.** Compara los registros en local y muéstrale al modelo solo las discrepancias.
- **`--help` es el prompt.** El agente puede pedir los argumentos y los ejemplos en el momento en que los necesita.
- **La propia CLI es código ejecutable.** Guarda los comandos probados en un script. Revisa el diff, ponlo bajo control de versiones, vuelve a ejecutarlo con un pedido conocido y prográmalo.

Una secuencia de clics en una sesión en vivo no le deja a la siguiente persona un procedimiento que pueda ejecutar. Un script guardado en el repositorio le permite reproducir la excepción y cambiar la regla de coincidencia en un solo lugar.

## Preguntas frecuentes

### ¿Qué es OpenAI Skydive?

Es una [interfaz de escritorio de ChatGPT para Mac y Windows](https://learn.chatgpt.com/docs/features/skydive). Puedes hablar o escribir mientras maneja apps, y guiarlo mientras lo observas.

### Cómo usar Skydive con alguien supervisando

Actualiza ChatGPT, selecciona Skydive junto a tu perfil y sigue las solicitudes de permiso. Por ejemplo, pídele que señale el control de exportación antes de pedirle que haga clic. Selecciona Stop para terminar la tarea. Consulta en las [instrucciones de configuración de OpenAI](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) los requisitos de cuenta y de sistema.

### ¿Qué alternativas a Skydive hay para automatizar apps?

Si la tarea es acceder a datos y buscas una alternativa de código abierto, [ConnectOnion](https://github.com/openonion/connectonion) les da a los agentes comandos de shell. Cubre la consulta de la bandeja de entrada de arriba. Para una decisión visual, como elegir dónde encaja un gráfico en una diapositiva, mantén a una persona mirando la pantalla.

### ¿Skydive vs Codex o Skydive vs Claude para trabajar con la bandeja de entrada?

Para un resumen periódico, dale a [Codex](/guides/connect-codex-to-apps) o a [Claude Code](/guides/connect-claude-code-to-apps) un comando probado que devuelva el correo relevante. Elige Skydive cuando quieras guiar un cambio puntual en la disposición de la bandeja de entrada.

### ¿Skydive vs Muse o Skydive vs Duet para el flujo de un equipo?

Haz con cada herramienta la misma prueba de traspaso. Cuando termines, ¿puede alguien de tu equipo volver a ejecutar la comprobación del pedido con un ID nuevo e inspeccionar exactamente qué entró en el modelo? Si eso importa, guarda la consulta en un script, uses el asistente que uses.

### ¿Cómo funcionan los precios y los límites de uso de Skydive?

Consulta en la [guía de acceso de OpenAI](https://learn.chatgpt.com/docs/features/skydive) qué planes lo incluyen y en el [Centro de ayuda](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) el uso compartido y los créditos. Una tarea puede continuar con los créditos disponibles cuando se agota el uso incluido.

### ¿Gasta menos tokens la línea de comandos que el computer use?

Puede ser. Filtrar en local mantiene los datos irrelevantes fuera del prompt. Volcar todo el buzón en el contexto puede anular esa ventaja. No tenemos una comparación medida de tokens para esta tarea.

## Relacionado

- [CLI vs MCP](/guides/cli-vs-mcp)
- [¿Qué es un kit CLI para agentes?](/guides/what-is-an-agent-cli-harness)

Actualizado el 2026-12-23. Comandos comprobados con ConnectOnion 1.9.8. El ejemplo de la lista de comandos funciona sin una cuenta conectada.
