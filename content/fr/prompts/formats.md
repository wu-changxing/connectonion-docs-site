---
title: "Formats de fichiers de prompts | ConnectOnion"
description: "Utilisez n’importe quel format de fichier texte : ConnectOnion se contente de lire le contenu. Apprenez à utiliser les fichiers de prompts dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Formats de fichiers de prompts"
source: "63fcd6c96202"
anchors: ["why-this-matters","format-details"]
---

Utilisez n’importe quel format de fichier texte. ConnectOnion se contente de lire le contenu.

L’essentiel

ConnectOnion n’analyse pas les formats : il lit le texte et le transmet au LLM. Utilisez le format que votre équipe préfère.

Formats pris en charge

```python
# All of these work - ConnectOnion just reads the text content:

agent = Agent("bot", system_prompt="""You are helpful...""")     # Direct string
agent = Agent("bot", system_prompt="prompts/assistant.md")       # Markdown
agent = Agent("bot", system_prompt="prompts/assistant.txt")      # Plain text
agent = Agent("bot", system_prompt="prompts/assistant.yaml")     # YAML
agent = Agent("bot", system_prompt="prompts/assistant.json")     # JSON
agent = Agent("bot", system_prompt="prompts/assistant")          # No extension
```

## Pourquoi c’est important

- ✓ **Aucune dépendance** : utilisez le format que votre équipe préfère déjà
- ✓ **Pérenne** : les nouveaux formats fonctionnent automatiquement, sans modifier le code
- ✓ **Simple** : aucun parsing complexe, aucun schéma ni convertisseur

## Détails des formats

- .md Markdown : le plus lisible, accepte titres et listes
- .txt Texte brut : simple et universel
- .yaml YAML : pratique pour des métadonnées structurées à côté du texte du prompt
- .json JSON : lisible par une machine, facile à générer par programme
- (aucune) Sans extension : tout fichier texte convient
