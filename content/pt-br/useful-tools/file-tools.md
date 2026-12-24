---
title: "FileTools: ler e editar arquivos com agentes de IA | ConnectOnion"
description: "Leia e edite arquivos do projeto com controle de leitura antes da edição, snapshots e permissões; use FileTools(permission=\"read\") para acesso só de leitura."
heading: "FileTools"
lead: "Operações com arquivos no estilo do Claude Code, com controle de leitura antes da edição e de permissões."
source: "3c4cf247e154"
anchors: ["quick-start","key-features","1-read-before-edit-validation","2-stale-read-detection-md5-snapshots","3-write-for-new-files-only","4-permission-modes","api-reference","readfilepath-offsetnone-limitnone","editfilepath-oldstring-newstring-replaceallfalse","multieditfilepath-edits","writepath-content","globpattern-pathnone","greppattern-pathnone","usage-examples","file-editing-agent-with-safety","read-only-documentation-agent","code-generation-agent","backward-compatibility","implementation-details","snapshot-tracking-md5","why-write-enforces-new-file-only","see-also"]
---

## Início rápido

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

# Full access (read + write with snapshot tracking)
agent = Agent("coder", tools=[FileTools()])

# Read-only mode
agent = Agent("reader", tools=[FileTools(permission="read")])
```

## Recursos principais

### 1. Validação de leitura antes da edição

O FileTools acompanha quais arquivos foram lidos e impede edições sem leitura prévia:

```python
ft = FileTools()

# This will fail - file not read yet
ft.edit("app.py", "old", "new")
# Error: Read 'app.py' before editing (use read_file first)

# Read first, then edit
ft.read_file("app.py")
ft.edit("app.py", "old", "new")  # ✓ Success
```

### 2. Detecção de leitura desatualizada (snapshots MD5)

Detecta alterações externas no arquivo entre a leitura e a edição:

```python
ft = FileTools()

ft.read_file("config.json")
# ... external process changes config.json ...
ft.edit("config.json", "old", "new")
# Error: 'config.json' changed since last read - re-read it first
```

### 3. write() só para arquivos NOVOS

write() impede a sobrescrita de arquivos existentes:

```python
ft = FileTools()

# Create new file - works
ft.write("new.py", "print('hello')")  # ✓ Success

# Try to overwrite - fails with helpful message
ft.write("new.py", "print('world')")
# Error: File 'new.py' already exists. Use edit() or multi_edit() to modify existing files
```

### 4. Modos de permissão

```python
# Write mode (default) - full access
ft = FileTools(permission="write")
ft.read_file("app.py")    # ✓
ft.edit("app.py", ...)    # ✓
ft.write("new.py", ...)   # ✓

# Read-only mode
ft = FileTools(permission="read")
ft.read_file("app.py")    # ✓
ft.glob("**/*.py")        # ✓
ft.grep("pattern")        # ✓
ft.edit("app.py", ...)    # ✗ Permission denied
ft.write("new.py", ...)   # ✗ Permission denied
```

## Referência da API

### read_file(path, offset=None, limit=None)

Lê o arquivo com números de linha. Registra automaticamente o snapshot MD5.

```python
ft.read_file("app.py")
# Returns: "     1\timport os\n     2\tfrom pathlib import Path..."
# (right-aligned line number + tab + content)

ft.read_file("app.py", offset=10, limit=5)
# Returns: "    10\tdef main():\n    11\t    pass..."
```

### edit(file_path, old_string, new_string, replace_all=False)

Substitui uma string no arquivo. Valida a leitura antes da edição e detecta leituras desatualizadas.

```python
ft.read_file("app.py")
ft.edit("app.py", "old_function", "new_function")
# ✓ Success - file edited

ft.edit("app.py", "import os", "import sys", replace_all=True)
# ✓ Replaces all occurrences
```

### multi_edit(file_path, edits)

Aplica várias edições de forma atômica. Todas dão certo ou nenhuma é aplicada.

```python
ft.read_file("app.py")
ft.multi_edit("app.py", [
    {"old_string": "foo", "new_string": "bar"},
    {"old_string": "hello", "new_string": "world", "replace_all": True}
])
# ✓ Both edits applied atomically
```

### write(path, content)

Só cria arquivos NOVOS. Retorna um erro se o arquivo existir.

```python
ft.write("new_module.py", "def hello():\n    print('world')")
# ✓ Creates parent directories automatically
# ✓ Tracks snapshot for subsequent edits
# ✗ Fails if file already exists
```

### glob(pattern, path=None)

Busca arquivos por padrão glob. Retorna no máximo 100 resultados.

```python
ft.glob("**/*.py")           # All Python files recursively
ft.glob("src/**/*.tsx")      # All TSX files in src/
ft.glob("*.md", "docs")      # Markdown in docs/ directory
```

### grep(pattern, path=None, ...)

Busca no conteúdo dos arquivos com regex. Aceita vários modos de saída.

```python
# Just file paths (default)
ft.grep("TODO", output_mode="files")

# Matching lines with context
ft.grep("class\s+\w+", output_mode="content", context_lines=2)

# Match counts per file
ft.grep("import", output_mode="count")
```

## Exemplos de uso

### Agente de edição de arquivos com segurança

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

agent = Agent(
    "code-reviewer",
    model="co/gemini-3.7-flash",
    tools=[FileTools()],
    instructions="Review and fix code. Always read files before editing."
)

agent.input("Fix typos in README.md")
```

### Agente de documentação só de leitura

```python
agent = Agent(
    "doc-analyzer",
    tools=[FileTools(permission="read")],
    instructions="Analyze codebase structure and document findings."
)
```

### Agente de geração de código

```python
agent = Agent(
    "code-gen",
    tools=[FileTools()],
    instructions="Generate new code files. Use write() for new files, edit() for modifications."
)

agent.input("Create a new FastAPI endpoint for user registration")
```

## Compatibilidade com versões anteriores

As funções individuais continuam disponíveis sem o wrapper FileTools:

```python
from connectonion.useful_tools import read_file, edit, write, glob, grep

agent = Agent("custom", tools=[read_file, edit, write])
# No state tracking, no read-before-edit enforcement
# write() still prevents overwriting (built into function)
```

## Detalhes da implementação

### Controle de snapshots (MD5)

- Hash calculado em `read_file()`
- Validado antes de `edit()` e `multi_edit()`
- Atualizado depois de edições bem-sucedidas
- Mais confiável que timestamps

### Por que write() só aceita arquivos novos

**Comportamento antigo (removido):** usava o DiffWriter, mostrava o diff e pedia aprovação

**Problema:** complicado demais, exigia agent.io e não fazia sentido para arquivos novos

**Comportamento novo:** uma função simples, só de criação

- Arquivos novos → não há diff para mostrar, basta criar
- Arquivos existentes → erro, o que obriga o agente a usar `edit()` com validação

## Veja também

- [DiffWriter](/useful-tools/diff-writer): alternativa para editar arquivos com diffs visuais (legado)
- Shell: execute comandos de shell
