---
title: "Conectar o Claude Code ou o Codex ao Canny | ConnectOnion"
description: "Deixe o Claude Code ou o Codex ler os pedidos mais votados do Canny, achar duplicados, responder e atualizar um status pelo terminal, sempre com uma prévia antes."
heading: "Como conectar o Claude Code ou o Codex ao feedback do Canny"
lead: "Deixe o Claude Code ou o Codex ler os pedidos mais votados do Canny, achar duplicados, responder e atualizar um status pelo terminal, sempre com uma prévia antes."
source: "77814bc452e0"
anchors: ["install-co","save-your-api-key","see-what-people-want-most","change-a-status","ask-your-agent","faq","will-it-email-my-customers-by-accident","can-it-reply-only-to-my-team","can-it-publish-a-changelog","what-can-someone-do-with-the-api-key","do-i-need-a-canny-mcp-server","is-there-a-skill-for-canny","related"]
---

Salve sua chave de API secreta do Canny com `co env set CANNY_API_KEY`. Depois disso, o Claude Code ou o Codex pode usar o `co canny` para listar posts por votos, ler os comentários, achar duplicados, responder, mudar um status e rascunhar uma entrada do changelog. Toda alteração mostra uma prévia até o comando incluir `--yes`, inclusive com o número de votantes que receberiam um e-mail.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co

Você precisa de uma conta de administrador no Canny.

```bash
pip install connectonion
co init
co skills link
```

## 2. Salve sua chave de API

Copie a chave no Canny, em Settings e depois API. A segunda e a terceira linha só são necessárias para respostas e mudanças de status, porque o Canny registra quem as fez.

```bash
co env set CANNY_API_KEY <key> --secret
co canny check --email you@example.com
co env set CANNY_USER_ID <id>
```

## 3. Veja o que as pessoas mais querem

Cada linha começa com o ID do post, que os outros comandos recebem.

```bash
co canny posts --status open --sort score -n 5
co canny post <post-id>
```

![co canny --help informa que status, comment e changelog create só mostram uma prévia até você usar --yes](/guides-img/canny.png)

## 4. Mude um status

A prévia mostra o número de votos e quem receberia e-mail. `--notify` envia o e-mail.

```bash
co canny status <post-id> planned --comment "On the roadmap for March" --notify
```

## 5. Peça ao seu agente

Na pasta do código do seu produto, experimente: "Leia os dez pedidos abertos mais votados, me diga quais o código já atende e rascunhe uma resposta para esses."

## Perguntas frequentes

### Ele pode mandar e-mail aos meus clientes por acidente?

Só quando o comando tem `--notify` e `--yes` ao mesmo tempo. Deixe `--notify` de fora para mudar um status sem avisar ninguém.

### Ele pode responder só para a minha equipe?

Sim. `co canny comment` com `--internal` mantém o comentário dentro da sua equipe.

### Ele pode publicar um changelog?

Ele salva um rascunho. Acrescente `--publish` com `--yes` para torná-lo público. O Canny não envia e-mail aos inscritos sobre entradas criadas assim.

### O que alguém pode fazer com a chave de API?

É uma chave secreta da sua conta do Canny. Guarde-a com `--secret` e não a cole em um chat.

### Preciso de um servidor MCP do Canny?

Não. O `co canny` é um comando comum. `co canny --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Canny?

Sim, a `co-canny`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co canny`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [Referência do co canny](/cli/canny)
- [Conectar o Claude Code ou o Codex ao Linear sem servidor MCP](/guides/claude-code-linear)
- [Conectar o Claude Code ou o Codex ao Slack sem servidor MCP](/guides/claude-code-slack)

Atualizado em 2026-12-23. Executamos a verificação de conexão com o ConnectOnion 1.9.9a5. Os outros comandos foram verificados no texto de ajuda da 1.9.8 e da 1.9.9a5.
