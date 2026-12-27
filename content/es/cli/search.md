---
title: "CLI de búsqueda web para agentes (co search, co fetch) | ConnectOnion"
description: "Una CLI de búsqueda web: busca desde la terminal y lee cualquier página como Markdown. Usa respuestas basadas en Google con créditos, o DuckDuckGo gratis."
heading: "CLI de búsqueda web (`co search`, `co fetch`)"
source: "dca55f0c1c31"
anchors: ["co-search-query","co-fetch-url"]
---

Las herramientas web de `co ai`, como comandos. Cualquier skill que use el shell para "buscar en la web" tiene algo que ejecutar, y tú puedes ver exactamente lo que vio el agente.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## co search QUERY

| Opción | Significado |
| --- | --- |
| `--engine, -e` | `auto` (por defecto), `co`, `serper`, `brave`, `ddg`; consulta [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md#web_searchquery-engineauto-count10) |
| `--count, -n` | De 1 a 20 resultados (por defecto, 10) |
| `--json` | `{"engine", "answer", "results": [{"title","url","snippet"}], "notes"}` en stdout (`answer` solo con `co`) |

Con resultados, termina con código 0; la sugerencia de stderr indica `co fetch <first result>`. Si el motor no pudo contestar, termina con código 1 y un único paso siguiente. Sin créditos:

```
$ co search "python docs" --engine co
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: ...
Next: co search 'python docs' --engine ddg
```

`co` cobra cada consulta de tus créditos de ConnectOnion (`co status` muestra el saldo). Si defines tu propia `SERPER_API_KEY` o `BRAVE_API_KEY` en `.env`, se usa primero: `co env set SERPER_API_KEY <key>`.

## co fetch URL

| Opción | Significado |
| --- | --- |
| `--prompt, -p` | Una pregunta; un modelo pequeño contesta a partir de la página en lugar de imprimirla |
| `--max-chars` | Longitud máxima del texto de la página que se imprime (por defecto, 20000) |
| `--json` | `{"url","status","content_type","title","markdown","redirect"}` |

Se rechazan las direcciones privadas y locales (código 1, `Next: curl -sL <url>`). Una redirección a otro sitio se imprime, pero no se sigue, y la sugerencia es `co fetch <target>`. Para páginas que necesitan JavaScript: `co browser`.
