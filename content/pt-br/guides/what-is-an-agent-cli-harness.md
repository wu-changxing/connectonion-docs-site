---
title: "O que é um kit de CLI para agentes (CLI harness)? | ConnectOnion"
description: "Um kit de CLI para agentes (agent CLI harness) é um conjunto de ferramentas de linha de comando que um agente de IA executa para usar e-mail, apps de chat, um navegador, arquivos e servidores. Como funciona e o que o ConnectOnion inclui."
heading: "O que é um kit de CLI para agentes?"
lead: "Um kit de CLI para agentes (agent CLI harness) é um conjunto de ferramentas de linha de comando que um agente de IA executa para usar e-mail, apps de chat, um navegador, arquivos e servidores. Como funciona e o que o ConnectOnion inclui."
source: "8eafe194e25c"
anchors: ["install-the-harness","give-the-agent-an-identity","connect-the-services-it-needs","hand-it-to-your-coding-agent","see-everything-it-can-do","what-is-harness-engineering","faq","harness-vs-mcp","harness-vs-skills","why-commands-instead-of-an-sdk","which-agents-can-use-an-agent-cli-harness","what-does-the-connectonion-harness-connect-to","is-connectonion-open-source","related"]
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

## 6. O que é harness engineering?

Harness engineering é o trabalho de projetar o ambiente que um agente usa para agir e conferir os próprios resultados. O agente decide o que fazer em seguida. O harness, o kit ao redor dele, dá ferramentas, impõe limites e devolve um retorno. [A OpenAI descreve essa abordagem](https://openai.com/index/harness-engineering/) para agentes de código.

Para um resumo da caixa de entrada, dê ao agente um comando somente leitura, como `co gmail inbox --unread`, deixe o envio fora das permissões dele e teste se ele sabe diferenciar uma caixa vazia de um login que falhou.

## Perguntas frequentes

### Harness vs MCP

O [MCP](https://modelcontextprotocol.io/specification/latest/server/tools) permite que um cliente descubra e chame ferramentas em um servidor. Um kit de CLI troca essa conexão por um comando executável para cada operação. Com o Gmail conectado e acesso ao shell, o agente pode executar `co gmail inbox --unread` diretamente. Você pode repetir o comando em um terminal ou colocá-lo em um script. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Harness vs skills

As [skills de agentes](https://agentskills.io/home) reúnem instruções e scripts opcionais para uma tarefa. Um kit de CLI pode substituir uma skill cuja única função é explicar como chamar uma ferramenta. O texto de ajuda faz o papel do prompt. Execute `co gmail inbox --help` para ver as opções e depois execute o comando para buscar os e-mails. Uma skill ainda pode descrever decisões da equipe, como quais mensagens merecem um lugar no resumo da manhã.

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

Atualizado em 2026-12-23. Comandos verificados na documentação do ConnectOnion 1.9.8.
