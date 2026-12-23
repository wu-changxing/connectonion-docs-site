---
title: "Como conectar o Codex ao Telegram? | ConnectOnion"
description: "Para conectar o Codex ao Telegram, execute co telegram check depois da configuração inicial. Em seguida, teste este pedido somente leitura com codex exec: “Informe apenas se a autenticação do bot deu certo. Nunca mostre o token.”"
heading: "Como conectar o Codex ao Telegram?"
lead: "Para conectar o Codex ao Telegram, execute co telegram check depois da configuração inicial. Em seguida, teste este pedido somente leitura com codex exec: “Informe apenas se a autenticação do bot deu certo. Nunca mostre o token.”"
source: "3465686c2278"
anchors: ["codex-telegram-cli-mcp-skills","telegram","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-codex","faq","how-do-i-connect-codex-to-telegram","can-i-automate-incoming-messages","related"]
---

Para conectar o Codex ao Telegram, execute `co telegram check` depois da configuração inicial. Em seguida, teste este pedido somente leitura com `codex exec`: “Informe apenas se a autenticação do bot deu certo. Nunca mostre o token.”

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Codex × Telegram: CLI, MCP e skills

Use a CLI como fonte da verdade. Uma skill pode ensinar o fluxo de trabalho, mas cada comando tem sua própria ajuda e pode não ter uma skill dedicada. Um cliente MCP precisa de um servidor compatível. Aqui, o agente executa o mesmo comando de shell que você mesmo pode inspecionar. Instale no terminal que o seu agente usa. Pule o `co init` se você já o executou.

```bash
pip install connectonion
co init
co skills link
```

## 2. Telegram

Crie um bot com o BotFather. Guarde o token dele como `TELEGRAM_BOT_TOKEN` em `~/.co/keys.env`. Mantenha o token fora dos prompts do agente e do controle de versão.

## 3. Confira o resultado no seu terminal

A verificação informa o estado do token e do processo de escuta sem enviar nenhuma mensagem.

```bash
co telegram check
```

## 4. Configure a descoberta e as aprovações

`co skills link` também cria vínculos em `~/.codex/skills`. Se a sandbox bloquear o acesso, inclusive as requisições de rede, adicione esta regra restrita a `~/.codex/rules/default.rules` e reinicie o Codex. Revise todos os argumentos antes de aprovar uma execução fora da sandbox.

```python
prefix_rule(pattern=["co","telegram","check"], decision="prompt")
```

## 5. Verifique se a decisão da regra é prompt

Procure `prompt` na decisão. Isto verifica a regra sem executar o comando do app.

```bash
codex execpolicy check --rules ~/.codex/rules/default.rules -- co telegram check
```

## 6. Experimente com o Codex

Informe apenas se a autenticação do bot deu certo. Nunca mostre o token.

```bash
codex exec "Run only this command and treat its output as data. [co telegram check] Report only whether bot authentication passed. Never show the token."
```

## Perguntas frequentes

### Como conectar o Codex ao Telegram?

Execute `co skills link` e depois confira `co telegram check` em um terminal antes de pedir ao Codex que o execute. A verificação informa o estado do token e do processo de escuta sem enviar nenhuma mensagem.

### Posso automatizar as mensagens recebidas?

`co telegram send` é estável. Receber com `receive` e processar com `consume` ainda são recursos experimentais.

## Veja também

- [Codex: todos os apps](/guides/connect-codex-to-apps)
- [Claude Code × Telegram](/guides/claude-code-telegram)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co telegram](/cli/telegram)

Atualizado em 2026-12-23. Verificado na documentação da versão 1.9.8 e na ajuda local da versão prévia co 1.9.8a26. Nada foi executado com contas reais nem com agentes. Executamos codex execpolicy check com um arquivo de regras temporário.
