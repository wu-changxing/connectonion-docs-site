---
title: "CLI de búsqueda web para agentes de IA con salida JSON | ConnectOnion"
description: "Busca en la web desde la terminal y lee páginas como Markdown. Obtén respuestas de Gemini basadas en Google Search o resultados gratuitos de DuckDuckGo, en texto o JSON."
heading: "CLI de búsqueda web para agentes de IA: co search y co fetch"
source: "8470d27048a5"
anchors: ["install-and-sign-in","search-engines","co-search-query","co-fetch-url"]
---

Las herramientas web de `co ai`, como comandos. Cualquier skill que use el shell para "buscar en la web" tiene algo que ejecutar, y tú puedes ver exactamente lo que vio el agente.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## Instalar e iniciar sesión

```bash
pip install connectonion
co auth
```

`co search` y `co fetch` vienen con el paquete estable de ConnectOnion. `co auth` inicia sesión en OpenOnion. El motor `co` también acepta `OPENONION_API_KEY`.

## Motores de búsqueda

| Motor | Qué devuelve | Autenticación | Cobro | Alternativa |
| --- | --- | --- | --- | --- |
| `auto` (por defecto) | Prueba Serper y luego Brave si esas claves están definidas; después `co`; después DuckDuckGo | Depende del motor que responda | Depende del motor que responda | Esta es la cadena de alternativas. `auto` no siempre devuelve resultados de Google. |
| `co` | Una respuesta de Gemini basada en Google Search, más las páginas citadas (OpenOnion `/api/v1/search`) | `co auth` o `OPENONION_API_KEY` | Créditos de ConnectOnion | Ninguna. Un motor explícito no pasa a otro. |
| `serper` | Resultados orgánicos de Google | `SERPER_API_KEY` | Tu clave de Serper | Ninguna. Un motor explícito no pasa a otro. |
| `brave` | Resultados de Brave | `BRAVE_API_KEY` | Tu clave de Brave | Ninguna. Un motor explícito no pasa a otro. |
| `ddg` | Resultados HTML de DuckDuckGo | Ninguna | Gratis, sin clave | Ninguna. Un motor explícito no pasa a otro. |

`auto` se detiene en el primer motor que responde, aunque la lista de resultados esté vacía, y no prueba el siguiente motor.

`--json` imprime `{engine, answer, results:[{title,url,snippet}], notes}`. `co fetch URL` lee una página como Markdown; `--prompt` / `-p` usa créditos, `--max-chars` vale 20000 por defecto y también existe `--json`. No es una herramienta oficial de Google.

Para un recorrido pensado para agentes de programación, consulta la [CLI de Google Search para agentes de programación](/guides/google-search-cli).

## co search QUERY

| Opción | Significado |
| --- | --- |
| `--engine, -e` | `auto` (por defecto), `co`, `serper`, `brave`, `ddg`; consulta [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md) |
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
