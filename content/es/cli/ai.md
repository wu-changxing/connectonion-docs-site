---
title: "co ai: agente de programación en la CLI y comandos sueltos | ConnectOnion"
description: "Ejecuta el agente de programación de ConnectOnion en O Chat o como comando suelto. Aprende a usar co ai en ConnectOnion con ejemplos de Python y consejos de configuración."
heading: "co ai"
lead: "Ejecuta el agente de programación de ConnectOnion en O Chat o como comando suelto."
source: "8033831c18d6"
anchors: ["web-chat-over-oip","one-shot-mode","native-coding-adapters"]
---

## Chat web sobre OIP

```bash
co ai
```

```text
Starting AI coding agent...
Open https://chat.openonion.ai/0x...
```

El Host sirve OIP 0.1 en su conexión autenticada `/ws`. El cliente de React se encarga del onboarding, la reconexión, las aprobaciones, los perfiles de permisos, los planes y las tarjetas de proveedor.

Una instalación nueva crea una única invitación privada para el dueño. Los logs de arranque nunca la imprimen; para verla, tienes que pedirlo de forma expresa con `co keys --reveal`.

## Modo de un solo comando

```bash
co ai "Fix the failing tests" --json
```

```text
{"session_id":"...","result":"...","error":null}
```

Usa `--resume` con el ID de sesión devuelto para continuar la misma conversación del proyecto.

## Adaptadores nativos de programación

Codex y Claude Code se ejecutan en el backend como adaptadores nativos de proveedor. Sus CLI instaladas conservan la autenticación del proveedor y su forma de manejar las sesiones, mientras la actividad normalizada llega en streaming por la única conexión OIP del navegador.

Las peticiones explícitas de ejecutar, usar, iniciar o abrir Codex llaman a `codex()`. Un comando de shell o en segundo plano no puede sustituir esa ruta sin avisar: los lanzamientos directos de Codex se rechazan antes de la aprobación y de crear el proceso. Si no se indicó ninguna tarea, el adaptador abre un hilo del proveedor y una Work Room sin inventarse un turno del modelo.
