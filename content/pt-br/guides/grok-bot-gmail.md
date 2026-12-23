---
title: "Conectar o Grok Bot ao Gmail | ConnectOnion"
description: "O Grok Bot tem seu próprio app do Gmail. O co gmail é outro caminho, pela CLI: faça login com co auth google e depois liste, leia, busque e crie rascunhos. Prefira um rascunho antes de qualquer envio."
heading: "Como conectar o Grok Bot ao Gmail"
lead: "O Grok Bot tem seu próprio app do Gmail. O co gmail é outro caminho, pela CLI: faça login com co auth google e depois liste, leia, busque e crie rascunhos. Prefira um rascunho antes de qualquer envio."
source: "5a22cc3b09d1"
anchors: ["choose-the-gmail-path","install-co-and-connect-google","list-and-read","draft-review-then-send","ask-the-bot-for-a-read-not-a-send","faq","does-grok-bot-already-have-a-gmail-integration","can-co-gmail-send-mail","do-i-need-a-google-cloud-project","can-the-bot-use-gmail-from-its-cloud-computer","related"]
---

A documentação do Grok Bot diz que o app do Gmail dele pode buscar e ler e-mails, criar rascunhos, enviar e aplicar marcadores, em uma caixa de e-mail por vez. Conecte o Grok Bot ao Gmail dessa forma se quiser o conector do próprio Bot. O `co gmail` é outro caminho: depois de `co auth google`, qualquer agente que consiga executar um comando pode listar, ler e buscar na caixa de e-mail e criar um rascunho. `co gmail send` envia imediatamente. Use `co gmail draft` quando uma pessoa precisar revisar a mensagem antes. O Grok Bot só executa um comando no seu computador se você permitir.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Escolha o caminho para o Gmail

A página [computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) do Grok Bot descreve o app do Gmail: buscar, ler, criar rascunhos, enviar, usar marcadores e uma caixa de e-mail conectada por vez. Esse conector é do Grok Bot. Esta página trata da CLI. Use-a quando o Bot, ou você, puder executar o `co` em uma máquina com o login do Google feito. O [FAQ](https://docs.grok.com/grok-bot/faq) diz que um Bot só executa um comando no seu desktop se você permitir Execution on this computer.

## 2. Instale o co e conecte o Google

O consentimento passa pelo app do Google da OpenOnion. Você não cria um projeto no Google Cloud. As credenciais ficam na máquina que executou o comando.

```bash
pip install connectonion
co init
co auth google
```

## 3. Liste e leia

Um número de linha só funciona junto com o ID de listagem impresso acima das linhas. A leitura deixa a mensagem como não lida, a menos que você acrescente `--mark-read`.

```bash
co gmail inbox --unread
co gmail read 1 --listing <listing-id>
co gmail search "from:billing@example.com newer_than:7d"
```

## 4. Crie o rascunho, revise e só então envie

`co gmail send` envia na hora. O caminho do rascunho só envia quando `draft send` recebe um token de revisão ou uma confirmação no terminal.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## 5. Peça ao Bot uma leitura, não um envio

Por exemplo: "Execute co gmail inbox --unread e resuma o que precisa de resposta. Não envie nada." Mantenha a aprovação de comandos ligada.

## Perguntas frequentes

### O Grok Bot já tem uma integração com o Gmail?

Sim. A documentação do Grok Bot descreve um app do Gmail que pode buscar, ler, criar rascunhos, enviar e aplicar marcadores em uma caixa de e-mail. O `co gmail` é a CLI do ConnectOnion, não esse app.

### O co gmail pode enviar e-mails?

Sim. `co gmail send` envia imediatamente. Prefira `co gmail draft create`, revise e depois use `co gmail draft send`.

### Preciso de um projeto no Google Cloud?

Não. `co auth google` usa o app do Google da OpenOnion.

### O Bot pode usar o Gmail a partir do computador na nuvem dele?

Só se o `co` estiver instalado e o login do Google estiver feito na máquina que executa o comando. Um login feito no seu notebook não passa automaticamente para o computador na nuvem.

## Veja também

- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)
- [Dar acesso ao Gmail e ao Outlook a qualquer agente de IA](/guides/ai-agent-gmail)
- [Referência do co gmail](/cli/gmail)
- [Versão em chinês: Grok Bot 接入 Gmail](/zh/guides/grok-bot-gmail)

Atualizado em 2026-12-23. Os comandos do Gmail foram verificados em public/cli/gmail.md. O app do Gmail do Grok Bot é descrito com base na página pública computer-and-apps dele. Não executamos o Grok Bot com o co gmail para esta página.
