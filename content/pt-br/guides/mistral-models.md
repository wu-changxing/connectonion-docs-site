---
title: "Usar modelos da Mistral no ConnectOnion | ConnectOnion"
description: "A Mistral é um provedor de modelos, não uma CLI de app. Defina MISTRAL_API_KEY e passe model=\"mistral/mistral-large-latest\" ao Agent. As chaves gerenciadas co/ não estão disponíveis para a Mistral."
heading: "Como usar modelos da Mistral com o ConnectOnion"
lead: "A Mistral é um provedor de modelos, não uma CLI de app. Defina MISTRAL_API_KEY e passe model=\"mistral/mistral-large-latest\" ao Agent. As chaves gerenciadas co/ não estão disponíveis para a Mistral."
source: "4bc339c13d39"
anchors: ["install-the-package","set-your-mistral-key","name-the-model-with-the-mistral-prefix","keep-app-access-separate","faq","is-there-a-co-mistral-command","can-i-use-a-managed-co-mistral-model","does-this-connect-mistral-to-wechat-or-gmail","where-is-the-full-model-list","related"]
---

A Mistral é um provedor de modelos. O ConnectOnion não inclui um comando de app `co mistral`. A documentação de modelos diz para definir a sua própria `MISTRAL_API_KEY` e passar um nome de modelo com o prefixo `mistral/`, por exemplo `Agent("assistant", model="mistral/mistral-large-latest")`. A mesma documentação diz que as chaves gerenciadas, com o prefixo `co/`, não estão disponíveis para a Mistral. Esta página trata de qual modelo um agente chama. Não é uma integração com WeChat, Drive ou Gmail.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o pacote

A escolha do modelo fica no Python, em `Agent` ou em outra chamada que aceite `model=`.

```bash
pip install connectonion
```

## 2. Defina sua chave da Mistral

A documentação de modelos lista `MISTRAL_API_KEY`. Use uma chave da sua conta da Mistral. Não faça commit dela.

```bash
export MISTRAL_API_KEY="..."
```

## 3. Indique o modelo com o prefixo mistral/

Os nomes documentados são `mistral/mistral-large-latest`, `mistral/mistral-small-latest` e `mistral/mistral-medium-latest`. A documentação trata a Mistral como um provedor compatível com a OpenAI.

```python
from connectonion import Agent

agent = Agent("assistant", model="mistral/mistral-large-latest")
print(agent.input("Hello!"))
```

## 4. Mantenha separado o acesso aos apps

Ler o Gmail ou o Drive continua sendo tarefa de um comando `co`, como `co gmail` ou `co gdrive`. Trocar de modelo não conecta esses apps. Veja a [referência de modelos](/models).

## Perguntas frequentes

### Existe um comando co mistral?

Não. A Mistral é selecionada com `model="mistral/..."` e `MISTRAL_API_KEY`.

### Posso usar um modelo da Mistral gerenciado, com co/?

A documentação de modelos diz que as chaves gerenciadas ainda não estão disponíveis para a Mistral. Use sua própria chave.

### Isto conecta a Mistral ao WeChat ou ao Gmail?

Não. Isso é feito por comandos de app. O modelo só decide qual provedor responde ao agente.

### Onde está a lista completa de modelos?

Na [página de modelos](/models) e na documentação de modelos do framework.

## Veja também

- [Modelos](/models)
- [Usar modelos do OpenRouter](/guides/openrouter-models)
- [Início rápido](/quickstart)
- [Versão em chinês: 用 Mistral 模型](/zh/guides/mistral-models)

Atualizado em 2026-12-23. Os nomes dos modelos e a exigência de MISTRAL_API_KEY foram verificados em public/concepts/models.md neste site e em docs/concepts/models.md no openonion/connectonion. Não chamamos a API da Mistral para esta página.
