---
title: "Utiliser les modèles OpenRouter dans ConnectOnion | ConnectOnion"
description: "OpenRouter est un fournisseur de modèles, pas une CLI d’application. Définissez OPENROUTER_API_KEY et passez model=\"openrouter/openai/gpt-4o-mini\". Les en-têtes facultatifs de référent et de titre sont documentés."
heading: "Comment utiliser les modèles OpenRouter avec ConnectOnion"
lead: "OpenRouter est un fournisseur de modèles, pas une CLI d’application. Définissez OPENROUTER_API_KEY et passez model=\"openrouter/openai/gpt-4o-mini\". Les en-têtes facultatifs de référent et de titre sont documentés."
source: "47bb90de356d"
anchors: ["install-the-package","set-the-openrouter-key","prefix-the-model-with-openrouter","keep-app-access-separate","faq","is-there-a-co-openrouter-command","what-does-the-openrouter-prefix-look-like","are-the-referer-and-title-required","does-this-connect-openrouter-to-an-app","related"]
---

OpenRouter est un fournisseur de modèles. ConnectOnion ne fournit pas de commande d’application `co openrouter`. La documentation des modèles demande de définir `OPENROUTER_API_KEY` et de préfixer le modèle avec `openrouter/`, par exemple `Agent("assistant", model="openrouter/openai/gpt-4o-mini")`. Les en-têtes facultatifs `OPENROUTER_HTTP_REFERER` et `OPENROUTER_X_TITLE` sont recommandés pour l’attribution. Cette page porte sur le modèle qu’un agent appelle. Ce n’est pas une intégration d’application.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez le paquet

Choisissez le modèle en Python. Il n’y a pas de connexion OpenRouter à part dans `co gmail` ni dans les autres commandes d’application.

```bash
pip install connectonion
```

## 2. Définissez la clé OpenRouter

La documentation liste aussi deux variables d’attribution facultatives.

```bash
export OPENROUTER_API_KEY="sk-or-..."
export OPENROUTER_HTTP_REFERER="https://your-app.example"
export OPENROUTER_X_TITLE="Your App Name"
```

## 3. Préfixez le modèle avec openrouter/

L’exemple documenté est `openrouter/openai/gpt-4o-mini`. La documentation traite OpenRouter comme un fournisseur compatible avec OpenAI. Utilisez un ID de modèle qu’OpenRouter liste lui-même ; cette page n’en invente pas d’autres.

```python
from connectonion import Agent

agent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")
print(agent.input("Hello!"))
```

## 4. Gardez l’accès aux applications à part

Un préfixe de modèle ne connecte ni Gmail, ni Drive, ni WeChat. Ils restent des commandes `co`. Voir la [référence des modèles](/models).

## FAQ

### Existe-t-il une commande co openrouter ?

Non. OpenRouter se choisit avec `model="openrouter/..."` et `OPENROUTER_API_KEY`.

### À quoi ressemble le préfixe openrouter/ ?

La documentation des modèles utilise `openrouter/openai/gpt-4o-mini` : le préfixe, puis le fournisseur et l’ID de modèle qu’attend OpenRouter.

### Le référent et le titre sont-ils obligatoires ?

La documentation les dit facultatifs et recommandés pour l’attribution.

### Est-ce que cela connecte OpenRouter à une application ?

Non. Cela choisit seulement le fournisseur de modèles de l’agent.

## À lire aussi

- [Modèles](/models)
- [Utiliser les modèles Mistral](/guides/mistral-models)
- [Démarrage rapide](/quickstart)
- [中文版：用 OpenRouter 模型](/zh/guides/openrouter-models)

Mis à jour le 23 décembre 2026. Le préfixe openrouter/, OPENROUTER_API_KEY et les variables d’attribution facultatives ont été vérifiés dans public/concepts/models.md sur ce site et dans docs/concepts/models.md du dépôt openonion/connectonion. Nous n’avons pas appelé OpenRouter pour cette page.
