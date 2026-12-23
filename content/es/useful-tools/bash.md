---
title: "Ejecutar comandos de bash desde agentes en Python | ConnectOnion"
description: "Pasa bash como herramienta de Agent para ejecutar comandos en Unix o macOS y recibir stdout y stderr en una cadena."
heading: "bash"
lead: "Ejecuta comandos de bash desde un agente. Devuelve stdout + stderr en una cadena. Solo Unix/Mac."
source: "b7f6a5836b29"
anchors: ["quick-start","api-reference","examples","combined-with-filetools","notes"]
---

La forma más sencilla de dar a un agente acceso a la shell: `from connectonion import bash` y pásalo como herramienta.

## Inicio rápido

```python
from connectonion import Agent, bash

agent = Agent("coder", tools=[bash])

agent.input("run the tests and show failures")
agent.input("install httpx and show the installed version")
agent.input("check git log for last 5 commits")
```

## Referencia de la API

```python
bash(command, description="", cwd=".", timeout=120)
```

| Parámetro | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| command | str | obligatorio | Comando de bash que se ejecuta |
| description | str | "" | Qué hace el comando (se muestra al usuario). Opcional: un LLM debería rellenarlo, pero quien llama directamente (scripts, `remote.call`, `co call`) puede omitirlo |
| cwd | str | "." | Directorio de trabajo |
| timeout | int | 120 | Segundos antes de agotar el tiempo de espera; se respetan los valores que indique quien llama |

## Ejemplos

```python
from connectonion import bash

# Basic commands
bash("git status", "Check git status")
bash("python --version", "Check Python version")

# Working directory
bash("npm install", "Install packages", cwd="/path/to/project")
bash("pytest -v", "Run tests", cwd="./my-module")

# Longer timeout
bash("co ai 'complete the browser workflow'", "Run sub-agent", timeout=7200)

# Direct call — returns output string
result = bash("git log --oneline -5", "Recent commits")
print(result)
```

## Combinado con FileTools

Una pareja habitual: FileTools para leer y editar, bash para ejecutar:

```python
from connectonion import Agent, bash
from connectonion.useful_tools.file_tools import FileTools

agent = Agent("coder", tools=[FileTools(), bash])

agent.input("read main.py, fix the import error, then run it to verify")
```

### Notas

- La salida se recorta a 10 000 caracteres para no superar el límite de tokens
- stdout y stderr se unen en la cadena devuelta
- Los códigos de salida distintos de cero se incluyen en la salida (`Exit code: 1`)
- Al agotarse el tiempo de espera se lanza `subprocess.TimeoutExpired`, que la ejecución del agente registra como error
- Solo Unix/Mac: usa [Shell](/useful-tools/shell) si necesitas compatibilidad entre plataformas
