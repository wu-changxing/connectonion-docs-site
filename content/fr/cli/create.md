---
title: "co create : créer un projet d’agent prêt en local | ConnectOnion"
description: "Créez un projet d’agent hébergé et préparez, dans la même commande, l’identité locale, le profil, les skills fournis et les index de commandes des agents de code."
heading: "co create : démarrer un nouveau projet d’agent"
source: "1337c1a1c6ea"
anchors: ["what-it-prepares","templates","options"]
---

`co create` crée un nouveau dossier de projet avec le modèle hébergé `co-ai`, puis complète l’identité locale, le profil, les liens vers les skills fournis et les index de commandes des agents de code. Vous pouvez commencer par cette commande sans lancer `co init` d’abord.

```bash
co create my-agent --yes
cd my-agent
co host --agent agent.py
```

Le nom doit être celui d’un nouveau dossier. Pour initialiser un dossier existant, utilisez `co init ./ --yes`, ou ajoutez `--template co-ai` pour obtenir le code du modèle.

## Ce que la commande prépare

| Périmètre | Fichiers et comportement |
| --- | --- |
| Machine | Crée ou réutilise l’identité dans `~/.co/keys/` ; répare `keys.env` s’il manque |
| Profil local | Crée `~/.co/agent.json` s’il manque ; conserve les modifications du profil existant |
| Agents de code | Lie les skills fournis à Codex et Claude Code s’ils sont installés, et actualise leurs index de commandes générés |
| Nouveau projet | `agent.py`, dépendances du modèle et fichiers de conteneur, `.env`, `.co/host.yaml`, documentation du framework et centre de contrôle |
| Accès au projet | Crée un code d’invitation pour le projet et enregistre l’identité créatrice comme admin |
| Dépôt Git | Ajoute à `.gitignore` les exclusions pour les secrets et les fichiers d’exécution |

Les projets utilisent l’identité de la machine ; ils ne reçoivent pas de nouvelle paire de clés de signature. Une configuration globale déjà en place ne fait pas sauter les vérifications des agents de code. Un lien manquant, ou un agent de code installé plus tard, est raccordé à la création d’un autre projet. Les dossiers de skills de l’utilisateur et le texte d’instructions personnalisé hors de l’index généré sont conservés.

L’authentification par clé gérée est tentée quand aucun jeton géré n’est enregistré. Si le backend est indisponible, la création peut continuer avec la configuration locale et vos propres clés de fournisseurs. Une configuration locale complète ne prouve pas qu’un jeton géré est valide. Voir [co init](/cli/init) pour la configuration locale commune et les limites concernant les identifiants.

## Modèles

| Modèle | Usage |
| --- | --- |
| `co-ai` | Agent hébergé par défaut ; spécialisez son rôle et les skills de son projet |
| `custom` | Génère `agent.py` à partir d’une description, avec une clé de modèle disponible |

```bash
co create my-agent --template co-ai --yes
co create site-monitor --template custom --description "Monitor a site and alert me"
```

La génération personnalisée appelle un modèle d’IA. Le modèle de projet par défaut copie le code source fourni. Les anciens noms de modèles comme `minimal` et `browser` ne sont plus disponibles ; la CLI liste les choix possibles quand un modèle est inconnu.

## Options

| Option | Signification |
| --- | --- |
| `NAME` | Nouveau dossier de projet ; omettez-le pour choisir un nom suggéré |
| `--template`, `-t` | `co-ai` (par défaut) ou `custom` |
| `--description` | Ce que doit faire un agent personnalisé |
| `--key` | Clé de fournisseur explicite pour ce projet |
| `--yes`, `-y` | Saute les questions interactives |

Un dossier existant est refusé avant la création de l’identité ou l’authentification, et un nom libre est suggéré. Les projets existants peuvent être actualisés avec `co init ./`. Pour personnaliser le profil et importer d’autres skills, voir [co setup](/cli/setup).

Dans la préversion 1.9.3rc26, relancer l’initialisation actualise aussi un lien symbolique de skill fourni qui pointe vers un ancien paquet ConnectOnion installé. Les dossiers de skills personnels et les liens hors de l’arborescence d’un paquet installé sont conservés. Les champs manquants du profil local reçoivent des valeurs par défaut ; des métadonnées de skill non valides sont conservées, avec l’indication de la façon de les réparer. Les quatre points d’entrée partagent cette préparation.
