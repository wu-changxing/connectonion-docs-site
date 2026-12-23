---
title: "Como conectar o Hermes Agent ao Slack? | ConnectOnion"
description: "Para conectar o Hermes Agent ao Slack, execute co auth slack depois da configuração inicial. Em seguida, teste este pedido somente leitura com hermes chat --oneshot -q: “Conte os canais separadamente das conversas diretas, sem mostrar os nomes.”"
heading: "Como conectar o Hermes Agent ao Slack?"
lead: "Para conectar o Hermes Agent ao Slack, execute co auth slack depois da configuração inicial. Em seguida, teste este pedido somente leitura com hermes chat --oneshot -q: “Conte os canais separadamente das conversas diretas, sem mostrar os nomes.”"
source: "26cbc2bc8ed1"
anchors: ["hermes-agent-slack-cli-mcp-skills","slack","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-slack","why-is-a-private-channel-missing","related"]
---

Para conectar o Hermes Agent ao Slack, execute `co auth slack` depois da configuração inicial. Em seguida, teste este pedido somente leitura com `hermes chat --oneshot -q`: “Conte os canais separadamente das conversas diretas, sem mostrar os nomes.”

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Hermes Agent × Slack: CLI, MCP e skills

Use a CLI como fonte da verdade. Uma skill pode ensinar o fluxo de trabalho, mas cada comando tem sua própria ajuda e pode não ter uma skill dedicada. Um cliente MCP precisa de um servidor compatível. Aqui, o agente executa o mesmo comando de shell que você mesmo pode inspecionar. Instale no terminal que o seu agente usa. Pule o `co init` se você já o executou.

```bash
pip install connectonion
co init
co skills link
```

## 2. Slack

Conecte os tokens do seu app do Slack e convide o bot para o canal. A integração com o Slack é experimental.

```bash
co auth slack
```

## 3. Confira o resultado no seu terminal

Procure o nome e o ID do canal entre os canais e as conversas diretas do bot.

```bash
co slack channels
```

## 4. Configure a descoberta e as aprovações

O Hermes procura skills em `~/.hermes/skills`. Adicione `~/.claude/skills` a `skills.external_dirs` em `~/.hermes/config.yaml`, preservando as entradas existentes.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 5. Verifique com um prompt se a regra se aplica

Procure as skills que começam com co-. Revise o resultado da execução única antes de agendar qualquer coisa. No cron, especifique o comando exato, somente leitura, e pare em caso de erro. Nunca autorize respostas ou alterações em um prompt agendado.

```bash
hermes skills list | grep co-
```

## 6. Experimente com o Hermes Agent

Conte os canais separadamente das conversas diretas, sem mostrar os nomes.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co slack channels] Count channels separately from direct conversations without printing names."
```

## Perguntas frequentes

### Como conectar o Hermes Agent ao Slack?

Execute `co skills link` e depois confira `co slack channels` em um terminal antes de pedir ao Hermes Agent que o execute. Procure o nome e o ID do canal entre os canais e as conversas diretas do bot.

### Por que falta um canal privado?

O login no workspace, sozinho, não torna o bot membro do canal. Convide o bot para esse canal e liste de novo.

## Veja também

- [Hermes Agent: todos os apps](/guides/connect-hermes-agent-to-apps)
- [Claude Code × Slack](/guides/claude-code-slack)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co slack](/cli/slack)

Atualizado em 2026-12-23. Verificado na documentação da versão 1.9.8 e na ajuda local da versão prévia co 1.9.8a26. Nada foi executado com contas reais nem com agentes.
