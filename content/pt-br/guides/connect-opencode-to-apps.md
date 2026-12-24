---
title: "Conectar o OpenCode aos seus apps pela CLI | ConnectOnion"
description: "O OpenCode encontra sozinho as skills do co, então pode usar Gmail, Slack, Notion e YouTube sem plugin nem servidor MCP. Testado com um modelo gratuito."
heading: "Como conectar o OpenCode ao Gmail, Slack, Notion e outros apps"
lead: "O OpenCode encontra sozinho as skills do co, então pode usar Gmail, Slack, Notion e YouTube sem plugin nem servidor MCP. Testado com um modelo gratuito."
source: "08d30a0280c9"
anchors: ["install-co-and-link-its-skills","connect-an-app","check-that-opencode-sees-the-skills","ask-for-something","decide-what-it-may-run","faq","do-i-need-claude-code-installed","opencode-does-not-find-the-skills-what-should-i-check","can-a-free-model-do-this","which-apps-work","related"]
---

Instale o ConnectOnion e execute `co skills link`. O OpenCode também lê `~/.claude/skills`, a pasta que esse comando preenche, então encontra as skills sem nenhuma configuração no OpenCode. No nosso teste, o OpenCode listou as skills do `co` e executou o `co youtube` com um dos seus modelos gratuitos. Você não precisa de plugin nem de servidor MCP.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e vincule as skills

O vínculo vai para as pastas do Claude Code e do Codex. O OpenCode lê a do Claude Code, quer você use o Claude Code ou não.

```bash
pip install connectonion
co init
co skills link
```

## 2. Conecte um app

Por exemplo, um único login do Google para Gmail, Calendar, Drive e YouTube.

```bash
co auth google
```

## 3. Verifique se o OpenCode vê as skills

Devem aparecer nomes como co-google, co-slack e co-notion.

```bash
opencode run "List the names of the available skills that start with co-. Names only."
```

## 4. Peça algo

`opencode run` responde a um pedido e termina. Escolha um modelo com `-m`; `opencode models` lista os seus.

```bash
opencode run -m opencode/deepseek-v4.1-flash-free "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![opencode run usa o co youtube e responde que o canal tem 46.900.000 inscritos](/guides-img/opencode.png)

## 5. Decida o que ele pode executar

Defina as permissões de shell em `opencode.json` para que enviar e excluir sempre peçam confirmação. Os nomes das configurações mudaram entre as versões 1 e 2 do OpenCode, então copie o formato da sua versão na [documentação de permissões do OpenCode](https://opencode.ai/docs/permissions).

## Perguntas frequentes

### Preciso ter o Claude Code instalado?

Não. Só a pasta `~/.claude/skills` importa, e `co skills link` a preenche.

### O OpenCode não encontra as skills. O que devo verificar?

Execute `co skills link` de novo e procure pastas que começam com `co-` em `~/.claude/skills`. Depois, inicie uma nova sessão do OpenCode.

### Um modelo gratuito dá conta disso?

Ele deu conta do nosso teste de uma etapa. Experimente na sua própria tarefa antes de deixá-lo enviar qualquer coisa.

### Quais apps funcionam?

Todos os apps dos [guias](/guides), porque o OpenCode executa os mesmos comandos `co`.

## Veja também

- [Conectar o OpenCode ao WeChat](/guides/opencode-wechat)
- [Conectar o OpenCode ao Feishu](/guides/opencode-feishu)
- [Conectar o OpenCode ao Gmail](/guides/opencode-gmail)
- [Conectar o Codex aos seus apps](/guides/connect-codex-to-apps)
- [DeepSeek Harness com Telegram e GitHub](/guides/deepseek-harness-integrations)
- [Conectar o Hermes Agent aos seus apps](/guides/connect-hermes-agent-to-apps)
- [Todos os guias de apps](/guides)

Atualizado em 2026-12-22. As capturas de tela são do ConnectOnion 1.9.9a5 em um Mac. Os comandos foram verificados na ajuda da versão estável 1.9.8. Testado com o OpenCode 1.19.6.
