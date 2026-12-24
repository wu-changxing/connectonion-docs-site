---
title: "Conectar o Codex aos seus apps pela CLI | ConnectOnion"
description: "O Codex pode usar Gmail, Slack, Notion e YouTube pelo comando co, mas a sandbox dele bloqueia a rede. Uma regra restrita resolve. Passos testados."
heading: "Como conectar o Codex ao Gmail, Slack, Notion e outros apps"
lead: "O Codex pode usar Gmail, Slack, Notion e YouTube pelo comando co, mas a sandbox dele bloqueia a rede. Uma regra restrita resolve. Passos testados."
source: "fa75bff5cd27"
anchors: ["install-co-and-link-its-skills","recognise-the-sandbox-error","allow-the-commands-you-trust","check-a-rule-before-you-rely-on-it","ask-codex","faq","why-does-co-work-in-my-terminal-but-fail-in-codex","should-i-turn-the-sandbox-off-instead","can-chatgpt-in-a-browser-use-this","can-co-use-the-connectors-i-added-in-codex","related"]
---

Instale o ConnectOnion e execute `co skills link`, que também vincula as skills em `~/.codex/skills`. O passo que as pessoas esquecem é a sandbox: no nosso teste com uma configuração limpa do Codex, o `co` falhou com um erro de rede até adicionarmos uma regra. Adicione uma `prefix_rule` para os comandos `co` em que você confia, e o Codex os executa fora da sandbox, enquanto todo o resto continua dentro dela.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e vincule as skills

Conecte também o app que você quer, por exemplo com `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Reconheça o erro da sandbox

Sem uma regra, um comando que precisa da internet falha dentro do Codex mesmo que funcione no seu próprio terminal. Vimos "YouTube request failed" no `co youtube` e "could not connect" no `co search`. Fazer login de novo não resolve.

## 3. Permita os comandos em que você confia

Crie `~/.codex/rules/default.rules`. Cada regra corresponde ao início de um comando, então a primeira cobre apenas o `co youtube`. Reinicie o Codex depois. As regras são um [recurso experimental do Codex](https://developers.openai.com/codex/rules).

```python
prefix_rule(pattern=["co", "youtube"], decision="allow")
prefix_rule(pattern=["co", "gmail", "inbox"], decision="allow")
prefix_rule(pattern=["co", "gmail", "read"], decision="allow")
prefix_rule(pattern=["co", "gmail", "send"], decision="prompt")
```

## 4. Teste uma regra antes de confiar nela

Isto imprime a decisão e a regra que se aplicou, sem executar o comando.

```bash
codex execpolicy check --rules ~/.codex/rules/default.rules -- co youtube channel @YouTube
```

## 5. Peça ao Codex

`codex exec` executa um pedido e termina, o que combina com scripts e tarefas agendadas.

```bash
codex exec "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![codex exec executa o co e responde que o canal do YouTube tem 46,9 milhões de inscritos](/guides-img/codex.png)

## Perguntas frequentes

### Por que o co funciona no meu terminal, mas falha no Codex?

O Codex executa comandos em uma sandbox que pode bloquear o acesso à rede. Uma `prefix_rule` com `decision="allow"` executa fora dela o comando correspondente.

### Devo desligar a sandbox em vez disso?

Não. Isso remove a proteção de todos os comandos. Uma regra restrita muda apenas o comando que você indicar.

### O ChatGPT no navegador pode usar isto?

Não. Ele não consegue executar um programa no seu computador. O Codex consegue.

### O co pode usar os conectores que adicionei no Codex?

Sim. O [`co mcp`](/guides/codex-mcp-from-terminal) os chama de qualquer terminal.

## Veja também

- [Conectar o Codex ao WeChat](/guides/codex-wechat)
- [Conectar o Codex ao Feishu](/guides/codex-feishu)
- [Conectar o Codex ao Gmail](/guides/codex-gmail)
- [Usar seus servidores MCP do Codex pelo terminal](/guides/codex-mcp-from-terminal)
- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)
- [Conectar o Claude Code aos seus apps](/guides/connect-claude-code-to-apps)

Atualizado em 2026-12-22. As capturas de tela são do ConnectOnion 1.9.9a5 em um Mac. Os comandos foram verificados na ajuda da versão estável 1.9.8. O teste da sandbox usou o codex-cli 0.179.0.
