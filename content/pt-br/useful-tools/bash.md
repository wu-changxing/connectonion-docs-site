---
title: "Executar comandos bash com agentes em Python | ConnectOnion"
description: "Passe bash como ferramenta do Agent para executar comandos no Unix ou no macOS e receber stdout e stderr como string."
heading: "bash"
lead: "Execute comandos bash a partir de um agente. Retorna stdout + stderr como string. Só Unix/Mac."
source: "b7f6a5836b29"
anchors: ["quick-start","api-reference","examples","combined-with-filetools","notes"]
---

O jeito mais simples de dar acesso ao shell a um agente: `from connectonion import bash` e passe como ferramenta.

## Início rápido

```python
from connectonion import Agent, bash

agent = Agent("coder", tools=[bash])

agent.input("run the tests and show failures")
agent.input("install httpx and show the installed version")
agent.input("check git log for last 5 commits")
```

## Referência da API

```python
bash(command, description="", cwd=".", timeout=120)
```

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| command | str | obrigatório | Comando bash a executar |
| description | str | "" | O que o comando faz (mostrado ao usuário). Opcional: um LLM deve preencher, mas quem chama diretamente (scripts, `remote.call`, `co call`) pode omitir |
| cwd | str | "." | Diretório de trabalho |
| timeout | int | 120 | Segundos até o tempo limite; os valores informados por quem chama são respeitados |

## Exemplos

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

## Junto com FileTools

Uma dupla comum: FileTools para ler e editar, bash para executar:

```python
from connectonion import Agent, bash
from connectonion.useful_tools.file_tools import FileTools

agent = Agent("coder", tools=[FileTools(), bash])

agent.input("read main.py, fix the import error, then run it to verify")
```

### Notas

- A saída é truncada em 10.000 caracteres para evitar o estouro de tokens
- stdout e stderr são unidos na string retornada
- Códigos de saída diferentes de zero aparecem na saída (`Exit code: 1`)
- O tempo limite esgotado lança `subprocess.TimeoutExpired`, que a execução do agente registra como erro
- Só Unix/Mac: use [Shell](/useful-tools/shell) para várias plataformas
