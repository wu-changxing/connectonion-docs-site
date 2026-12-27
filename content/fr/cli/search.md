---
title: "CLI de recherche web pour agents IA (co search, co fetch) | ConnectOnion"
description: "Une CLI de recherche web : cherchez depuis le terminal et lisez n’importe quelle page en Markdown. Réponses fondées sur Google avec vos crédits, ou DuckDuckGo gratuitement."
heading: "CLI de recherche web (`co search`, `co fetch`)"
source: "dca55f0c1c31"
anchors: ["co-search-query","co-fetch-url"]
---

Les outils web de `co ai`, sous forme de commandes. Tout skill qui passe par le shell pour « chercher sur le web » a ainsi quelque chose à lancer, et vous voyez exactement ce que l’agent a vu.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## co search QUERY

| Option | Signification |
| --- | --- |
| `--engine, -e` | `auto` (par défaut), `co`, `serper`, `brave`, `ddg` ; voir [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md#web_searchquery-engineauto-count10) |
| `--count, -n` | De 1 à 20 résultats (10 par défaut) |
| `--json` | `{"engine", "answer", "results": [{"title","url","snippet"}], "notes"}` sur stdout (`answer` seulement avec `co`) |

La commande se termine avec le code 0 quand il y a des résultats ; l’indication sur stderr nomme `co fetch <first result>`. Elle se termine avec le code 1 quand le moteur n’a pas pu répondre, avec une étape suivante. Si vous n’avez plus de crédits :

```
$ co search "python docs" --engine co
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: ...
Next: co search 'python docs' --engine ddg
```

`co` prélève chaque requête sur vos crédits ConnectOnion (`co status` affiche le solde). Votre propre `SERPER_API_KEY` ou `BRAVE_API_KEY` dans `.env` est utilisée en premier si elle est définie : `co env set SERPER_API_KEY <key>`.

## co fetch URL

| Option | Signification |
| --- | --- |
| `--prompt, -p` | Une question ; un petit modèle y répond à partir de la page au lieu de l’afficher |
| `--max-chars` | Longueur maximale du texte de page affiché (20000 par défaut) |
| `--json` | `{"url","status","content_type","title","markdown","redirect"}` |

Les adresses privées et locales sont refusées (code 1, `Next: curl -sL <url>`). Une redirection vers un autre site est affichée, pas suivie, et l’indication est `co fetch <target>`. Pour les pages qui ont besoin de JavaScript : `co browser`.
