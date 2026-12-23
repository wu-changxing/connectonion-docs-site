---
title: "Logs e registros de sessão de agentes em Python | ConnectOnion"
description: "Configure as opções log e quiet do Agent; veja a atividade em texto simples em .co/logs e os registros de sessão de cada execução em .co/evals."
heading: "Logs"
lead: "Registro automático da atividade para depuração e análise."
source: "195fe8cace56"
anchors: ["quick-start","logging-modes","log-locations","plain-text-format-cologs","session-yaml-format-coevals","use-cases","view-logs","watch-plain-text-logs-in-real-time","search-for-errors","see-all-tool-calls","list-sessions","environment-variable","git-ignore","parameters"]
---

## Início rápido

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

## Modos de log

| quiet | log | Console | Texto simples | Sessões | Caso de uso |
| --- | --- | --- | --- | --- | --- |
| False | True/None | Sim | Sim | Sim | Desenvolvimento (padrão) |
| True | True/None | Não | Não | Sim | Avaliação/testes |
| False | False | Sim | Não | Não | Benchmark |
| False | "path" | Sim | personalizado | Sim | Caminho de log personalizado |

## Onde ficam os logs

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

## Formato de texto simples (.co/logs/)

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

## Formato YAML das sessões (.co/evals/)

As sessões são salvas em YAML para reprodução e avaliação:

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

Em uma sessão continuada, os valores de `tools_called`, tokens e custo de cada turno começam na marca `user_input` correspondente àquele turno no trace. O histórico de mensagens continua cumulativo para a reprodução, então o trabalho anterior permanece como contexto sem ser contado nem creditado de novo.

### Casos de uso

- Reprodução de sessão: restaurar o contexto a partir de sessões salvas
- Teste de regressão: comparar resultados esperados e reais
- Comparação no desenvolvimento: ver o que mudou depois de editar prompts

## Ver os logs

### Acompanhar os logs de texto simples em tempo real

```bash
tail -f .co/logs/assistant.log
```

### Buscar erros

```bash
grep ERROR .co/logs/assistant.log
```

### Ver todas as chamadas de ferramentas

```bash
grep "Tool:" .co/logs/assistant.log
```

### Listar as sessões

```bash
ls -la .co/evals/
```

## Variável de ambiente

Substitua o arquivo de log por uma variável de ambiente (maior prioridade):

```bash
CONNECTONION_LOG=debug.log python agent.py
```

## Git ignore

Adicione ao seu `.gitignore`:

python

```gitignore
.co/logs/
.co/evals/
*.log
```

## Parâmetros

`quiet` (bool): suprime a saída no console. As sessões continuam sendo registradas. Padrão: `False`

`log` (bool|str|Path): controla o registro em arquivo

- `None`/`True`: padrão, `.co/logs/{name}.log`
- `False`: desativa todos os logs
- `"path/to/file.log"`: caminho de log personalizado
