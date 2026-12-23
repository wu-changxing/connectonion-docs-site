---
title: "co setup : personnaliser son profil et importer ses skills | ConnectOnion"
description: "Personnalisez le profil créé par co init, importez votre bibliothèque de skills et réparez l’intégration locale aux agents de code sans remplacer vos propres skills."
heading: "co setup : personnaliser son profil et importer ses skills"
source: "6da5260f966e"
anchors: ["what-setup-prepares","preserve-edits-or-recreate-the-profile","import-a-skill-library","authentication-and-recovery","options"]
---

`co init` prépare l’identité locale, un profil par défaut, les liens vers les skills fournis et les index de commandes des agents de code. Utilisez `co setup` pour personnaliser ce profil et importer les skills que vous gardez dans d’autres outils de code.

```bash
co setup --name my-alias --bio "What I work on"
```

`--no-skills` saute la découverte et la copie de la bibliothèque, ainsi que la génération du manifeste. La commande répare tout de même l’identité, le profil par défaut, les liens vers les skills fournis et les index de commandes.

Pour préparer uniquement cette intégration locale sans importer votre bibliothèque :

```bash
co setup --no-skills
```

## Ce que prépare co setup

| Élément | Comportement |
| --- | --- |
| `~/.co/keys/` | Réutilise l’identité de la machine ; en crée une si elle manque |
| `~/.co/keys.env` | Répare un fichier manquant sans renouveler l’identité ; tente l’authentification par clé gérée pour une nouvelle identité |
| `~/.co/agent.json` | Crée un profil manquant ; `--name` et `--bio`, s’ils sont donnés, ne modifient que ces champs |
| Liens vers les skills fournis | Les lie à Codex et Claude Code s’ils sont installés ; conserve vos propres dossiers de skills |
| Index de commandes généré | Actualise le bloc délimité dans les fichiers d’instructions des agents de code ; conserve votre propre texte |
| `~/.co/skills/` | Découvre et importe votre bibliothèque, sauf avec `--no-skills` |
| `agent.json.skills` | Génère les métadonnées de cette bibliothèque en gardant les choix de publication existants |

Cette préparation s’exécute dans le processus de la CLI en cours. Elle n’a pas besoin d’une autre copie de `co` installée dans le PATH. Chaque lancement vérifie s’il manque quelque chose, même quand l’identité existe déjà.

Le dossier global par défaut est `~/.co/`. Une variable de processus `AGENT_CONFIG_PATH` explicite sélectionne à la fois l’identité, le profil et la bibliothèque de skills de l’utilisateur ; `co skills` et le plugin de skills à l’exécution lisent la même bibliothèque. `co setup`, qui est global, n’accepte pas le sélecteur de projet `--env-file` : il le rejette avant de créer ou de réparer des fichiers.

## Conserver les modifications ou recréer le profil

```bash
# Update only the named fields; keep other profile metadata
co setup --name writing-tools --bio "Tools for writing" --no-skills

# Recreate the complete profile, backing up the old file to agent.json.bak
co setup --name writing-tools --bio "Tools for writing" --force --no-skills
```

Sans option de profil, un profil existant est conservé. Modifier des champs du profil retire la signature précédente pour que le profil modifié puisse être signé à nouveau. `--force` recrée le profil ; il ne remplace pas les dossiers de skills de l’utilisateur et ne force pas une nouvelle copie de la bibliothèque importée. Pour actualiser explicitement un skill importé, utilisez `co skills copy <name> --force`.

## Importer une bibliothèque de skills

La configuration par défaut lance :

```bash
co skills discover
co skills copy --all
co skills manifest
```

Les skills déjà importés sont conservés. Les nouvelles entrées du manifeste utilisent `publish: false` ; les choix de publication existants, les entrées ajoutées à la main et les métadonnées de skill supplémentaires sont gardés. Relisez le profil et la bibliothèque avant de les annoncer :

```bash
co skills list
co announce --dry-run
```

`--dry-run` montre l’annonce proposée sans l’envoyer. Cette configuration ne publie pas de profil d’elle-même. Voir [co skills](/cli/skills) pour la priorité des sources et ce qui voyage avec un projet.

## Authentification et reprise

La commande indique si un jeton OpenOnion est présent, sans l’afficher ni prétendre que le serveur l’a vérifié. Sans jeton, la configuration locale reste disponible et `co auth` est affiché comme action de reprise. Un dossier d’agent de code en lecture seule est sauté, avec une commande de réparation à lancer depuis un shell qui a le droit d’écriture.

```bash
co auth
co skills link
co skills index
```

## Options

| Option | Signification |
| --- | --- |
| `--name`, `-n` | Définit l’alias et le nom ; pour un nouveau profil, la valeur par défaut est `$USER` |
| `--bio`, `-b` | Définit la bio ; dans un profil existant, les champs omis restent inchangés |
| `--force`, `-f` | Recrée `agent.json` et sauvegarde l’ancien profil |
| `--no-skills` | N’importe pas la bibliothèque de l’utilisateur ; garde la réparation de base de l’intégration |

Utilisez [co init](/cli/init) pour l’initialisation locale, `co init ./` pour un projet existant ou [co create](/cli/create) pour un nouveau dossier de projet. Chacune de ces commandes complète la même intégration locale : quel que soit votre point de départ, aucun skill ne reste sans lien.

Dans la préversion 1.9.3rc26, relancer l’initialisation actualise aussi un lien symbolique de skill fourni qui pointe vers un ancien paquet ConnectOnion installé. Les dossiers de skills personnels et les liens hors de l’arborescence d’un paquet installé sont conservés. Les champs manquants du profil local reçoivent des valeurs par défaut ; des métadonnées de skill non valides sont conservées, avec l’indication de la façon de les réparer. Les quatre points d’entrée partagent cette préparation.
