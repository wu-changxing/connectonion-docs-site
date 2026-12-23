---
title: "Choisir la configuration globale ou celle d’un projet | ConnectOnion"
description: "Choisissez le keys.env global ou un fichier de projet explicite avec co --env-file. Comprenez les priorités du processus et les identifiants de fournisseur traités par compte entier."
heading: "Choix de l’environnement (implémentation 1.8.4)"
source: "b98931fd1947"
anchors: ["seeing-and-editing-the-selected-file","auth-refresh-and-identity","migration-from-183","recovery"]
---

Tous les réglages dotenv gérés par ConnectOnion utilisent par défaut `~/.co/keys.env`, quel que soit le dossier de travail. Une variable `AGENT_CONFIG_PATH` héritée sélectionne un autre dossier global et son `keys.env`. Un fichier dotenv ne peut pas rediriger ce chemin. `co init` initialise la configuration et l’identité globales. Il rejette `--env-file` avec le code de sortie 2 ; omettez ce sélecteur pour l’initialisation globale.

Lancez `co` pour un court guide des commandes et des exemples de configuration, ou `co --help` pour la liste complète des commandes. `co init ./` initialise explicitement un projet.

Pour utiliser explicitement un fichier de projet, placez l’option **avant** la commande :

```sh
co gmail inbox
co --env-file /path/to/project/.env gmail inbox
co --env-file /path/to/project/.env auth google
co --env-file /path/to/project/.env auth microsoft
co --env-file /path/to/project/.env status
```

Le fichier sélectionné remplace le fichier env global ; il n’y a pas de repli clé par clé. Si un fichier sélectionné explicitement est manquant, illisible ou mal formé, la commande échoue avec le code 2 avant de s’exécuter, sauf `co env`, qui fonctionne avec n’importe quel fichier sélectionné pour pouvoir nommer le fichier manquant ou la ligne fautive. Les chemins relatifs partent du dossier de travail de l’appel. Les chemins absolus donnent la même sélection depuis n’importe quel dossier.

## Voir et modifier le fichier sélectionné

`co env` montre ce que contient le fichier sélectionné, lesquelles de ses valeurs sont remplacées par le shell et quel enregistrement de fournisseur est ignoré parce que le processus en fournit un autre. `co env set KEY VALUE` et `co env unset KEY` le modifient sur place, sous le même verrou que l’actualisation des fournisseurs. Les champs de compte d’un fournisseur sont refusés par `set` et supprimés par `unset` comme un enregistrement entier : une modification ne peut donc jamais amener un enregistrement à décrire deux comptes. Voir [`co env`](env.md).

```sh
co env                                  # global ~/.co/keys.env
co --env-file /path/to/project/.env env # the project file, same selector rule
co env set OPENAI_API_KEY sk-...
```

Un agent hébergé ajoute une couche : `host()` (ce que lance `python agent.py`) lit aussi le `.env` du projet, avec une priorité inférieure à l’environnement du processus et supérieure à `~/.co/keys.env`. C’est là que `co create` écrit le `CO_INVITE_CODE` de l’agent. Les commandes `co` elles-mêmes ne reprennent toujours jamais un `.env` du dossier où elles sont lancées. Voir [host()](../network/host.md).

Les variables de processus héritées priment sur les réglages du fichier. Pour Google et Microsoft, fournir une seule variable de jeton d’accès, de jeton d’actualisation, d’expiration, de scope ou d’e-mail sélectionne **tout l’enregistrement du processus**. Les champs manquants restent manquants ; ils ne sont jamais empruntés à une autre source. Au démarrage, la CLI attend la sélection du fichier avant de charger les réglages : un fichier global mal formé ne peut donc pas bloquer un fichier valide sélectionné explicitement. Les imports ordinaires du SDK continuent de charger immédiatement les réglages globaux. Un client fixe son enregistrement à sa construction. Si l’environnement change ensuite, il faut construire un autre client.

## Autorisation, actualisation et identité

Les clients Gmail, Drive, Agenda et YouTube de Google partagent le même enregistrement Google. Outlook et le calendrier Microsoft partagent l’enregistrement Microsoft. Les noms existants restent : `<PROVIDER>_ACCESS_TOKEN`, `REFRESH_TOKEN`, `TOKEN_EXPIRES_AT`, `SCOPES`, `EMAIL`. Aucun second stockage global n’est créé.

Le consentement écrit un enregistrement complet dans le fichier sélectionné. L’actualisation conserve l’e-mail, les scopes et le jeton d’actualisation quand le fournisseur les omet. L’actualisation d’identifiants hérités du processus reste en mémoire ; elle ne peut pas écraser un fichier qui contient un autre compte. Utilisez la sélection de fichier pour des actualisations durables.

L’actualisation dans un fichier maintient un verrou interprocessus limité dans le temps pendant l’appel réseau et l’enregistrement atomique. Un processus en attente réutilise un jeton valide plus récent pour le même e-mail vérifié ou pour une autorisation d’actualisation inchangée. Un changement de compte échoue avant l’écriture. Si un ancien enregistrement n’a ni e-mail ni jeton d’actualisation correspondants, réessayez avec un nouveau client ; le résolveur ne peut pas prouver qu’il s’agit toujours du même compte. Les écritures conservent les réglages sans rapport et, sous Unix, réservent les permissions du fichier à son propriétaire.

Aucun scope n’est inventé. Quand les métadonnées de scope manquent, c’est l’opération réelle chez le fournisseur qui établit la permission ; les diagnostics les signalent comme métadonnées incomplètes. Une actualisation réussie peut récupérer les métadonnées de scope réelles du fournisseur. L’API fait toujours autorité, et une opération refusée sort avec un code non nul.

L’identité de signature par défaut est elle aussi globale. `--env-file`, s’il est donné, utilise l’identité du `.co` voisin du fichier sélectionné quand elle existe, sinon l’identité globale. Côté SDK, `project_identity(co_dir=...)` explicite reste pris en charge. Les clés et fichiers de projet existants sont conservés. `co create` et l’initialisation explicite d’un projet restent disponibles.

## Migrer depuis la 1.8.3

Les PR #1381/#1382 avaient mis en place un chargement canonique donnant la **priorité au projet**. Le changement de la 1.8.4 remplace volontairement cette politique. `--env-file` est l’unique sélecteur de la CLI. Aucune commande `co env` n’existait avant la 1.8.4 ; celle ajoutée dans la 1.8.4 montre et modifie le fichier choisi par le sélecteur, et ne sélectionne jamais de fichier elle-même.

Les applications qui importent `connectonion` ne chargent désormais que les réglages globaux. Pour garder l’environnement propre à un projet, chargez explicitement son fichier dans votre application avant d’importer ConnectOnion, ou fournissez des variables de processus par votre lanceur. Ces valeurs deviennent alors une configuration de processus dont l’appelant est responsable.

Pour l’automatisation en CLI, remplacez `co gmail ...` par `co --env-file /absolute/.env gmail ...` partout où le compte du projet est voulu. Gardez tous les champs d’un compte dans ce fichier. Ne copiez pas de scopes ni d’e-mail depuis un autre enregistrement pour faire paraître connecté un enregistrement incomplet. Les anciens fichiers de projet ne sont ni réécrits ni supprimés automatiquement.

Le déploiement utilise lui aussi l’env sélectionné. Avec le fichier global par défaut, les identifiants Google/Microsoft personnels et les champs d’identité de l’opérateur sont exclus de ce qui est exporté ; un `--env-file` explicite choisit le fichier d’application à exporter. L’environnement complet du système n’est jamais exporté. Un chemin env dans `host.yaml` ne sélectionne plus implicitement un fichier de projet ; adaptez la commande de déploiement pour le sélectionner explicitement.

## Reprise

| Échec | Code | Commande suivante |
| --- | --- | --- |
| Fichier sélectionné manquant, illisible ou mal formé | 2 | `co env` avec le même sélecteur : la commande nomme la ligne fautive, ou `co env set` crée un fichier manquant |
| Fournisseur non configuré ou explicitement révoqué | 1 | `co auth google` ou `co auth microsoft`, avec le même sélecteur |
| Clé du courtier OpenOnion manquante ou rejetée | 1 | `co auth` |
| Échec du réseau ou du fournisseur, réponse d’actualisation non valide, changement de compte simultané | 1 | `co status`, puis retentez la lecture voulue |
| Refus de permission réel de Google/Graph | 1 | La commande d’autorisation du fournisseur affichée par l’opération en échec |

`co env`, `co status`, `co doctor` et `co keys` inspectent les mêmes sources sélectionnées. Par défaut, les diagnostics montrent la source et l’état, jamais la valeur des jetons. N’utilisez pas `--reveal` dans des logs partagés. Une commande de fournisseur qui ne trouve aucun jeton, ou trouve un enregistrement incomplet, nomme la source qu’elle a lue et renvoie à `co env` avant sa ligne `Next: co auth …`. Ce document décrit la branche d’implémentation, pas une version 1.8.4 publiée.

La vue d’ensemble de l’environnement masque toutes les valeurs par défaut ; `co env --json` expose les mêmes sources masquées pour les scripts. `co env get` suit la sélection par enregistrement entier du fournisseur au lieu de compléter les champs de compte manquants depuis une autre source.
