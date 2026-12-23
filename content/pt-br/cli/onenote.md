---
title: "CLI do OneNote: ler e criar páginas (co onenote) | ConnectOnion"
description: "Uma CLI do OneNote para listar blocos de anotações, ler uma página como texto e criar páginas novas pelo terminal, para você ou para um agente de IA."
heading: "CLI do OneNote (`co onenote`)"
source: "ae8acce21f79"
anchors: ["rem-source-commands","for-agents","when-it-refuses"]
---

Seus blocos de anotações do OneNote no terminal, e o mesmo acesso para agentes com `OneNote()` (#1887). O comando precisa de `Notes.ReadWrite`, que `co auth microsoft` pede desde a 1.8.9b20, ou, em uma conta corporativa ou de estudante, de `Notes.ReadWrite.All`. Uma conta pessoal da Microsoft (outlook.com) aceita somente `Notes.ReadWrite`: um login feito na 1.8.9b19 pedia só `.All` e pode ser recusado pelo OneNote. Faça login de novo se continuar falhando (#1910).

```bash
co onenote ls                                  # notebooks; sections numbered 1, 2, ...
co onenote pages 2                             # pages in section 2, numbered 1, 2, ...
co onenote read 1                              # read page 1 from that list
co onenote create 2 "Week 5" "Results went here."  # confirm the target section, then create
co onenote                                     # recent pages across all notebooks
co onenote pages                               # same, with --limit 20 by default
co onenote ls --ids                            # also print section IDs for scripts
co onenote pages 2 --ids                       # also print page IDs for scripts
```

- `ls` numera as seções de todos os blocos de anotações; `pages` numera as páginas. Os IDs longos do Graph ficam ocultos por padrão e aparecem com `--ids`. Os números usam a última lista do mesmo tipo, salva por 15 minutos e vinculada à conta da Microsoft selecionada. Uma lista vazia substitui os números antigos. Cada lista também imprime um ID em `Listing:`: use `--listing <id>` para fixar exatamente essas linhas quando outra lista já foi mostrada. Os IDs de páginas e seções continuam funcionando diretamente.
- Uma seção também pode ser encontrada pelo nome exato ou pelo ID. Nomes de seção repetidos são recusados, com todas as correspondências; use um número de `ls` ou o ID da seção.
- Uma página também pode ser lida pelo título exato ou pelo ID. Títulos repetidos são recusados, com todos os IDs correspondentes; um número de `pages` evita essa ambiguidade.
- Ao criar com o número de uma seção sozinho, o comando mostra o bloco de anotações e a seção e pede confirmação, com Não como padrão. Em um script não interativo, use um ID de seção ou um número junto com `--listing <id>`.
- `read` converte o HTML da página em texto. Imagens e anexos são citados pelo nome, não baixados.
- `create` grava o texto como parágrafos. Ele nunca altera uma página existente.
- O Graph pode ser lento. As chamadas esperam até 60 segundos; quando o tempo se esgota, sai uma linha de recuperação em vez de um traceback do Python. Se o tempo de `create` se esgotar, confira a seção antes de tentar de novo: a página pode existir.
- Com uma conta corporativa ou de estudante e o escopo `.All`, os Blocos de Anotações de Classe e os compartilhados com você estão incluídos. Uma conta pessoal usa `Notes.ReadWrite`.

Os nomes continuam disponíveis quando forem úteis:

```bash
co onenote pages "Lab notes"
co onenote read "Week 5"
co onenote create "Lab notes" "Week 6" "From a script"
```

## Comandos de fonte do REM

`co onenote changes` e `co onenote show` são os dois comandos JSON aos quais uma fonte do REM responde (DD-081). O escopo é passado na linha de comando; eles não leem nenhum estado do REM nem gravam nada, então funcionam igual em um shell comum:

```bash
co onenote ls --ids                                                  # find the section ID
co onenote changes --since 2026-11-20T00:00:00Z --section 1-example --json
co onenote show 0-example --section 1-example --json
```

- `changes --json` imprime `{"since", "until", "items": [{"id", "version", "time", "title", "link"}]}`, da mudança mais antiga para a mais recente. Ele lê somente os metadados das páginas, nunca o conteúdo. `until` é registrado antes de a leitura começar; passe-o como o próximo `--since`. `version` e `time` são o `lastModifiedDateTime` do Graph, o único marcador de revisão de página que o OneNote expõe.
- `show --json` imprime `{"id", "version", "time", "created", "title", "text", "author": null, "link", "section_id", "notebook_id"}`. Ele aceita `<id>` ou `onenote:<id>`. Com `--section`, uma página que está em qualquer outra seção é recusada antes que o conteúdo seja lido. O Graph não informa o autor da página, então `author` é `null`.
- A seção precisa estar na lista de blocos de anotações da própria conta conectada (`co onenote ls`). Textos ou títulos que parecem uma credencial são substituídos por `[withheld: possible credential]`; um link que não seja https em um host da Microsoft, ou que contenha um token, é devolvido como `null`.
- O código de saída 0 indica uma leitura completa, inclusive com `items` vazio. O código 1 indica uma falha de login, escopo, Graph ou paginação; mais de 1000 páginas alteradas são recusadas, não truncadas. O código 2 indica um argumento inválido, como `--since` sem fuso horário. As falhas vão para o stderr com uma linha `Next:`; stdout nunca traz um resultado parcial.

## Para agentes

```python
from connectonion import Agent, OneNote

agent = Agent("notes", tools=[OneNote()])
agent.input("What did I write about the week 5 results?")
```

`OneNote()` expõe `list_notebooks`, `list_sections`, `list_pages`, `list_recent_pages`, `read_page`, `read_page_by_title` e `create_page`; os números de linha do terminal não mudam esses métodos do agente. Ele usa as mesmas credenciais, a mesma renovação e as mesmas novas tentativas por limite de requisições que `Outlook()`.

## Quando ele recusa

| Mensagem | O que fazer |
| --- | --- |
| `Missing Microsoft Notes.ReadWrite scope` | `co auth microsoft` (faça login de novo; um login anterior à 1.8.9 não pedia o OneNote) |
| `OneNote refused this sign-in (HTTP 401)` | Execute `co auth microsoft` para obter `Notes.ReadWrite` em uma conta pessoal. |
| `No section named …` | `co onenote ls` para ver os nomes e IDs exatos |
| `Several sections are named …` | passe o ID da seção |
