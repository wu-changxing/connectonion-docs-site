---
title: "Conectar o Claude Code aos seus apps pela CLI | ConnectOnion"
description: "Dê ao Claude Code uma só linha de comando para Gmail, Slack, Notion, YouTube e mais. Instale o co, vincule as skills e permita apenas os comandos em que você confia."
heading: "Como conectar o Claude Code ao Gmail, Slack, Notion e outros apps"
lead: "Dê ao Claude Code uma só linha de comando para Gmail, Slack, Notion, YouTube e mais. Instale o co, vincule as skills e permita apenas os comandos em que você confia."
source: "709505c05595"
anchors: ["install-co-and-link-its-skills","connect-an-app","ask-in-plain-words","allow-reading-keep-approval-for-sending","run-it-without-a-person","faq","do-i-need-an-mcp-server","can-claude-code-send-email-without-asking-me","does-this-use-my-claude-subscription","does-it-work-in-the-claude-app-or-on-claudeai","related"]
---

Instale o ConnectOnion, execute `co skills link`, e o Claude Code já pode usar seus apps pela ferramenta Bash normal dele. Não há servidor MCP para adicionar. Conecte cada app uma vez, por exemplo com `co auth google`. O Claude Code pede permissão antes de executar um comando; para execuções sem supervisão, permita apenas os comandos exatos de que você precisa com `--allowedTools`.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e vincule as skills

`co skills link` coloca as skills do ConnectOnion em `~/.claude/skills`. Elas dizem ao Claude Code qual comando `co` usar em cada tarefa.

```bash
pip install connectonion
co init
co skills link
```

## 2. Conecte um app

Um único login do Google vale para Gmail, Calendar, Drive e YouTube. Veja [todos os guias de apps](/guides) para os demais.

```bash
co auth google
```

## 3. Peça em linguagem comum

Abra o Claude Code e peça um resultado, não um comando: "Use o co para listar meus e-mails não lidos no Gmail e me diga o que precisa de resposta." O Claude Code mostra cada comando e espera a sua aprovação.

## 4. Libere a leitura, mantenha a aprovação para envios

Adicione a `.claude/settings.json` regras para os comandos que apenas leem. Todo o resto, como enviar e-mails, continua pedindo permissão.

```json
{
  "permissions": {
    "allow": ["Bash(co gmail inbox *)", "Bash(co gmail read *)", "Bash(co gmail search *)"]
  }
}
```

## 5. Execute sem ninguém por perto

Com `claude -p` não há ninguém para aprovar, então um comando não permitido é recusado. Permita aquele de que ele precisa.

```bash
claude -p "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence." --allowedTools "Bash(co youtube *)"
```

![O Claude Code no modo print executa co youtube e responde que o canal tem cerca de 46,9 milhões de inscritos](/guides-img/claude-code.png)

## Perguntas frequentes

### Preciso de um servidor MCP?

Não. O Claude Code já tem um shell, e o `co` é um programa que ele pode executar. Seus servidores MCP existentes podem continuar; veja [CLI vs MCP](/guides/cli-vs-mcp).

### O Claude Code pode enviar e-mails sem me perguntar?

Só se você permitir. Uma regra como `Bash(co gmail *)` cobre tanto o envio quanto a leitura, então liste os comandos de leitura um a um.

### Isto usa minha assinatura do Claude?

O Claude Code usa a sua própria conta do Claude, como sempre. A maioria dos comandos `co` chama o app diretamente e não usa modelo.

### Funciona no app do Claude ou no claude.ai?

Não. É preciso um agente que possa executar comandos no seu computador.

## Veja também

- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)
- [Conectar o Claude Code ou o Codex ao Slack sem servidor MCP](/guides/claude-code-slack)
- [Conectar o Codex aos seus apps](/guides/connect-codex-to-apps)

Atualizado em 2026-12-22. As capturas de tela são do ConnectOnion 1.9.9a5 em um Mac. Os comandos foram verificados na ajuda da versão estável 1.9.8.
