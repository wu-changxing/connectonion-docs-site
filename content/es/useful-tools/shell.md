---
title: "Ejecutar comandos de shell con agentes en Python | ConnectOnion"
description: "Usa Shell para ejecutar comandos con un directorio de trabajo y el tiempo de espera que elijas; si se agota, lanza subprocess.TimeoutExpired."
heading: "Shell"
lead: "Herramienta para ejecutar comandos de shell."
source: "6e3cabf6ce71"
anchors: ["usage","installation","api","runcommand","runindircommand-directory","use-with-agent","common-use-cases","customizing"]
---

## Uso

Opción 1: importar directamente

```python
from connectonion import Shell

agent = Agent("coder", tools=[Shell()])
```

Opción 2: copiar y personalizar

```bash
co copy shell
```

```python
from tools.shell import Shell  # Your local copy
```

## Instalación

```python
from connectonion import Shell

shell = Shell()
```

¿Quieres personalizarla? Ejecuta [`co copy shell`](/cli) para obtener una copia editable.

## API

### run(command)

Ejecuta un comando de shell y devuelve la salida.

```python
result = shell.run("ls -la")
# Returns: "total 12\ndrwxr-xr-x  8 user staff..."

result = shell.run("git status")
# Returns: "On branch main\nnothing to commit..."

result = shell.run("python --version")
# Returns: "Python 3.11.0"
```

Pasa `timeout=<seconds>` en los trabajos largos. Se respeta el valor sin un tope oculto de diez minutos; si se agota, se lanza `subprocess.TimeoutExpired`.

### run_in_dir(command, directory)

Ejecuta un comando en un directorio concreto.

```python
result = shell.run_in_dir("npm install", "/path/to/project")
# Returns: "added 100 packages..."

result = shell.run_in_dir("pytest", "/path/to/tests")
# Returns: "5 passed in 0.5s"
```

## Uso con Agent

```python
from connectonion import Agent, Shell

shell = Shell()
agent = Agent("coder", tools=[shell])

agent.input("list all python files in current directory")
# Agent runs: shell.run("ls *.py")

agent.input("run the tests")
# Agent runs: shell.run("pytest")

agent.input("install requests package")
# Agent runs: shell.run("pip install requests")
```

## Casos de uso habituales

```python
# Git operations
shell.run("git status")
shell.run("git add .")
shell.run("git commit -m 'update'")

# Package management
shell.run("pip install requests")
shell.run("npm install express")

# Build and test
shell.run("pytest")
shell.run("npm run build")

# System info
shell.run("pwd")
shell.run("whoami")
shell.run("df -h")
```

## Personalización

¿Necesitas modificar el comportamiento de Shell? Copia el código fuente en tu proyecto:

```bash
co copy shell
```

Después impórtala desde tu copia local:

```python
# from connectonion import Shell  # Before
from tools.shell import Shell      # After - customize freely!
```
