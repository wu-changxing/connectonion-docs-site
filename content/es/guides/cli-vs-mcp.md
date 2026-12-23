---
title: "CLI vs MCP para agentes de IA: herramientas y costo de contexto | ConnectOnion"
description: "Compara los comandos de shell y las herramientas MCP para un agente de IA. Mira cómo afecta el descubrimiento a la ventana de contexto y cuándo llamar a un servidor MCP existente desde una CLI."
heading: "ConnectOnion vs MCP"
lead: "Compara los comandos de shell y las herramientas MCP para un agente de IA. Mira cómo afecta el descubrimiento de herramientas a la ventana de contexto y cuándo llamar a un servidor MCP existente desde una CLI."
source: "87bb233fa29d"
anchors: ["context-schemas-up-front-or-help-when-needed","composing-with-a-shell-not-a-tool-list","auth-sessions-and-what-you-can-see-locally","connectonion-can-call-mcp-and-mcp-can-call-co","when-to-use-which","faq","should-i-uninstall-mcp","where-do-the-token-numbers-come-from","does-co-mcp-replace-the-mcp-client-inside-claude-code","can-i-pipe-a-co-command","which-page-is-canonical","related"]
---

Elige una CLI cuando tu agente pueda ejecutar un comando de shell y quieras un flujo de trabajo que puedas repetir en una terminal. Elige MCP cuando un cliente necesite descubrir las herramientas de un servidor mediante un protocolo compartido. Puedes combinarlos con `co mcp`. El costo de contexto depende de qué definiciones de herramientas carga el cliente antes de una tarea y cuáles pide sobre la marcha.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Contexto: esquemas por adelantado, o --help cuando hace falta

Un cliente MCP que carga todas las definiciones de herramientas paga por esos esquemas en cada turno, los use el agente o no. El artículo de Anthropic [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp) (noviembre de 2025) dice que la mayoría de los clientes "load all tool definitions upfront directly into context" (cargan por adelantado todas las definiciones de herramientas en el contexto), y [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) registra unos 55 000 tokens para 58 herramientas antes de que empezara la conversación. En ConnectOnion, el descubrimiento se hace con el shell. El agente ejecuta `co`, luego `co gmail --help` y luego el único subcomando que necesita. El texto de ayuda no está en el prompt hasta que ese proceso lo imprime. Una skill es opcional: solo ayuda después de que alguien la haya instalado en la carpeta propia de ese agente.

```bash
co
co gmail --help
co gmail
# Connect Gmail first:
# Next: co auth google
```

## 2. Combinar con un shell, no con una lista de herramientas

Un comando `co` imprime texto. La [guía del kit CLI](/guides/what-is-an-agent-cli-harness) describe esa salida como algo que puedes leer, encadenar con una tubería y registrar, y explica que puedes ejecutar el mismo comando que ejecutó el agente. Claude Code, Codex y Cursor ya tienen una herramienta de shell, así que no necesitan una entrada de servidor MCP para llegar a Gmail o al navegador. `co skills link` solo añade un atajo para Claude Code y Codex. No es obligatorio. Un script puede encadenar la misma salida: `co gmail inbox --unread` es un comando normal.

```bash
pip install connectonion
co init
co skills link
```

## 3. Autenticación, sesiones y qué puedes ver en local

`co auth google` y `co auth microsoft` guardan las credenciales en tu equipo. La [guía de Gmail](/guides/claude-code-gmail) documenta que no creas un proyecto en la nube para esa autorización y que el token se queda en el archivo env que seleccionó la CLI. `co browser` conserva un perfil de Chrome real entre comandos, así que una sesión que inicias a mano, incluida la 2FA, sigue ahí para el siguiente. Cuando algo no cuadra, ejecutas tú el comando y lees stdout y stderr. `co audit` puntúa el `--help` de un programa como lo haría un agente. El agente de Python también escribe en `.co/logs/`. Las acciones de escritura que este sitio documenta con vista previa, como las llamadas de [`co mcp`](/cli/mcp) que no son de solo lectura y las subidas de `co youtube`, imprimen lo que harían y esperan a `--yes` (o, en YouTube, al código de esa vista previa).

## 4. ConnectOnion puede llamar a MCP, y MCP puede llamar a co

[`co mcp`](/cli/mcp) es el puente en el otro sentido. Es experimental y usa el app-server de Codex. `co mcp ls` lista los servidores que Codex ya tiene, `co mcp tools` lista las herramientas de un servidor y `co mcp call` ejecuta una herramienta. Codex guarda la credencial. co no inicia sesión por segunda vez ni gasta un turno del modelo en la llamada. Una herramienta de solo lectura se ejecuta e imprime JSON. Cualquier otra imprime la acción y solo se ejecuta con `--yes`. En el equipo registrado en esa página (2026-10-11), `codex_apps` listaba 537 herramientas. Un cliente MCP que ya tiene una herramienta de shell puede ejecutar `co` junto a sus servidores. Lo uno no excluye lo otro.

```bash
co mcp ls
co mcp tools codex_apps
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

## 5. Cuándo usar cada uno

Usa la fila que corresponda a lo que ya tienes. No es una clasificación de calidad.

| Tienes | Usa |
| --- | --- |
| Claude Code, Codex, Cursor o un script, y quieres Gmail, un navegador o chat sin cargar todos los esquemas | `co` |
| Un cliente cuya lista de herramientas es MCP, y el servidor que quieres ya está conectado ahí | MCP, dentro de ese cliente |
| Conectores ya activados en Codex, y quieres una herramienta desde la terminal sin un turno del modelo | `co mcp` |
| Un shell y servidores MCP | Ejecuta `co` desde el shell y deja los servidores MCP para el cliente que habla MCP |

Las otras páginas sobre frameworks ([LangChain](/guides/connectonion-vs-langchain), [CrewAI](/guides/connectonion-vs-crewai), [PydanticAI](/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)) comparan bibliotecas que integras en un programa de Python. No sustituyen a esta página.

## Preguntas frecuentes

### ¿Debería desinstalar MCP?

No. Usa MCP cuando el cliente que tienes delante carga servidores MCP y ese producto expone así la herramienta. Usa `co` cuando el agente tiene un shell y no quieres todos los esquemas en el prompt. `co mcp` existe para que un comando de ConnectOnion pueda llamar a un servidor MCP en el que Codex ya inició sesión.

### ¿De dónde salen las cifras de tokens?

Las cifras de 55 000 tokens y de 150 000 a 2000 son mediciones de Anthropic sobre clientes MCP, enlazadas arriba, no un benchmark de ConnectOnion. Los "about 5 KB" de `co` a secas y los "about a thousand tokens" de un `--help` son la descripción que hace este sitio de la CLI de ConnectOnion. Esta página no publica una comparación directa de la calidad de las respuestas.

### ¿Sustituye co mcp al cliente MCP de Claude Code?

No. La página de co mcp dice que a los conectores del propio Claude se llega mediante un turno de Claude, y `co mcp` no los llama. Llama a los servidores MCP que Codex expone a través de `codex app-server`.

### ¿Puedo encadenar un comando co con una tubería?

Sí. La salida es texto en stdout, el mismo texto que ve el agente. Una llamada `co mcp call` de solo lectura imprime sin cambios el JSON de la herramienta, que es lo que leería una tubería.

### ¿Cuál es la página canónica?

Esta: [https://docs.connectonion.com/guides/cli-vs-mcp](/guides/cli-vs-mcp). Las rutas /guides/connectonion-vs-mcp y /vs/mcp redirigen aquí.

## Relacionado

- [co mcp](/cli/mcp)
- [¿Qué es un kit CLI para agentes?](/guides/what-is-an-agent-cli-harness)
- [Todos los comandos co](/cli)
- [ConnectOnion vs LangChain](/guides/connectonion-vs-langchain)

Actualizado el 2026-12-18. Las afirmaciones sobre ConnectOnion se comprobaron con la documentación de la 1.9.8 en este sitio. El otro framework se describe a partir de su documentación pública, enlazada en esta página. Esta página no compara precisión, latencia ni costo.
