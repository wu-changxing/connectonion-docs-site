---
title: "tool_approval : approuver les outils depuis le web | ConnectOnion"
description: "Faites approuver les outils dangereux depuis le web, via WebSocket. Apprenez à utiliser tool_approval dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "tool_approval"
lead: "Approbation des outils dangereux depuis le web, via WebSocket"
source: "3bae4d0c8b78"
anchors: ["quick-start","lifecycle","rejection-modes","rejectsoft-skip","rejecthard-stop","tool-classification","safe-tools-no-approval","dangerous-tools-require-approval","unknown-tools","config-based-auto-approval","configuration-example","pattern-types","simple-tool-name","exact-bash-command","wildcard-bash-command","parameter-matching","priority-order","bash-command-chain-permissions","all-permitted","partial-permission","supported-syntax","security","client-protocol","server-sends","client-responds","approval-scopes","see-also","permissions-system","skills-plugin","shellapproval"]
---

## Démarrage rapide

```python
from connectonion import Agent, bash
from connectonion.useful_plugins import tool_approval

agent = Agent("assistant", tools=[bash], plugins=[tool_approval])
agent.io = my_websocket_io  # Required for web mode

agent.input("Install dependencies")
# → Client receives: {"type": "approval_needed", "tool": "bash", "arguments": {"command": "npm install"}}
# → Client responds: {"approved": true, "scope": "session"}
# ✓ bash approved (session)
```

## Cycle de vie

```
User sends prompt
    ↓
Agent calls LLM
    ↓
LLM returns tool_calls batch: [bash("npm install"), write("config.json"), bash("npm build")]
    ↓
tool_executor iterates sequentially:
    ↓
┌─ Tool #1: bash("npm install")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (bash is DANGEROUS)
│   → Already approved for session? No
│   → Send to client:
│       {
│         "type": "approval_needed",
│         "tool": "bash",
│         "arguments": {"command": "npm install"},
│         "batch_remaining": [
│           {"tool": "write", "arguments": "{...}"},
│           {"tool": "bash", "arguments": "{\"command\": \"npm build\"}"}
│         ]
│       }
│   → BLOCK — wait for client response
│   ↓
│   Client responds: {"approved": true, "scope": "session"}
│   → Execute bash("npm install")
│   → Save "bash" as session-approved
│
├─ Tool #2: write("config.json")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (write is DANGEROUS)
│   → Send approval_needed (batch_remaining: [bash(...)])
│   → Client responds: {"approved": false, "mode": "reject_soft"}
│   → Skip this tool, continue to next
│
├─ Tool #3: bash("npm build")
│   before_each_tool fires → check_approval()
│   → bash is session-approved → skip approval, execute immediately
│
└─ Done. Return results to LLM.
```

## Modes de refus

Quand le client refuse un outil, le champ `mode` détermine la suite :

### reject_soft (passer)

Ignore cet outil, la boucle de l’agent continue. Le LLM reçoit une indication qui l’invite à demander à l’utilisateur ce qu’il préfère.

```json
{"approved": false, "mode": "reject_soft", "feedback": "Don't write that file"}
```

- L’outil en cours est ignoré (lève ValueError)
- L’outil suivant du lot s’exécute normalement
- Le LLM reçoit : "User rejected tool 'write'. Feedback: Don't write that file\n\n[System reminder: Ask the user...]"

### reject_hard (arrêter)

Ignore cet outil ET tous les outils restants du lot. La boucle de l’agent s’arrête et attend un nouveau message de l’utilisateur.

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach entirely"}
```

- L’outil en cours est ignoré (lève ValueError)
- L’indicateur `stop_signal` est posé dans la session
- Tous les outils restants du lot sont refusés automatiquement
- La boucle de l’agent s’arrête : le LLM n’obtient PAS de tour supplémentaire
- L’utilisateur doit envoyer un nouveau message pour continuer

Mode par défaut quand `mode` n’est pas fourni : `reject_hard`

## Classification des outils

### Outils sûrs (sans approbation)

Opérations en lecture seule qui ne modifient jamais l’état :

read, read_file, glob, grep, search list_files, get_file_info, task, load_guide enter_plan_mode, exit_plan_mode, write_plan task_output, ask_user

### Outils dangereux (approbation requise)

Opérations qui peuvent modifier des fichiers ou avoir des effets de bord :

bash, shell, run, run_in_dir write, edit, multi_edit run_background, kill_task send_email, post, delete, remove

### Outils inconnus

Les outils absents des deux listes sont considérés comme sûrs (aucune approbation nécessaire).

## Approbation automatique par configuration

Approuvez définitivement des commandes sûres dans la configuration `host.yaml`. Les permissions de configuration n’expirent jamais et s’appliquent à toutes les sessions.

### Exemple de configuration

```yaml
# .co/host.yaml
permissions:
  # Simple tool name - matches any call
  "read_file":
    allowed: true
    source: config
    reason: safe read operation
    expires:
      type: never

  # Exact bash command
  "Bash(git status)":
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never

  # Wildcard - matches command prefix
  "Bash(git diff *)":
    allowed: true
    source: config
    reason: safe git diff
    expires:
      type: never

  # Parameter matching - file pattern
  "write":
    allowed: true
    source: config
    reason: safe doc edits
    when:
      file_path: "*.md"
    expires:
      type: never
```

### Types de motifs

#### Nom d’outil simple

Correspond à tout appel de l’outil

`"read_file"`

#### Commande bash exacte

Ne correspond qu’à la commande exacte

`"Bash(git status)"`

#### Commande bash avec joker

Correspond au préfixe de la commande

`"Bash(git diff *)"`

#### Correspondance sur les paramètres

Utilise le champ 'when' pour un contrôle fin

`when: {file_path: "*.md"}`

### Ordre de priorité

1. **Outils sûrs** : toujours approuvés (tout outil absent de DANGEROUS_TOOLS)
2. **Permissions de configuration** : chargées depuis host.yaml (`source: config`)
3. **Permissions de skill** : temporaires, limitées au tour (`source: skill`)
4. **Approbations de session** : approuvées par l’utilisateur pour la session (`source: user`)
5. **Approbation à l’exécution** : demander à l’utilisateur (si rien ci-dessus ne correspond)

## Permissions pour les chaînes de commandes bash

Utilise **bashlex** pour analyser et valider les chaînes de commandes : TOUTES les commandes doivent être autorisées.

### Tout est autorisé

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  "Bash(ls *)": {allowed: true}

# Command:
pwd && ls -F

# Result: Auto-approved ⚡
```

### Autorisation partielle

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  # rm is NOT whitelisted

# Command:
pwd && rm -rf /

# Result: Requires approval ⚠️
```

### Syntaxe prise en charge

| Syntaxe | Exemple | Commandes extraites |
| --- | --- | --- |
| `&&` | `pwd && ls` | `["pwd", "ls"]` |
| `\|\|` | `test -f file \|\| echo no` | `["test", "echo"]` |
| `\|` | `cat file \| grep test` | `["cat", "grep"]` |
| `;` | `echo a; echo b` | `["echo", "echo"]` |

#### Sécurité

**La liste blanche d’abord :** une seule commande dangereuse = toute la chaîne est refusée.

# ❌ REFUSÉ même si pwd est sûr pwd && rm -rf /

## Protocole client

### Le serveur envoie

```json
{
  "type": "approval_needed",
  "tool": "bash",
  "arguments": {"command": "npm install"},
  "batch_remaining": [{"tool": "write", "arguments": "..."}]
}
```

### Le client répond

```json
{"approved": true, "scope": "once"}
```

```json
{"approved": true, "scope": "session"}
```

```json
{"approved": false, "mode": "reject_soft", "feedback": "Use yarn instead"}
```

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach"}
```

### Portée des approbations

| Portée | Comportement |
| --- | --- |
| `once` | Approuver uniquement cet appel |
| `session` | Approuver pour le reste de la session (conservé en mémoire) |

## Voir aussi

### Système de permissions

Vue d’ensemble complète du système de permissions

### Plugin skills

Des workflows prêts à l’emploi avec des permissions ciblées

### shell_approval

Approbation des commandes shell dans le terminal
