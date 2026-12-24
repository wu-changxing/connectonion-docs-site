---
title: "CLI do WeChat para Codex e Claude Code: leia chats no Mac"
description: "Leia e resuma seu próprio histórico de conversas do WeChat para Mac com o Claude Code, o Codex, o OpenCode ou o Hermes. Somente leitura, em um Mac: não envia, não responde e não funciona como bot do WeChat."
heading: "Como deixar o Claude Code ou o Codex ler suas conversas do WeChat no Mac"
lead: "Leia e resuma seu próprio histórico de conversas do WeChat para Mac com o Claude Code, o Codex, o OpenCode ou o Hermes. Somente leitura, em um Mac: não envia, não responde e não funciona como bot do WeChat."
source: "a181b58f3e34"
anchors: ["install-co","give-your-terminal-access","capture-the-database-keys","read-and-search-yourself-first","ask-your-agent","summarise-a-group-chat","faq","can-i-control-codex-or-claude-code-from-wechat-with-this","can-my-account-be-banned-for-this","does-it-work-on-windows-iphone-or-android","why-are-some-messages-missing","do-my-chats-go-to-openonion","do-i-need-a-wechat-mcp-server","is-there-a-skill-for-wechat","related"]
---

Em um Mac, o `co wechat` lê seu próprio histórico de conversas do WeChat a partir dos arquivos que o WeChat guarda no seu computador. O Claude Code, o Codex e outros agentes podem então buscar nele, ler uma conversa e resumi-la. O acesso é somente leitura: ele não envia mensagens, não responde automaticamente nem permite controlar o Claude Code pelo WeChat. A configuração exige Acesso Total ao Disco e uma captura de chaves, que executa uma cópia reassinada do WeChat, então leia esse passo antes de começar.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co

O WeChat para Mac precisa estar instalado e com o login feito.

```bash
pip install connectonion
co init
co skills link
```

![co wechat --help lista read, search e contacts e declara que nada é enviado](/guides-img/wechat.png)

## 2. Dê acesso ao seu terminal

O macOS protege a pasta do WeChat. Nos Ajustes do Sistema, abra Privacidade e Segurança, depois Acesso Total ao Disco, e ative o seu app de terminal. `doctor` diz o que ainda falta.

```bash
co wechat doctor
```

## 3. Capture as chaves dos bancos de dados

O WeChat criptografa cada banco de dados de conversas. Este comando pergunta antes, depois encerra o WeChat e abre uma cópia temporária reassinada sob o depurador da Apple. Você faz login nessa cópia com o celular, as chaves são salvas em `~/.co/wechat/keys.json` e a cópia é excluída. **A Tencent não oferece suporte a isso, e os termos dela podem não permitir.** Decida se aceita esse risco para a sua conta.

```bash
co wechat key capture
```

## 4. Leia e busque você mesmo primeiro

O primeiro comando lista as conversas recentes com números. O número vale por 15 minutos; o nome da conversa também funciona.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Peça ao seu agente

Por exemplo: "Use o co wechat para ler as últimas 100 mensagens do grupo chamado Projeto Lanterna e liste as tarefas em aberto." O que o agente lê é enviado ao modelo de IA que você usa, então escolha conversas que você tem permissão para compartilhar.

## 6. Resuma um grupo

Peça o resumo de uma conversa específica, como "resuma as mensagens de hoje no Projeto Lanterna e liste as perguntas em aberto". O agente lê esse histórico com o `co wechat` e escreve o resumo. Ele continua sem poder publicar o resumo de volta no WeChat.

## Perguntas frequentes

### Posso controlar o Codex ou o Claude Code pelo WeChat com isto?

Não. O `co wechat` apenas lê e nunca responde. Para mandar mensagens a um agente pelo WeChat, veja [como conectar o WeChat ao Codex, Claude Code, Hermes ou OpenClaw](/guides/wechat-ai-agent).

### Minha conta pode ser banida por isso?

Não podemos prometer que não. O `co wechat` lê arquivos no seu Mac e não envia nada. O risco está na captura de chaves, que executa uma cópia reassinada do WeChat à qual a Tencent não oferece suporte.

### Funciona no Windows, no iPhone ou no Android?

Não. Ele lê os arquivos do WeChat para Mac.

### Por que faltam algumas mensagens?

O `co wechat` lê apenas os bancos de dados para os quais tem uma chave, então uma busca pode ficar incompleta. O WeChat cria bancos de dados novos, por exemplo depois que você transfere o histórico do celular. A última linha da lista diz quantos ele conseguiu abrir. Execute `co wechat key capture` de novo se algum estiver sem chave.

### Minhas conversas vão para a OpenOnion?

Os arquivos são lidos no seu Mac. O texto que seu agente lê vai para o modelo de IA desse agente, que só é o serviço da OpenOnion se você usar um modelo `co/`.

### Preciso de um servidor MCP do WeChat?

Não. O `co wechat` é um comando comum. `co wechat --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o WeChat?

Ainda não. Peça ao seu agente para ler `co wechat --help`, que explica todas as opções.

## Veja também

- [Versão em chinês: 让 Codex、Claude Code 读取微信聊天记录](/zh/guides/claude-code-wechat)
- [Handoff de sessão entre o Claude Code e o Codex](/guides/claude-code-codex-handoff)
- [WorkBuddy e o histórico do WeChat](/guides/workbuddy-wechat)
- [Conectar o WeChat ao Codex, Claude Code, Hermes ou OpenClaw](/guides/wechat-ai-agent)
- [Conectar um agente de IA ao WhatsApp](/guides/ai-agent-whatsapp)
- [CLI do WeChat](/cli/wechat)

Atualizado em 2026-12-22. Os comandos e seus efeitos foram verificados no texto de ajuda do ConnectOnion 1.9.8 e 1.9.9a5. Não repetimos a captura de chaves para esta página.
