---
title: "Websuche-CLI für KI-Agenten (co search, co fetch) | ConnectOnion"
description: "Eine CLI für die Websuche: Such im Terminal und lies jede Seite als Markdown. Antworten auf Basis von Google gegen Guthaben oder DuckDuckGo kostenlos."
heading: "Websuche-CLI (`co search`, `co fetch`)"
source: "dca55f0c1c31"
anchors: ["co-search-query","co-fetch-url"]
---

Die Web-Tools von `co ai` als Befehle. Jeder Skill, der für „such im Web“ die Shell nutzt, hat damit etwas zum Ausführen, und du siehst genau, was der Agent gesehen hat.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## co search QUERY

| Option | Bedeutung |
| --- | --- |
| `--engine, -e` | `auto` (Standard), `co`, `serper`, `brave`, `ddg`, siehe [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md#web_searchquery-engineauto-count10) |
| `--count, -n` | 1 bis 20 Ergebnisse (Standard 10) |
| `--json` | `{"engine", "answer", "results": [{"title","url","snippet"}], "notes"}` auf stdout (`answer` nur von `co`) |

Mit Ergebnissen ist der Exit-Code 0, und der Tipp auf stderr nennt `co fetch <first result>`. Exit-Code 1 heißt, dass die Suchmaschine nicht antworten konnte. Dazu gibt es einen nächsten Schritt. Wenn das Guthaben aufgebraucht ist:

```
$ co search "python docs" --engine co
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: ...
Next: co search 'python docs' --engine ddg
```

`co` zieht jede Suchanfrage von deinem ConnectOnion-Guthaben ab (`co status` zeigt den Stand). Ein eigener `SERPER_API_KEY` oder `BRAVE_API_KEY` in `.env` wird zuerst genutzt, wenn er gesetzt ist: `co env set SERPER_API_KEY <key>`.

## co fetch URL

| Option | Bedeutung |
| --- | --- |
| `--prompt, -p` | Eine Frage. Ein kleines Modell beantwortet sie anhand der Seite, statt die Seite auszugeben |
| `--max-chars` | Höchstlänge des ausgegebenen Seitentexts (Standard 20000) |
| `--json` | `{"url","status","content_type","title","markdown","redirect"}` |

Private und lokale Adressen werden abgelehnt (Exit-Code 1, `Next: curl -sL <url>`). Eine Weiterleitung auf eine andere Site wird ausgegeben, aber nicht verfolgt, und der Tipp lautet `co fetch <target>`. Für Seiten, die JavaScript brauchen: `co browser`.
