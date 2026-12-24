---
title: "Conectar o Claude Code ou o Codex ao Linear sem servidor MCP | ConnectOnion"
description: "Dê ao Claude Code ou ao Codex acesso às suas issues do Linear com uma única chave de API. Liste, busque, crie, atualize e comente pelo terminal, com uma prévia antes de cada alteração."
heading: "Conectar o Claude Code ou o Codex ao Linear sem servidor MCP"
lead: "Dê ao Claude Code ou ao Codex acesso às suas issues do Linear com uma única chave de API. Liste, busque, crie, atualize e comente pelo terminal, com uma prévia antes de cada alteração."
source: "ab407cd54627"
anchors: ["install-co","save-a-linear-api-key","read-your-issues","preview-an-issue-then-create-it","ask-your-agent","faq","how-is-this-different-from-linear39s-mcp-server","can-it-act-as-a-bot-user","will-teammates-be-notified","can-it-close-an-issue","is-there-a-skill-for-linear","related"]
---

Crie uma chave de API pessoal no Linear e salve-a com `co env set LINEAR_API_KEY`. Depois disso, o Claude Code ou o Codex pode usar o `co linear` para listar suas issues, ler uma delas com os comentários, buscar, criar, atualizar e comentar. Criar, atualizar e comentar mostram apenas uma prévia até o comando incluir `--yes`. Tudo o que ele faz aparece no Linear em seu nome.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co

Você não precisa adicionar um servidor MCP.

```bash
pip install connectonion
co init
co skills link
```

## 2. Salve uma chave de API do Linear

No Linear, abra Settings, depois Security & access e então Personal API keys. `--secret` guarda a chave criptografada.

```bash
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 3. Leia suas issues

As issues usam os nomes que você já conhece, como `ENG-123`. As concluídas ficam de fora, a menos que você peça esse estado.

```bash
co linear issues --mine
co linear issue ENG-123
co linear search "login redirect"
```

## 4. Veja a prévia de uma issue e depois crie

Os nomes de equipe, etiqueta e pessoa são verificados primeiro. Um nome errado interrompe o comando e lista os nomes válidos.

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority high
co linear create "Login redirect loops" --team ENG --label bug --priority high --yes
```

![co linear --help informa que as leituras são somente leitura e que create, update e comment só mostram uma prévia até você usar --yes](/guides-img/linear.png)

## 5. Peça ao seu agente

Em uma pasta de código, experimente: "Leia a ENG-123, encontre a causa neste repositório e me mostre o comentário que você publicaria." Revise a prévia e então mande publicar.

## Perguntas frequentes

### Qual é a diferença em relação ao servidor MCP do Linear?

Um servidor MCP é configurado em cada cliente. O `co linear` é um único comando que o Claude Code, o Codex, um script ou uma tarefa agendada podem executar. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Ele pode agir como um usuário bot?

Ele age como a pessoa que criou a chave. Para usar outro nome, crie a chave a partir de um membro separado no Linear.

### Meus colegas serão notificados?

Sim. O Linear avisa os inscritos de uma issue sobre comentários e mudanças, como quando você os faz no app.

### Ele pode fechar uma issue?

Sim: `co linear update ENG-123 --state Done --yes`. Os nomes dos estados variam entre equipes; `co linear states --team ENG` lista os da sua.

### Existe uma skill para o Linear?

Sim, a `co-linear`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co linear`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [CLI do Linear](/cli/linear)
- [Transformar notas de reunião em issues do Linear](/guides/meeting-notes-to-linear-issues)
- [Conectar o Claude Code ou o Codex ao Jira](/guides/claude-code-jira)

Atualizado em 2026-12-23. Executamos a verificação de conexão com o ConnectOnion 1.9.9a5. Os outros comandos foram verificados no texto de ajuda da 1.9.8 e da 1.9.9a5.
