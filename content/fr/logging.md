---
title: "Logs et sessions d’un agent Python | ConnectOnion"
description: "Configurez les options log et quiet d’Agent ; consultez l’activité en texte brut dans .co/logs et les sessions de chaque exécution dans .co/evals."
heading: "Journalisation"
lead: "Une journalisation automatique de l’activité, pour le débogage et l’analyse."
source: "195fe8cace56"
anchors: ["quick-start","logging-modes","log-locations","plain-text-format-cologs","session-yaml-format-coevals","use-cases","view-logs","watch-plain-text-logs-in-real-time","search-for-errors","see-all-tool-calls","list-sessions","environment-variable","git-ignore","parameters"]
---

## Démarrage rapide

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

## Modes de journalisation

| quiet | log | Console | Texte brut | Sessions | Cas d’usage |
| --- | --- | --- | --- | --- | --- |
| False | True/None | Oui | Oui | Oui | Développement (par défaut) |
| True | True/None | Non | Non | Oui | Évaluation/tests |
| False | False | Oui | Non | Non | Benchmarks |
| False | "path" | Oui | personnalisé | Oui | Chemin de log personnalisé |

## Emplacement des logs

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

## Format texte brut (.co/logs/)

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

## Format YAML des sessions (.co/evals/)

Les sessions sont enregistrées en YAML pour être rejouées et évaluées :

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

Dans une session reprise, les `tools_called`, les tokens et le coût de chaque tour se comptent à partir de l’événement `user_input` de ce tour dans la trace. L’historique des messages reste cumulatif pour pouvoir être rejoué : le travail précédent reste dans le contexte, sans être compté ni attribué une seconde fois.

### Cas d’usage

- Rejouer une session : restaurer le contexte à partir des sessions enregistrées
- Tests de régression : comparer les résultats attendus et réels
- Comparaison pendant le développement : voir ce qui a changé après une modification de prompt

## Consulter les logs

### Suivre les logs en texte brut en temps réel

```bash
tail -f .co/logs/assistant.log
```

### Rechercher les erreurs

```bash
grep ERROR .co/logs/assistant.log
```

### Voir tous les appels d’outils

```bash
grep "Tool:" .co/logs/assistant.log
```

### Lister les sessions

```bash
ls -la .co/evals/
```

## Variable d’environnement

Remplacez le fichier de log par une variable d’environnement (priorité la plus élevée) :

```bash
CONNECTONION_LOG=debug.log python agent.py
```

## Git ignore

Ajoutez à votre `.gitignore` :

python

```gitignore
.co/logs/
.co/evals/
*.log
```

## Paramètres

`quiet` (bool) : supprime l’affichage dans la console. Les sessions restent enregistrées. Par défaut : `False`

`log` (bool|str|Path) : contrôle l’écriture dans un fichier

- `None`/`True` : `.co/logs/{name}.log`, la valeur par défaut
- `False` : désactive toute journalisation
- `"path/to/file.log"` : chemin de log personnalisé
