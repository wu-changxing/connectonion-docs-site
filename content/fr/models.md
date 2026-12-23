---
title: "Modèles d’IA pris en charge : GPT, Claude, Gemini | ConnectOnion"
description: "ConnectOnion prend en charge OpenAI (GPT-4o), Anthropic (Claude), Google (Gemini) et les clés gérées co/. Utilisez co/gemini-3.7-flash sans configurer de clé d’API. Comparez les tarifs et changez de modèle en une ligne."
heading: "Modèles"
lead: "Utilisez les derniers modèles d’IA d’OpenAI, Google, Anthropic et Mistral avec une seule interface."
source: "ee9781060125"
anchors: ["quick-start-60-seconds","easiest-way-use-managed-keys","alternative-bring-your-own-keys","model-comparison","default-models","agent-default","llmdo-default","available-models","gpt-5-series","reasoning-models","model-selection-guide","best-for-coding","fast-responses","cost-optimized","multimodal","two-ways-to-use-models","option-1-managed-keys","option-2-your-own-keys","smart-model-selection","fallback-chain","key-benefits"]
---

## Démarrage rapide (60 secondes)

### Le plus simple : utiliser les clés gérées

Aucune clé d’API à configurer ! Authentifiez-vous une fois et recevez 100K tokens gratuits pour commencer.

```bash
co auth
```

```python
from connectonion import Agent

# Add co/ prefix - that's it!
agent = Agent("assistant", model="co/gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

⭐ **Bonus :** [mettez une étoile à notre dépôt](https://github.com/openonion/connectonion) pour obtenir 100K tokens supplémentaires !

### Autre solution : vos propres clés

Pour la production ou de gros volumes, utilisez vos propres clés d’API et soyez facturé directement.

```bash
export OPENAI_API_KEY="sk-..."
```

```python
from connectonion import Agent

# Use model names directly
agent = Agent("assistant", model="gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

## Comparaison des modèles

| Modèle | Fournisseur | Contexte | Points forts |
| --- | --- | --- | --- |
| `gpt-5` | OpenAI | 200K | Le meilleur pour le code et les tâches d’agent |
| `gemini-3.8-flash` | Google | 1M | Modèle par défaut, le plus récent des Gemini rapides |
| `gemini-3-pro-preview` | Google | 1M | Raisonnement de pointe |
| `gemini-2.5-pro` | Google | 2M | Multimodal, contexte immense |
| `claude-opus-4-5` | Anthropic | 200K | Le plus capable des Claude |
| `mistral/mistral-large-latest` | Mistral | 128K | Modèle européen très performant |

## Modèles par défaut

Si vous ne précisez pas de modèle, ConnectOnion utilise co/gemini-3.8-flash. Plus de crédits ? co status indique les modèles gratuits co/gemma et co/llama, ou un modèle local sous la forme ollama/<model> :

### Par défaut pour Agent

Pour la classe `Agent()`

```python
# Default: co/gemini-3.8-flash
agent = Agent("assistant")

# Same as:
agent = Agent("assistant", model="co/gemini-3.8-flash")

# Free when your credits run out: model="co/gemma" or model="ollama/llama3.2"
```

Idéal pour les tâches d’agent avec appels d’outils et raisonnement complexe

### Par défaut pour llm_do

Pour la fonction `llm_do()`

```python
from connectonion import llm_do

# Default: co/gemini-3.7-flash
result = llm_do("Summarize this text...")

# Same as:
result = llm_do("...", model="co/gemini-3.7-flash")
```

Rapide et économique pour de simples appels LLM

**Remarque :** les modèles par défaut nécessitent une authentification avec `co auth`. Pour utiliser vos propres clés d’API sans le préfixe `co/`, définissez la variable d’environnement `GEMINI_API_KEY`.

## Modèles disponibles

### Série GPT-5

- `gpt-5` Le meilleur pour le code et les tâches d’agent dans tous les domaines
- `gpt-5-mini` Version plus rapide et économique pour les tâches bien définies
- `gpt-5-nano` La version la plus rapide et la plus économique

### Modèles de raisonnement

`o4-mini` Le plus récent modèle de raisonnement d’OpenAI

## Guide de choix d’un modèle

### Le meilleur pour le code

```python
agent = Agent("coder", model="gpt-5")
# Alternative: claude-sonnet-4-5
```

### Réponses rapides

```python
agent = Agent("quick", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### Coût optimisé

```python
agent = Agent("budget", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### Multimodal

```python
agent = Agent("vision", model="gemini-3.7-flash")
# Supports: audio, video, images, PDF
```

## Deux façons d’utiliser les modèles

### Option 1 : clés gérées

Recommandé pour débuter

```bash
co auth
```

```python
# Use any model with co/ prefix
agent = Agent("assistant", model="co/gpt-5")
agent = Agent("assistant", model="co/gemini-3.7-flash")
agent = Agent("assistant", model="co/claude-opus-4-5")
```

- ✓ 100K tokens gratuits pour commencer
- ✓ Accès à tous les fournisseurs
- ✓ Aucune clé d’API à gérer
- [Voir les tarifs →](/models/pricing)

### Option 2 : vos propres clés

Pour la production ou de gros volumes

```bash
export OPENAI_API_KEY="sk-..."
export GEMINI_API_KEY="AIza..."
export ANTHROPIC_API_KEY="sk-ant-..."
export MISTRAL_API_KEY="..."
```

```python
# Use models without co/ prefix
agent = Agent("assistant", model="gpt-5")
agent = Agent("assistant", model="gemini-3.7-flash")
agent = Agent("assistant", model="claude-opus-4-5")
```

- ✓ Déploiements en production
- ✓ Facturation directe
- ✓ Infrastructure existante

## Choix intelligent du modèle

Choisissez automatiquement le meilleur modèle selon vos besoins :

```python
def select_model(task_type: str, speed_priority: bool = False) -> str:
    """Select optimal model based on requirements."""

    if speed_priority:
        return {
            "code": "gpt-5-mini",
            "chat": "gpt-5-nano",
            "analysis": "gemini-3.7-flash"
        }.get(task_type, "gpt-5-nano")
    else:
        return {
            "code": "gpt-5",
            "reasoning": "o4-mini",
            "analysis": "claude-opus-4-5"
        }.get(task_type, "gpt-5")

# Use appropriate model
model = select_model("code", speed_priority=False)
agent = Agent("coder", model=model)
```

```text
Selected model: gpt-5
```

## Chaîne de secours

Essayez plusieurs modèles si l’un d’eux échoue :

```python
def create_agent_with_fallback(name: str):
    """Try multiple models if one fails."""

    model_chain = [
        "gpt-5",           # Best overall
        "claude-opus-4-5", # Strong alternative
        "gemini-3.7-flash", # Fast Gemini option
        "gpt-5-mini"       # Faster fallback
    ]

    for model in model_chain:
        try:
            return Agent(name, model=model)
        except Exception as e:
            print(f"Failed with {model}: {e}")
            continue

    raise Exception("No models available")

# Will use best available model
agent = create_agent_with_fallback("assistant")
```

```text
Using model: gpt-5
```

### Avantages clés

- **Démarrez en 60 secondes** avec les clés gérées (co auth)
- **100K tokens gratuits** + des crédits bonus si vous mettez une étoile à notre dépôt
- **Les mêmes tarifs que les API officielles** : consultez le [tableau complet des tarifs](/models/pricing) ou [ajoutez des crédits](https://o.openonion.ai/purchase)
- **Le même code marche partout** : changez juste le nom du modèle ou ajoutez/retirez le préfixe co/
- **Une prise en charge des outils identique** pour tous les modèles et fournisseurs
- **Une transition facile** des clés gérées vers vos propres clés quand vous êtes prêt pour la production
