---
title: "Conectar o Claude Code ou o Codex ao Gmail | ConnectOnion"
description: "Instale o ConnectOnion, faça login, autorize o Google e vincule a skill do Gmail. Leia primeiro uma mensagem você mesmo e só então deixe o Claude Code ou o Codex usar sua caixa de entrada."
heading: "Como conectar o Claude Code ou o Codex ao Gmail"
lead: "Instale o ConnectOnion, faça login, autorize o Google e vincule a skill do Gmail. Leia primeiro uma mensagem você mesmo e só então deixe o Claude Code ou o Codex usar sua caixa de entrada."
source: "b1f41157bdeb"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","link-the-skills-into-claude-code-and-codex","list-your-inbox-and-copy-the-listing-line","read-that-message","if-the-listing-has-expired","ask-your-agent","optional-send-mail","faq","does-this-work-with-outlook-too","where-are-the-gmail-credentials-stored","can-i-limit-what-the-agent-can-access","does-it-also-work-with-google-calendar-and-drive","do-i-need-a-google-cloud-project-or-oauth-client","how-is-this-different-from-gmail39s-mcp-server-or-connector","is-there-a-skill-for-gmail","related"]
---

Em uma instalação nova, são quatro comandos: `pip install connectonion`, `co init` para entrar na OpenOnion, `co auth google` para conectar sua conta do Google e `co skills link` para vincular ao Claude Code e ao Codex as skills que vêm com o ConnectOnion, incluindo a co-google. Depois, leia uma mensagem você mesmo com `co gmail inbox` e `co gmail read`, para saber que a conexão funciona antes de um agente usá-la. Você não cria um projeto no Google Cloud, e as credenciais ficam salvas somente no seu computador.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o ConnectOnion e faça login

`co init` cria sua identidade e entra na OpenOnion, o que é necessário para a conexão com o Google. Pule esse comando se você já o executou neste computador.

```bash
pip install connectonion
co init
```

## 2. Conecte sua conta do Google

O consentimento passa pelo app do Google da OpenOnion. As credenciais voltam criptografadas para uma chave de uso único gerada pela sua CLI. Por padrão, são pedidos Gmail, Calendar, Drive e YouTube; passe `--scopes` para pedir menos. A [referência do co auth](/cli/auth) lista os escopos e explica como reconectar.

```bash
co auth google
# Opening Google consent. Credentials will be saved only on this computer.
# Google connected. Actual granted scopes saved locally. Next: co status
```

## 3. Vincule as skills ao Claude Code e ao Codex

Isto vincula aos dois agentes as skills incluídas. A co-google encaminha o trabalho na conta do Google para os comandos de Gmail, Drive, Calendar e YouTube.

```bash
co skills link
```

## 4. Liste sua caixa de entrada e copie a linha Listing

`co gmail inbox` imprime uma linha `Listing:` acima das demais. O número de uma linha só funciona junto com esse ID de listagem. A saída abaixo é um exemplo; suas linhas e seu ID serão diferentes.

```bash
co gmail inbox --unread
# Listing: 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 (expires in 15 minutes; use --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 with a row number)
#  #  From                 Subject              Received
#  1  Alice <alice@…>      ● Notes from today   Dec 21 09:14
```

## 5. Leia essa mensagem

Passe o número da linha e o ID da listagem que você acabou de copiar. Ler não altera a caixa de e-mail: a mensagem continua não lida, a menos que você acrescente `--mark-read`. Quando este comando imprimir a mensagem, o Gmail está conectado.

```bash
co gmail read 1 --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3
```

## 6. Se a listagem expirou

Uma listagem dura 15 minutos. Depois disso, `read` diz que ela está indisponível ou expirou. Execute `co gmail inbox` de novo e escolha a linha na nova listagem, ou use o ID completo da mensagem, que não precisa de listagem. Não reutilize um número de linha de uma listagem antiga.

```bash
co gmail inbox --unread
co gmail read <message-id>
```

## 7. Peça ao seu agente

No Claude Code ou no Codex, peça algo como "resuma meus e-mails não lidos de hoje no Gmail". O agente executa o `co gmail` pela ferramenta de shell normal dele, então valem as configurações habituais de aprovação de comandos.

## 8. Opcional: envie e-mails

Enviar é separado da primeira leitura. Crie um rascunho, confira-o e só envie depois da revisão; a [referência do co gmail](/cli/gmail) explica por completo o rascunho, a revisão e o envio.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for today."
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## Perguntas frequentes

### Isso também funciona com o Outlook?

Sim. Execute `co auth microsoft` e siga [o guia do Outlook](/guides/claude-code-outlook).

### Onde ficam as credenciais do Gmail?

Por padrão, no seu `~/.co/keys.env` global, no seu computador. Para manter um projeto separado, coloque `--env-file /absolute/path/.env` antes do comando.

### Posso limitar o que o agente acessa?

Sim. `co auth google --scopes` recebe uma lista de escopos limitados, separados por vírgula, no lugar do padrão Gmail, Calendar, Drive e YouTube.

### Também funciona com o Google Calendar e o Drive?

Sim. O mesmo login vale para o `co gcalendar` (eventos e links do Meet) e o `co gdrive` (listar, buscar, baixar e enviar).

### Preciso de um projeto no Google Cloud ou de um cliente OAuth?

Não. O consentimento passa pelo app do Google da OpenOnion, então não há projeto na nuvem, tela de consentimento nem revisão de verificação do seu lado.

### Qual é a diferença em relação ao servidor MCP ou ao conector do Gmail?

Um servidor MCP ou conector é configurado em cada cliente. O `co gmail` é um único comando que qualquer agente com shell pode executar. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Gmail?

Sim, a `co-google`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co gmail`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [Resumo diário de e-mails com o Claude Code ou o Codex](/guides/daily-email-summary-claude-code)
- [CLI do Gmail](/cli/gmail)
- [Conectar um agente de IA ao Gmail e ao Outlook](/guides/ai-agent-gmail)

Atualizado em 2026-09-26. Comandos verificados no ConnectOnion 1.8.8.
