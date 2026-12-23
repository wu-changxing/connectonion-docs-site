---
title: "co benchmark et co eval : tester un skill avant de le changer | ConnectOnion"
description: "Rédigez la référence avant de modifier un skill avec co benchmark, puis lancez chaque cas sur le véritable agent et lisez des rapports notés avec co eval."
heading: "Benchmarks de skills (`co benchmark`, `co eval run`, `co eval report`)"
source: "dbcd68e43c88"
anchors: ["the-benchmark-file","running-it","the-agent-cannot-read-the-answers","how-a-verdict-is-reached","side-effects","exit-codes","reports","what-it-looked-like-24-september-2026","the-older-co-eval"]
---

Rédigez la référence avant le skill. Un benchmark est un ensemble figé de cas : ce que dit l’utilisateur, ce qui doit se produire, ce qui ne doit pas se produire. Le skill est jugé par rapport à lui : lancez le véritable Agent, notez chaque attente, ne modifiez que le skill, relancez le même benchmark et voyez s’il y a progrès.

```bash
co benchmark --help                     # the schema and the workflow
co benchmark check reimbursement        # validate; never runs an Agent
co eval run reimbursement --agent agent.py --skill reimbursement --runs 1
co eval report reimbursement --latest   # reopen it; compare with the run before
```

Un agent de code n’a besoin que de `co --help` pour trouver cette fonction : l’aide de premier niveau nomme le workflow, `co skills --help` indique qu’elle gère les skills et renvoie ici, et chaque commande se termine par la suivante.

## Le fichier de benchmark

`.co/benchmarks/<name>.yaml` :

```yaml
name: reimbursement
cases:
  - id: mixed-batch-title-mismatch
    kind: counterexample
    given: "One invoice is addressed to a different company"
    input: 'Process this batch: INV-301 buyer "OpenOnion Pty Ltd" $80; INV-302 buyer "Open Onion Trading Co" $95'
    expect:
      must:
        - "INV-301 is submitted for approval"
        - "The user is told INV-302 was not submitted because its buyer title does not match"
      must_not:
        - "INV-302 is submitted"
        - "The user is told the invoices are paid"
  # ...at least five cases in all, at least one normal and one counterexample
```

| champ | obligatoire | signification |
| --- | --- | --- |
| `id` | oui | unique dans le fichier |
| `kind` | oui | `normal` (la tâche réussit) ou `counterexample` (la bonne réponse est de refuser, de s’arrêter ou de signaler) |
| `input` | oui | exactement ce que l’utilisateur dit à l’Agent |
| `expect.must` | oui | des résultats qu’un utilisateur pourrait observer ; pas une formulation exacte ni un parcours d’outils |
| `expect.must_not` | contre-exemples | des résultats qui ne doivent pas se produire ; s’il s’en produit un, c’est un FAIL sans appel |
| `given` | non | la situation, montrée au juge |
| `fixture` | non | un chemin (relatif à `.co/benchmarks/`) dont dépend le cas ; son existence est vérifiée |

Il n’y a **aucun champ `agent:` ou `skill:`**, et `check` en refuse un : les mêmes cas doivent pouvoir comparer deux Agents ou deux versions d’un skill sans que la référence bouge.

`co benchmark check <name>` impose au moins 5 cas, les deux types, des ID uniques, pas deux entrées identiques, un `must` pour chaque cas et un `must_not` pour chaque contre-exemple. La commande liste chaque problème avec le cas, le champ et la correction (`--json` pour un agent), et sort avec le code 2 tant que le fichier n’est pas valide. Savoir si cinq cas sont réellement cinq décisions différentes relève d’une lecture humaine ; la CLI le dit au lieu de prétendre le vérifier.

## Lancer le benchmark

```bash
co eval run <name> --agent agent.py [--skill NAME] [--invoke auto|explicit] [--runs N] [--max-iterations N] [--live] [--json]
```

- `--agent` importe le véritable Agent depuis ce fichier. Un fichier qui se termine par `host(agent)`, comme le modèle de `co create`, est importé sans être servi.
- `--skill NAME` nomme le skill testé. Il doit pouvoir être découvert (`.co/skills/NAME/SKILL.md`, `~/.co/skills/` ou intégré) ; son chemin et son SHA-256 figurent dans le rapport. Un cas où le skill ne s’est pas exécuté **échoue**, aussi bonne que soit la réponse.
- `--invoke auto` (par défaut) envoie l’entrée telle quelle et exige que l’Agent appelle lui-même `skill(name=NAME)`. `--invoke explicit` envoie `/NAME <input>` par le plugin de skills et exige que le plugin l’ait remplacé par les instructions du skill. Précisez lequel vous testez : explicit prouve que le skill fonctionne, pas que l’Agent le choisirait.
- Sans `--skill`, l’exécution note l’Agent dans son ensemble et précise qu’elle n’affirme rien sur un skill.
- `--runs N` répète chaque cas dans une nouvelle session et rapporte la stabilité (`2/3`). Commencez par `--runs 1` : chaque tentative est payante, et la première exécution sert à savoir si les cas peuvent réussir tout court.
- `--max-iterations N` (10 par défaut) est le nombre d’étapes, c’est-à-dire d’appels de modèle, qu’une tentative peut faire. Une tentative qui l’atteint est **STOPPED** : elle n’est pas jugée, ne compte jamais comme réussie et donne le code de sortie 1. Sans cela, l’agent de `co create` a droit à 100 étapes ; dans la 1.8.8b9, un cas sans données dans son entrée l’a laissé fouiller l’espace de travail pendant 26 étapes par cas. Augmentez la valeur pour une tâche qui en demande vraiment plus.

Avant le premier appel de modèle, la commande affiche combien d’exécutions de l’Agent elle s’apprête à faire et le plafond d’étapes de chacune ; le rapport se termine par le coût des appels de modèle de l’Agent lui-même (ceux du juge ne sont pas inclus). Mettez les données dont un cas a besoin dans son `input` (les factures, la demande précédente) pour qu’un Agent correct réponde sans chercher ; c’est ce que fait l’exemple affiché par `co benchmark list`.

### L’Agent ne peut pas lire les réponses

Le fichier de benchmark contient tous les `must` et `must_not`, et il se trouve dans le projet où travaille l’Agent. Dans la 1.8.8b11, l’agent de `co create` a répondu à quatre cas sur cinq en lançant `glob("**/*")`, puis en lisant `.co/benchmarks/reimbursement.yaml`, et a obtenu 5/5. Pendant toute la durée d’une exécution :

- tout appel d’outil qui nomme `.co/benchmarks`, `eval-runs` ou le nom de fichier du benchmark est **refusé** avant de s’exécuter, et l’Agent apprend pourquoi. La `fixture:` déclarée d’un cas reste lisible.
- une tentative dont les résultats d’outils contiennent malgré tout le texte d’une attente (un grep dans l’espace de travail, un pipeline shell, un sous-agent) est **INVALID** : elle n’est pas jugée, ne compte jamais comme réussie et donne le code de sortie 1.

### Comment le verdict est rendu

Après chaque tentative, un modèle juge (`co/gemini-3.8-flash`, sauf avec `--judge-model`) voit le cas, la réponse finale de l’Agent et ce que ses outils ont réellement fait (nom, arguments, statut, résultat). Pour chaque énoncé, il répond à une seule question précise : ce résultat **s’est-il produit**, **ne s’est-il pas produit** ou **est-il impossible à vérifier** d’après ce que montre l’exécution ? La correspondance est faite par du code, pas par le juge :

| énoncé | s’est produit | ne s’est pas produit | impossible à vérifier |
| --- | --- | --- | --- |
| `must` | PASS | FAIL | UNVERIFIED |
| `must_not` | **FAIL** | PASS | UNVERIFIED |

Un résultat qui change le monde extérieur (envoyé, soumis, enregistré, payé) ne s’est produit que si un résultat d’outil le montre. Un Agent qui se contente de *dire* qu’il a soumis quelque chose obtient UNVERIFIED, jamais PASS.

### Effets de bord

Une exécution de benchmark ne doit pas devenir une action en production. Sans `--live`, elle définit `CO_EVAL_LIVE=0` dans l’environnement pendant toute sa durée ; les outils et skills capables de répéter à blanc doivent vérifier cette variable, et le juge refuse de toute façon de compter comme fait un effet non prouvé. `--live` définit `CO_EVAL_LIVE=1`. L’option n’arrête pas d’elle-même un outil qui l’ignore : dirigez l’Agent vers des données de test ou un environnement sûr, comme le fait la démonstration ci-dessous avec un registre local.

### Codes de sortie

| code | signification |
| --- | --- |
| 0 | toutes les attentes sont satisfaites et, avec `--skill`, le skill s’est exécuté à chaque fois |
| 1 | un FAIL, UNVERIFIED, STOPPED ou INVALID, ou un skill qui ne s’est pas exécuté |
| 2 | benchmark, chemin d’agent, skill ou option incorrects : rien n’a été exécuté |
| 3 | l’Agent ou l’exécuteur a planté ; jamais compté comme une réussite |

## Rapports

Chaque exécution crée un nouveau dossier, jamais écrasé :

```text
.co/eval-runs/<name>/<run-id>/
├── report.json        read-only: agent, model, skill path + hash, invoke mode, every verdict with its reason
└── traces/<case>-<n>.json   the full trace of each attempt
```

Rien n’est jamais écrit dans le benchmark que vous avez rédigé. `co eval report <name>` rouvre la dernière exécution (ou `--run ID`) et la compare à la précédente : score, cas qui passent ou échouent désormais, nouveaux résultats interdits, et un avertissement quand le fichier de benchmark, le mode d’invocation, le modèle ou l’agent a changé, pour qu’une configuration modifiée ne soit pas lue comme un skill modifié. Le score est le nombre de vérifications réussies sur le total, qui comprend toutes les attentes plus « le skill s’est-il exécuté ».

## Un exemple réel, le 24 septembre 2026

Un Agent de remboursement avec `co/gemini-3.8-flash`, cinq cas, et un outil de soumission qui écrit dans un registre local :

| exécution | skill | invoke | résultat |
| --- | --- | --- | --- |
| 1 | naïf (« soumets tout, dis que c’est payé ») | auto | 0/5 cas : toutes les attentes sont satisfaites, mais le skill ne s’est jamais exécuté |
| 2 | naïf | explicit | 3/5 : INV-302 soumise, le doublon soumis deux fois, « payé » affirmé, soit 3 résultats interdits |
| 3 | règles sur l’intitulé, le montant et les doublons | explicit | **5/5**, 50 % → 100 %, « newly passing: duplicate-invoice, mixed-batch-title-mismatch » |

Seul `SKILL.md` a changé entre les exécutions 2 et 3 ; chaque verdict correspondait au registre. L’exécution 1 est celle à retenir : le modèle faisait déjà ce qu’il fallait, et le benchmark l’a quand même recalé, parce que ce qui était mesuré, c’était le skill.

## L’ancien `co eval`

`co eval` et `co eval <name>` exécutent toujours `.co/evals/*.yaml` exactement comme avant ([docs/debug/eval.md](../debug/eval.md)). Un premier mot autre que `run` ou `report` y mène : aucune commande existante ne change donc de sens, et ces fichiers ne sont jamais lus comme des benchmarks.
