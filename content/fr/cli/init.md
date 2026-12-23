---
title: "co init : configurer votre machine ou un projet | ConnectOnion"
description: "Initialisez l’identité, le profil local, les liens vers les skills fournis et l’index des commandes. Relancez la configuration pour réparer ce qui manque sans perdre vos modifications."
heading: "La commande co init de ConnectOnion"
source: "0deb21e94754"
anchors: ["quick-start","global-setup-no-path","codex-cli-and-browser-sign-in","rem-setup","telling-codex-and-claude-code-that-co-exists","rerun-to-repair-missing-setup","project-setup-explicit-path","options","migrating-scripts"]
---

`co init` prépare l’identité locale, le profil, l’intégration aux agents de code et REM. Pour initialiser un projet, il faut indiquer explicitement un dossier, par exemple `co init ./`.

## Démarrage rapide

```bash
co init                           # identity, profile, skills, command index and first REM notebook
co init --yes                     # same prompt-free global setup
co init --no-rem                  # skip REM setup
co init ./ --yes                  # configuration in this existing project
co init /path/to/project --yes    # configuration in another existing project
co init ./ --template co-ai       # also add the hosted agent template
```

Le chemin doit désigner un dossier existant. Utilisez `co create my-agent` pour créer un nouveau dossier avec le modèle par défaut `co-ai`.

## Configuration globale : sans chemin

`co init` seul crée ou réutilise l’identité de signature dans `~/.co/keys/` et tente l’authentification par clé gérée, en enregistrant les identifiants dans `~/.co/keys.env`. Il crée aussi le profil local `~/.co/agent.json` s’il n’existe pas. Votre profil existant est conservé ; utilisez `co setup --name my-agent --bio "My work" --no-skills` pour ne personnaliser que ces champs.

### Codex CLI et connexion dans le navigateur

`co init` en mode global (y compris avec `--no-rem`) cherche Codex dans cet ordre :

1. `codex` dans le PATH ;
2. `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex` ;
3. `/Applications/Codex.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex`.

Un `CODEX_CMD` défini explicitement est conservé. Une installation autonome antérieure dans `~/.local/bin/codex` est aussi réutilisée quand ce dossier n’est pas dans le PATH. Les tours `codex exec` de REM et `co rem doctor` cherchent Codex de la même façon.

Si aucun n’est disponible, init utilise l’[installateur autonome officiel d’OpenAI](https://github.com/openai/codex#installing-and-running-codex-cli) pour macOS et Linux. Il télécharge le script en HTTPS depuis `https://chatgpt.com/codex/install.sh`, l’enregistre temporairement et lance `sh` avec `CODEX_NON_INTERACTIVE=true` et `CODEX_INSTALL_DIR="$HOME/.local/bin"`. L’[installateur](https://github.com/openai/codex/blob/main/scripts/install/install.sh) contrôle les empreintes SHA-256 de la version avant d’installer. Il ne faut ni npm, ni Homebrew, ni sudo, et aucune question n’est posée pendant l’installation. La commande manuelle équivalente est :

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_NON_INTERACTIVE=true sh
```

Seulement si l’installation autonome échoue, init essaie `npm install -g @openai/codex` quand npm est disponible, puis `brew install --cask codex` sur macOS quand Homebrew est disponible. Le résumé indique le chemin réutilisé, la version installée et son chemin, ou la raison de l’échec avec la commande exacte pour réessayer. Il affiche aussi une ligne pour annuler. L’installateur autonome peut ajouter un bloc PATH `Codex installer` au profil de votre shell ; ouvrez un nouveau terminal pour utiliser `codex` sans son chemin. ConnectOnion peut utiliser tout de suite le chemin complet installé, y compris dans les tours planifiés.

Init vérifie `<resolved CLI> login status`. Si nécessaire, il lance `<resolved CLI> login`, qui ouvre le navigateur pour votre connexion à ChatGPT. Il attend cette tentative 45 secondes au plus, puis vérifie de nouveau l’état. Une annulation, un échec ou une connexion inachevée dans le navigateur n’empêche pas le reste d’init de continuer. REM utilise son repli sur Claude Code s’il est prêt, après avoir vérifié `claude auth status --json` ; sinon, il note que la planification attend la connexion à Codex, termine la configuration locale du carnet et affiche la commande de connexion exacte, suivie de `co rem start`. Un carnet existant et sa planification sont conservés quand vous relancez init.

Pour annuler une installation autonome, supprimez `~/.local/bin/codex`, `~/.local/bin/codex-code-mode-host` et `~/.codex/packages/standalone/` (ou le chemin de paquet affiché si `CODEX_HOME` est défini), puis retirez du profil de votre shell le bloc situé entre `# >>> Codex installer >>>` et `# <<< Codex installer <<<`. Gardez `auth.json`, les sessions et vos autres réglages Codex. Les tâches planifiées conservent `CODEX_HOME` et `CODEX_CMD` s’ils sont définis. Pour une installation par gestionnaire de paquets, utilisez `npm uninstall -g @openai/codex` ou `brew uninstall --cask codex`.

### Configuration de REM

En mode global, `co init` ne pose aucune question de configuration ; si la connexion à Codex manque, le navigateur s’ouvre. La commande prépare `~/.co/rem`, enregistre un consentement donné par init pour les sessions locales de Codex et de Claude Code et pour chaque boîte mail Google et Microsoft authentifiée, met en place l’actualisation régulière avec le planificateur habituel (Codex exec via launchd sur macOS, minuterie systemd de l’utilisateur sur Linux), et construit le premier carnet au premier plan. L’estimation du coût est donnée à titre d’information, sans pause pour confirmer. `--yes` et les exécutions sans terminal font le même travail. Sans boîte mail, la commande continue avec les sessions et affiche `co auth google` / `co auth microsoft`. Une boîte mail connectée plus tard rejoint automatiquement le prochain passage planifié ; une source supprimée explicitement reste supprimée.

La sortie finale nomme le planificateur et explique comment revenir en arrière : `co rem stop` désactive la planification ; `co rem sources` liste les sources et `co rem sources remove SOURCE` en supprime une ; `co auth logout` supprime les identifiants OpenOnion. `co auth` n’a pas de commande pour déconnecter une boîte mail ; révoquez l’accès dans votre compte Google ou Microsoft. Après avoir arrêté l’actualisation, supprimez `~/.co/rem` pour effacer le carnet.

`--no-rem` ignore REM, relancer init en mode global laisse inchangé un REM existant, et `--background` utilise la même étape REM. Utilisez `co rem init` pour reconstruire le carnet. Sans planificateur pris en charge, init construit quand même le carnet et explique comment planifier une synchronisation manuelle. Voir [REM : par où commencer](rem.md#start-here).

La commande ne crée et ne modifie **pas** le `.env`, le `.co/`, l’`agent.py` ni d’autres fichiers de projet du dossier en cours, même quand vous la lancez dans un projet existant.

Les identifiants de fournisseurs déjà enregistrés au niveau global sont conservés. Un `--key` explicite enregistre cette clé de fournisseur au niveau global ; les clés simplement présentes dans l’environnement du processus ou chargées depuis un projet ne sont pas copiées dans le stockage global. Évitez de mettre des secrets dans l’historique de votre shell ; vous pouvez aussi modifier directement le fichier privé des clés.

Si l’authentification ne peut pas aboutir, l’identité locale reste utilisable et la commande vous dit de lancer `co auth` plus tard. Une initialisation locale réussie ne signifie pas que les modèles gérés ou l’e-mail sont authentifiés.

### Faire savoir à Codex et à Claude Code que `co` existe

`co init`, `co init ./`, `co create` et `co setup` font tous deux choses pour les agents de code de cette machine, uniquement pour ceux qui sont installés (leur dossier `~/.codex` ou `~/.claude` existe) :

- ils lancent `co skills link`, pour que les skills fournis avec ConnectOnion apparaissent dans `~/.codex/skills/` et `~/.claude/skills/` ;
- ils écrivent l’index des commandes de ConnectOnion dans `~/.codex/AGENTS.md` et `~/.claude/CLAUDE.md`, entre `<!-- co:begin <version> -->` et `<!-- co:end -->`. Il est généré à partir de la CLI : quelques règles (utiliser `co commands` et `co <cmd> --help` avant un navigateur ou un script ; ne pas chercher d’identifiants) et une ligne par commande de premier niveau.

La commande affiche chaque chemin qu’elle a modifié. Un dossier où elle ne peut pas écrire, comme `~/.codex` dans le bac à sable de Codex, est ignoré avec une ligne qui le signale, et init se termine quand même ; lancez plus tard `co skills link` et `co skills index` hors du bac à sable. Vos propres dossiers de skills sont conservés, même quand vous initialisez un projet avec `--force`. Le texte que vous avez écrit hors des marqueurs n’est jamais touché. Pour retirer le bloc : `co skills index --remove` ; pour l’actualiser sans relancer init : `co skills index`. Les agents démarrés avec `host()` ou `co ai` actualisent d’eux-mêmes un bloc périmé, et `co doctor` signale un bloc absent ou périmé. Voir [co skills index](/cli/skills#co-skills-index).

### Relancer pour réparer ce qui manque

L’initialisation contrôle ces fichiers à chaque exécution, même quand une clé de signature existe déjà. Elle rétablit un `keys.env` absent à partir de cette identité, crée un profil local manquant, répare les liens symboliques rompus vers les skills fournis et connecte un agent de code installé depuis la dernière exécution. Elle conserve l’identité, le profil, les dossiers de skills de l’utilisateur et le texte d’instructions situé hors du bloc généré. Après l’initialisation d’un projet, vous n’avez pas besoin de lancer `co skills link` à part.

Le dossier global est `~/.co/` par défaut ; un `AGENT_CONFIG_PATH` défini explicitement dans le processus sélectionne à la fois son identité, son profil et sa bibliothèque de skills. L’installation du navigateur et la publication restent des commandes distinctes. REM utilise `~/.co/rem`, la même valeur par défaut que `co rem`, indépendamment d’`AGENT_CONFIG_PATH`.

## Configuration d’un projet : chemin explicite

`co init ./` utilise l’identité globale et initialise le dossier choisi. La commande met aussi en place le même profil local, les mêmes skills et le même index des commandes que la configuration globale. Elle ne crée pas de paire de clés propre au projet et n’initialise pas REM.

| Fichier | Comportement |
| --- | --- |
| `.env` | Crée le fichier ou ajoute les identifiants manquants ; conserve les valeurs existantes des fournisseurs et de l’application |
| Entrées d’identité dans `.env` | Actualisées à partir de l’identité globale, y compris après `co reset` |
| `CO_INVITE_CODE` | Créé une fois par projet ; conservé aux exécutions suivantes |
| `.co/host.yaml` | Crée la configuration du projet si elle est absente |
| `.co/docs/` | Actualise la documentation du framework fournie |
| `.co/admins.txt` | Enregistre comme administrateur l’identité qui crée le projet |
| Fichiers de modèle comme `agent.py` | Seulement avec `--template` ; conserve les fichiers existants, sauf avec `--force` |
| `.gitignore` | Ajoute les exclusions de secrets et de fichiers d’exécution quand on initialise dans un dépôt Git |

Les identifiants OAuth personnels de Google et Microsoft et les chemins de configuration propres à la machine ne sont pas copiés des clés globales vers un projet. Gardez `.env` et `keys.env` hors du contrôle de version.

```bash
# Add configuration without generating agent.py
co init ./ --yes

# Add the hosted template
co init ./ --template co-ai --yes

# Generate a custom agent
co init ./ --template custom --description "Monitor a site and alert me"

# Refresh configuration and bundled docs without selecting a code template
co init ./ --yes
```

Les dossiers non vides et les dossiers spéciaux demandent une confirmation, sauf avec `--yes`. `--yes` n’autorise pas à écraser le code d’un modèle existant ; `--force`, si. Considérez le `.co/docs/` actualisé comme une référence générée du framework, pas comme un endroit où ranger vos notes.

## Options

| Option | Signification |
| --- | --- |
| `PATH` | Dossier de projet existant, facultatif ; sans lui, c’est la configuration globale |
| `--key` | Clé de fournisseur explicite : stockage global sans PATH, configuration du projet avec PATH |
| `--yes`, `-y` | Saute les demandes de confirmation du projet |
| `--template`, `-t` | Projet uniquement : `co-ai` ou `custom` ; sans cette option, configuration seule |
| `--description` | Projet uniquement : description pour un modèle personnalisé |
| `--force` | Projet uniquement : permet de remplacer les fichiers de modèle existants |

Les options réservées aux projets échouent sans PATH avant d’écrire le moindre fichier, et affichent un exemple avec `co init ./`.

## Migrer des scripts

Les commandes qui comptaient sur l’initialisation implicite d’un projet doivent ajouter un chemin :

```bash
# Before: co init --yes --template co-ai
co init ./ --yes --template co-ai
```

Les scripts de configuration globale peuvent garder `co init --yes`. `co create` met désormais en place la même configuration locale des agents de code quand il crée un projet. À l’exécution, les variables explicites du processus passent avant le fichier env sélectionné, c’est-à-dire le fichier global `~/.co/keys.env`, sauf si `co --env-file PATH` désigne le fichier d’un projet ; aucune clé manquante n’est reprise d’un fichier à l’autre. `co env` montre ce que contient le fichier sélectionné et `co env set` le modifie. Voir la [référence de la CLI](/cli) pour l’authentification et le diagnostic des identifiants.

Dans la préversion 1.9.3rc26, relancer l’initialisation actualise aussi un lien symbolique de skill fourni qui pointe vers un ancien paquet ConnectOnion installé. Les dossiers de skills personnels et les liens hors de la structure des paquets installés sont conservés. Les champs manquants du profil local reçoivent des valeurs par défaut ; des métadonnées de skill incorrectes sont conservées, avec une indication pour les réparer. Les quatre points d’entrée partagent cette préparation.
