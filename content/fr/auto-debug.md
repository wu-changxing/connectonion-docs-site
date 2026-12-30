---
title: "Débogage interactif des agents IA | ConnectOnion"
description: "Déboguez vos agents IA comme du code. Mettez en pause sur des points d’arrêt, inspectez l’état, modifiez des variables et explorez des scénarios « et si »."
heading: "Débogage interactif"
lead: "Déboguez vos agents IA comme du code. Mettez en pause sur des points d’arrêt, inspectez l’état, modifiez des variables et explorez des scénarios « et si »."
source: "4c4da9bdf8c1"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-why-the-agent-chose-this-tool","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

État des fonctionnalités

**Disponible :** continuer, modifier des variables (REPL Python), demander pourquoi cet outil, quitter, afficher le code source

**Le plus important :** parcourez les menus avec les flèches, ou appuyez sur `c` pour continuer. C’est tout ce qu’il faut savoir pour commencer !

## Démarrage rapide en 60 secondes

Ajoutez `@xray` aux outils que vous voulez inspecter, puis appelez `agent.auto_debug()` :

```python
from connectonion import Agent, xray

@xray  # Tools with @xray become breakpoints
def search_emails(query: str):
    return api.search(query)

def send_email(to: str, body: str):
    return api.send(to, body)

agent = Agent(
    name="email_assistant",
    tools=[search_emails, send_email]
)

# Launch interactive debug session
agent.auto_debug()
```

```text
🔍 Interactive Debug Session Started
Agent: email_assistant | Tools: 2

💡 Quick Tips:
  - Tools with @xray will pause for inspection
  - Use arrow keys to navigate menus
  - Press '?' anytime for help

Type your message to the agent:
> Send email to John

────────────────────────────────────────────────────

Iteration 1/10
→ LLM Request (o4-mini)
← LLM Response (234ms): 2 tool calls

→ Tool: search_emails({"query": "John"})
← Result (123ms): Found 1 email from john@company.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_emails

Local Variables:
  query = "John"
  result = "Found 1 email from john@company.com"

Context:
  User: "Send email to John"
  Iteration: 1/10
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

## Le menu interactif

À chaque point d’arrêt `@xray`, ce menu s’affiche :

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

### Méthode 1 : les flèches (pour débuter)

- ↑ ↓ Déplacer la sélection vers le haut ou le bas
- Entrée Choisir l’option en surbrillance

### Méthode 2 : les raccourcis (pour aller vite)

- `c` Continuer l’exécution
- `e` Modifier des variables
- `w` Demander pourquoi cet outil a été choisi
- `q` Quitter le débogage

**Les deux méthodes font exactement la même chose** : prenez celle qui vous vient le plus naturellement !

## Fonctionnalités disponibles

### Continuer l’exécution

Disponible

L’action la plus courante : appuyez sur `c` ou `Enter` pour continuer :

```python
What do you want to do?
  → Continue execution       [Enter or c]
    ...

> c
```

```text
→ Execution resumes...
→ Tool: send_email(...)
✓ Complete
```

### Modifier des variables (REPL Python)

Disponible

Modifiez des variables pour tester des scénarios « et si ». C’est un REPL Python complet, avec accès à toutes les variables :

```python
> e

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Python Editor - Modify variables to test scenarios
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Available variables: query, result, tool_args

>>> result
'Found 1 email from john@company.com'

>>> # Test: What if we found 3 emails?
>>> result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

>>> result
['email1@ex.com', 'email2@ex.com', 'email3@ex.com']
```

```text
>>> # Test: What if we found no emails?
>>> result = []

>>> result
[]

>>> # Continue with modified value
>>> /continue

→ Resuming with modified variables...
✓ Complete
```

**Testez n’importe quel scénario :** résultats vides, gros jeux de données, erreurs, cas limites… Modifiez les variables et voyez comment votre agent s’en sort !

### Demander pourquoi l’agent a choisi cet outil

Appuyez sur `w`. Un modèle lit le prompt, les arguments et le résultat, puis explique le choix. Cela consomme du crédit de modèle.

## Parcours complet

Suivons une session de débogage du début à la fin :

```python
@xray
def search_products(query: str):
    return api.search(query)

def filter_results(products: list, criteria: dict):
    return [p for p in products if matches(p, criteria)]

def rank_by_popularity(products: list):
    return sorted(products, key=lambda p: p['sales'], reverse=True)

agent = Agent(
    name="shop_assistant",
    tools=[search_products, filter_results, rank_by_popularity]
)

agent.auto_debug()
```

```text
Type your message to the agent:
> Find popular purple shoes under $100

────────────────────────────────────────────────────

→ Tool: search_products({"query": "purple shoes"})
← Result: Found 15 products

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_products

Local Variables:
  query = "purple shoes"
  result = [15 product objects]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]

> e    [Test empty result scenario]

>>> result = []    [What if no products found?]

>>> /continue

→ Tool: filter_results({"products": [], "criteria": ...})
← Result: []

→ Tool: rank_by_popularity({"products": []})
← Result: []

Agent: "Sorry, no purple shoes under $100 are available."

✓ Task complete - Agent handled empty results correctly!
```

## Bonnes pratiques

### 1. Placer @xray aux bons endroits

Ajoutez `@xray` à :

- les appels d’API et les opérations sur la base de données
- la logique métier complexe
- les outils qui échouent souvent ou qui ont des effets de bord importants

Laissez de côté les petits utilitaires et les fonctions pures.

### 2. Tester les cas limites en mode Python

>>> # Résultats vides >>> result = [] >>> # Gros jeu de données >>> result = [item for item in range(10000)] >>> # Réponses d’erreur >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/caractères spéciaux >>> result = {"name": "用户名", "emoji": "🎉"}

**Débogage à remonter le temps :** changez une variable et voyez tout le comportement de l’agent changer.

## Quand l’utiliser

### Parfait pour

- ✓ Le développement : créer et tester des agents
- ✓ Le débogage : trouver un comportement inattendu
- ✓ L’apprentissage : comprendre les décisions de l’agent
- ✓ Les tests de cas limites : scénarios « et si »
- ✓ Le prompt engineering : découvrir ce qui marche

### Pas adapté pour

- ✗ La production : nécessite une intervention humaine
- ✗ Les tests automatisés : utilisez plutôt des assertions
- ✗ Les pipelines CI/CD : ne fonctionne pas en mode non interactif
- ✗ Les scripts simples : démesuré pour des tâches basiques

## Questions fréquentes

### Comment continuer l’exécution ?

Appuyez sur « c » ou Entrée depuis le menu, ou tapez « /continue » dans n’importe quel mode.

### Puis-je toujours utiliser agent.input() directement ?

Oui : .auto_debug() est facultatif. Ne l’utilisez que si vous avez besoin du débogage interactif.

### Est-ce que cela ralentit l’exécution ?

Non : la vitesse d’exécution est la même. La pause n’a lieu qu’aux points d’arrêt.

### Cela fonctionne-t-il dans les notebooks Jupyter ?

Oui ! Cela fonctionne dans tout environnement Python avec prise en charge du terminal.

## Prêt à déboguer comme un pro ?

Appelez simplement `agent.auto_debug()` et explorez !

Les conseils vous guident au fur et à mesure : rien à mémoriser. 🔍
