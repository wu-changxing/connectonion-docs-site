---
title: "CLI vs MCP para agentes de IA: ferramentas e contexto | ConnectOnion"
description: "Compare comandos de shell e ferramentas MCP para um agente de IA. Veja como a descoberta de ferramentas afeta a janela de contexto e quando chamar um servidor MCP existente a partir de uma CLI."
heading: "ConnectOnion vs MCP"
lead: "Compare comandos de shell e ferramentas MCP para um agente de IA. Veja como a descoberta de ferramentas afeta a janela de contexto e quando chamar um servidor MCP existente a partir de uma CLI."
source: "87bb233fa29d"
anchors: ["context-schemas-up-front-or-help-when-needed","composing-with-a-shell-not-a-tool-list","auth-sessions-and-what-you-can-see-locally","connectonion-can-call-mcp-and-mcp-can-call-co","when-to-use-which","faq","should-i-uninstall-mcp","where-do-the-token-numbers-come-from","does-co-mcp-replace-the-mcp-client-inside-claude-code","can-i-pipe-a-co-command","which-page-is-canonical","related"]
---

Escolha uma CLI quando seu agente pode executar comandos de shell e você quer um fluxo de trabalho que possa repetir no terminal. Escolha o MCP quando um cliente precisa descobrir as ferramentas de um servidor por um protocolo comum. Dá para combinar os dois com o `co mcp`. O custo de contexto depende de quais definições de ferramentas o cliente carrega antes de uma tarefa e quais ele busca sob demanda.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Contexto: esquemas de uma vez ou --help quando precisar

Um cliente MCP que carrega todas as definições de ferramentas paga por esses esquemas a cada turno, quer o agente as use ou não. O artigo [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp), da Anthropic (nov. 2025), diz que a maioria dos clientes "load all tool definitions upfront directly into context", ou seja, carrega de antemão todas as definições direto no contexto, e [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) registra cerca de 55 mil tokens para 58 ferramentas antes de a conversa começar. No ConnectOnion, a descoberta é o shell. O agente executa `co`, depois `co gmail --help` e depois o único subcomando de que precisa. O texto de ajuda não está no prompt até que esse processo o imprima. Uma skill é opcional: ela só ajuda depois que alguém a instala na pasta daquele agente.

```bash
co
co gmail --help
co gmail
# Connect Gmail first:
# Next: co auth google
```

## 2. Compor com um shell, não com uma lista de ferramentas

Um comando `co` imprime texto. O [guia do kit de CLI](/guides/what-is-an-agent-cli-harness) descreve essa saída como algo que você pode ler, passar por um pipe e registrar em log, e explica que você pode executar o mesmo comando que o agente executou. O Claude Code, o Codex e o Cursor já têm uma ferramenta de shell, então não precisam de uma entrada de servidor MCP para chegar ao Gmail ou ao navegador. `co skills link` só acrescenta um atalho para o Claude Code e o Codex. Não é obrigatório. Um script pode passar a mesma saída por um pipe: `co gmail inbox --unread` é um comando comum.

```bash
pip install connectonion
co init
co skills link
```

## 3. Autenticação, sessões e o que você vê localmente

`co auth google` e `co auth microsoft` salvam as credenciais no seu computador. O [guia do Gmail](/guides/claude-code-gmail) documenta que você não cria um projeto na nuvem para esse consentimento e que o token fica no arquivo env que a CLI selecionou. O `co browser` mantém um perfil real do Chrome entre os comandos, então um login que você conclui à mão, inclusive com 2FA, continua lá para o próximo comando. Quando algo parece errado, você mesmo executa o comando e lê o stdout e o stderr. O `co audit` avalia o `--help` de um programa como um agente faria. O agente Python também grava em `.co/logs/`. As ações de gravação que este site documenta como prévias, incluindo chamadas do [`co mcp`](/cli/mcp) que não são somente leitura e envios do `co youtube`, imprimem o que fariam e esperam por `--yes` (ou, no YouTube, pelo digest daquela prévia).

## 4. O ConnectOnion pode chamar o MCP, e o MCP pode chamar o co

O [`co mcp`](/cli/mcp) é a ponte no outro sentido. Ele é experimental e usa o app-server do Codex. `co mcp ls` lista os servidores que o Codex já tem, `co mcp tools` lista as ferramentas de um servidor e `co mcp call` executa uma ferramenta. O Codex guarda a credencial. O co não faz um segundo login nem gasta um turno de modelo na chamada. Uma ferramenta somente leitura é executada e imprime JSON. Qualquer outra imprime a ação e só é executada com `--yes`. Na máquina registrada nessa página (2026-10-11), `codex_apps` listou 537 ferramentas. Um cliente MCP que já tem uma ferramenta de shell pode executar o `co` ao lado dos seus servidores. Um não exclui o outro.

```bash
co mcp ls
co mcp tools codex_apps
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

## 5. Quando usar cada um

Use a linha que corresponde ao que você já tem. Isto não é um ranking de qualidade.

| Você tem | Use |
| --- | --- |
| Claude Code, Codex, Cursor ou um script, e quer Gmail, um navegador ou chat sem carregar todos os esquemas | `co` |
| Um cliente cuja lista de ferramentas é MCP, e o servidor que você quer já está conectado nele | MCP, dentro desse cliente |
| Conectores já ativados no Codex, e quer uma ferramenta pelo terminal sem gastar um turno de modelo | `co mcp` |
| Um shell e também servidores MCP | Execute o `co` no shell e mantenha os servidores MCP para o cliente que fala MCP |

As outras páginas sobre frameworks ([LangChain](/guides/connectonion-vs-langchain), [CrewAI](/guides/connectonion-vs-crewai), [PydanticAI](/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)) comparam bibliotecas que você embute em um programa Python. Elas não substituem esta página.

## Perguntas frequentes

### Devo desinstalar o MCP?

Não. Use o MCP quando o cliente à sua frente carrega servidores MCP e é assim que aquele produto expõe a ferramenta. Use o `co` quando o agente tem um shell e você não quer todos os esquemas no prompt. O `co mcp` existe para que um comando do ConnectOnion possa chamar um servidor MCP em que o Codex já fez login.

### De onde vêm os números de tokens?

Os 55 mil tokens e a redução de 150.000 para 2.000 são medições da Anthropic em clientes MCP, com links acima, não um benchmark do ConnectOnion. Os "cerca de 5 KB" para `co` sozinho e os "cerca de mil tokens" para um `--help` são a descrição que este site faz da CLI do ConnectOnion. Esta página não publica uma comparação direta de qualidade das respostas.

### O co mcp substitui o cliente MCP dentro do Claude Code?

Não. A página do co mcp diz que os conectores do próprio Claude são acessados por um turno do Claude, e o `co mcp` não os chama. Ele chama servidores MCP que o Codex expõe por meio do `codex app-server`.

### Posso usar um comando co em um pipe?

Sim. A saída é texto no stdout, o mesmo texto que o agente vê. Uma chamada somente leitura do `co mcp call` imprime o JSON da ferramenta sem alterações, que é o que um pipe leria.

### Qual página é a canônica?

Esta: [https://docs.connectonion.com/guides/cli-vs-mcp](/guides/cli-vs-mcp). Os caminhos /guides/connectonion-vs-mcp e /vs/mcp redirecionam para cá.

## Veja também

- [co mcp](/cli/mcp)
- [O que é um kit de CLI para agentes?](/guides/what-is-an-agent-cli-harness)
- [Todos os comandos co](/cli)
- [ConnectOnion vs LangChain](/guides/connectonion-vs-langchain)

Atualizado em 2026-12-18. As afirmações sobre o ConnectOnion foram verificadas na documentação da 1.9.8 neste site. O outro framework é descrito a partir da documentação pública dele, com links nesta página. Esta página não compara precisão, latência nem custo.
