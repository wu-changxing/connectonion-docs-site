---
title: "Logging und Sitzungsprotokolle für Python-Agenten | ConnectOnion"
description: "Konfiguriere die Agent-Optionen log und quiet und sieh dir die Aktivität als Klartext in .co/logs und die Sitzungsprotokolle jedes Laufs in .co/evals an."
heading: "Logging"
lead: "Automatisches Protokoll der Aktivität zum Debuggen und Analysieren."
source: "195fe8cace56"
anchors: ["quick-start","logging-modes","log-locations","plain-text-format-cologs","session-yaml-format-coevals","use-cases","view-logs","watch-plain-text-logs-in-real-time","search-for-errors","see-all-tool-calls","list-sessions","environment-variable","git-ignore","parameters"]
---

## Schnellstart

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

## Logging-Modi

| quiet | log | Konsole | Klartext | Sitzungen | Anwendungsfall |
| --- | --- | --- | --- | --- | --- |
| False | True/None | Ja | Ja | Ja | Entwicklung (Standard) |
| True | True/None | Nein | Nein | Ja | Evals/Tests |
| False | False | Ja | Nein | Nein | Benchmarks |
| False | "path" | Ja | eigener Pfad | Ja | Eigener Log-Pfad |

## Speicherorte der Logs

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

## Klartextformat (.co/logs/)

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

## YAML-Format der Sitzungen (.co/evals/)

Sitzungen werden als YAML gespeichert, damit du sie wieder abspielen und auswerten kannst:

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

In einer fortgesetzten Sitzung beginnen `tools_called`, Tokens und Kosten jeder Runde an der passenden `user_input`-Grenze dieser Runde im Trace. Der Nachrichtenverlauf wächst für das Abspielen weiter an. Frühere Arbeit bleibt also als Kontext erhalten, ohne noch einmal gezählt oder angerechnet zu werden.

### Anwendungsfälle

- Sitzungen abspielen: Kontext aus gespeicherten Sitzungen wiederherstellen
- Regressionstests: Erwartete und tatsächliche Ergebnisse vergleichen
- Vergleich bei der Entwicklung: Sehen, was sich nach Änderungen am Prompt geändert hat

## Logs ansehen

### Klartext-Logs in Echtzeit verfolgen

```bash
tail -f .co/logs/assistant.log
```

### Nach Fehlern suchen

```bash
grep ERROR .co/logs/assistant.log
```

### Alle Tool-Aufrufe anzeigen

```bash
grep "Tool:" .co/logs/assistant.log
```

### Sitzungen auflisten

```bash
ls -la .co/evals/
```

## Umgebungsvariable

Lege die Log-Datei über die Umgebung fest (höchster Vorrang):

```bash
CONNECTONION_LOG=debug.log python agent.py
```

## Git Ignore

Ergänze in deiner `.gitignore`:

python

```gitignore
.co/logs/
.co/evals/
*.log
```

## Parameter

`quiet` (bool): Unterdrückt die Ausgabe in der Konsole. Sitzungen werden weiterhin aufgezeichnet. Standard: `False`

`log` (bool|str|Path): Steuert das Logging in Dateien

- `None`/`True`: Standard `.co/logs/{name}.log`
- `False`: Schaltet jedes Logging aus
- `"path/to/file.log"`: Eigener Log-Pfad
