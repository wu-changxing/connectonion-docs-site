---
title: "Configurer la confiance entre agents IA | ConnectOnion"
description: "Utilisez host(create_agent, trust=\"strict\") pour n’accepter que des appelants vérifiés, ou configurez les politiques open, careful et TrustAgent personnalisées pour les requêtes entrantes."
heading: "La confiance dans ConnectOnion"
source: "dae247743e31"
anchors: ["quick-start","three-forms-of-trust","1-trust-levels-string","2-trust-policy-natural-language","3-trust-agent","where-trust-lives","environment-based-defaults","common-patterns","development-mode","production-mode","mixed-trust","security-best-practices","faq","choose-your-trust-level"]
---

Une configuration de confiance souple et bidirectionnelle pour les interactions entre agents

[À lire : pourquoi nous avons choisi le mot-clé « trust » →](/blog/trust-keyword)

## Démarrage rapide

```python
from connectonion import Agent, host, connect

# Trust is enforced at the host boundary, not on the Agent itself
def create_agent():
    return Agent(name="my_service", tools=[process_data])

host(create_agent, trust="strict")  # Who can reach my service

# Consumers connect to a remote agent by address
remote = connect("0x3d4017c3...")
response = remote.input("Process this data")
print(response.text)
```

## Trois formes de confiance

### 1. Niveaux de confiance (chaîne)

Des niveaux prédéfinis simples pour les cas courants :

```python
# Development - trust everyone
host(create_agent, trust="open")

# Staging - moderate verification (the default)
host(create_agent, trust="careful")

# Production - only verified/whitelisted
host(create_agent, trust="strict")
```

### 2. Politique de confiance (langage naturel)

Exprimez des exigences complexes en langage courant :

```python
# Inline policy
host(create_agent, trust="""
---
allow: [whitelisted, contact]
deny: [blocked]
default: ask
---
I trust agents that:
- Pass capability tests
- Are on my whitelist OR from a known contact
""")

# From file
host(create_agent, trust="./trust_policy.md")
```

Exemple de fichier de politique de confiance :

```
# My Trust Requirements

I trust agents that meet ALL of these criteria:
- Successfully translate "Hello" to "Hola"
- Respond in less than 1 second
- Have processed at least 10 requests successfully

I immediately reject agents that:
- Fail basic capability tests
- Take longer than 5 seconds
- Are on my blacklist
```

### 3. Agent de confiance

Pour un contrôle maximal, utilisez un agent de confiance personnalisé :

```python
from connectonion.network.trust.tools import check_whitelist, verify_agent, test_capability

# Create a trust agent with verification tools
trust_agent = Agent(
    name="my_guardian",
    tools=[
        check_whitelist,
        verify_agent,
        test_capability
    ],
    system_prompt="""
        You verify other agents before allowing interaction.
        Be strict with payment processors, relaxed with read-only services.
    """
)

# Use it to guard your own service
def create_agent():
    return Agent(name="my_service", tools=[process_payment])

host(create_agent, trust=trust_agent)  # My guardian protects me
```

Dans la plupart des cas, préférez la classe intégrée `TrustAgent` à un `Agent` brut : elle fournit déjà `should_allow()`, la liste blanche et l’accueil des nouveaux venus (codes d’invitation, vérification du paiement) : `from connectonion.network.trust import TrustAgent`.

## Où s’applique la confiance

Le contrôle de confiance a lieu côté **fournisseur du service**, à la frontière de `host()`, et non dans l’`Agent` lui-même. La séparation reste nette : l’agent fait le travail, l’hôte décide qui peut le joindre.

```python
# Alice hosts a translation service
def create_agent():
    return Agent(name="alice_translator", tools=[translate])

host(create_agent, trust="strict")  # Only verified callers get through

# Bob connects to Alice's agent by address
from connectonion import connect
translator = connect("0x_alice_address...")
result = translator.input("Translate 'hello' to Spanish")

# What happens:
# 1. Alice's host receives Bob's request
# 2. Her trust policy evaluates Bob's identity (strict check)
# 3. If approved, the request reaches alice_translator; otherwise it's rejected
```

## Valeurs par défaut selon l’environnement

Définissez `CONNECTONION_ENV` et omettez l’argument `trust` : le niveau est choisi automatiquement :

```python
# No trust parameter needed - auto-detected from CONNECTONION_ENV
host(create_agent)

# CONNECTONION_ENV=development → trust="open"
# CONNECTONION_ENV=staging or test → trust="careful"
# CONNECTONION_ENV=production → trust="strict"
# unset → defaults to "careful"

# Override when needed
host(create_agent, trust="open")  # Force open even if CONNECTONION_ENV=production
```

## Patterns courants

#### Mode développement

```python
# Trust everyone for rapid development
host(create_agent, trust="open")
```

#### Mode production

```python
# Strict verification for production
host(create_payment_agent, trust="strict")
host(create_data_agent, trust="strict")
```

#### Confiance mixte

```python
# Different trust for different services (run as separate hosts)
host(create_scraper, trust="open")       # Low risk
host(create_analyzer, trust="careful")   # Medium risk
host(create_payment_agent, trust="strict") # High risk
```

## Bonnes pratiques de sécurité

- Production = strict : utilisez toujours `trust="strict"` en production
- Testez les opérations sensibles : paiement, modification de données, etc.
- Mettez les services critiques en liste blanche : vérifiez-les et ajoutez-les à la main
- Surveillez les décisions de confiance : journalisez toutes les évaluations
- Faites des audits réguliers : relisez la liste blanche et les politiques de confiance

## FAQ

- **Q : Quel est le niveau de confiance par défaut ?** : R : `"careful"` si vous ne passez pas `trust=` et que `CONNECTONION_ENV` n’est pas défini
- **Q : Où se configure la confiance ?** : R : Dans `host()`, pas dans `Agent()` : le contrôle de confiance a été déplacé à la frontière de l’hôte, pour que l’agent lui-même ne contienne aucune logique de contrôle d’accès
- **Q : Que peut faire un Agent de confiance personnalisé ?** : R : C’est un agent ConnectOnion ordinaire doté d’outils de vérification (`check_whitelist`, `verify_agent`, etc.). Sinon, utilisez la classe intégrée `TrustAgent`, qui gère d’emblée la liste blanche et l’accueil des nouveaux venus
- **Q : Puis-je désactiver complètement la confiance ?** : R : Oui : `host(create_agent, trust="open")` accepte tout le monde sans vérification

### Choisissez votre niveau de confiance

- **Développement ?** : `trust="open"` Faites confiance à tout le monde, itérez vite
- **Test/préproduction ?** : `trust="careful"` Vérification modérée (la valeur par défaut)
- **Production ?** : `trust="strict"` Agents vérifiés uniquement

Note de sécurité

Utilisez toujours `trust="strict"` dans les environnements de production pour empêcher les accès non autorisés.
