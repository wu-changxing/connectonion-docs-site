---
title: "Formatos de arquivo de prompt | ConnectOnion"
description: "Use qualquer formato de arquivo de texto. O ConnectOnion só lê o conteúdo. Aprenda a usar os formatos de arquivo de prompt no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Formatos de arquivo de prompt"
source: "63fcd6c96202"
anchors: ["why-this-matters","format-details"]
---

Use qualquer formato de arquivo de texto. O ConnectOnion só lê o conteúdo.

Ponto principal

O ConnectOnion não interpreta formatos: ele só lê o texto e o passa ao LLM. Use o formato que sua equipe preferir.

Formatos aceitos

```python
# All of these work - ConnectOnion just reads the text content:

agent = Agent("bot", system_prompt="""You are helpful...""")     # Direct string
agent = Agent("bot", system_prompt="prompts/assistant.md")       # Markdown
agent = Agent("bot", system_prompt="prompts/assistant.txt")      # Plain text
agent = Agent("bot", system_prompt="prompts/assistant.yaml")     # YAML
agent = Agent("bot", system_prompt="prompts/assistant.json")     # JSON
agent = Agent("bot", system_prompt="prompts/assistant")          # No extension
```

## Por que isso importa

- ✓ **Sem dependência de formato**: use qualquer formato que sua equipe já prefira
- ✓ **Preparado para o futuro**: formatos novos funcionam automaticamente, sem mudar o código
- ✓ **Simples**: sem análise complexa, esquemas ou conversores

## Detalhes dos formatos

- .md Markdown: o mais legível, aceita títulos e listas
- .txt Texto simples: simples e universal
- .yaml YAML: bom para metadados estruturados junto com o texto do prompt
- .json JSON: legível por máquina, fácil de gerar por código
- (nenhuma) Sem extensão: qualquer arquivo de texto funciona
