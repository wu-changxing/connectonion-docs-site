---
title: "Instalar o ConnectOnion e usar os primeiros comandos co | ConnectOnion"
description: "Instale o pacote Python, execute co init e conecte seu agente de IA ao Gmail, a um navegador ou a apps de chat. Verifique a configuração pelo terminal."
heading: "Início rápido"
lead: "Inspecione seu ambiente, conecte o Outlook e o Gmail e use os mesmos comandos co para e-mail, navegador, arquivos e chat."
source: "af89a1b5b962"
anchors: ["install","give-your-agent-an-identity","inspect-and-choose-your-environment","send-and-read-email","connect-gmail","connect-outlook","the-aha-moment-work-across-environments","drive-a-browser","chat-apps","use-it-from-claude-code-and-codex","chat-with-your-agent","find-other-commands","next"]
---

Cada passo aqui é um comando `co` que você executa no terminal. Primeiro, veja o ambiente que seu agente usa; depois, conecte o Outlook, o Gmail, um navegador ou outro serviço e execute o comando dele. Você não escreve Python nem precisa de uma chave de API. A saída mostrada é o que a CLI imprime, com os endereços abreviados.

## 1. Instale

```bash
pip install connectonion
```

Python 3.11 ou mais recente. Isto instala o comando `co`.

## 2. Dê uma identidade ao seu agente

```bash
co init
```

```text
🚀 Welcome to ConnectOnion!
✨ Setting up global configuration...
  ✓ Generated master keypair
  ✓ Your address: 0xcbef...3318
  ✓ Created ~/.co/keys.env
✓ Saved to ~/.co/keys.env
✓ Authenticated (Balance: $5.00)
✓ Global configuration: ~/.co/keys.env
```

Esse único comando dá três coisas ao seu agente:

- um par de chaves e um endereço `0x`, que é a identidade dele em todo lugar
- uma conta OpenOnion com **$5 de crédito** para modelos gerenciados, então você não precisa de chave da OpenAI, da Anthropic ou do Google para começar
- uma caixa de e-mail própria em `0x…@mail.openonion.ai`

Veja tudo com `co status`:

```text
│ Agent Address:
│ 0xcbef…3318
│ Email: 0xcbef…@mail.openonion.ai
│ Balance: $5.0000
```

`co status` também lista todas as credenciais que consegue ver (OpenAI, Anthropic, Gemini, Telegram, Discord …) e mantém os valores ocultos.

## 3. Inspecione e escolha seu ambiente

```bash
co env                      # values hidden, with their source
co env path                 # the selected settings file
```

Por padrão, os comandos usam o `~/.co/keys.env` global, mesmo quando você está no diretório de um projeto. `co init ./` adiciona explicitamente o ConnectOnion ao projeto atual; ele **não** seleciona automaticamente o `.env` desse projeto para os próximos comandos da CLI. Para usar esse arquivo, coloque `--env-file` antes de cada comando:

```bash
co init ./
co --env-file ./.env env
co --env-file ./.env outlook
```

O arquivo selecionado substitui o global; valores ausentes não recorrem às configurações globais. `co env` oculta os valores por padrão. Use `co env set KEY VALUE` para configurações comuns, mas conecte o Google e a Microsoft com `co auth` para que os registros de token deles fiquem juntos. Não coloque valores revelados nem a saída de `co env get` em logs compartilhados. → [co env](/cli/env) · [Seleção de ambiente](/cli/environment)

## 4. Envie e leia e-mails

```bash
co email inbox
```

```text
Inbox: no emails
Send one: co email send <to> "<subject>" "<body>"
```

```bash
co email send you@example.com "Hello" "Sent by my agent."
```

A caixa de e-mail é hospedada pela OpenOnion, então você não precisa de um provedor de e-mail nem de registros DNS. → [co email](/cli/email)

## 5. Conecte o Gmail

```bash
co auth google
```

```text
Opening Google consent. Credentials will be saved only on this computer.
Google connected. Actual granted scopes saved locally. Next: co status
```

O consentimento passa pelo app do Google da OpenOnion, então você não cria um projeto no Google Cloud nem uma tela de consentimento. As credenciais voltam criptografadas para uma chave de uso único gerada pela sua CLI. Depois:

```bash
co gmail inbox                 # recent mail, numbered, with a listing ID
co gmail read 1 --listing <id> # one email's full body
co gmail reply 1 "Thanks, on it." --listing <id>
co gcalendar today             # today's events
co gdrive list                 # recent Drive files
```

→ [co gmail](/cli/gmail) · [co gcalendar](/cli/gcalendar) · [co gdrive](/cli/gdrive)

## 6. Conecte o Outlook

```bash
co auth microsoft                  # once, opens Microsoft consent
co outlook                         # recent inbox, numbered with a listing ID
co outlook read 1 --listing <id>   # use the ID printed by your own inbox
co outlook calendar today          # today's calendar
```

Ler uma mensagem não a marca como lida, a menos que você acrescente `--mark-read`. O Outlook também tem comandos explícitos de envio, resposta e contatos. Para uma conta separada por projeto, use o mesmo seletor na autorização e em todas as operações:

```bash
co --env-file ./.env auth microsoft
co --env-file ./.env outlook
```

→ [co outlook](/cli/outlook)

## O momento "uau": trabalhe entre ambientes

Depois de conectar os serviços de que precisa, imagine pedir ao seu agente de código: “Leia o contexto do meu bot do Telegram, consulte a documentação oficial, peça ao agente de um colega que execute uma verificação permitida e depois me mande um resumo por e-mail.” Os comandos visíveis seriam `co telegram receive`, `co search` e `co fetch`, `co call` e, por fim, `co email send` com um destinatário explícito. Para a etapa de busca, veja a [CLI de busca na web para agentes de IA](/cli/search).

![Uma demonstração verificada do co search responde o que é o ConnectOnion, com fontes do GitHub e do site](https://www.connectonion.com/aha-search.gif)

Este GIF mostra **somente uma resposta verificada e de somente leitura do `co search ConnectOnion`**, não o fluxo completo. O mecanismo de busca configurado pode usar créditos da conta; o `co search` está na **versão prévia 1.8.9**. O `receive` do Telegram é experimental e lê apenas mensagens entregues a um bot que você controla. Um agente remoto precisa estar acessível e permitir o comando pedido; usar o Codex desse agente exige ainda que o Codex esteja instalado, autenticado e permitido lá. Enviar e-mail é uma ação separada, que exige autorização. Nenhuma mensagem do Telegram, agente remoto ou e-mail foi usado no GIF.

## 7. Controle um navegador

```bash
co browser go_to https://example.com
co browser get_text
co browser "find the pricing page and summarise the plans"
```

O `co browser` mantém um navegador de verdade aberto, então um login que você conclui à mão, inclusive com 2FA, continua válido para todos os comandos seguintes. `co browser help` lista todas as funções. → [co browser](/cli/browser-command)

## 8. Apps de chat

```bash
co whatsapp listen             # scan the QR once; every message becomes a file
co whatsapp receive            # the next message, as one JSON line
co telegram send <chat> "Deploy finished."
```

Feishu, Lark e Discord usam os mesmos verbos (`listen`, `receive`, `send`, `reply`). Para SMS, use `co sms pair`. → [co whatsapp](/cli/whatsapp) · [co telegram](/cli/telegram) · [co discord](/cli/discord) · [co feishu](/cli/feishu) · [co sms](/cli/sms)

## 9. Use no Claude Code e no Codex

```bash
co skills link
```

```text
            Linking 30 bundled skill(s)
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━┓
┃ Skill                          ┃ claude ┃ codex  ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━┩
│ agent-identity                 │ linked │ linked │
│ co-browser                     │ linked │ linked │
│ co-google                      │ linked │ linked │
│ co-inbox                       │ linked │ linked │
│ …                              │        │        │
Next: What is linked now:  co skills list
```

Tudo acima é um comando de shell, então um agente de código só precisa do próprio shell e destas skills. Peça ao Claude Code ou ao Codex "veja meu Gmail" e ele mesmo pode executar `co gmail inbox`. → [co skills](/cli/skills)

## 10. Converse com seu agente

```bash
co ai
```

`co ai` inicia o agente de código com IA do ConnectOnion e imprime um link `chat.openonion.ai`. Abra-o em um navegador ou envie-o a alguém: a pessoa não instala nada. `co ai "summarise my unread mail"` executa um prompt e termina. → [co ai](/cli/ai)

## 11. Descubra outros comandos

```bash
co commands                    # every command and subcommand, one per line
co <command> --help            # the reference for any of them
co doctor                      # if something is off
```

Você vai encontrar memória (`co wiki`), seus próprios servidores (`co deploy --to`, `co server ssh`), agendamentos (`co schedule`), agentes remotos (`co call`) e mais. → [Todos os comandos co](/cli)

## Próximos passos

- **Use outro modelo.** Coloque sua própria chave da OpenAI, da Anthropic ou do Google em `~/.co/keys.env` com `co env set`; os modelos gerenciados `co/` continuam funcionando.
- **Crie seu próprio agente em Python.** As mesmas capacidades são ferramentas Python: `co create my-agent`, e depois leia o [Python SDK](/agent).
