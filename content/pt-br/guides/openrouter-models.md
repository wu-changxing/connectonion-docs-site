---
title: "Usar modelos do OpenRouter no ConnectOnion | ConnectOnion"
description: "O OpenRouter é um provedor de modelos, não uma CLI de app. Defina OPENROUTER_API_KEY e passe model=\"openrouter/openai/gpt-4o-mini\". Os cabeçalhos opcionais de referer e título estão documentados."
heading: "Como usar modelos do OpenRouter com o ConnectOnion"
lead: "O OpenRouter é um provedor de modelos, não uma CLI de app. Defina OPENROUTER_API_KEY e passe model=\"openrouter/openai/gpt-4o-mini\". Os cabeçalhos opcionais de referer e título estão documentados."
source: "47bb90de356d"
anchors: ["install-the-package","set-the-openrouter-key","prefix-the-model-with-openrouter","keep-app-access-separate","faq","is-there-a-co-openrouter-command","what-does-the-openrouter-prefix-look-like","are-the-referer-and-title-required","does-this-connect-openrouter-to-an-app","related"]
---

O OpenRouter é um provedor de modelos. O ConnectOnion não inclui um comando de app `co openrouter`. A documentação de modelos diz para definir `OPENROUTER_API_KEY` e usar o prefixo `openrouter/` no modelo, por exemplo `Agent("assistant", model="openrouter/openai/gpt-4o-mini")`. Os cabeçalhos opcionais `OPENROUTER_HTTP_REFERER` e `OPENROUTER_X_TITLE` são recomendados para atribuição. Esta página trata de qual modelo um agente chama. Não é uma integração com apps.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o pacote

Escolha o modelo no Python. Não há um login separado do OpenRouter dentro do `co gmail` nem dos outros comandos de app.

```bash
pip install connectonion
```

## 2. Defina a chave do OpenRouter

A documentação também lista duas variáveis opcionais de atribuição.

```bash
export OPENROUTER_API_KEY="sk-or-..."
export OPENROUTER_HTTP_REFERER="https://your-app.example"
export OPENROUTER_X_TITLE="Your App Name"
```

## 3. Use o prefixo openrouter/ no modelo

O exemplo documentado é `openrouter/openai/gpt-4o-mini`. A documentação trata o OpenRouter como um provedor compatível com a OpenAI. Use um ID de modelo que o próprio OpenRouter liste; esta página não inventa outros IDs.

```python
from connectonion import Agent

agent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")
print(agent.input("Hello!"))
```

## 4. Mantenha separado o acesso aos apps

Um prefixo de modelo não faz login no Gmail, no Drive nem no WeChat. Para isso, continuam existindo os comandos `co`. Veja a [referência de modelos](/models).

## Perguntas frequentes

### Existe um comando co openrouter?

Não. O OpenRouter é selecionado com `model="openrouter/..."` e `OPENROUTER_API_KEY`.

### Como é o prefixo openrouter/?

A documentação de modelos usa `openrouter/openai/gpt-4o-mini`: o prefixo e, em seguida, o provedor e o ID do modelo que o OpenRouter espera.

### O referer e o título são obrigatórios?

A documentação diz que são opcionais e recomendados para atribuição.

### Isto conecta o OpenRouter a um app?

Não. Isto só escolhe o provedor de modelos do agente.

## Veja também

- [Modelos](/models)
- [Usar modelos da Mistral](/guides/mistral-models)
- [Início rápido](/quickstart)
- [Versão em chinês: 用 OpenRouter 模型](/zh/guides/openrouter-models)

Atualizado em 2026-12-23. O prefixo openrouter/, a OPENROUTER_API_KEY e as variáveis opcionais de atribuição foram verificados em public/concepts/models.md neste site e em docs/concepts/models.md no openonion/connectonion. Não chamamos o OpenRouter para esta página.
