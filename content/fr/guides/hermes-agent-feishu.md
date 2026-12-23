---
title: "Comment connecter Hermes Agent à Feishu / Lark ? | ConnectOnion"
description: "Pour connecter Hermes Agent à Feishu / Lark, lancez co auth feishu après l’installation. Essayez ensuite avec hermes chat --oneshot -q, en lecture seule : « Repère les groupes marqués comme externes pour que je puisse les exclure d’un résumé. »"
heading: "Comment connecter Hermes Agent à Feishu / Lark ?"
lead: "Pour connecter Hermes Agent à Feishu / Lark, lancez co auth feishu après l’installation. Essayez ensuite avec hermes chat --oneshot -q, en lecture seule : « Repère les groupes marqués comme externes pour que je puisse les exclure d’un résumé. »"
source: "98de2668c7ac"
anchors: ["hermes-agent-feishu-lark-cli-mcp-skills","feishu-lark","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-feishu-lark","can-the-bot-import-my-personal-chat-history","related"]
---

Pour connecter Hermes Agent à Feishu / Lark, lancez `co auth feishu` après l’installation. Essayez ensuite avec `hermes chat --oneshot -q`, en lecture seule : « Repère les groupes marqués comme externes pour que je puisse les exclure d’un résumé. »

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Hermes Agent × Feishu / Lark : CLI, MCP et skills

Faites de la CLI votre référence. Un skill peut enseigner la marche à suivre, mais chaque commande a sa propre aide et n’a pas forcément de skill dédié. Un client MCP a besoin d’un serveur compatible. Ici, l’agent lance la même commande shell que celle que vous pouvez examiner vous-même. Faites l’installation dans le terminal qu’utilise votre agent. Sautez `co init` si vous l’avez déjà lancé.

```bash
pip install connectonion
co init
co skills link
```

## 2. Feishu / Lark

Scannez le QR code pour créer un bot dans votre espace de travail avec le SDK officiel des bots. Ajoutez-le au groupe visé. Pour la version internationale de Lark, vérifiez l’appartenance aux groupes avec `co lark groups`.

```bash
co auth feishu
```

## 3. Vérifiez le résultat dans votre terminal

Vous devriez voir des noms de groupes et des ID de discussion. S’il manque une permission, vérifiez `im:chat:readonly` avant de réessayer.

```bash
co feishu groups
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

« Repère les groupes marqués comme externes pour que je puisse les exclure d’un résumé. »

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co feishu groups] Identify groups marked external so I can exclude them from a digest."
```

## FAQ

### Comment connecter Hermes Agent à Feishu / Lark ?

Lancez `co skills link`, puis testez `co feishu groups` dans un terminal avant de demander à Hermes Agent d’exécuter cette commande. Vous devriez voir des noms de groupes et des ID de discussion. S’il manque une permission, vérifiez `im:chat:readonly` avant de réessayer.

### Le bot peut-il importer l’historique de mes discussions personnelles ?

Il voit les conversations qui lui sont adressées. Pour les documents, le calendrier et les approbations, utilisez `lark-cli`, l’outil de Lark.

## À lire aussi

- [Hermes Agent : toutes les applications](/guides/connect-hermes-agent-to-apps)
- [Claude Code × Feishu / Lark](/guides/claude-code-feishu)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co feishu](/cli/feishu)

Mis à jour le 23 décembre 2026. Vérifié dans la documentation 1.9.8 et dans l’aide de la préversion locale co 1.9.8a26. Aucun test avec un compte réel ni avec un agent.
