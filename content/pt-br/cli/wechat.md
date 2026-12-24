---
title: "CLI do WeChat para Mac: ler e buscar conversas (co wechat) | ConnectOnion"
description: "Uma CLI somente leitura do WeChat para Mac. Liste as conversas recentes, leia uma, busque nas suas mensagens e encontre contatos pelo terminal. Ela não envia mensagens."
heading: "CLI do WeChat (`co wechat`)"
source: "c4084c054d56"
anchors: ["quick-start","commands","before-you-capture-keys","privacy","missing-messages"]
---

Leia pelo terminal suas próprias conversas do WeChat para Mac: liste as recentes, leia uma, busque em todas e procure contatos. O comando é somente leitura. Ele não envia, não responde e não exclui, e só funciona no macOS.

Para um passo a passo do primeiro uso com o Claude Code ou o Codex, veja [Ler e resumir o histórico de conversas do WeChat com o Claude Code ou o Codex](/guides/claude-code-wechat) ([中文](/zh/guides/claude-code-wechat)).

## Início rápido

```bash
co wechat doctor           # what is missing: macOS, folder access, saved keys
co wechat key capture      # once, and again when WeChat adds databases
co wechat                  # recent chats, numbered
co wechat read 1 --limit 50
co wechat search invoice
```

Um número da lista vale por 15 minutos. Você também pode usar o nome da conversa.

## Comandos

| Comando | O que faz |
| --- | --- |
| `co wechat [--limit N]` | Lista as conversas recentes, 20 por padrão |
| `co wechat read WHO [--limit N]` | Mostra as mensagens recentes de uma conversa, das mais antigas para as mais novas |
| `co wechat search WORDS [--limit N]` | Encontra mensagens de texto em todas as conversas, das mais novas para as mais antigas |
| `co wechat contacts [--friends] [--search TEXT] [--json]` | Conta e encontra contatos |
| `co wechat doctor` | Verifica se as conversas podem ser lidas e diz qual passo falta |
| `co wechat key` | Diz quantas chaves de banco de dados estão salvas |
| `co wechat key capture` | Salva a chave de cada banco de dados; encerra e reabre o WeChat |
| `co wechat tables [--json]` | Lista cada banco de dados, suas tabelas e o número de linhas |
| `co wechat export --db FILE --table NAME [--format json\|md] [--out FILE]` | Grava uma tabela em JSON ou Markdown |
| `co wechat decrypt [--out DIR]` | Grava cópias sem criptografia de todos os bancos de dados |

## Antes de capturar as chaves

O WeChat criptografa cada banco de dados com uma chave própria. `co wechat key capture` pergunta antes, depois encerra o WeChat e abre uma cópia temporária reassinada sob o depurador da Apple. Você faz login nessa cópia com o celular. As chaves vão para `~/.co/wechat/keys.json`, que só você pode ler, e a cópia é excluída.

A Tencent não oferece suporte a isso, e os termos dela podem não permitir. Decida se aceita esse risco para a sua conta.

## Privacidade

- Os arquivos do próprio WeChat nunca são alterados.
- `decrypt` grava todo o seu histórico sem criptografia. Exclua as cópias quando terminar.
- Quando um agente de IA executa esses comandos, o texto que ele lê vai para o modelo que esse agente usa.

## Mensagens que faltam

A lista de conversas termina com uma linha que diz quantos bancos de dados existem e quantos têm uma chave que os abre. Um banco de dados sem chave é indicado ali. Transferir o histórico do celular cria bancos de dados novos, então execute `co wechat key capture` de novo depois disso.
