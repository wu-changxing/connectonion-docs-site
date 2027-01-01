---
title: "CLI de recherche web pour agents IA avec sortie JSON | ConnectOnion"
description: "Cherchez sur le web depuis le terminal et lisez les pages en Markdown. Obtenez des réponses Gemini fondées sur Google Search ou des résultats DuckDuckGo gratuits, en texte ou en JSON."
heading: "CLI de recherche web pour agents IA : co search et co fetch"
source: "8470d27048a5"
anchors: ["install-and-sign-in","search-engines","co-search-query","co-fetch-url"]
---

Les outils web de `co ai`, sous forme de commandes. Tout skill qui passe par le shell pour « chercher sur le web » a ainsi quelque chose à lancer, et vous voyez exactement ce que l’agent a vu.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## Installer et se connecter

```bash
pip install connectonion
co auth
```

`co search` et `co fetch` sont fournis avec le paquet stable de ConnectOnion. `co auth` vous connecte à OpenOnion. Le moteur `co` accepte aussi `OPENONION_API_KEY`.

## Moteurs de recherche

| Moteur | Ce qu’il renvoie | Authentification | Facturation | Repli |
| --- | --- | --- | --- | --- |
| `auto` (par défaut) | Essaie Serper, puis Brave, si ces clés sont définies ; puis `co` ; puis DuckDuckGo | Selon le moteur qui répond | Selon le moteur qui répond | C’est la chaîne de repli. `auto` ne renvoie pas toujours des résultats Google. |
| `co` | Une réponse Gemini fondée sur Google Search, plus les pages citées (OpenOnion `/api/v1/search`) | `co auth` ou `OPENONION_API_KEY` | Crédits ConnectOnion | Aucun. Un moteur explicite ne bascule pas vers un autre. |
| `serper` | Résultats organiques Google | `SERPER_API_KEY` | Votre clé Serper | Aucun. Un moteur explicite ne bascule pas vers un autre. |
| `brave` | Résultats Brave | `BRAVE_API_KEY` | Votre clé Brave | Aucun. Un moteur explicite ne bascule pas vers un autre. |
| `ddg` | Résultats HTML DuckDuckGo | Aucune | Gratuit, sans clé | Aucun. Un moteur explicite ne bascule pas vers un autre. |

`auto` s’arrête au premier moteur qui répond, même si la liste de résultats est vide, et n’essaie pas le moteur suivant.

`--json` affiche `{engine, answer, results:[{title,url,snippet}], notes}`. `co fetch URL` lit une page en Markdown ; `--prompt` / `-p` utilise des crédits, `--max-chars` vaut 20000 par défaut, et `--json` est disponible. Ce n’est pas un outil officiel de Google.

Pour un parcours destiné aux agents de code, voir la [CLI Google Search pour agents de code](/guides/google-search-cli).

## co search QUERY

| Option | Signification |
| --- | --- |
| `--engine, -e` | `auto` (par défaut), `co`, `serper`, `brave`, `ddg` ; voir [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md) |
| `--count, -n` | De 1 à 20 résultats (10 par défaut) |
| `--json` | `{"engine", "answer", "results": [{"title","url","snippet"}], "notes"}` sur stdout (`answer` seulement avec `co`) |

La commande se termine avec le code 0 quand il y a des résultats ; l’indication sur stderr nomme `co fetch <first result>`. Elle se termine avec le code 1 quand le moteur n’a pas pu répondre, avec une étape suivante. Si vous n’avez plus de crédits :

```
$ co search "python docs" --engine co
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: ...
Next: co search 'python docs' --engine ddg
```

`co` prélève chaque requête sur vos crédits ConnectOnion (`co status` affiche le solde). Votre propre `SERPER_API_KEY` ou `BRAVE_API_KEY` dans `.env` est utilisée en premier si elle est définie : `co env set SERPER_API_KEY <key>`.

## co fetch URL

| Option | Signification |
| --- | --- |
| `--prompt, -p` | Une question ; un petit modèle y répond à partir de la page au lieu de l’afficher |
| `--max-chars` | Longueur maximale du texte de page affiché (20000 par défaut) |
| `--json` | `{"url","status","content_type","title","markdown","redirect"}` |

Les adresses privées et locales sont refusées (code 1, `Next: curl -sL <url>`). Une redirection vers un autre site est affichée, pas suivie, et l’indication est `co fetch <target>`. Pour les pages qui ont besoin de JavaScript : `co browser`.
