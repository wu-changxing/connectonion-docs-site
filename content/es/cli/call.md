---
title: "Ejecutar un comando en un agente de IA remoto (co call) | ConnectOnion"
description: "Ejecuta un comando en un agente remoto desde el shell e imprime el resultado. Sin LLM ni sesión: como una línea de comandos remota."
heading: "co call"
lead: "Ejecuta un comando en un agente remoto desde el shell e imprime el resultado. Sin LLM ni sesión: como una línea de comandos remota."
source: "ef21f3611bd6"
anchors: ["quick-start","how-it-works","gated-by-the-remotes-whitelist","driving-a-remote-browser","options","scripting","identity","when-to-use","see-also"]
---

## Inicio rápido

```bash
co call 0x3d40... co status
co call 0x3d40... co browser go_to https://example.com
co call --out shot.png 0x3d40... co browser take_screenshot
co call 0x3d40... uptime
```

`co call` es el **gemelo remoto de `co browser`**: lo que `co browser take_screenshot` hace en este equipo, `co call <address> co browser take_screenshot` lo hace en un agente remoto. Los verbos son los mismos; solo se añade una dirección delante.

## Cómo funciona

```text
co call <address> <command...>
        │           │
        │           └── runs on the REMOTE agent, verbatim
        └────────────── the agent's 0x address (or an announced alias)
```

El comando se envía por el mismo WebSocket autenticado que usa el cliente `connect()` de Python (directo o a través del relay), se ejecuta en el agente remoto por su vía de ejecución directa y la salida vuelve tal cual. Por dentro es esto:

```python
connect(address).call("bash", command="<command...>")
```

## Lo controla la lista de permitidos del remoto

El agente remoto decide qué se puede ejecutar: cada `co call` se comprueba con la lista de permitidos `permissions` del **`.co/host.yaml` de ese agente**, la misma que usa su propio LLM para ejecutar un comando sin preguntar. Los comandos `co ...` (incluido `co browser <verb>`) están permitidos por defecto, y también los comandos de shell de solo lectura. Lo que no esté en la lista vuelve como un error:

```bash
$ co call 0x3d40... rm -rf /
blocked: command not in the permission whitelist. Allow it by adding a rule to .co/host.yaml permissions.
$ echo $?
1
```

Para exponer más, edita la lista de permitidos **en el agente remoto** (`.co/host.yaml`); por ejemplo, añade `"Bash(git status)"`.

## Controlar un navegador remoto

El control del navegador pasa por `co browser`, que en el equipo remoto habla con el **daemon** de su navegador persistente (un proceso aparte que gestiona por sí mismo las pestañas y el ciclo de vida):

```bash
co call 0x3d40... co browser go_to https://news.ycombinator.com
co call 0x3d40... co browser click "text=login"
co call --out home.png 0x3d40... co browser take_screenshot
```

Una captura vuelve en base64; `co call` detecta que el resultado es una imagen, la guarda (en `--out PATH` si lo indicas; si no, en `./screenshot.png`) y luego imprime la ruta.

## Opciones

Las opciones van **antes** de la dirección; todo lo que sigue a la dirección es el comando remoto, literal, así que conserva sus propias opciones (`co call 0x.. ls -la` funciona).

| Opción | Por defecto | Descripción |
| --- | --- | --- |
| --out PATH | ./screenshot.png | Guarda en PATH un resultado que sea una imagen (captura) |
| --timeout SEC | 60 | Segundos que se espera el resultado |
| --relay URL | wss://oo.openonion.ai | Servidor de relay |

## Uso en scripts

La salida estándar es limpia y los códigos de salida son los habituales, así que puedes encadenarlo con tuberías y condicionales sin problema:

```bash
status=$(co call 0x3d40... co status)
co call 0x3d40... co browser get_links_from_page | grep github
co call --out /tmp/s.png 0x3d40... co browser take_screenshot && open /tmp/s.png
```

Códigos de salida: `0` correcto · `1` fallo (error de la herramienta / comando no permitido / conexión) · `2` uso incorrecto.

## Identidad

`co call` firma la petición con tu identidad local (`.co` en el proyecto o, si no existe, `~/.co`), que el agente remoto necesita si funciona con un nivel de confianza estricto. Con los agentes open o careful no hacen falta claves: funciona sin configurar nada.

## Cuándo usarlo

- **co call**: sabes el comando exacto y quieres el resultado ya (scripts, un agente que maneja a otro, pasos de control remoto).
- **`connect().input(prompt)` de Python**: le das al agente remoto una tarea abierta y dejas que su LLM decida los pasos. Consulta [Conexión en red de varios agentes](/connect).

### Ver también

- [connect() y remote.call()](/connect): la API de Python que envuelve esta CLI
- [co browser](/tools/browser): la CLI de navegador local que esta replica
- [host()](/host): configura la lista de permitidos que controla cada llamada
