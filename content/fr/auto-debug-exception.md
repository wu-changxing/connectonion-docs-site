---
title: "Déboguer les exceptions Python non interceptées | ConnectOnion"
description: "Activez auto_debug_exception() pour inspecter les variables à l’exécution et analyser les plantages, les exceptions levées et les assertions en échec non interceptés."
heading: "Débogage automatique des exceptions"
lead: "Un débogueur IA pour les exceptions non interceptées, avec inspection à l’exécution"
source: "6ef76ed44739"
anchors: ["quick-start","when-this-crashes-the-ai-will","what-makes-this-special","live-runtime-access","verified-solutions","precise-analysis","runtime-inspection-tools","executeinframecode","inspectobjectname","testfixoriginal-fixed","validateassumptionhypothesis","tracevariablevarname","real-world-examples","1-empty-collection-crash","2-nested-dictionary-access","3-debugging-logic-errors-with-assert","what-it-debugs","debugs-these","doesnt-debug-these","configuration","choose-ai-model","disable-temporarily","philosophy"]
---

Débogue UNIQUEMENT les exceptions non interceptées

Cette fonctionnalité ne marche que pour les exceptions non interceptées : plantages, exceptions levées et assertions en échec. Pour les erreurs de logique qui ne font pas planter le programme, utilisez `raise` ou `assert` afin de les transformer en exceptions.

## Démarrage rapide

Le débogage par IA en 30 secondes

Une ligne pour l’activer. Une analyse automatique par l’IA à chaque plantage.

```python
from connectonion import auto_debug_exception

# Enable AI debugging for exceptions
auto_debug_exception()

# Your code - any uncaught exception triggers AI analysis
data = {"users": []}
average = sum(u["age"] for u in data["users"]) / len(data["users"])  # Crashes!
```

### Quand ce code plante, l’IA va :

- afficher d’abord la traceback Python normale
- exécuter du code dans le contexte du plantage pour comprendre ce qui s’est passé
- tester des corrections possibles avec vos vraies données
- fournir une solution qui marche, à copier-coller

## Ce qui rend cet outil spécial

### Accès direct à l’exécution

L’IA ne se contente pas de lire votre code : elle a accès à l’état réel de l’exécution au moment du plantage. Elle peut exécuter n’importe quelle expression Python avec vos variables et voir les vraies valeurs qui ont causé le problème.

### Des solutions vérifiées

Chaque correction est testée avec vos vraies données avant d’être proposée. Fini les « ça marchera peut-être » : uniquement des solutions éprouvées, qui fonctionnent vraiment avec vos données.

### Une analyse précise

L’IA peut explorer vos structures de données, vérifier les types, valider des hypothèses et suivre les variables le long de la pile d’appels pour trouver la cause première.

## Outils d’inspection à l’exécution

L’IA dispose d’outils puissants pour examiner l’état au moment du plantage :

### execute_in_frame(code)

Exécute n’importe quel code Python dans le contexte de l’exception. Vérifiez des variables, testez des expressions, explorez l’état.

### inspect_object(name)

Examine un objet en profondeur : son type, ses attributs, ses méthodes et ses valeurs.

### test_fix(original, fixed)

Teste une correction possible avec les vraies données d’exécution avant de vous la proposer.

### validate_assumption(hypothesis)

Teste des hypothèses sur la cause du plantage en exécutant du code dans le contexte du plantage.

### trace_variable(var_name)

Montre comment la valeur d’une variable a changé le long de la pile d’appels jusqu’au plantage.

## Exemples concrets

### 1. Plantage sur une collection vide

```python
from connectonion import auto_debug_exception
auto_debug_exception()

def calculate_metrics(scores):
    return {
        'average': sum(scores) / len(scores),  # Crashes if empty!
        'maximum': max(scores),
        'minimum': min(scores)
    }

result = calculate_metrics([])  # 💥 Multiple issues!
```

Analyse de débogage à l’exécution par l’IA :

Ce que j’ai trouvé :

- Exécuté : len(scores) → 0
- Exécuté : sum(scores) → 0
- La division 0/0 provoque ZeroDivisionError
- Également testé : max([]) lève ValueError

Pourquoi cela a échoué :

Une liste vide provoque une division par zéro et fait échouer max()/min()

Correction vérifiée (testée avec vos données) :

```python
def calculate_metrics(scores):
    if not scores:
        return {
            'average': 0,
            'maximum': None,
            'minimum': None
        }
    return {
        'average': sum(scores) / len(scores),
        'maximum': max(scores),
        'minimum': min(scores)
    }
```

### 2. Accès à un dictionnaire imbriqué

```python
from connectonion import auto_debug_exception
auto_debug_exception()

# API response with unexpected structure
response = {
    'data': {
        'user': {
            'profile': {'name': 'Alice'}
            # Missing 'settings' key!
        }
    }
}

# Try to access nested key
theme = response['data']['user']['settings']['theme']  # 💥 KeyError!
```

Analyse de débogage à l’exécution par l’IA :

Ce que j’ai trouvé :

- Exécuté : response['data']['user'].keys() → ['profile']
- Clé manquante : 'settings' n’est pas dans le dictionnaire user
- Disponible : seul 'profile' existe

Correction vérifiée :

```python
# Use .get() with default value
theme = response.get('data', {}).get('user', {}).get('settings', {}).get('theme', 'light')

# Or check existence first
if 'settings' in response['data']['user']:
    theme = response['data']['user']['settings']['theme']
else:
    theme = 'light'  # Default
```

### 3. Déboguer des erreurs de logique avec assert

Pour les erreurs de logique qui ne font pas planter le programme, utilisez `assert` pour déclencher le débogage par IA :

```python
from connectonion import auto_debug_exception, Agent
auto_debug_exception()

# Create a sentiment analyzer
agent = Agent("sentiment", system_prompt="Analyze sentiment. Return ONLY 'positive', 'negative', or 'neutral'.")

text = "This product is terrible!"
result = agent.input(text)

# Validate output with assertion
valid_sentiments = ["positive", "negative", "neutral"]
actual = result.strip().lower()

assert actual in valid_sentiments, f"Invalid sentiment: '{actual}'"
assert actual == "negative", f"Wrong sentiment for '{text}': got '{actual}'"  # 💥 Triggers if wrong!
```

💡 Astuce de pro :

Utilisez des instructions `assert` pour repérer les erreurs de logique et les mauvaises réponses de l’IA. Quand une assertion échoue, auto_debug_exception prend le relais avec un accès complet à l’exécution pour vous aider à comprendre ce qui s’est mal passé.

## Ce qu’il débogue

### Il débogue

- ✓ Les plantages : KeyError, TypeError, ZeroDivisionError, etc.
- ✓ Les exceptions levées : raise ValueError("invalid")
- ✓ Les assertions en échec : assert x > 0, "must be positive"
- ✓ Toute exception non interceptée qui atteint sys.excepthook

### Il ne débogue pas

- ✗ Les erreurs de logique qui ne lèvent pas d’exception
- ✗ Les mauvais résultats (sauf si vous vérifiez leur justesse avec un assert)
- ✗ Les problèmes de performance (code lent mais qui fonctionne)
- ✗ Les boucles infinies (code qui ne lève jamais d’exception)

Solution :

Pour déboguer des erreurs de logique, transformez-les en exceptions avec `raise` ou `assert`. Cela déclenche auto_debug_exception et vous donne une analyse par l’IA avec inspection à l’exécution.

## Configuration

### Choisir le modèle d’IA

```python
# Default: o4-mini (fast and cheap)
auto_debug_exception()

# Use a more powerful model
auto_debug_exception(model="gpt-4o")

# Use Claude for complex analysis
auto_debug_exception(model="claude-sonnet-4")
```

### Désactiver temporairement

Définissez une variable d’environnement pour désactiver :

```bash
# In your .env file
CONNECTONION_AUTO_DEBUG=false

# Or in terminal
export CONNECTONION_AUTO_DEBUG=false
```

## Philosophie

Ne devinez plus. Obtenez des solutions vérifiées.

Les outils de débogage classiques vous montrent *ce qui* a planté. Nous vous montrons *pourquoi* cela a planté et *comment* le corriger, en testant avec vos vraies données.

L’IA a un accès direct à l’état d’exécution de votre programme. Elle peut exécuter du code, inspecter des objets et tester des corrections avant de les proposer. Chaque solution est vérifiée : elle fonctionne avec vos données.

Du plantage à la solution en quelques secondes.
