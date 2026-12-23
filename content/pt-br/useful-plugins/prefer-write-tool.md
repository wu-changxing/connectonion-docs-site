---
title: "Plugin prefer_write_tool: menos arquivos via bash | ConnectOnion"
description: "Bloqueie a criação de arquivos via bash e receba um lembrete leve na leitura. Aprenda a usar o prefer_write_tool no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "prefer_write_tool"
lead: "Bloqueie a criação de arquivos via bash, com um lembrete leve na leitura"
source: "88a8c17c3493"
anchors: ["problem","file-creation","file-reading","solution","file-creation-2","file-reading-2","detected-patterns","file-creation-hard-blocked","file-reading-soft-reminder","what-happens","for-file-creation-blocked","for-file-reading-soft-reminder","result","how-it-works","combining-with-toolapproval","order-matters","see-also","toolapproval","permissions-system"]
---

## Problema

Os modelos de IA costumam usar comandos bash para operações com arquivos:

### Criação de arquivos

```bash
cat <<EOF > /tmp/my_script.py
import os
print("hello")
EOF
```

### Leitura de arquivos

```bash
cat config.json
head -n 10 README.md
```

Criar arquivos via bash contorna a interface da ferramenta, os diffs e o fluxo de aprovação, além de causar problemas de escape. Ler arquivos via bash funciona, mas sem os números de linha, a formatação e o controle que o `read_file` oferece.

## Solução

Este plugin usa duas estratégias:

### Criação de arquivos

**Bloqueio total**: lança ValueError, e o agente precisa usar a ferramenta Write ou Edit

### Leitura de arquivos

**Lembrete leve**: o comando roda e um lembrete do sistema é acrescentado, sugerindo read_file

```python
from connectonion import Agent
from connectonion.useful_plugins import prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool]
)
```

## Padrões detectados

### Criação de arquivos (bloqueio total)

- `cat <<EOF > file.py` - redirecionamento de heredoc
- `echo "..." > file.py` - redirecionamento de saída
- `printf "..." > file.py` - redirecionamento de printf
- `cmd > ./file` - redirecionamento de saída para um caminho
- `cmd >> ./file` - redirecionamento com acréscimo a um caminho
- `tee file.py` - comando tee

### Leitura de arquivos (lembrete leve)

- `cat file.txt` - cat isolado (sem pipe)
- `head file.txt` - ler as primeiras linhas
- `tail file.log` - ler as últimas linhas
- `less file.txt` - paginar o arquivo
- `more file.txt` - paginar o arquivo

Nota: `cat file | grep pattern` (cat com pipe) não é detectado, porque usar pipes é um uso legítimo do bash.

## O que acontece

### Na criação de arquivos (bloqueada)

```
Bash file creation blocked.

<system-reminder>
You tried to create a file using bash. This is blocked.

Use the Write tool instead:
  Write(file_path="/path/to/file.py", content="...")

For editing existing files:
  Edit(file_path="/path/to/file.py", old_string="...", new_string="...")
</system-reminder>
```

### Na leitura de arquivos (lembrete leve)

```
[actual command output here]

<system-reminder>
You used bash to read a file. Consider using the read_file tool instead:
  read_file(file_path="/path/to/file.txt")

Why: read_file provides line numbers, proper formatting, and better control.
</system-reminder>
```

### Resultado

A criação de arquivos é interrompida antes da execução. A leitura roda normalmente, com um empurrãozinho em direção ao `read_file`.

## Como funciona

O plugin exporta dois manipuladores de eventos:

`block_bash_file_creation` (`before_each_tool`): detecta padrões de criação de arquivos e lança ValueError. Na leitura de arquivos, define uma flag na sessão.

`remind_read_file` (`after_each_tool`): se a flag estiver definida, acrescenta um lembrete do sistema à mensagem de resultado da ferramenta.

## Combinar com tool_approval

Você pode usar os dois plugins juntos:

```python
from connectonion.useful_plugins import tool_approval, prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool, tool_approval]  # prefer_write_tool first
)
```

### A ordem importa

`prefer_write_tool` deve vir primeiro, para bloquear a criação de arquivos antes que `tool_approval` peça aprovação.

## Veja também

### tool_approval

Aprovação pela web para ferramentas perigosas

### Sistema de permissões

Visão geral completa do sistema de permissões
