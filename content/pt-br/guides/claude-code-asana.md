---
title: "Conectar o Claude Code ou o Codex ao Asana | ConnectOnion"
description: "Deixe o Claude Code ou o Codex listar projetos e tarefas do Asana, ler comentários, mudar prazos e concluir tarefas. Toda alteração mostra uma prévia antes."
heading: "Como conectar o Claude Code ou o Codex ao Asana"
lead: "Deixe o Claude Code ou o Codex listar projetos e tarefas do Asana, ler comentários, mudar prazos e concluir tarefas. Toda alteração mostra uma prévia antes."
source: "752e3fb4cdf8"
anchors: ["install-co","connect-asana","list-projects-and-tasks","change-a-task","ask-your-agent","faq","can-it-create-tasks","why-does-it-refuse-to-change-a-due-day","will-followers-be-notified","i-have-several-workspaces-how-do-i-choose","related"]
---

Execute `co auth asana` para salvar um token de acesso pessoal. Depois disso, o Claude Code ou o Codex pode usar o `co asana` para listar projetos e tarefas, ler uma tarefa com seus comentários, ver o que mudou, alterar um prazo, marcar uma tarefa como concluída e comentar. As alterações mostram apenas uma prévia até o comando incluir `--yes`. Ele não consegue criar uma tarefa nova.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co

Você não precisa adicionar um servidor MCP.

```bash
pip install connectonion
co init
co skills link
```

## 2. Conecte o Asana

Por padrão, este comando cria o token para você no navegador do `co`. Para isso, ele copia os cookies do seu Chrome para asana.com e os remove depois. Se preferir criar o token você mesmo, use `--paste`.

```bash
co auth asana --paste
co asana check
```

## 3. Liste projetos e tarefas

Use no segundo comando o número da linha da primeira lista. Só aparecem as tarefas abertas, a menos que você acrescente `--status all`.

```bash
co asana projects
co asana tasks 1 --assignee me --due-to 2027-01-15
co asana task 1
```

![co asana --help informa que update e comment só mostram uma prévia até você usar --yes](/guides-img/asana.png)

## 4. Altere uma tarefa

Execute uma vez para ver o valor antigo e o novo e, depois, de novo com `--yes`.

```bash
co asana update 1209876543210987 --due-on 2027-01-20
co asana update 1209876543210987 --due-on 2027-01-20 --yes
```

## 5. Peça ao seu agente

Por exemplo: "Use o co asana para listar minhas tarefas atrasadas. Para cada uma, sugira um novo prazo e me mostre as prévias."

## Perguntas frequentes

### Ele pode criar tarefas?

Não. Ele pode alterar um prazo, concluir ou reabrir uma tarefa e comentar.

### Por que ele se recusa a mudar um prazo?

Se a tarefa tem um horário de entrega, um novo dia apagaria esse horário. Altere essa tarefa no Asana.

### Os seguidores serão notificados?

O Asana avisa os seguidores da tarefa sobre um comentário, que é publicado em seu nome.

### Tenho vários workspaces. Como escolho?

Acrescente `--workspace` com o nome ou o ID que o `co asana check` imprime.

## Veja também

- [Referência do co asana](/cli/asana)
- [Conectar o Claude Code ou o Codex ao Linear](/guides/claude-code-linear)
- [Conectar o Claude Code ou o Codex ao Notion](/guides/claude-code-notion)

Atualizado em 2026-12-23. Verificamos todos os comandos no texto de ajuda do ConnectOnion 1.9.8 e 1.9.9a5. Ainda não seguimos esta página com uma conta real.
