---
title: "Todos os comandos co: o kit de CLI para agentes | ConnectOnion"
description: "Os 42 comandos co e seus subcomandos, gerados a partir do co commands: Gmail, Outlook, WhatsApp, Telegram, Discord, um navegador de verdade, Drive, SSH para seus servidores, Claude Code e mais."
heading: "Todos os comandos co"
source: "8fb4a8d2405b"
anchors: ["identity-amp-account","mail-amp-calendar","chat-apps","browser-amp-network","files-amp-media","coding-agents-amp-memory","build-amp-test","run-amp-ship"]
---

O ConnectOnion é o kit de CLI para agentes: 42 comandos principais com um só prefixo, `co`. Esta página é gerada a partir do `co commands` na 1.8.8; aqui, os resumos originais aparecem traduzidos. Execute `co commands` para ver a mesma lista no terminal ou acrescente `--help` a qualquer comando.

Para pesquisar na web ou ler uma página como Markdown a partir de um script ou de um agente, use a [CLI de busca na web para agentes de IA](/cli/search).

```bash
pip install connectonion
co init          # your agent's keypair and 0x address
co auth          # sign in; $5 of model credit, no API key
co commands      # this page, in your terminal
```

## Identidade e conta

| Comando | O que faz | Subcomandos |
| --- | --- | --- |
| [`co init`](/cli/init) | Inicializa o ~/.co/keys.env global; use co init ./ para um projeto. | — |
| [`co setup`](/cli/setup) | Configura seu ~/.co/ global: identidade, agent.json e biblioteca de skills. | — |
| [`co auth`](/cli/auth) | Entra na OpenOnion (login, status, logout) ou conecta um serviço. | login · status · logout · google · microsoft · feishu · lark |
| `co keys` | Mostra as chaves e credenciais do agente. | — |
| [`co env`](/cli/env) | Mostra, define e remove configurações no arquivo env selecionado (o ~/.co/keys.env global, a menos que --env-file tenha sido informado). | show · path · get · set · rotate · unset |
| `co status` | Verifica as fontes de credenciais, o status da conta e os deploys. | — |
| `co trust` | Gerencia as listas de confiança (contatos, lista de permitidos, lista de bloqueados, administradores) | list · level · add · remove · block · unblock · admin |
| `co transfer` | Envia créditos ao endereço de outro agente (irreversível, pede confirmação antes) ou lista as transferências. | — |
| `co doctor` | Diagnostica a instalação. | — |
| `co commands` | Lista todos os comandos, incluindo subcomandos, um por linha com seu resumo. | — |
| `co reset` | Redefine a conta (destrutivo). | — |

## E-mail e agenda

| Comando | O que faz | Subcomandos |
| --- | --- | --- |
| [`co email`](/cli/email) | Envia e lê e-mails pelo endereço do agente | send · inbox · read · addresses · default · name · share · unshare · upgrade · sent |
| [`co gmail`](/cli/gmail) | Envia e lê e-mails pela sua conta do Gmail. | inbox · read · reply · send · sent · search · mark · archive · star · attachments · download · unanswered · draft · label |
| [`co outlook`](/cli/outlook) | Sua conta do Outlook: e-mail, envios agendados, contatos e agenda. | send · inbox · read · download · reply · scheduled · cancel · sent · search · contact · calendar |
| [`co onenote`](/cli/onenote) | Lista blocos de anotações e páginas por número; lê ou cria uma página. | ls · pages · read · create |
| [`co gcalendar`](/cli/gcalendar) | Eventos do Google Calendar e links do Meet. | list · today · read · meetings · free · create · meet · update · delete |

## Apps de chat

| Comando | O que faz | Subcomandos |
| --- | --- | --- |
| [`co whatsapp`](/cli/whatsapp) | WhatsApp como caixa de entrada: escuta, recebe, envia e responde. | listen · receive · send · reply · edit · delete · react · done · check · ls · chats · log · consume · group |
| [`co telegram`](/cli/telegram) | Bot do Telegram: envia; escutar, receber e responder são experimentais. | send · listen · receive · reply · done · check · ls · chats · log · consume |
| [`co discord`](/cli/discord) | Experimental: bot do Discord como caixa de entrada: escuta, recebe, envia e responde. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co feishu`](/cli/feishu) | Bot do Feishu como caixa de entrada: escuta, recebe, envia e responde. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co lark`](/cli/feishu) | Bot do Lark (o Feishu global) como caixa de entrada: escuta, recebe, envia e responde. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co sms`](/cli/sms) | Pareia um celular e lê a caixa de entrada de SMS criptografada do agente | pair · inbox · devices |

## Navegador e rede

| Comando | O que faz | Subcomandos |
| --- | --- | --- |
| [`co browser`](/cli/browser-command) | Controla um navegador persistente. | do · tab · network · cookies · status · close · config · help |
| `co remote-browser` | Gerencia, via OIP, uma sessão de navegador vinculada ao dono em um agente remoto. | config · start · status · sessions · stop · diagnose |
| [`co proxy`](/cli/proxy) | Compartilha a conexão de internet deste computador com um agente autorizado. | share · status · stop · diagnose |
| [`co call`](/cli/call) | Executa um comando em um agente remoto e imprime o resultado (sem LLM). | — |

## Arquivos e mídia

| Comando | O que faz | Subcomandos |
| --- | --- | --- |
| [`co gdrive`](/cli/gdrive) | Lista, busca, baixa e envia arquivos do Google Drive. | list · search · info · get · put · rm |
| [`co syno`](/cli/synology) | Conecta a um Synology NAS, inspeciona seu estado e gerencia os arquivos do dia a dia. | login · logout · status · ls · info · search · download · upload · mkdir · copy · move · get · put · shares · nas · network · storage · service · share |
| [`co youtube`](/cli/youtube) | YouTube Data API usando seu login do Google já salvo. | channel · list · video · put · update |
| [`co tiktok`](/cli/tiktok) | Experimental: planos de publicação no TikTok e verificação somente leitura. Nada é enviado. | post · inspect |

## Agentes de código e memória

| Comando | O que faz | Subcomandos |
| --- | --- | --- |
| `co claude` | Experimental: executa o Claude Code pelo conector de sessões do ConnectOnion. | run |
| [`co skills`](/cli/skills) | Descobre, copia, lista e vincula arquivos SKILL.md existentes; não os cria nem faz benchmark deles. | discover · copy · manifest · list · link |
| [`co sub`](/cli/sub) | Segue skills públicas: co sub sync <0xaddress> uma vez; co sub atualiza todos os publicadores salvos | sync · list · remove |
| `co announce` | Publica no relay o ~/.co/agent.json e o conteúdo dos SKILL.md (publish:true). | — |
| [`co rem`](/cli/rem) | Experimental: a memória do seu agente, a partir de e-mails e sessões de código aprovados. | init · investigate · open · list · show · search · start · stop · status · sync · logs · doctor · advanced · scan · map-skills · stub · reflect · reflections · propose · review · abstract · capture · sources · config |

## Criar e testar

| Comando | O que faz | Subcomandos |
| --- | --- | --- |
| [`co ai`](/cli/ai) | Inicia o agente de código com IA ou executa um prompt avulso. | — |
| [`co create`](/cli/create) | Cria um projeto novo. | — |
| [`co copy`](/cli/copy) | Copia ferramentas e plugins integrados para você personalizar. | — |
| [`co audit`](/cli/audit) | uma CLI serve para um kit de agentes? Executa as páginas de --help e dá uma nota: uso, exemplos, flags documentadas, todos os subcomandos acessíveis. | — |
| [`co benchmark`](/cli/benchmark) | Escreva o padrão ANTES de editar uma skill. | list · check |
| [`co eval`](/cli/benchmark) | Executa um benchmark com o Agent real e inspeciona os relatórios com notas. | run · report · legacy |

## Executar e publicar

| Comando | O que faz | Subcomandos |
| --- | --- | --- |
| [`co deploy`](/deploy) | Faz deploy em um servidor seu, com --to. O ConnectOnion Cloud foi encerrado. | — |
| [`co server`](/cli/server) | Cadastra, lista e faz a verificação prévia dos servidores em que você pode fazer deploy | add · ls · check · new · ssh · fix-key · forget · destroy |
| [`co schedule`](/cli/schedule) | O trabalho recorrente deste agente, definido em .co/schedule.yaml: veja, verifique, execute uma entrada agora, pause ou retome uma delas. | list · check · run · pause · resume |

Comandos sem link ainda não têm guia; a referência é o próprio `--help`.
