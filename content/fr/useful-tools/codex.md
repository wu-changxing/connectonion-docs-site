---
title: "Piloter OpenAI Codex CLI depuis un agent Python | ConnectOnion"
description: "Pilotez Codex via son protocole app-server natif, avec reprise de session, étapes diffusées en direct et approbation action par action."
heading: "codex"
lead: "Pilotez la CLI Codex d’OpenAI via son protocole app-server natif : reprise de session, étapes diffusées en direct et approbation action par action."
source: "9f29f829d2b1"
anchors: ["installation","quick-start","why-app-server","api","native-route-and-work-room","return-value","resuming-a-session","approval-modes","sandbox-levels","frontend-contract"]
---

## Installation

Nécessite la CLI `codex` et une authentification Codex :

```bash
npm install -g @openai/codex
codex login   # or your usual Codex auth flow
```

Définissez `$CODEX_CMD` pour changer le chemin ou la commande du binaire si besoin.

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.useful_tools import codex

agent = Agent("architect", tools=[codex])
agent.input("Ask Codex to fix the failing tests in ./myrepo")
```

## Pourquoi app-server

ConnectOnion pilote directement depuis Python l’`app-server` intégré à Codex (le protocole JSON-RPC 2.0 natif d’OpenAI). Notre propre client fait office d’adaptateur : la seule dépendance est le binaire `codex` lui-même, sans adaptateur Node externe.

Vous obtenez ainsi les sessions et leur reprise (`thread/start`, `thread/resume`), les étapes internes de Codex diffusées en direct et l’**approbation action par action** : le serveur demande avant chaque étape sensible, ce qui correspond à `agent.io.request_approval`.

## API

```python
codex(
    prompt: str = "",                # Omit to open a thread without submitting a turn
    session_id: str = "",            # Thread id from a previous call, to resume it
    cwd: str = "",                   # Directory Codex works in (default: cwd)
    sandbox: str = "workspace-write",  # "read-only" | "workspace-write" | "danger-full-access"
    model: str = "",                 # Codex model override (e.g. "gpt-5-codex"); empty = default
    timeout: int = 600,              # Seconds before timeout
    approval: str = "manual",        # "manual" (ask via agent.io) or "auto" (approve automatically)
) -> str  # JSON envelope
```

Sans frontend à interroger, l’approbation `manual` **refuse** chaque demande au lieu de l’escalader.

Avec un prompt vide, l’adaptateur s’initialise et crée ou reprend le thread natif, renvoie son ID de session avec `opened: true`, et n’appelle ni `account/read` ni `turn/start`. Comme Codex n’enregistre un rollout qu’après le premier tour, un nouvel app-server simplement ouvert reste actif dans un registre limité et à durée de vie bornée, pour que le premier message de la Work Room utilise exactement cet ID de session.

## Route native et Work Room

Dans `co ai`, une demande explicite de lancer, d’utiliser, de démarrer, d’ouvrir ou d’interroger Codex passe toujours par cet adaptateur. Les commandes Codex exécutables cachées dans des chaînes shell, des substitutions de commandes, des lanceurs de paquets ou des enveloppes en arrière-plan sont refusées avant l’approbation et la création du processus. Les recherches et les textes qui ne font que mentionner Codex ne sont pas bloqués.

O Chat affiche immédiatement l’appel parent. « Open Work Room » montre la conversation du fournisseur, l’activité associée et les fichiers ; les approbations, Stop, l’échec, la fin, la reconnexion et le retour à l’appel parent utilisent tous la même session OIP authentifiée. La zone de saisie destinée à Codex reste visible pendant tout ce cycle ; quand l’état actuel n’accepte pas de message, elle est désactivée avec une raison explicite, sans que la Work Room devienne une simple page d’état en lecture seule.

## Valeur renvoyée

Une enveloppe sous forme de chaîne JSON :

```json
{
  "provider": "codex",
  "session_id": "<thread id>",
  "resumed": false,
  "last_message": "...",
  "usage": { /* token/cost info, if reported */ },
  "exit_code": 0
  // "error": "..." — present only when something went wrong
}
```

## Reprendre une session

```python
import json
from connectonion.useful_tools import codex

result = json.loads(codex("Start refactoring the auth module"))
session_id = result["session_id"]

# Later, continue the same Codex thread
result2 = json.loads(codex("Now add tests for it", session_id=session_id))
print(result2["resumed"])  # True
```

## Modes d’approbation

| Mode | Comportement |
| --- | --- |
| manual | Par défaut. Interroge l’humain via `agent.io`, sous forme de carte d’approbation. Sans frontend connecté, les demandes sont refusées et non escaladées. |
| auto | Approuve automatiquement chaque demande, sans intervention humaine. |

## Niveaux de sandbox

| Valeur | Signification |
| --- | --- |
| read-only | Codex peut examiner le code mais pas y écrire |
| workspace-write | Par défaut. Codex peut modifier les fichiers du dossier de travail |
| danger-full-access | Aucune restriction de sandbox : à utiliser avec prudence |

## Contrat avec le frontend

Les étapes internes de Codex sont diffusées sous forme des **mêmes événements OIP** que la couche de connexion incluse dans `@connectonion/react` transforme en éléments de chat : un `provider_invocation` parent, plus l’activité `tool_call` et `tool_result` associée. Les anciens clients conservent la carte d’outil générique comme solution de repli.
