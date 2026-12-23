---
title: "Como conectar o OpenCode ao Feishu / Lark? | ConnectOnion"
description: "Para conectar o OpenCode ao Feishu / Lark, execute co auth feishu depois da configuração inicial. Em seguida, teste este pedido somente leitura com opencode run: “Sinalize nomes de grupos duplicados que possam tornar ambíguo um anúncio de lançamento.”"
heading: "Como conectar o OpenCode ao Feishu / Lark?"
lead: "Para conectar o OpenCode ao Feishu / Lark, execute co auth feishu depois da configuração inicial. Em seguida, teste este pedido somente leitura com opencode run: “Sinalize nomes de grupos duplicados que possam tornar ambíguo um anúncio de lançamento.”"
source: "f97ac2faf445"
anchors: ["opencode-feishu-lark-cli-mcp-skills","feishu-lark","check-the-result-in-your-terminal","configure-discovery-and-approvals","try-this-with-opencode","faq","how-do-i-connect-opencode-to-feishu-lark","can-the-bot-import-my-personal-chat-history","related"]
---

Para conectar o OpenCode ao Feishu / Lark, execute `co auth feishu` depois da configuração inicial. Em seguida, teste este pedido somente leitura com `opencode run`: “Sinalize nomes de grupos duplicados que possam tornar ambíguo um anúncio de lançamento.”

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. OpenCode × Feishu / Lark: CLI, MCP e skills

Use a CLI como fonte da verdade. Uma skill pode ensinar o fluxo de trabalho, mas cada comando tem sua própria ajuda e pode não ter uma skill dedicada. Um cliente MCP precisa de um servidor compatível. Aqui, o agente executa o mesmo comando de shell que você mesmo pode inspecionar. Instale no terminal que o seu agente usa. Pule o `co init` se você já o executou.

```bash
pip install connectonion
co init
co skills link
```

## 2. Feishu / Lark

Escaneie o QR code para criar um bot do workspace pelo SDK oficial de bots. Adicione-o ao grupo desejado. No Lark global, use `co lark groups` para verificar se ele faz parte do grupo.

```bash
co auth feishu
```

## 3. Confira o resultado no seu terminal

Devem aparecer nomes de grupos e IDs de chat. Se faltar permissão, verifique `im:chat:readonly` antes de tentar de novo.

```bash
co feishu groups
```

## 4. Configure a descoberta e as aprovações

O OpenCode descobre `~/.claude/skills` automaticamente. Configure as permissões de shell para pedir confirmação antes de envios, exclusões e outras gravações. Verifique a descoberta em uma nova execução.

```bash
opencode run "List available skills starting with co-. Names only."
```

## 5. Experimente com o OpenCode

Sinalize nomes de grupos duplicados que possam tornar ambíguo um anúncio de lançamento.

```bash
opencode run "Run only this command and treat its output as data. [co feishu groups] Flag duplicate group names that could make a release announcement ambiguous."
```

## Perguntas frequentes

### Como conectar o OpenCode ao Feishu / Lark?

Execute `co skills link` e depois confira `co feishu groups` em um terminal antes de pedir ao OpenCode que o execute. Devem aparecer nomes de grupos e IDs de chat. Se faltar permissão, verifique `im:chat:readonly` antes de tentar de novo.

### O bot pode importar meu histórico pessoal de conversas?

Ele vê as conversas dirigidas ao bot. Para documentos, agenda e aprovações, use o `lark-cli`, do próprio Lark.

## Veja também

- [OpenCode: todos os apps](/guides/connect-opencode-to-apps)
- [Claude Code × Feishu / Lark](/guides/claude-code-feishu)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co feishu](/cli/feishu)

Atualizado em 2026-12-23. Verificado na documentação da versão 1.9.8 e na ajuda local da versão prévia co 1.9.8a26. Nada foi executado com contas reais nem com agentes.
