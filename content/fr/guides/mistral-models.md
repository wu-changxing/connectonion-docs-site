---
title: "Utiliser les modèles Mistral dans ConnectOnion | ConnectOnion"
description: "Mistral est un fournisseur de modèles, pas une CLI d’application. Définissez MISTRAL_API_KEY et passez model=\"mistral/mistral-large-latest\" à Agent. Les clés gérées co/ ne sont pas disponibles pour Mistral."
heading: "Comment utiliser les modèles Mistral avec ConnectOnion"
lead: "Mistral est un fournisseur de modèles, pas une CLI d’application. Définissez MISTRAL_API_KEY et passez model=\"mistral/mistral-large-latest\" à Agent. Les clés gérées co/ ne sont pas disponibles pour Mistral."
source: "4bc339c13d39"
anchors: ["install-the-package","set-your-mistral-key","name-the-model-with-the-mistral-prefix","keep-app-access-separate","faq","is-there-a-co-mistral-command","can-i-use-a-managed-co-mistral-model","does-this-connect-mistral-to-wechat-or-gmail","where-is-the-full-model-list","related"]
---

Mistral est un fournisseur de modèles. ConnectOnion ne fournit pas de commande d’application `co mistral`. La documentation des modèles demande de définir votre propre `MISTRAL_API_KEY` et de passer un nom de modèle avec le préfixe `mistral/`, par exemple `Agent("assistant", model="mistral/mistral-large-latest")`. La même documentation précise que les clés gérées avec le préfixe `co/` ne sont pas disponibles pour Mistral. Cette page porte sur le modèle qu’un agent appelle. Ce n’est pas une intégration avec WeChat, Drive ou Gmail.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez le paquet

Le choix du modèle se fait en Python, sur `Agent` ou un autre appel qui accepte `model=`.

```bash
pip install connectonion
```

## 2. Définissez votre clé Mistral

La documentation des modèles indique `MISTRAL_API_KEY`. Utilisez une clé de votre compte Mistral. Ne la commitez pas.

```bash
export MISTRAL_API_KEY="..."
```

## 3. Nommez le modèle avec le préfixe mistral/

Les noms documentés sont `mistral/mistral-large-latest`, `mistral/mistral-small-latest` et `mistral/mistral-medium-latest`. La documentation traite Mistral comme un fournisseur compatible avec OpenAI.

```python
from connectonion import Agent

agent = Agent("assistant", model="mistral/mistral-large-latest")
print(agent.input("Hello!"))
```

## 4. Gardez l’accès aux applications à part

Lire Gmail ou Drive reste l’affaire d’une commande `co`, comme `co gmail` ou `co gdrive`. Changer de modèle ne connecte pas ces applications. Voir la [référence des modèles](/models).

## FAQ

### Existe-t-il une commande co mistral ?

Non. Mistral se choisit avec `model="mistral/..."` et `MISTRAL_API_KEY`.

### Puis-je utiliser un modèle Mistral géré avec co/ ?

D’après la documentation des modèles, les clés gérées ne sont pas encore disponibles pour Mistral. Utilisez votre propre clé.

### Est-ce que cela connecte Mistral à WeChat ou à Gmail ?

Non. Ce sont des commandes d’application. Le modèle détermine seulement quel fournisseur répond à l’agent.

### Où trouver la liste complète des modèles ?

Sur la [page des modèles](/models) et dans la documentation des modèles du framework.

## À lire aussi

- [Modèles](/models)
- [Utiliser les modèles OpenRouter](/guides/openrouter-models)
- [Démarrage rapide](/quickstart)
- [中文版：用 Mistral 模型](/zh/guides/mistral-models)

Mis à jour le 23 décembre 2026. Les noms de modèles et la nécessité de MISTRAL_API_KEY ont été vérifiés dans public/concepts/models.md sur ce site et dans docs/concepts/models.md du dépôt openonion/connectonion. Nous n’avons pas appelé l’API Mistral pour cette page.
