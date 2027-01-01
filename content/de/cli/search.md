---
title: "Websuche-CLI für KI-Agenten mit JSON-Ausgabe | ConnectOnion"
description: "Suche im Terminal im Web und lies Seiten als Markdown. Du erhältst Gemini-Antworten auf Basis der Google-Suche oder kostenlose DuckDuckGo-Ergebnisse, als Text oder JSON."
heading: "Websuche-CLI für KI-Agenten: co search und co fetch"
source: "8470d27048a5"
anchors: ["install-and-sign-in","search-engines","co-search-query","co-fetch-url"]
---

Die Web-Tools von `co ai` als Befehle. Jeder Skill, der für „such im Web“ die Shell nutzt, hat damit etwas zum Ausführen, und du siehst genau, was der Agent gesehen hat.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## Installieren und anmelden

```bash
pip install connectonion
co auth
```

`co search` und `co fetch` gehören zum stabilen ConnectOnion-Paket. `co auth` meldet dich bei OpenOnion an. Die Engine `co` akzeptiert auch `OPENONION_API_KEY`.

## Suchmaschinen

| Engine | Was sie zurückgibt | Anmeldung | Abrechnung | Ausweichweg |
| --- | --- | --- | --- | --- |
| `auto` (Standard) | Versucht Serper, dann Brave, wenn diese Schlüssel gesetzt sind; danach `co`; danach DuckDuckGo | Hängt von der Engine ab, die antwortet | Hängt von der Engine ab, die antwortet | Das ist die Ausweichkette. `auto` liefert nicht immer Google-Ergebnisse. |
| `co` | Eine Gemini-Antwort auf Basis der Google-Suche plus zitierte Seiten (OpenOnion `/api/v1/search`) | `co auth` oder `OPENONION_API_KEY` | ConnectOnion-Guthaben | Keiner. Eine ausdrücklich gewählte Engine weicht nicht aus. |
| `serper` | Organische Google-Ergebnisse | `SERPER_API_KEY` | Dein Serper-Schlüssel | Keiner. Eine ausdrücklich gewählte Engine weicht nicht aus. |
| `brave` | Brave-Ergebnisse | `BRAVE_API_KEY` | Dein Brave-Schlüssel | Keiner. Eine ausdrücklich gewählte Engine weicht nicht aus. |
| `ddg` | DuckDuckGo-HTML-Ergebnisse | Keine | Kostenlos, kein Schlüssel | Keiner. Eine ausdrücklich gewählte Engine weicht nicht aus. |

`auto` stoppt bei der ersten Engine, die antwortet, auch wenn die Ergebnisliste leer ist, und versucht die nächste Engine nicht.

`--json` gibt `{engine, answer, results:[{title,url,snippet}], notes}` aus. `co fetch URL` liest eine Seite als Markdown; `--prompt` / `-p` verbraucht Guthaben, `--max-chars` ist standardmäßig 20000, und `--json` steht bereit. Das ist kein offizielles Google-Werkzeug.

Eine Anleitung für Coding-Agenten steht in der [Google-Search-CLI für Coding-Agenten](/guides/google-search-cli).

## co search QUERY

| Option | Bedeutung |
| --- | --- |
| `--engine, -e` | `auto` (Standard), `co`, `serper`, `brave`, `ddg`, siehe [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md) |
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
