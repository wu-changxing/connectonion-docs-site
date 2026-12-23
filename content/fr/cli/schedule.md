---
title: "co schedule : le travail récurrent d’un agent | ConnectOnion"
description: "Définissez les tâches récurrentes de votre agent dans .co/schedule.yaml, puis consultez, vérifiez, lancez, suspendez et reprenez-les avec co schedule."
heading: "Travail planifié : `.co/schedule.yaml` et `co schedule`"
source: "ac0cc05dafaf"
anchors: ["quick-start","entry-fields","how-it-runs","seeing-and-controlling-it-co-schedule","where-results-go"]
---

Un agent peut travailler selon son propre horaire : un rapport tous les lundis à 9 h, une synchronisation toutes les 15 minutes. Vous écrivez l’horaire dans `.co/schedule.yaml` ; l’agent hébergé (le script qui appelle `host(...)`, en local ou après `co deploy`) l’exécute ; `co schedule` l’affiche et vous permet de lancer, de suspendre ou de reprendre une entrée.

L’horloge se trouve dans le processus de l’agent : elle fonctionne donc de la même façon sur macOS, Windows et Linux, sans configurer cron ni systemd (#521).

## Démarrage rapide

```yaml
# .co/schedule.yaml
- name: morning report
  at: "Mon 09:00"
  tz: Australia/Sydney
  run: "Summarise last week's orders and email the team"

- name: sync
  every: 15m
  exec: "python scripts/sync.py"
```

```bash
co schedule check        # does the scheduler read it the way you meant?
co schedule              # what runs next, what ran last, how it went
```

Démarrez l’agent hébergé (`python agent.py` s’il appelle `host(...)`, ou `co deploy`) : les entrées s’exécutent à partir de ce moment.

## Champs d’une entrée

| champ | signification |
| --- | --- |
| `name` | Le nom sous lequel l’entrée est affichée et désignée (`co schedule run <name>`). Par défaut, le texte de `run` ou d’`exec`. Il doit être unique. |
| `run` | Un prompt. Il s’exécute comme un tour de l’agent, par la même voie qu’un message envoyé à l’agent, et arrive dans `.co/session_results.jsonl` comme toute autre session. |
| `exec` | Une commande shell, exécutée dans le dossier du projet. Elle est enregistrée avec son code de sortie et, en cas d’échec, la fin de stderr. Utilisez-la pour un travail déterministe : un modèle qui dit « j’ai lancé le script » ne prouve pas que le script a tourné (#709). Limitée à 10 minutes ; au-delà, la commande et tout ce qu’elle a démarré sont tués, et l’exécution est enregistrée comme `failed`. |
| `every` | Un intervalle : `30s`, `15m`, `2h`, `1d`. Il doit être supérieur à zéro. |
| `at` | Une heure : `"09:00"` (chaque jour) ou `"Mon 09:00"` (chaque semaine). |
| `tz` | Le fuseau horaire IANA pour `at`, par exemple `Australia/Sydney`. UTC par défaut. |

Chaque entrée doit avoir exactement un champ parmi `run` et `exec`, et un parmi `every` et `at`.

## Fonctionnement

- **Un contrôle par minute.** Chaque minute, l’agent repère les entrées arrivées à échéance, marque chacune `running` dans `.co/schedule-state.json` et l’exécute dans sa propre tâche. Une entrée lente n’en retarde jamais une autre, et une entrée prise en charge démarre même si la gestion interne de ce contrôle échoue.
- **Un seul exemplaire à la fois.** Si une entrée tourne encore quand revient son échéance, cette échéance est sautée et le log le signale. Une entrée qui déborde à chaque fois a un intervalle mal réglé.
- **Rattrapage, une seule fois.** Une exécution manquée pendant que l’agent était arrêté se lance au contrôle suivant, une seule fois, quel que soit le nombre d’exécutions manquées. Une nouvelle entrée `at` ne rattrape pas les échéances antérieures à sa création.
- **Un seul planificateur par cluster.** Avec `--workers N`, un seul worker prend chaque contrôle : une entrée n’est donc pas lancée N fois.
- **Les modifications s’appliquent à chaud.** Le fichier est relu à chaque contrôle. Une entrée que l’agent écrit dans `schedule.yaml` pendant qu’il tourne démarre sans redémarrage.
- **Une entrée incorrecte est écartée, sans tout arrêter.** Elle est signalée au démarrage et par `co schedule check` ; les autres entrées continuent.

## Voir et contrôler : `co schedule`

| commande | ce qu’elle fait | écrit |
| --- | --- | --- |
| `co schedule` / `co schedule list` | pour chaque entrée : fréquence, prochaine exécution, dernière exécution, statut, raison de l’échec, ID de session, suspension. `--json` pour les scripts. | rien |
| `co schedule check` | valide `schedule.yaml` exactement comme le planificateur le lit ; se termine avec le code 1 en nommant chaque entrée ignorée | rien |
| `co schedule run <name>` | exécute l’entrée au prochain contrôle, même si elle est suspendue ou pas encore à échéance ; si elle tourne déjà, au premier contrôle après la fin de cette exécution | l’état de la planification |
| `co schedule pause <name>` | empêche l’entrée de se lancer | l’état de la planification |
| `co schedule resume <name>` | la remet à son horaire | l’état de la planification |

`run`, `pause` et `resume` écrivent dans `.co/schedule-state.json`, jamais dans `schedule.yaml`. Le fichier d’état appartient à la machine où tourne l’agent et un déploiement ne l’écrase pas : une suspension survit donc aux redémarrages et aux déploiements. L’agent en marche en tient compte au contrôle suivant, dans la minute. Lancez les commandes dans le dossier du projet de l’agent, sur la machine où il tourne.

La page d’accueil de l’agent affiche le même état dans sa section **Scheduled** : en cours, suspendue, dernière exécution et raison d’un échec.

## Où vont les résultats

| fichier | contenu |
| --- | --- |
| `.co/schedule-state.json` | pour chaque entrée : dernière exécution, statut (`running`, `done`, `failed`), raison de l’échec, ID de session, `paused` |
| `.co/session_results.jsonl` | la session complète de chaque entrée `run` : prompt, transcription, résultat, durée. En HTTP, `GET /sessions` ne montre ces sessions qu’aux administrateurs de l’agent : personne ne les a signées, elles appartiennent donc à l’agent. |

`done` signifie que le tour s’est terminé, pas que le travail a réussi : un modèle qui a répondu « je n’ai pas pu accéder au disque » s’est aussi terminé. Consultez la session, ou utilisez `exec` quand la réussite est un fait qu’une commande peut constater.

Si l’agent s’arrête pendant qu’une entrée tourne, le démarrage suivant enregistre cette exécution comme `failed` avec la raison « the agent stopped during this run ».
