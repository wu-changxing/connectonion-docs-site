---
title: "Comment connecter Hermes Agent à Google Drive ? | ConnectOnion"
description: "Pour connecter Hermes Agent à Google Drive, lancez co auth google après l’installation. Essayez ensuite avec hermes chat --oneshot -q, en lecture seule : « Liste, d’après leur nom uniquement, les documents de planification probables pour un point hebdomadaire. »"
heading: "Comment connecter Hermes Agent à Google Drive ?"
lead: "Pour connecter Hermes Agent à Google Drive, lancez co auth google après l’installation. Essayez ensuite avec hermes chat --oneshot -q, en lecture seule : « Liste, d’après leur nom uniquement, les documents de planification probables pour un point hebdomadaire. »"
source: "55ef36e791d0"
anchors: ["hermes-agent-google-drive-cli-mcp-skills","google-drive","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-google-drive","will-a-search-upload-local-changes","related"]
---

Pour connecter Hermes Agent à Google Drive, lancez `co auth google` après l’installation. Essayez ensuite avec `hermes chat --oneshot -q`, en lecture seule : « Liste, d’après leur nom uniquement, les documents de planification probables pour un point hebdomadaire. »

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Hermes Agent × Google Drive : CLI, MCP et skills

Faites de la CLI votre référence. Un skill peut enseigner la marche à suivre, mais chaque commande a sa propre aide et n’a pas forcément de skill dédié. Un client MCP a besoin d’un serveur compatible. Ici, l’agent lance la même commande shell que celle que vous pouvez examiner vous-même. Faites l’installation dans le terminal qu’utilise votre agent. Sautez `co init` si vous l’avez déjà lancé.

```bash
pip install connectonion
co init
co skills link
```

## 2. Google Drive

Choisissez le compte Google qui a accès au dossier du projet. Si besoin, remplacez roadmap par un mot du nom du fichier.

```bash
co auth google
```

## 3. Vérifiez le résultat dans votre terminal

La recherche renvoie les fichiers correspondants. Pour télécharger le premier, indiquez l’ID de liste dans `co gdrive get 1 --listing ID`. Les fichiers Docs sont exportés en Markdown, et les fichiers Sheets en CSV pour le premier onglet.

```bash
co gdrive search roadmap
```

## 4. Configurez la détection des skills et les approbations

Hermes cherche dans `~/.hermes/skills`. Ajoutez `~/.claude/skills` à `skills.external_dirs` dans `~/.hermes/config.yaml`, en gardant les entrées existantes.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 5. Vérifiez que la règle correspond et renvoie prompt

Cherchez les skills co-. Relisez le résultat d’une exécution ponctuelle avant de planifier quoi que ce soit. Pour cron, indiquez la commande exacte en lecture seule et arrêtez en cas d’erreur. N’autorisez jamais de réponses ni de modifications dans un prompt planifié.

```bash
hermes skills list | grep co-
```

## 6. Essayez ceci avec Hermes Agent

« Liste, d’après leur nom uniquement, les documents de planification probables pour un point hebdomadaire. »

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co gdrive search roadmap] List likely planning documents for a weekly review by name only."
```

## FAQ

### Comment connecter Hermes Agent à Google Drive ?

Lancez `co skills link`, puis testez `co gdrive search roadmap` dans un terminal avant de demander à Hermes Agent d’exécuter cette commande. La recherche renvoie les fichiers correspondants. Pour télécharger le premier, indiquez l’ID de liste dans `co gdrive get 1 --listing ID`. Les fichiers Docs sont exportés en Markdown, et les fichiers Sheets en CSV pour le premier onglet.

### Une recherche envoie-t-elle mes modifications locales ?

Ne lancez `co gdrive put report.pdf` qu’après avoir vérifié le fichier. L’envoi est immédiat.

## À lire aussi

- [Hermes Agent : toutes les applications](/guides/connect-hermes-agent-to-apps)
- [Claude Code × Google Drive](/guides/claude-code-google-drive)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co gdrive](/cli/gdrive)

Mis à jour le 23 décembre 2026. Vérifié dans la documentation 1.9.8 et dans l’aide de la préversion locale co 1.9.8a26. Aucun test avec un compte réel ni avec un agent.
