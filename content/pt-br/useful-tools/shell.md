---
title: "Executar comandos de shell com agentes em Python | ConnectOnion"
description: "Use Shell para executar comandos com um diretório de trabalho e um tempo limite à sua escolha; quando ele esgota, subprocess.TimeoutExpired é lançado."
heading: "Shell"
lead: "Ferramenta para executar comandos de shell."
source: "6e3cabf6ce71"
anchors: ["usage","installation","api","runcommand","runindircommand-directory","use-with-agent","common-use-cases","customizing"]
---

## Uso

Opção 1: importar diretamente

```python
from connectonion import Shell

agent = Agent("coder", tools=[Shell()])
```

Opção 2: copiar e personalizar

```bash
co copy shell
```

```python
from tools.shell import Shell  # Your local copy
```

## Instalação

```python
from connectonion import Shell

shell = Shell()
```

Quer personalizar? Execute [`co copy shell`](/cli) para ter uma cópia editável.

## API

### run(command)

Executa um comando de shell e retorna a saída.

```python
result = shell.run("ls -la")
# Returns: "total 12\ndrwxr-xr-x  8 user staff..."

result = shell.run("git status")
# Returns: "On branch main\nnothing to commit..."

result = shell.run("python --version")
# Returns: "Python 3.11.0"
```

Passe `timeout=<seconds>` para trabalhos demorados. O valor é respeitado, sem um teto oculto de dez minutos; quando esgota, lança `subprocess.TimeoutExpired`.

### run_in_dir(command, directory)

Executa o comando em um diretório específico.

```python
result = shell.run_in_dir("npm install", "/path/to/project")
# Returns: "added 100 packages..."

result = shell.run_in_dir("pytest", "/path/to/tests")
# Returns: "5 passed in 0.5s"
```

## Uso com um agente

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

## Casos de uso comuns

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

## Personalização

Precisa mudar o comportamento do Shell? Copie o código-fonte para o seu projeto:

```bash
co copy shell
```

Depois importe da sua cópia local:

```python
# from connectonion import Shell  # Before
from tools.shell import Shell      # After - customize freely!
```
