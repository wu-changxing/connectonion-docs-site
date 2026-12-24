---
title: "Como conectar o Hermes Agent ao WeChat? | ConnectOnion"
description: "Para conectar o Hermes Agent ao WeChat, execute co wechat doctor depois da configuração inicial. Em seguida, teste este pedido somente leitura com hermes chat --oneshot -q: “Liste os pré-requisitos que faltam para um resumo das conversas, sem abrir nenhuma conversa.”"
heading: "Como conectar o Hermes Agent ao WeChat?"
lead: "Para conectar o Hermes Agent ao WeChat, execute co wechat doctor depois da configuração inicial. Em seguida, teste este pedido somente leitura com hermes chat --oneshot -q: “Liste os pré-requisitos que faltam para um resumo das conversas, sem abrir nenhuma conversa.”"
source: "d02f5b64c669"
anchors: ["hermes-agent-wechat-cli-mcp-skills","wechat","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-wechat","can-it-reply-to-a-friend","related"]
---

Para conectar o Hermes Agent ao WeChat, execute `co wechat doctor` depois da configuração inicial. Em seguida, teste este pedido somente leitura com `hermes chat --oneshot -q`: “Liste os pré-requisitos que faltam para um resumo das conversas, sem abrir nenhuma conversa.”

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Hermes Agent × WeChat: CLI, MCP e skills

Use a CLI como fonte da verdade. Uma skill pode ensinar o fluxo de trabalho, mas cada comando tem sua própria ajuda e pode não ter uma skill dedicada. Um cliente MCP precisa de um servidor compatível. Aqui, o agente executa o mesmo comando de shell que você mesmo pode inspecionar. Instale no terminal que o seu agente usa. Pule o `co init` se você já o executou.

```bash
pip install connectonion
co init
co skills link
```

## 2. WeChat

Use o seu próprio WeChat para Mac, com o login feito. Conceda ao terminal o Acesso Total ao Disco em Privacidade e Segurança. Se faltarem chaves, `co wechat key capture` fecha o WeChat e abre uma cópia reassinada sob um depurador. A Tencent não oferece suporte a isso. Considere o risco para a sua conta antes de continuar e mantenha as chaves em sigilo.

## 3. Confira o resultado no seu terminal

O diagnóstico informa a situação do macOS, do acesso à pasta e das chaves salvas. Quando tudo estiver pronto, `co wechat` lista as conversas. Use `co wechat read 1`, `co wechat search invoice` ou `co wechat contacts`.

```bash
co wechat doctor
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

Liste os pré-requisitos que faltam para um resumo das conversas, sem abrir nenhuma conversa.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co wechat doctor] List missing prerequisites for a chat digest without opening any chats."
```

## Perguntas frequentes

### Como conectar o Hermes Agent ao WeChat?

Execute `co skills link` e depois confira `co wechat doctor` em um terminal antes de pedir ao Hermes Agent que o execute. O diagnóstico informa a situação do macOS, do acesso à pasta e das chaves salvas. Quando tudo estiver pronto, `co wechat` lista as conversas. Use `co wechat read 1`, `co wechat search invoice` ou `co wechat contacts`.

### Ele pode responder a um amigo?

No macOS, o acesso ao histórico local é somente leitura. Enviar, responder e excluir não estão disponíveis.

## Veja também

- [Hermes Agent: todos os apps](/guides/connect-hermes-agent-to-apps)
- [Claude Code × WeChat](/guides/claude-code-wechat)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co wechat](/cli/wechat)
- [Mandar mensagens a um agente pelo WeChat](/guides/wechat-ai-agent)

Atualizado em 2026-12-23. Verificado na documentação da versão 1.9.8 e na ajuda local da versão prévia co 1.9.8a26. Nada foi executado com contas reais nem com agentes.
