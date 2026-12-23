---
title: "Logs y registros de sesión de agentes en Python | ConnectOnion"
description: "Configura las opciones log y quiet de Agent; revisa la actividad en texto sin formato en .co/logs y los registros de cada sesión en .co/evals."
heading: "Registro de logs"
lead: "Registro automático de la actividad para depurar y analizar."
source: "195fe8cace56"
anchors: ["quick-start","logging-modes","log-locations","plain-text-format-cologs","session-yaml-format-coevals","use-cases","view-logs","watch-plain-text-logs-in-real-time","search-for-errors","see-all-tool-calls","list-sessions","environment-variable","git-ignore","parameters"]
---

## Inicio rápido

python

```python
# Default: logs to .co/logs/{name}.log + .co/evals/{input_slug}.yaml
agent = Agent("assistant")

# Quiet mode: no console output, but sessions still recorded
agent = Agent("assistant", quiet=True)

# Disable all logging
agent = Agent("assistant", log=False)

# Custom log file path
agent = Agent("assistant", log="debug.log")
```

## Modos de registro

| quiet | log | Consola | Texto sin formato | Sesiones | Caso de uso |
| --- | --- | --- | --- | --- | --- |
| False | True/None | Sí | Sí | Sí | Desarrollo (predeterminado) |
| True | True/None | No | No | Sí | Evaluaciones/pruebas |
| False | False | Sí | No | No | Benchmarks |
| False | "path" | Sí | personalizado | Sí | Ruta de log personalizada |

## Ubicación de los logs

# shell

```bash
.co/
├── logs/
│   └── assistant.log        # Plain text logs
└── evals/
    ├── what_should_i_do.yaml       # Session YAML (one per unique first input)
    └── what_should_i_do/
        └── run_1.yaml               # Per-run metadata + full messages
```

## Formato de texto sin formato (.co/logs/)

python

```log
============================================================
Session started: 2024-12-02 10:32:14
============================================================

[10:32:14] INPUT: Generate a Python function...
[10:32:14] -> LLM Request (co/gemini-3.7-flash) • 2 msgs • 3 tools
[10:32:15] <- LLM Response (1.1s) • 1 tools • 1.2k tokens • $0.0012
[10:32:15] -> Tool: generate_code({"language": "python"})
[10:32:15] <- Result (0.05s): def hello(): print("Hi")...
[10:32:16] [OK] Complete (2.3s)
```

## Formato YAML de las sesiones (.co/evals/)

Las sesiones se guardan en YAML para reproducirlas y evaluarlas:

yaml

```yaml
name: assistant
timestamp: 2024-12-02 10:32:14

turns:
  - input: "Generate a Python function"
    model: "co/gemini-3.7-flash"
    duration_ms: 2300
    tokens: 1234
    cost: 0.0012
    tools_called: [generate_code]
    result: "Here's a Python function..."
    messages: '[{"role":"system",...}]'
```

En una sesión que continúa, los valores `tools_called`, los tokens y el costo de cada turno empiezan a contar en el límite de la traza `user_input` que corresponde a ese turno. El historial de mensajes sigue siendo acumulativo para poder reproducirlo, así que el trabajo anterior se mantiene como contexto sin contarse ni atribuirse otra vez.

### Casos de uso

- Reproducción de sesiones: restaura el contexto a partir de sesiones guardadas
- Pruebas de regresión: compara los resultados esperados con los reales
- Comparación durante el desarrollo: mira qué cambió después de editar un prompt

## Ver los logs

### Seguir los logs de texto en tiempo real

```bash
tail -f .co/logs/assistant.log
```

### Buscar errores

```bash
grep ERROR .co/logs/assistant.log
```

### Ver todas las llamadas a herramientas

```bash
grep "Tool:" .co/logs/assistant.log
```

### Listar sesiones

```bash
ls -la .co/evals/
```

## Variable de entorno

Cambia el archivo de log mediante el entorno (prioridad más alta):

```bash
CONNECTONION_LOG=debug.log python agent.py
```

## Git Ignore

Añade esto a tu `.gitignore`:

python

```gitignore
.co/logs/
.co/evals/
*.log
```

## Parámetros

`quiet` (bool): suprime la salida por consola. Las sesiones se siguen registrando. Predeterminado: `False`

`log` (bool|str|Path): controla el registro en archivo

- `None`/`True`: el predeterminado, `.co/logs/{name}.log`
- `False`: desactiva todo el registro
- `"path/to/file.log"`: ruta de log personalizada
