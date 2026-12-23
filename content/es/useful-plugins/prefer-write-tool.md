---
title: "Plugin prefer_write_tool: archivos sin bash | ConnectOnion"
description: "Bloquea la creación de archivos con bash y recuerda usar read_file para leerlos. Aprende a usar prefer_write_tool en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "prefer_write_tool"
lead: "Bloquea la creación de archivos con bash y da un recordatorio suave al leerlos"
source: "88a8c17c3493"
anchors: ["problem","file-creation","file-reading","solution","file-creation-2","file-reading-2","detected-patterns","file-creation-hard-blocked","file-reading-soft-reminder","what-happens","for-file-creation-blocked","for-file-reading-soft-reminder","result","how-it-works","combining-with-toolapproval","order-matters","see-also","toolapproval","permissions-system"]
---

## Problema

Los modelos de IA suelen usar comandos de bash para trabajar con archivos:

### Creación de archivos

```bash
cat <<EOF > /tmp/my_script.py
import os
print("hello")
EOF
```

### Lectura de archivos

```bash
cat config.json
head -n 10 README.md
```

Crear archivos con bash se salta la interfaz de herramientas, los diffs y el flujo de aprobación, y da problemas con los caracteres de escape. Leer archivos con bash funciona, pero se pierden los números de línea, el formato y el control que ofrece `read_file`.

## Solución

Este plugin usa dos estrategias:

### Creación de archivos

**Bloqueo estricto**: lanza ValueError y el agente debe usar la herramienta Write o Edit

### Lectura de archivos

**Recordatorio suave**: el comando se ejecuta y se añade un recordatorio del sistema que sugiere read_file

```python
from connectonion import Agent
from connectonion.useful_plugins import prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool]
)
```

## Patrones que detecta

### Creación de archivos (bloqueo estricto)

- `cat <<EOF > file.py` - redirección con heredoc
- `echo "..." > file.py` - redirección de la salida
- `printf "..." > file.py` - redirección de printf
- `cmd > ./file` - redirección de la salida a una ruta
- `cmd >> ./file` - redirección que añade a una ruta
- `tee file.py` - comando tee

### Lectura de archivos (recordatorio suave)

- `cat file.txt` - cat por sí solo (sin tubería)
- `head file.txt` - lee las primeras líneas
- `tail file.log` - lee las últimas líneas
- `less file.txt` - muestra el archivo por páginas
- `more file.txt` - muestra el archivo por páginas

Nota: `cat file | grep pattern` (cat con tubería) no se detecta: usar tuberías es un uso legítimo de bash.

## Qué ocurre

### Al crear archivos (bloqueado)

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

### Al leer archivos (recordatorio suave)

```
[actual command output here]

<system-reminder>
You used bash to read a file. Consider using the read_file tool instead:
  read_file(file_path="/path/to/file.txt")

Why: read_file provides line numbers, proper formatting, and better control.
</system-reminder>
```

### Resultado

La creación de archivos se detiene antes de ejecutarse. La lectura de archivos funciona con normalidad, con un pequeño empujón hacia `read_file`.

## Cómo funciona

El plugin exporta dos manejadores de eventos:

`block_bash_file_creation` (`before_each_tool`): detecta los patrones de creación de archivos y lanza ValueError. En la lectura de archivos, activa una marca en la sesión.

`remind_read_file` (`after_each_tool`): si la marca está activada, añade un recordatorio del sistema al mensaje con el resultado de la herramienta.

## Combinarlo con tool_approval

Puedes usar los dos plugins juntos:

```python
from connectonion.useful_plugins import tool_approval, prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool, tool_approval]  # prefer_write_tool first
)
```

### El orden importa

`prefer_write_tool` debe ir primero para bloquear la creación de archivos antes de que `tool_approval` pida aprobación.

## Consulta también

### tool_approval

Aprobación en la web para herramientas peligrosas

### Sistema de permisos

Resumen completo del sistema de permisos
