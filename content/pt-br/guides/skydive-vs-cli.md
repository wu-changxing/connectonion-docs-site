---
title: "OpenAI Skydive vs CLI: custo em tokens ao automatizar apps"
description: "Compare o vídeo ao vivo da área de trabalho com o resultado filtrado de um comando. Teste um exemplo com o Gmail e decida quando guiar o Skydive na tela ou salvar um script para a equipe."
heading: "Skydive vs CLI: o que o modelo precisa ver?"
lead: "Compare o vídeo ao vivo da área de trabalho com o resultado filtrado de um comando. Teste um exemplo com o Gmail e decida quando guiar o Skydive na tela ou salvar um script para a equipe."
source: "928f1b0ce921"
anchors: ["skydive-vs-command-line-where-the-tokens-go","give-a-coding-agent-access-to-the-apps-it-needs","build-the-recurring-workflow-at-the-command-line","faq","what-is-openai-skydive","how-to-use-skydive-with-someone-supervising","what-are-the-skydive-alternatives-for-app-automation","skydive-vs-codex-or-skydive-vs-claude-for-inbox-work","skydive-vs-muse-or-skydive-vs-duet-for-a-team-workflow","how-do-skydive-pricing-and-usage-limits-work","is-the-command-line-cheaper-in-tokens-than-computer-use","related"]
---

Imagine que você precise verificar o e-mail não lido mais recente. Um comando pode limitar o resultado a uma única entrada da caixa de entrada antes que o modelo a veja. Em tarefas repetidas, esse controle sobre o prompt faz da CLI a nossa primeira escolha para economizar tokens. Se você precisa ver um layout e ajustá-lo aos poucos, a própria tela é um contexto útil.

## 1. Skydive vs linha de comando: para onde vão os tokens

[A OpenAI descreve](https://openai.com/index/meet-skydive/) como o Skydive transmite ao modelo um vídeo ao vivo de toda a área de trabalho, mesmo enquanto ele clica e digita. A voz acrescenta um fluxo de tokens de áudio. No Pro e no Business Premium, o Skydive consome a cota compartilhada com o ChatGPT Work e o Codex. [A escuta em segundo plano conta até durante o silêncio](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows). Essa cota mostra quando você pode chegar a um limite. Ela não mostra quantos tokens custa uma consulta à caixa de entrada.

Com um shell, o modelo escreve um comando curto. O computador pode buscar, ordenar e descartar linhas localmente antes que o modelo veja o resultado. Teste isto em um shell Unix com o [ConnectOnion instalado](/quickstart). O comando busca na lista de comandos sem abrir sua caixa de entrada. A única linha devolvida ao agente deve ser `co gmail inbox List recent inbox emails, numbered for read/reply.`

```bash
co commands | grep '^co gmail inbox '
```

## 2. Dê a um agente de código acesso aos apps de que ele precisa

Um shell sozinho não consegue ler sua caixa de entrada. Depois que você [conecta o Gmail](/guides/claude-code-gmail), o mesmo agente pode pedir uma listagem com uma única mensagem não lida com `co gmail inbox --unread -n 1`. Deve aparecer no máximo uma entrada de mensagem, além das informações da listagem. Se a entrada parecer relevante, use a [CLI do Gmail](/cli/gmail) para ler essa mensagem pelo ID. Caso contrário, o corpo fica fora do prompt.

Escolha o comando mais restrito que a sua conta permitir.

| Tarefa | Comando e acesso |
| --- | --- |
| Encontrar um arquivo ou ver as reuniões do dia | [`co gdrive search invoice`](/guides/claude-code-google-drive) busca nos nomes dos arquivos. [`co gcalendar today`](/guides/claude-code-google-calendar) lista os eventos de hoje. |
| Conferir a caixa de entrada de um bot | [`co feishu`](/guides/claude-code-feishu) e `co lark` usam o [SDK oficial de bots](https://github.com/larksuite/oapi-sdk-python). Eles funcionam por meio do bot configurado. |
| Ler conversas locais | [`co wechat`](/guides/claude-code-wechat) só funciona no macOS e é somente leitura. Você pode listar conversas, ler, buscar e consultar contatos. Não pode enviar, responder nem excluir. |
| Vincular uma caixa de entrada do WhatsApp | [`co whatsapp`](/guides/ai-agent-whatsapp) vincula um dispositivo conectado. Use um número dedicado. Leia a [Política de Mensagens Comerciais do WhatsApp](https://business.whatsapp.com/policy) antes de automatizar mensagens. Violações podem custar o seu acesso. |

## 3. Monte o fluxo recorrente na linha de comando

Um engenheiro alocado no cliente (forward deployed engineer, FDE) em uma distribuidora pode começar observando um funcionário conferir os pedidos recebidos por e-mail com um ERP interno. Se o ERP não tem API nem CLI, experimente o Skydive com a supervisão desse funcionário. Ele pode apontar qual pedido é uma correção e interromper antes de uma alteração.

Para a execução diária, crie uma consulta de pedidos somente leitura em uma fonte de dados interna aprovada. Passe um ID de pedido e devolva o status. É aqui que a CLI merece o lugar de padrão de engenharia.

- **Atômica.** Teste a consulta de pedidos separadamente da busca na caixa de entrada.
- **Extremamente econômica em tokens.** Compare os registros localmente e mostre ao modelo só as divergências.
- **O `--help` é o prompt.** O agente pode pedir os argumentos e os exemplos no momento em que precisa deles.
- **A própria CLI é código executável.** Salve os comandos testados em um script. Revise o diff, versione-o, execute-o de novo com um pedido conhecido e agende-o.

Uma sequência de cliques em uma sessão ao vivo deixa o próximo engenheiro sem um procedimento executável. Um script no repositório permite que ele reproduza a exceção e altere a regra de correspondência em um único lugar.

## Perguntas frequentes

### O que é o OpenAI Skydive?

É uma [interface do ChatGPT para desktop, no Mac e no Windows](https://learn.chatgpt.com/docs/features/skydive). Você pode falar ou digitar enquanto ele navega pelos apps, e guiá-lo enquanto observa.

### Como usar o Skydive com alguém supervisionando

Atualize o ChatGPT, selecione Skydive ao lado do seu perfil e siga os pedidos de permissão. Experimente pedir que ele aponte o controle de exportação antes de pedir que clique nele. Selecione Stop para encerrar a tarefa. Veja nas [instruções de configuração da OpenAI](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) os requisitos de conta e de sistema.

### Quais são as alternativas ao Skydive para automatizar apps?

Se a tarefa é acessar dados e você quer uma alternativa de código aberto, o [ConnectOnion](https://github.com/openonion/connectonion) dá comandos de shell aos agentes. Ele cobre a consulta à caixa de entrada mostrada acima. Para uma decisão visual, como escolher onde um gráfico cabe em um slide, mantenha uma pessoa olhando a tela.

### Skydive vs Codex ou Skydive vs Claude para trabalhar na caixa de entrada?

Para um resumo recorrente, dê ao [Codex](/guides/connect-codex-to-apps) ou ao [Claude Code](/guides/connect-claude-code-to-apps) um comando testado que devolva os e-mails relevantes. Escolha o Skydive quando quiser guiar uma mudança pontual no layout da caixa de entrada.

### Skydive vs Muse ou Skydive vs Duet para um fluxo de equipe?

Faça o mesmo teste de passagem de trabalho com cada ferramenta. Quando você terminar, um colega consegue executar de novo a verificação de pedidos com outro ID e inspecionar exatamente o que entrou no modelo? Se isso for importante, mantenha a consulta em um script, qualquer que seja o assistente usado.

### Como funcionam os preços e os limites de uso do Skydive?

Consulte o [guia de acesso da OpenAI](https://learn.chatgpt.com/docs/features/skydive) para saber quais planos dão acesso e a [Central de Ajuda](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) para o uso compartilhado e os créditos. Uma tarefa pode continuar com os créditos disponíveis depois que o uso incluído acaba.

### A linha de comando gasta menos tokens do que o uso do computador?

Pode gastar. Filtrar localmente mantém dados irrelevantes fora do prompt. Despejar a caixa de e-mail inteira no contexto pode anular essa vantagem. Não temos uma comparação medida de tokens para esta tarefa.

## Veja também

- [CLI vs MCP](/guides/cli-vs-mcp)
- [O que é um kit de CLI para agentes?](/guides/what-is-an-agent-cli-harness)

Atualizado em 2026-12-23. Comandos verificados no ConnectOnion 1.9.8. O exemplo da lista de comandos roda sem uma conta conectada.
