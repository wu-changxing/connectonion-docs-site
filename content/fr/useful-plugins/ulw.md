---
title: "ulw : faire tourner un agent en autonomie | ConnectOnion"
description: "Enchaînez les tours d’un agent jusqu’à un point de contrôle ou une limite de tours avec ulw, un mode d’exécution autonome explicite."
heading: "ulw"
lead: "Ultra Light Work : un mode autonome où l’agent enchaîne les tours sans demander d’approbation, jusqu’à un point de contrôle."
source: "505cae23a5a5"
anchors: ["usage","triggering-ulw-mode","from-the-web-ui","programmatically","turn-checkpoints","updating-goal-mid-session","events-used"]
---

Dites à l’agent « fais-le, c’est tout » : pas de demandes d’approbation, pas d’interruptions. L’agent travaille jusqu’à ce qu’il ait fini ou jusqu’à la limite de tours.

## Utilisation

```python
from connectonion import Agent
from connectonion.useful_plugins import tool_approval, ulw

# ulw requires tool_approval to work
agent = Agent("worker", plugins=[tool_approval, ulw], model="co/claude-opus-4-5")
```

Le mode ULW pose un indicateur `skip_tool_approval` qui dit au plugin `tool_approval` d’ignorer toutes les vérifications.

## Activer le mode ULW

### Depuis l’interface web

Dans `co ai`, passez en mode ULW avec le sélecteur de mode. Le frontend envoie :

```json
{ "type": "mode_change", "mode": "ulw", "turns": 10 }
```

### Par programme

```python
from connectonion.useful_plugins.ulw import handle_ulw_mode_change

handle_ulw_mode_change(agent, turns=10)
agent.input("Refactor all Python files to use type annotations")
```

## Points de contrôle entre les tours

Quand l’agent atteint `ulw_turns`, il se met en pause et le frontend reçoit :

```json
{ "type": "ulw_turns_reached", "turns_used": 10, "max_turns": 10 }
```

L’utilisateur peut répondre avec :

`{ "action": "continue", "turns": 10 }`

Prolonger de N tours et continuer

`{ "action": "switch_mode", "mode": "safe" }`

Revenir au mode sûr (les demandes d’approbation sont rétablies)

## Changer l’objectif en cours de session

Envoyez un message `prompt_update` pour réorienter l’agent pendant qu’il travaille :

```json
{ "type": "prompt_update", "prompt": "Focus on the authentication module" }
```

Le message est injecté dans le prompt système avant chaque appel au LLM. L’agent retient le nouvel objectif pour tous les tours suivants.

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `on_complete` | ulw_keep_working | Démarrer le tour suivant s’il en reste |
| `before_iteration` | poll_prompt_update | Vérifier si le frontend a changé l’objectif |
| `before_llm` | inject_ulw_prompt | Injecter l’objectif actuel dans le prompt système |
