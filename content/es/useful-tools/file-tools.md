---
title: "FileTools: leer y editar archivos con agentes de IA | ConnectOnion"
description: "Lee y edita archivos del proyecto con lectura obligatoria antes de editar, instantáneas y control de permisos; usa FileTools(permission=\"read\") para dar acceso de solo lectura."
heading: "FileTools"
lead: "Operaciones con archivos al estilo de Claude Code, con lectura obligatoria antes de editar y control de permisos."
source: "3c4cf247e154"
anchors: ["quick-start","key-features","1-read-before-edit-validation","2-stale-read-detection-md5-snapshots","3-write-for-new-files-only","4-permission-modes","api-reference","readfilepath-offsetnone-limitnone","editfilepath-oldstring-newstring-replaceallfalse","multieditfilepath-edits","writepath-content","globpattern-pathnone","greppattern-pathnone","usage-examples","file-editing-agent-with-safety","read-only-documentation-agent","code-generation-agent","backward-compatibility","implementation-details","snapshot-tracking-md5","why-write-enforces-new-file-only","see-also"]
---

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

# Full access (read + write with snapshot tracking)
agent = Agent("coder", tools=[FileTools()])

# Read-only mode
agent = Agent("reader", tools=[FileTools(permission="read")])
```

## Funciones clave

### 1. Leer antes de editar

FileTools registra qué archivos se han leído e impide editarlos sin una lectura previa:

```python
ft = FileTools()

# This will fail - file not read yet
ft.edit("app.py", "old", "new")
# Error: Read 'app.py' before editing (use read_file first)

# Read first, then edit
ft.read_file("app.py")
ft.edit("app.py", "old", "new")  # ✓ Success
```

### 2. Detección de lecturas obsoletas (instantáneas MD5)

Detecta cambios externos en el archivo entre la lectura y la edición:

```python
ft = FileTools()

ft.read_file("config.json")
# ... external process changes config.json ...
ft.edit("config.json", "old", "new")
# Error: 'config.json' changed since last read - re-read it first
```

### 3. write() solo para archivos NUEVOS

write() impide sobrescribir archivos existentes:

```python
ft = FileTools()

# Create new file - works
ft.write("new.py", "print('hello')")  # ✓ Success

# Try to overwrite - fails with helpful message
ft.write("new.py", "print('world')")
# Error: File 'new.py' already exists. Use edit() or multi_edit() to modify existing files
```

### 4. Modos de permisos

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

## Referencia de la API

### read_file(path, offset=None, limit=None)

Lee un archivo con números de línea. Registra automáticamente una instantánea MD5.

```python
ft.read_file("app.py")
# Returns: "     1\timport os\n     2\tfrom pathlib import Path..."
# (right-aligned line number + tab + content)

ft.read_file("app.py", offset=10, limit=5)
# Returns: "    10\tdef main():\n    11\t    pass..."
```

### edit(file_path, old_string, new_string, replace_all=False)

Sustituye una cadena en un archivo. Comprueba que se haya leído antes de editar y detecta lecturas obsoletas.

```python
ft.read_file("app.py")
ft.edit("app.py", "old_function", "new_function")
# ✓ Success - file edited

ft.edit("app.py", "import os", "import sys", replace_all=True)
# ✓ Replaces all occurrences
```

### multi_edit(file_path, edits)

Aplica varias ediciones de forma atómica. O se aplican todas o ninguna.

```python
ft.read_file("app.py")
ft.multi_edit("app.py", [
    {"old_string": "foo", "new_string": "bar"},
    {"old_string": "hello", "new_string": "world", "replace_all": True}
])
# ✓ Both edits applied atomically
```

### write(path, content)

Solo crea archivos NUEVOS. Devuelve un error si el archivo ya existe.

```python
ft.write("new_module.py", "def hello():\n    print('world')")
# ✓ Creates parent directories automatically
# ✓ Tracks snapshot for subsequent edits
# ✗ Fails if file already exists
```

### glob(pattern, path=None)

Busca archivos con un patrón glob. Devuelve 100 resultados como máximo.

```python
ft.glob("**/*.py")           # All Python files recursively
ft.glob("src/**/*.tsx")      # All TSX files in src/
ft.glob("*.md", "docs")      # Markdown in docs/ directory
```

### grep(pattern, path=None, ...)

Busca en el contenido de los archivos con expresiones regulares. Admite varios modos de salida.

```python
# Just file paths (default)
ft.grep("TODO", output_mode="files")

# Matching lines with context
ft.grep("class\s+\w+", output_mode="content", context_lines=2)

# Match counts per file
ft.grep("import", output_mode="count")
```

## Ejemplos de uso

### Agente que edita archivos con seguridad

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

### Agente de documentación de solo lectura

```python
agent = Agent(
    "doc-analyzer",
    tools=[FileTools(permission="read")],
    instructions="Analyze codebase structure and document findings."
)
```

### Agente de generación de código

```python
agent = Agent(
    "code-gen",
    tools=[FileTools()],
    instructions="Generate new code files. Use write() for new files, edit() for modifications."
)

agent.input("Create a new FastAPI endpoint for user registration")
```

## Compatibilidad con versiones anteriores

Las funciones individuales siguen disponibles sin la clase FileTools:

```python
from connectonion.useful_tools import read_file, edit, write, glob, grep

agent = Agent("custom", tools=[read_file, edit, write])
# No state tracking, no read-before-edit enforcement
# write() still prevents overwriting (built into function)
```

## Detalles de implementación

### Seguimiento con instantáneas (MD5)

- El hash se calcula en `read_file()`
- Se valida antes de `edit()` y `multi_edit()`
- Se actualiza después de cada edición correcta
- Es más fiable que las marcas de tiempo

### Por qué write() solo permite archivos nuevos

**Comportamiento anterior (eliminado):** usaba DiffWriter, mostraba el diff y pedía aprobación

**Problema:** era demasiado complicado, requería agent.io y no tenía sentido para archivos nuevos

**Comportamiento nuevo:** una función sencilla que solo crea

- Archivos nuevos → no hay diff que mostrar, simplemente se crean
- Archivos existentes → error, lo que obliga al agente a usar `edit()` con validación

## Consulta también

- [DiffWriter](/useful-tools/diff-writer): alternativa para editar archivos con diffs visuales (heredada)
- Shell: ejecuta comandos de shell
