---
title: "eval : évaluer et déboguer les prompts d’un agent | ConnectOnion"
description: "Ajoutez le plugin eval pour évaluer le résultat des tâches et examiner le comportement des prompts et des outils pendant le développement d’un agent."
heading: "eval"
lead: "Déboguez et testez les prompts et les outils de votre agent"
source: "5aed505e096b"
anchors: ["what-it-does","generate-expected-afteruserinput","evaluate-oncomplete","quick-start","combined-with-react","one-evaluation-per-turn","how-it-works","1-generate-expected","2-evaluate-completion","events-used","use-cases","source"]
---

L’évaluation est à activer explicitement. Les sessions `co ai` ordinaires conservent des traces limitées pour le débogage récent, mais ne font aucun appel de notation. Utilisez `co ai --eval` pour activer la notation de fin de tâche.

## Ce que fait ce plugin

Le plugin `eval` vous aide à déboguer vos agents pendant le développement :

### Générer le résultat attendu (after_user_input)

Génère une fois par tour ce qui devrait se produire, sauf si un autre plugin l’a déjà défini pour ce tour.

### Évaluer (on_complete)

Quand l’agent a terminé, évalue si la tâche a vraiment été accomplie.

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.useful_plugins import eval

def calculate(expression: str) -> str:
    """Calculate a math expression."""
    return str(eval(expression))

agent = Agent("assistant", tools=[calculate], plugins=[eval])

agent.input("What is 25 * 4?")
```

```text
[Expected: Should calculate 25 * 4 and return 100]
[Tool: calculate("25 * 4")]
Result: 100
/evaluating...
✓ Task complete: Calculated 25 * 4 = 100, which matches the expected result.
```

Vous voulez le personnaliser ? Lancez [`co copy eval`](/cli) pour obtenir une copie modifiable.

## Combiné avec re_act

Utilisez `re_act` pour l’intention et la réflexion, puis laissez `eval` juger indépendamment le tour terminé :

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python tutorials")
# re_act: Understands the request and reflects after tools
# eval: Generates this turn's expected outcome and evaluates completion
```

## Une évaluation par tour

Une session reprise garde ses anciens messages et entrées de trace comme contexte de conversation. Les éléments pris en compte pour l’évaluation sont plus restreints : ils commencent à l’entrée `user_input` du tour en cours et ne comprennent que les résultats d’outils et la réponse finale de ce tour.

Le résultat attendu et le verdict sont eux aussi renouvelés à chaque nouveau message de l’utilisateur. Un outil utilisé lors d’une demande précédente ne peut donc pas provoquer un faux succès ou un faux échec dans la suivante.

## Fonctionnement

### 1. Générer le résultat attendu

```python
@after_user_input
def generate_expected(agent):
    # Eval first refreshes its transient state for this Agent turn.
    # Preserve an expected outcome another plugin set for this turn.
    if agent.current_session.get('expected'):
        return

    user_prompt = agent.current_session.get('user_prompt', '')
    tool_names = agent.tools.names()

    expected = llm_do(
        f"User request: {user_prompt}\nTools: {tool_names}\nWhat should happen?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['expected'] = expected
```

### 2. Évaluer la réussite

```python
@on_complete
def evaluate_completion(agent):
    user_prompt = agent.current_session.get('user_prompt', '')
    result = agent.current_session.get('result', '')
    expected = agent.current_session.get('expected', '')
    trace = current_turn_trace(agent)

    # Summarize actions taken
    actions = [f"- {t['name']}: {t['result'][:100]}"
               for t in trace if t['type'] == 'tool_result']

    evaluation = llm_do(
        f"Request: {user_prompt}\nExpected: {expected}\n"
        f"Actions: {actions}\nResult: {result}\n"
        f"Is this complete?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['evaluation'] = evaluation
    agent.logger.print(f"✓ {evaluation}")
```

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `after_user_input` | generate_expected | Définir le résultat attendu |
| `on_complete` | evaluate_completion | Évaluer si la tâche est accomplie |

## Cas d’usage

- **Développement :** vérifier que votre agent accomplit correctement ses tâches
- **Tests :** évaluer automatiquement les réponses de l’agent
- **Débogage :** repérer une utilisation incomplète ou incorrecte des outils

## Code source

`connectonion/useful_plugins/eval.py`

```python
# The plugin is just a list of event handlers
eval = [generate_expected, evaluate_completion]
```
