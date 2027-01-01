---
title: "CLI de busca na web para agentes de IA com saída JSON | ConnectOnion"
description: "Pesquise na web pelo terminal e leia páginas em Markdown. Obtenha respostas do Gemini embasadas no Google Search ou resultados gratuitos do DuckDuckGo, em texto ou JSON."
heading: "CLI de busca na web para agentes de IA: co search e co fetch"
source: "8470d27048a5"
anchors: ["install-and-sign-in","search-engines","co-search-query","co-fetch-url"]
---

As ferramentas web do `co ai` em forma de comandos. Qualquer skill que recorra ao shell para "buscar na web" tem o que executar, e você vê exatamente o que o agente viu.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## Instalar e entrar

```bash
pip install connectonion
co auth
```

`co search` e `co fetch` vêm no pacote estável do ConnectOnion. `co auth` entra no OpenOnion. O mecanismo `co` também aceita `OPENONION_API_KEY`.

## Mecanismos de busca

| Mecanismo | O que devolve | Autenticação | Cobrança | Alternativa |
| --- | --- | --- | --- | --- |
| `auto` (padrão) | Tenta Serper e depois Brave se essas chaves estiverem definidas; depois `co`; depois DuckDuckGo | Depende do mecanismo que responder | Depende do mecanismo que responder | Esta é a cadeia de alternativas. `auto` nem sempre devolve resultados do Google. |
| `co` | Uma resposta do Gemini embasada no Google Search, mais as páginas citadas (OpenOnion `/api/v1/search`) | `co auth` ou `OPENONION_API_KEY` | Créditos do ConnectOnion | Nenhuma. Um mecanismo explícito não passa para outro. |
| `serper` | Resultados orgânicos do Google | `SERPER_API_KEY` | Sua chave do Serper | Nenhuma. Um mecanismo explícito não passa para outro. |
| `brave` | Resultados do Brave | `BRAVE_API_KEY` | Sua chave do Brave | Nenhuma. Um mecanismo explícito não passa para outro. |
| `ddg` | Resultados HTML do DuckDuckGo | Nenhuma | Grátis, sem chave | Nenhuma. Um mecanismo explícito não passa para outro. |

`auto` para no primeiro mecanismo que responde, mesmo que a lista de resultados esteja vazia, e não tenta o próximo mecanismo.

`--json` imprime `{engine, answer, results:[{title,url,snippet}], notes}`. `co fetch URL` lê uma página como Markdown; `--prompt` / `-p` usa créditos, `--max-chars` padrão é 20000 e `--json` está disponível. Não é uma ferramenta oficial do Google.

Para um passo a passo voltado a agentes de código, veja a [CLI do Google Search para agentes de código](/guides/google-search-cli).

## co search QUERY

| Opção | Significado |
| --- | --- |
| `--engine, -e` | `auto` (padrão), `co`, `serper`, `brave`, `ddg`; veja [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md) |
| `--count, -n` | de 1 a 20 resultados (padrão 10) |
| `--json` | `{"engine", "answer", "results": [{"title","url","snippet"}], "notes"}` no stdout (`answer` só vem do `co`) |

Sai com 0 quando há resultados; a dica no stderr indica `co fetch <first result>`. Sai com 1 quando o mecanismo não conseguiu responder, com um próximo passo. Sem créditos:

```
$ co search "python docs" --engine co
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: ...
Next: co search 'python docs' --engine ddg
```

O `co` cobra cada consulta dos seus créditos do ConnectOnion (`co status` mostra o saldo). Se você tiver definido sua própria `SERPER_API_KEY` ou `BRAVE_API_KEY` no `.env`, ela é usada primeiro: `co env set SERPER_API_KEY <key>`.

## co fetch URL

| Opção | Significado |
| --- | --- |
| `--prompt, -p` | Uma pergunta; um modelo pequeno responde com base na página, em vez de imprimi-la |
| `--max-chars` | Tamanho máximo do texto da página impresso (padrão 20000) |
| `--json` | `{"url","status","content_type","title","markdown","redirect"}` |

Endereços privados e locais são recusados (código de saída 1, `Next: curl -sL <url>`). Um redirecionamento para outro site é impresso, não seguido, e a dica é `co fetch <target>`. Para páginas que precisam de JavaScript, use `co browser`.
