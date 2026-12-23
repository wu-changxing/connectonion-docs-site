---
title: "Conectar o Hermes Agent aos seus apps pela CLI | ConnectOnion"
description: "Aponte o Hermes Agent para as skills do co com uma única configuração, e ele pode usar Gmail, Slack, Notion e mais pelo shell. Inclui o que você precisa saber antes de executar tarefas cron."
heading: "Como conectar o Hermes Agent ao Gmail, Slack, Notion e outros apps"
lead: "Aponte o Hermes Agent para as skills do co com uma única configuração, e ele pode usar Gmail, Slack, Notion e mais pelo shell. Inclui o que você precisa saber antes de executar tarefas cron."
source: "b292777e4ad8"
anchors: ["install-co-and-link-its-skills","tell-hermes-where-the-skills-are","check-that-they-appear","ask-for-something","keep-scheduled-jobs-careful","faq","can-hermes-change-the-co-skills","hermes-already-connects-to-whatsapp-and-slack-why-use-co","which-model-does-it-need","related"]
---

O Hermes Agent guarda as skills em `~/.hermes/skills` e não olha a pasta do Claude Code. Instale o ConnectOnion, execute `co skills link` e adicione `~/.claude/skills` a `skills.external_dirs` em `~/.hermes/config.yaml`. O Hermes passa então a listar as skills do `co` e pode executar o `co` nos seus apps pela ferramenta de terminal dele.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e vincule as skills

Conecte também um app, por exemplo com `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Diga ao Hermes onde estão as skills

Adicione isto a `~/.hermes/config.yaml`. Se o arquivo já tiver uma seção `skills:`, acrescente a ela apenas as duas últimas linhas.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 3. Verifique se elas aparecem

A coluna de origem diz `external` para as skills que o Hermes lê de outra pasta.

```bash
hermes skills list | grep co-
```

![hermes skills list mostra dezesseis skills do co com origem external e status enabled](/guides-img/hermes.png)

## 4. Peça algo

Em um terminal, `-q` abre um chat com a sua pergunta. Acrescente `--oneshot` para responder e terminar.

```bash
hermes chat --oneshot -q "Use co to list my unread Gmail and tell me what needs a reply."
```

## 5. Tenha cuidado com tarefas agendadas

O Hermes pode executar tarefas em horários programados. Por padrão, ele recusa comandos que considera perigosos quando não há ninguém para aprová-los. Essa verificação procura comandos de shell arriscados, então não conte com ela para impedir um e-mail. Dê a uma tarefa agendada instruções de somente leitura.

## Perguntas frequentes

### O Hermes pode alterar as skills do co?

Sim. A documentação dele diz que uma pasta externa não é protegida contra gravação. Se ele editar alguma, execute `co skills link` de novo ou reinstale o ConnectOnion para recuperar a original.

### O Hermes já se conecta ao WhatsApp e ao Slack. Por que usar o co?

As mensagens do próprio Hermes permitem que você converse com ele por esses apps. O `co` permite que o Hermes trabalhe com as suas contas: buscar no seu e-mail, ler um arquivo do Drive ou consultar sua agenda.

### De qual modelo ele precisa?

Qualquer modelo que você tenha configurado no Hermes e que consiga usar a ferramenta de terminal dele.

## Veja também

- [DeepSeek Harness com Telegram e GitHub](/guides/deepseek-harness-integrations)
- [Conectar o Hermes Agent ao WeChat](/guides/hermes-agent-wechat)
- [Conectar o Hermes Agent ao Feishu](/guides/hermes-agent-feishu)
- [Conectar o Hermes Agent ao Gmail](/guides/hermes-agent-gmail)
- [Conectar o OpenCode aos seus apps](/guides/connect-opencode-to-apps)
- [Todos os guias de apps](/guides)
- [O que é um kit de CLI para agentes?](/guides/what-is-an-agent-cli-harness)

Atualizado em 2026-12-22. A descoberta das skills foi verificada com o Hermes Agent 0.23.4. Ainda não registramos uma execução completa com modelo no Hermes.
