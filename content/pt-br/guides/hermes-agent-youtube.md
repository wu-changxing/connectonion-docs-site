---
title: "Como conectar o Hermes Agent ao YouTube? | ConnectOnion"
description: "Para conectar o Hermes Agent ao YouTube, execute co auth google depois da configuração inicial. Em seguida, teste este pedido somente leitura com hermes chat --oneshot -q: “Escolha um envio recente para um resumo e cite o título dele.”"
heading: "Como conectar o Hermes Agent ao YouTube?"
lead: "Para conectar o Hermes Agent ao YouTube, execute co auth google depois da configuração inicial. Em seguida, teste este pedido somente leitura com hermes chat --oneshot -q: “Escolha um envio recente para um resumo e cite o título dele.”"
source: "1723b83e4d53"
anchors: ["hermes-agent-youtube-cli-mcp-skills","youtube","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-youtube","does-a-dry-run-publish-the-video","related"]
---

Para conectar o Hermes Agent ao YouTube, execute `co auth google` depois da configuração inicial. Em seguida, teste este pedido somente leitura com `hermes chat --oneshot -q`: “Escolha um envio recente para um resumo e cite o título dele.”

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Hermes Agent × YouTube: CLI, MCP e skills

Use a CLI como fonte da verdade. Uma skill pode ensinar o fluxo de trabalho, mas cada comando tem sua própria ajuda e pode não ter uma skill dedicada. Um cliente MCP precisa de um servidor compatível. Aqui, o agente executa o mesmo comando de shell que você mesmo pode inspecionar. Instale no terminal que o seu agente usa. Pule o `co init` se você já o executou.

```bash
pip install connectonion
co init
co skills link
```

## 2. YouTube

Faça login com o Google. Teste no canal público @YouTube antes de escolher o seu próprio canal como destino dos envios.

```bash
co auth google
```

## 3. Confira o resultado no seu terminal

Deve aparecer uma lista numerada de envios recentes. Para um arquivo seu, substitua CHANNEL_ID em `co youtube put clip.mp4 --title "Demo" --channel CHANNEL_ID --dry-run` para ver a prévia do plano e o código de confirmação.

```bash
co youtube list @YouTube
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

Escolha um envio recente para um resumo e cite o título dele.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co youtube list @YouTube] Choose one recent upload for a digest and quote its title."
```

## Perguntas frequentes

### Como conectar o Hermes Agent ao YouTube?

Execute `co skills link` e depois confira `co youtube list @YouTube` em um terminal antes de pedir ao Hermes Agent que o execute. Deve aparecer uma lista numerada de envios recentes. Para um arquivo seu, substitua CHANNEL_ID em `co youtube put clip.mp4 --title "Demo" --channel CHANNEL_ID --dry-run` para ver a prévia do plano e o código de confirmação.

### Uma simulação (dry run) publica o vídeo?

O envio exige o código da prévia com `--confirm`. Por padrão, novos envios são privados. Revise antes o canal e a visibilidade.

## Veja também

- [Hermes Agent: todos os apps](/guides/connect-hermes-agent-to-apps)
- [Claude Code × YouTube](/guides/claude-code-youtube)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co youtube](/cli/youtube)

Atualizado em 2026-12-23. Verificado na documentação da versão 1.9.8 e na ajuda local da versão prévia co 1.9.8a26. Nada foi executado com contas reais nem com agentes.
