---
title: "O que é um kit de CLI para agentes (CLI harness)? | ConnectOnion"
description: "Um kit de CLI para agentes (agent CLI harness) é um conjunto de ferramentas de linha de comando que um agente de IA executa para usar e-mail, apps de chat, um navegador, arquivos e servidores. Como funciona e o que o ConnectOnion inclui."
heading: "O que é um kit de CLI para agentes?"
lead: "Um kit de CLI para agentes (agent CLI harness) é um conjunto de ferramentas de linha de comando que um agente de IA executa para usar e-mail, apps de chat, um navegador, arquivos e servidores. Como funciona e o que o ConnectOnion inclui."
source: "61e2eb76c50e"
anchors: ["install-the-harness","give-the-agent-an-identity","connect-the-services-it-needs","hand-it-to-your-coding-agent","see-everything-it-can-do","faq","why-commands-instead-of-an-sdk","which-agents-can-use-an-agent-cli-harness","what-does-the-connectonion-harness-connect-to","is-connectonion-open-source","related"]
---

Um kit de CLI para agentes (em inglês, agent CLI harness) é um conjunto de ferramentas de linha de comando que um agente de IA executa para usar serviços reais: e-mail, apps de chat, um navegador, arquivos e servidores. Cada capacidade é um comando comum de shell, então qualquer agente que consiga usar um shell pode aproveitá-la, incluindo o Claude Code, o Codex e os agentes que você mesmo constrói. Uma pessoa pode executar o mesmo comando para ver exatamente o que o agente vê. O ConnectOnion é um kit de CLI para agentes de código aberto, e todos os comandos dele começam com `co`.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o kit

O ConnectOnion estável 1.9.8 é um pacote Python (3.11 ou mais recente) que instala o comando `co`.

```bash
pip install connectonion
```

## 2. Dê uma identidade ao agente

`co init` cria um par de chaves e um endereço 0x, entra na OpenOnion com $5 de crédito para modelos e dá ao agente uma caixa de e-mail.

```bash
co init
```

## 3. Conecte os serviços de que ele precisa

Cada serviço é um comando: `co auth google` para Gmail, Calendar e Drive, `co auth microsoft` para o Outlook, `co whatsapp listen` para o WhatsApp, `co browser` para um navegador de verdade.

```bash
co auth google
co gmail inbox
co browser go_to https://example.com
```

## 4. Entregue ao seu agente de código

`co skills link` vincula ao Claude Code e ao Codex as skills que vêm com o ConnectOnion, para que eles saibam qual comando `co` executar.

```bash
co skills link
```

## 5. Veja tudo o que ele pode fazer

`co commands` imprime todos os comandos e subcomandos com um resumo de uma linha. São 42 comandos principais.

```bash
co commands
```

## Perguntas frequentes

### Por que comandos em vez de um SDK?

Um comando funciona com qualquer agente que tenha um shell, não só com agentes escritos em uma linguagem. A saída é texto que você pode ler, passar por um pipe e registrar em log, e você mesmo pode executá-lo para conferir o que o agente fez. O ConnectOnion também traz um Python SDK para você construir seu próprio agente, e o SDK expõe as mesmas capacidades como ferramentas.

### Quais agentes podem usar um kit de CLI para agentes?

Qualquer agente que possa executar comandos de shell: Claude Code, Codex, Cursor e agentes de código parecidos, o `co ai` do próprio ConnectOnion ou um script. `co skills link` adiciona as skills do ConnectOnion ao Claude Code e ao Codex.

### A que o kit do ConnectOnion se conecta?

Gmail, Google Calendar, Meet, Drive e YouTube; e-mail, contatos e agenda do Outlook, além de reuniões do Teams; WhatsApp, Telegram, Discord, Feishu, Lark e SMS; um navegador de verdade, já logado; um Synology NAS; agentes remotos; e servidores seus. Ele também dá ao agente endereço, caixa de e-mail e memória próprios.

### O ConnectOnion é de código aberto?

Sim. A licença é Apache-2.0. O código-fonte está em github.com/openonion/connectonion, e o pacote está no PyPI como connectonion.

## Veja também

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Todos os comandos co](/cli)
- [Início rápido](/quickstart)
- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)
- [Conectar o Claude Code ou o Codex ao Outlook](/guides/claude-code-outlook)

Atualizado em 2026-09-26. Comandos verificados no ConnectOnion 1.8.8.
