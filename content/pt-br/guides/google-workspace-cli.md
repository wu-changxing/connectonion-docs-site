---
title: "Google Workspace CLI com um login para Gmail, Drive, Agenda e Planilhas | ConnectOnion"
description: "Execute co auth google uma vez para Gmail, Drive, Agenda e Planilhas. Compare a configuração com gws e gwscli antes de dar acesso a um agente."
heading: "Google Workspace CLI com um login para Gmail, Drive, Agenda e Planilhas"
lead: "Execute co auth google uma vez para Gmail, Drive, Agenda e Planilhas. Compare a configuração com gws e gwscli antes de dar acesso a um agente."
source: "d5f130e6af8f"
anchors: ["sign-in-once","commands-by-app","how-setup-compares-with-gws-and-gwscli","which-google-workspace-cli-is-best-for-you","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

No ConnectOnion, execute `co auth google` e autorize o acesso no navegador. O Sheets usa o mesmo login do `co gdrive`.

## 1. Faça login uma vez

Execute os comandos no terminal do agente e autorize o acesso no navegador. As permissões padrão abrangem Gmail, Agenda, Drive e YouTube. O Planilhas usa o login do Drive e exige a prévia 1.9.9.

```bash
pip install --pre connectonion
co auth google
```

## 2. Comandos por aplicativo

| Aplicativo | Exemplo | Guia para agentes |
|---|---|---|
| [Gmail](/cli/gmail) | `co gmail` | [Claude Code × Gmail](/guides/claude-code-gmail) |
| [Google Drive](/cli/gdrive) | `co gdrive` | [Claude Code × Google Drive](/guides/claude-code-google-drive) |
| [Google Calendar](/cli/gcalendar) | `co gcalendar` | [Claude Code × Google Calendar](/guides/claude-code-google-calendar) |
| [Google Sheets](/cli/gsheet) | `co gsheet list` | [Claude Code × Google Sheets](/guides/claude-code-google-sheets) |

## 3. Configuração do gws e do gwscli

A ferramenta comunitária `gws` precisa de um projeto do Google Cloud para OAuth. O comando `gws auth setup` exige a CLI gcloud. Na configuração manual, defina a tela de consentimento e o cliente OAuth, obtenha `client_secret.json` e adicione a si mesmo como usuário de teste.

A ferramenta oficial `gwscli` exige um projeto do Google Cloud e os serviços de projeto necessários para cada aplicativo.

## 4. Qual é a melhor CLI do Google Workspace para você?

Se procura uma alternativa ao gws, confira quem pode criar um projeto do Cloud e quais são as etapas de configuração. O agente pode usar o terminal? Você consegue revisar a linha antes da gravação?

## Perguntas frequentes

### Preciso entrar de novo no Planilhas?

No ConnectOnion, execute `co auth google` e autorize o acesso no navegador. O Sheets usa o mesmo login do `co gdrive`.

### Quais comandos alteram a planilha?

`append` e `update` gravam imediatamente, sem prévia. Confira de novo o pedido e o valor de `_row` antes de aprovar.

## Veja também

- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
