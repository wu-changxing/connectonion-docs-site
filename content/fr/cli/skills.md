---
title: "co skills : découvrir, importer et lier des skills d’agent | ConnectOnion"
description: "Découvrez et importez votre bibliothèque de skills, liez les skills fournis à vos agents de code et inspectez l’index de commandes que l’initialisation tient à jour."
heading: "co skills : découvrir et importer des skills"
source: "5e5d0cbfe69b"
anchors: ["quick-start","why","which-tier-travels","commands","co-skills-discover","co-skills-copy-ltnamegt","co-skills-link","co-skills-index","co-skills-manifest","co-skills-list","sources","index-format","how-it-composes","see-also"]
---

Parcourez les fichiers de skills de vos agents de code IA (Claude Code, Codex, Cursor, Kiro) et importez ceux que vous voulez dans `~/.co/skills/` pour que ConnectOnion puisse les utiliser.

Un skill qui demande à un agent de chercher sur le web peut lancer la [CLI de recherche web pour agents IA](/cli/search).

## Démarrage rapide

```bash
# Scan every known agent skill directory
co skills discover

# Pull a discovered skill into ~/.co/skills/
co skills copy ship-feature

# Or into this project, which is the tier a deploy carries
co skills copy ship-feature --to-project

# See what's already imported
co skills list

# Link ConnectOnion's own skills into Claude Code and Codex
co skills link

# Tell Claude Code and Codex that co exists (co init does this for you)
co skills index
```

Les quatre points d’entrée d’initialisation (`co init`, `co init ./`, `co create`, `co setup`) lient déjà les skills fournis et actualisent l’index de commandes. Utilisez les commandes séparées pour ne réparer qu’une partie. La bibliothèque de l’utilisateur se trouve par défaut dans `~/.co/skills/` ; une variable de processus `AGENT_CONFIG_PATH` explicite sélectionne un autre dossier global pour la découverte, les imports, les manifestes et le chargement à l’exécution.

## Pourquoi

Les skills que vous avez écrits pour un outil (par exemple Claude Code) sont généralement stockés dans le dossier propre à cet outil, comme `~/.claude/skills/`. `co skills` donne à ConnectOnion une voie d’import normale :

- `co ai` charge les skills ConnectOnion du projet et de l’utilisateur depuis `.co/skills/` et `~/.co/skills/`.
- Le plugin `skills` peut aussi charger directement les skills de Claude à l’exécution, mais les importer dans `~/.co/skills/` rend la publication et la génération du manifeste cohérentes.
- `co setup` enchaîne pour vous la découverte, la copie et le manifeste.

```
~/.claude/skills/<name>/SKILL.md   ─┐
~/.codex/skills/<name>/SKILL.md    ─┤
~/.cursor/rules/<name>.mdc         ─┼─→  co skills discover  →  ~/.co/skills/index.json
~/.kiro/steering/<name>.md         ─┤                              │
~/.co/skills/<name>/SKILL.md       ─┘                              ▼
                                                          co skills copy <name>
                                                                   │
                                                                   ▼
                                                      ~/.co/skills/<name>/SKILL.md
                                                      (now visible to co ai, skills plugin, publishing)
```

La publication est une action distincte et explicite : `co announce` liste les métadonnées des skills du profil ; `publish: true` inclut aussi le corps du skill et les fichiers qui l’accompagnent.

## Quel niveau voyage

`~/.co/skills/` est votre bibliothèque : tous les projets de cette machine peuvent utiliser son contenu, et elle reste en dehors du déploiement d’un projet. Un déploiement n’emporte que le `.co/skills/` du **projet**, rien d’autre. C’est ce que signifie la colonne `Deploys` :

```
Name           Where     Deploys
ship-feature   user         ✗      in your library, stays here
greet-visitor  project      ✓      in .co/skills/, goes with the deploy
```

`--to-project` copie dans celui qui voyage :

```bash
co skills copy ship-feature --to-project    # → ./.co/skills/ship-feature/
```

Les fichiers du skill l’accompagnent (un skill est un dossier, pas un seul fichier Markdown), mais `.env*` et les clés privées ne voyagent jamais, quoi que dise le `.gitignore` du skill.

L’`index.json` généré enregistre l’origine des skills, tandis que `agent.json.skills` enregistre les métadonnées de skill nécessaires à la publication.

## Commandes

### `co skills discover`

Parcourt toutes les racines de skills connues, lit le frontmatter YAML (`name`, `description`), écarte les entrées placées dans l’espace de noms d’un plugin (dont le nom contient `:`) et écrit un index dans `~/.co/skills/index.json`.

```bash
co skills discover
```

**Sortie :**

```
                Discovered skills (57)
┏━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳────────────────────────────┓
┃ Name                  ┃ Source ┃ Description                ┃
┡━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇────────────────────────────┩
│ ship-feature          │ claude │ Ship a feature end-to-end… │
│ frontend-test         │ claude │ Use browser agent to test… │
│ tweet                 │ claude │ Post a tweet or thread to… │
│ ship-feature          │ codex  │ Ship a feature end-to-end… │
│ ...                   │        │                            │
└───────────────────────┴────────┴────────────────────────────┘
Index written to /Users/you/.co/skills/index.json
```

**Options :**

| Option | Description |
| --- | --- |
| `--no-save` | Affiche le tableau sans mettre à jour `index.json` |
| `--json` | Affiche le JSON brut de l’index au lieu d’un tableau |
| `--include-namespaced` | Inclut les skills placés dans l’espace de noms d’un plugin (dont le nom contient `:`), écartés par défaut |

### `co skills copy <name>`

Copie un skill découvert depuis son dossier source vers `~/.co/skills/<name>/`. Si la source du skill est un dossier (le cas courant pour Claude et Codex), tous les fichiers voisins de `SKILL.md` sont copiés aussi (README, scripts utilitaires, etc.).

```bash
co skills copy ship-feature
co skills copy ship-feature x-reply tweet
co skills copy --all                # Copy every discovered skill
co skills copy --all --source claude  # Copy every Claude skill only
co skills copy --all --force        # Refresh all, overwriting existing
```

Quand le même nom de skill existe dans plusieurs sources (par exemple si vous avez `ship-feature` à la fois dans `~/.claude/skills/` *et* dans `~/.codex/skills/`), la commande refuse et vous demande de préciser :

```bash
co skills copy ship-feature --source claude
```

Avec `--all`, les collisions sont résolues automatiquement selon **l’ordre de priorité `SOURCES`** : `co-project` > `co-user` > `claude` > `codex` > `cursor` > `kiro`. Chaque nom de skill unique est copié une fois, depuis la source la plus prioritaire où il apparaît.

**Options :**

| Option | Forme courte | Description |
| --- | --- | --- |
| `--all` | `-a` | Copie tous les skills découverts (doublons éliminés selon la priorité des sources) |
| `--source` | `-s` | Choisit une source précise : `claude`, `codex`, `cursor`, `kiro`, `co-user`, `co-project` |
| `--force` | `-f` | Écrase les skills existants à la destination |

### `co skills link`

L’autre sens. `discover`/`copy` font **entrer** des skills depuis vos outils d’agents ; `link` fait **sortir** vers eux les skills **fournis** avec ConnectOnion, pour que Claude Code et Codex puissent utiliser `co browser`, `co gmail`, `co gdrive` et les autres sans que vous écriviez quoi que ce soit.

```bash
co skills link
co skills link --only co-discord
co skills discover --no-save
```

Le skill Discord est aussi livré avec `co ai`. Utilisez `co copy co-discord` pour en faire une copie dans le projet. Voici par exemple à quoi peut ressembler une liste partielle.

```
                     Linking bundled skills
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┓
┃ Skill                          ┃ claude         ┃ codex          ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━┩
│ browser-workflow-skill-builder │ linked         │ linked         │
│ co-browser                     │ linked         │ already linked │
│ co-discord                     │ linked         │ linked         │
│ co-mail-and-drive              │ linked         │ linked         │
│ install-connectonion           │ linked         │ linked         │
│ ship-feature                   │ already linked │ already linked │
└────────────────────────────────┴────────────────┴────────────────┘
```

La commande vise `~/.claude/skills/` et `~/.codex/skills/`, mais seulement pour un outil installé : si `~/.codex` n’existe pas, Codex est signalé par `no .codex, skipped` et rien n’est créé. Vous pouvez la relancer sans risque : c’est ainsi que vous récupérez les skills ajoutés par une mise à jour de ConnectOnion.

**Elle conserve vos propres dossiers et les liens valides vers une autre source.** Si `~/.claude/skills/co-browser/` est un vrai dossier et non un lien, c’est votre propre skill du même nom, et il est laissé tel quel (signalé par `exists, not ours — skipped`). Les liens cassés d’une installation supprimée sont réparés automatiquement. Passez `--force` pour remplacer explicitement un dossier existant ou un lien valide.

Sous macOS et Linux, ce sont des liens symboliques : une mise à jour de ConnectOnion met donc les skills à jour sur place. Sous Windows, où les liens symboliques exigent le mode développeur ou des droits élevés, les fichiers sont copiés. Les copies existantes sont conservées quand vous relancez la commande ; inspectez-les avant d’utiliser `co skills link --force`, qui remplace aussi vos propres dossiers du même nom.

| Option | Description |
| --- | --- |
| `--only NAME` | Lie un seul skill fourni, par son nom exact. Les autres liens ne changent pas. |
| `--force` | Remplace des dossiers qui vous appartiennent (destructif) |

### `co skills index`

Un skill n’est chargé que lorsque l’agent se doute déjà qu’il en a besoin. Rien n’indiquait à Codex ou à Claude Code que `co` existait : « qu’est-ce qui est ouvert sur mon tableau Linear ? » partait donc dans un navigateur. `co skills index` écrit une courte liste générée de toutes les commandes `co` de premier niveau dans le fichier que chaque outil lit à chaque session :

| Outil | Fichier | Écrit quand |
| --- | --- | --- |
| Codex | `~/.codex/AGENTS.md` | `~/.codex` existe |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude` existe |

```bash
co skills index            # write or refresh the block
co skills index --remove   # take it out again
```

Le bloc se trouve entre des marqueurs qui portent la version installée, et rien en dehors n’est jamais modifié :

```markdown
<!-- co:begin 1.9.2 -->
## ConnectOnion (`co`) — generated by `co init`; refresh: `co skills index`; remove: `co skills index --remove`
- You have `co`, the ConnectOnion CLI. Below is every top-level command.
- For outside services (...), handing work to someone or another machine, or memory: run `co commands` and read `co <cmd> --help` before using a browser or writing a script.
- Don't look for credentials yourself: run the command; if a key is missing, it says how to add it.

co linear — Linear issues from the terminal, with your personal API key: list, read, search, create, update, comment.
...
<!-- co:end -->
```

Il est généré à partir de la CLI elle-même (une ligne par commande visible de premier niveau, sans les commandes masquées ou obsolètes, avec une mention pour les expérimentales) : il ne peut donc pas s’écarter de ce que `co` propose réellement. Les sous-commandes restent dans `co <cmd> --help`. Environ 56 lignes, environ 1 100 tokens.

Trois mécanismes le tiennent à jour, tous par la même fonction :

- `co init`, `co init ./`, `co create` et `co setup` l’écrivent et lancent `co skills link` ; les relancer répare les oublis sans remplacer vos propres dossiers de skills.
- Chaque démarrage d’agent (`host()`, donc `co ai` aussi) l’actualise quand la version inscrite diffère de la version installée, en affichant une ligne par fichier modifié. Quand le bloc est à jour, il ne lit que cette version. Un serveur qui n’a ni `~/.codex` ni `~/.claude` (hôtes `co deploy --to`, Docker, CI) n’est jamais touché.
- `co doctor` signale un bloc manquant ou périmé sous **Skills → Command index**, avec `Next: co skills index`.

Un fichier que la commande a créé et qui ne contient rien d’autre est supprimé par `--remove` ; sinon, seul le bloc disparaît.

### `co skills manifest`

Construit les métadonnées des skills d’un dossier et les fusionne dans `agent.json["skills"]`. Les workflows de publication s’en servent au lieu d’analyser le frontmatter des skills eux-mêmes.

```bash
# Default: scan ~/.co/skills/ → merge into ~/.co/agent.json
co skills manifest

# Scan a different directory
co skills manifest --path ./skills

# Optional standalone JSON export for debugging
co skills manifest -o ./skills-metadata.json

# Merge into a specific agent.json (replaces skills[], strips signature)
co skills manifest --path ./skills -o agent.json

# Print to stdout instead of writing
co skills manifest --stdout
```

**Valeurs par défaut** :

- `--path` → `~/.co/skills/`
- `--out` → `~/.co/agent.json`

`index.json` et `agent.json` ont des rôles différents :

- `index.json` : d’où *viennent* les skills (chemins sources dans tous les dossiers d’agents) ; écrit par `discover`
- `agent.json.skills` : ce qui est *dans votre bibliothèque*, sous la forme qu’exige la publication

Lors de la fusion dans `agent.json`, les champs `signature` / `signer` antérieurs sont retirés, car le contenu a changé et doit être signé à nouveau. Les nouvelles entrées utilisent `publish: false` ; l’actualisation conserve les choix de publication existants, les métadonnées supplémentaires de chaque skill et les entrées gérées à la main dont le corps se trouve hors de cette bibliothèque.

**Forme de la sortie :**

```json
[
  {"name": "ship-feature", "description": "Ship a feature end-to-end...", "publish": false},
  {"name": "tweet", "description": "Post a tweet or thread to X...", "publish": false}
]
```

**Options :**

| Option | Forme courte | Description |
| --- | --- | --- |
| `--path` | `-p` | Dossier de skills à parcourir (par défaut `~/.co/skills/`) |
| `--out` | `-o` | Fichier de sortie (par défaut, fusion dans `~/.co/agent.json`) ; si ce n’est pas un `agent.json`, écrit un JSON autonome |
| `--stdout` |  | Affiche le JSON sur stdout au lieu de l’écrire |

### `co skills list`

Liste les skills actuellement installés dans `~/.co/skills/`. S’exécute par défaut si vous tapez `co skills` sans sous-commande.

```bash
co skills list
```

## Sources

| ID de source | Racine | Organisation |
| --- | --- | --- |
| `co-project` | `./.co/skills/` | `<name>/SKILL.md` |
| `co-user` | `~/.co/skills/` | `<name>/SKILL.md` |
| `claude` | `~/.claude/skills/` | `<name>/SKILL.md` |
| `codex` | `~/.codex/skills/` | `<name>/SKILL.md` |
| `cursor` | `~/.cursor/rules/` | `<name>.mdc` |
| `kiro` | `~/.kiro/steering/` | `<name>.md` |

Les racines manquantes sont sautées en silence. Pour ajouter un nouvel agent, il suffit d’étendre la table `SOURCES` dans `connectonion/cli/commands/skills_commands.py`.

## Format de l’index

`~/.co/skills/index.json` :

```json
{
  "generated_at": "2026-05-13T20:45:00+00:00",
  "sources": ["co-project", "co-user", "claude", "codex", "cursor", "kiro"],
  "skills": [
    {
      "name": "ship-feature",
      "description": "Ship a feature end-to-end — update tests, docs, docs-site, then release to PyPI…",
      "source": "claude",
      "path": "/Users/you/.claude/skills/ship-feature/SKILL.md"
    }
  ]
}
```

L’index est un **cache, pas une base de données** : il est régénéré à chaque exécution de `discover`, et les entrées périmées disparaissent donc d’elles-mêmes.

## Comment tout s’articule

```
co skills discover                              ← scan agent dirs → index.json
co skills copy --all                            ← materialize ~/.co/skills/
co skills manifest                              ← merge skill metadata into ~/.co/agent.json
co ai                                           ← auto-loads .co/skills/ and ~/.co/skills/
co setup                                        ← run the full setup sequence
publish workflow                               ← sign + announce ~/.co/agent.json
```

Après `co skills copy`, le chargeur de skills de `co_ai` (`cli/co_ai/skills/loader.py::discover_skills()`) prend automatiquement le skill en compte au niveau de l’utilisateur. Le plugin `skills` consulte aussi à l’exécution `.co/skills/`, `.claude/skills/`, `~/.co/skills/` et `~/.claude/skills/`, par ordre de priorité.

## Voir aussi

- [co copy](/cli/copy) : copie les outils, plugins, skills et prompts intégrés (autre commande, idée proche)
- [Présentation des skills](/features/skills) : comment les skills étendent un agent
- [Plugin de skills](/useful-plugins/skills) : découverte automatique à l’exécution

Dans la préversion 1.9.3rc26, relancer l’initialisation actualise aussi un lien symbolique de skill fourni qui pointe vers un ancien paquet ConnectOnion installé. Les dossiers de skills personnels et les liens hors de l’arborescence d’un paquet installé sont conservés. Les champs manquants du profil local reçoivent des valeurs par défaut ; des métadonnées de skill non valides sont conservées, avec l’indication de la façon de les réparer. Les quatre points d’entrée partagent cette préparation.
