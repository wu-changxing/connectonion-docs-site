---
title: "Enviar e-mail do Outlook pela CLI | ConnectOnion"
description: "Faça login com co auth microsoft e depois envie, crie rascunhos, agende ou responda com o co outlook. Um agente de IA usa os mesmos comandos. Comece com --draft se quiser enviar você mesmo."
heading: "Como enviar e-mail do Outlook pela CLI ou com um agente de IA"
lead: "Faça login com co auth microsoft e depois envie, crie rascunhos, agende ou responda com o co outlook. Um agente de IA usa os mesmos comandos. Comece com --draft se quiser enviar você mesmo."
source: "5575ffe9d4b5"
anchors: ["install-co-and-sign-in","send-a-message","save-a-draft-instead","schedule-or-cancel","reply-in-the-thread","let-an-agent-draft-and-keep-send-behind-approval","faq","how-do-i-send-outlook-email-from-the-terminal","can-an-ai-agent-send-the-mail","how-do-i-send-a-saved-draft","does-a-personal-outlookcom-account-work","related"]
---

Execute `co auth microsoft` e depois `co outlook send` com o destinatário, o assunto e o corpo. Acrescente `--draft` para salvar a mensagem nos Rascunhos do Outlook sem enviá-la. `--at` agenda um envio. `co outlook reply` responde na mesma conversa. Um agente de IA que consiga executar um comando no terminal usa esses mesmos comandos. Sem `--draft`, `co outlook send` envia em seu nome.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e faça login

`--core` pede apenas e-mail, agenda, contatos e pessoas. O login completo também pede OneNote, OneDrive, Teams e To Do. Enviar um rascunho ou uma mensagem agendada exige o escopo Mail.ReadWrite de `co auth microsoft`.

```bash
pip install connectonion
co init
co auth microsoft --core
```

## 2. Envie uma mensagem

Os três argumentos são obrigatórios: destinatário, assunto e corpo. `--cc` e `--bcc` aceitam endereços separados por vírgula. `--attach` pode ser repetido. O limite de envio do Graph é de cerca de 3 MB somando os anexos.

```bash
co outlook send bob@example.com "Subject line" "Body text"
co outlook send bob@example.com "Report" "See attached." --attach report.pdf
```

## 3. Salve um rascunho em vez de enviar

`--draft` coloca a mensagem nos Rascunhos do Outlook e imprime um link. Esse comando nunca a envia. `--draft` com `--at` é recusado. Liste os rascunhos e depois envie ou exclua pelo número que aparece em `co outlook drafts`.

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook drafts
co outlook send-draft 1
co outlook delete-draft 2
```

## 4. Agende ou cancele

`--at` aceita `+30m`, `+2h` ou um horário ISO em UTC. A mensagem aguarda entre os envios agendados até que você a cancele ou o Exchange a envie.

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook scheduled
co outlook cancel 1
```

## 5. Responda na conversa

Um número de linha precisa do ID de listagem de `inbox` ou `search`. `--all` responde a todos os endereços dos campos To e Cc originais. `reply --draft` mantém a resposta sem enviar.

```bash
co outlook inbox
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
```

## 6. Deixe o agente rascunhar e exija aprovação para enviar

Peça ao agente que use `--draft` e mostre o comando a você. Um corpo longo pode ser passado como `-`, para que o comando leia o stdin: `co outlook send alice@example.com "Weekly update" - < body.txt`.

## Perguntas frequentes

### Como envio um e-mail do Outlook pelo terminal?

Depois de `co auth microsoft`, execute `co outlook send` com o destinatário, o assunto e o corpo. O envio é imediato, a menos que você acrescente `--draft` ou `--at`.

### Um agente de IA pode enviar o e-mail?

Sim, se ele conseguir executar `co outlook send`. O e-mail sai pela conta em que o login foi feito. Prefira `--draft` até ter conferido o texto.

### Como envio um rascunho salvo?

`co outlook drafts` lista os rascunhos não enviados. `co outlook send-draft 1` envia o rascunho 1 como ele está agora no Outlook. Acrescente `--at +2h` para agendar esse rascunho.

### Funciona com uma conta pessoal do Outlook.com?

Sim, para e-mail. As reuniões do Teams são a exceção e exigem uma conta corporativa ou de estudante. Veja o [guia do Outlook](/guides/claude-code-outlook).

## Veja também

- [Conectar o Claude Code ou o Codex ao Outlook](/guides/claude-code-outlook)
- [Referência do co outlook](/cli/outlook)
- [Conectar um agente de IA ao Gmail e ao Outlook](/guides/ai-agent-gmail)
- [Versão em chinês: 命令行发送 Outlook 邮件](/zh/guides/send-outlook-email-cli)

Atualizado em 2026-12-23. Os comandos foram verificados em public/cli/outlook.md e no guia do Outlook neste site. Não enviamos uma mensagem real para esta página.
