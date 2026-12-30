---
title: "CLI de busca na web para agentes de IA (co search) | ConnectOnion"
description: "Uma CLI de busca na web: pesquise pelo terminal e leia qualquer página em Markdown. Use respostas embasadas no Google com créditos ou o DuckDuckGo de graça, com co search e co fetch."
heading: "CLI de busca na web (`co search`, `co fetch`)"
source: "dca55f0c1c31"
anchors: ["co-search-query","co-fetch-url"]
---

As ferramentas web do `co ai` em forma de comandos. Qualquer skill que recorra ao shell para "buscar na web" tem o que executar, e você vê exatamente o que o agente viu.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## co search QUERY

| Opção | Significado |
| --- | --- |
| `--engine, -e` | `auto` (padrão), `co`, `serper`, `brave`, `ddg`; veja [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md#web_searchquery-engineauto-count10) |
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
