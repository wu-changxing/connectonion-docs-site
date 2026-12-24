---
title: "Comment connecter Hermes Agent à YouTube ? | ConnectOnion"
description: "Pour connecter Hermes Agent à YouTube, lancez co auth google après l’installation. Essayez ensuite avec hermes chat --oneshot -q, en lecture seule : « Choisis une vidéo récente pour un résumé et cite son titre. »"
heading: "Comment connecter Hermes Agent à YouTube ?"
lead: "Pour connecter Hermes Agent à YouTube, lancez co auth google après l’installation. Essayez ensuite avec hermes chat --oneshot -q, en lecture seule : « Choisis une vidéo récente pour un résumé et cite son titre. »"
source: "1723b83e4d53"
anchors: ["hermes-agent-youtube-cli-mcp-skills","youtube","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-youtube","does-a-dry-run-publish-the-video","related"]
---

Pour connecter Hermes Agent à YouTube, lancez `co auth google` après l’installation. Essayez ensuite avec `hermes chat --oneshot -q`, en lecture seule : « Choisis une vidéo récente pour un résumé et cite son titre. »

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Hermes Agent × YouTube : CLI, MCP et skills

Faites de la CLI votre référence. Un skill peut enseigner la marche à suivre, mais chaque commande a sa propre aide et n’a pas forcément de skill dédié. Un client MCP a besoin d’un serveur compatible. Ici, l’agent lance la même commande shell que celle que vous pouvez examiner vous-même. Faites l’installation dans le terminal qu’utilise votre agent. Sautez `co init` si vous l’avez déjà lancé.

```bash
pip install connectonion
co init
co skills link
```

## 2. YouTube

Connectez-vous avec Google. Faites un essai sur la chaîne publique @YouTube avant de choisir votre propre chaîne de destination.

```bash
co auth google
```

## 3. Vérifiez le résultat dans votre terminal

Vous devriez voir une liste numérotée des vidéos mises en ligne récemment. Pour votre propre fichier, remplacez CHANNEL_ID dans `co youtube put clip.mp4 --title "Demo" --channel CHANNEL_ID --dry-run` afin de voir d’avance ce qui sera fait et le code de confirmation.

```bash
co youtube list @YouTube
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

« Choisis une vidéo récente pour un résumé et cite son titre. »

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co youtube list @YouTube] Choose one recent upload for a digest and quote its title."
```

## FAQ

### Comment connecter Hermes Agent à YouTube ?

Lancez `co skills link`, puis testez `co youtube list @YouTube` dans un terminal avant de demander à Hermes Agent d’exécuter cette commande. Vous devriez voir une liste numérotée des vidéos mises en ligne récemment. Pour votre propre fichier, remplacez CHANNEL_ID dans `co youtube put clip.mp4 --title "Demo" --channel CHANNEL_ID --dry-run` afin de voir d’avance ce qui sera fait et le code de confirmation.

### Un essai à blanc publie-t-il la vidéo ?

La mise en ligne exige le code de l’aperçu avec `--confirm`. Par défaut, les nouvelles vidéos sont privées. Vérifiez d’abord la chaîne et la visibilité.

## À lire aussi

- [Hermes Agent : toutes les applications](/guides/connect-hermes-agent-to-apps)
- [Claude Code × YouTube](/guides/claude-code-youtube)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co youtube](/cli/youtube)

Mis à jour le 23 décembre 2026. Vérifié dans la documentation 1.9.8 et dans l’aide de la préversion locale co 1.9.8a26. Aucun test avec un compte réel ni avec un agent.
