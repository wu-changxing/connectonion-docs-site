---
title: "CLI TikTok pour Claude Code et Codex : ce qui marche | ConnectOnion"
description: "co tiktok vérifie un fichier vidéo et sa légende, puis affiche un plan de publication. Il ne met rien en ligne pour l’instant. Voyez ce qui marche et comment publier sans risque."
heading: "Claude Code ou Codex peuvent-ils publier sur TikTok ? Ce que fait la CLI aujourd’hui"
lead: "co tiktok vérifie un fichier vidéo et sa légende, puis affiche un plan de publication. Il ne met rien en ligne et ne publie pas encore. Voyez ce qui marche aujourd’hui et comment publier sans risque."
source: "f42f1fd0957a"
anchors: ["install-co","check-the-file-and-caption","ask-your-agent-for-captions","upload-it-yourself","faq","why-doesn39t-it-upload","can-it-read-views-or-comments","which-video-site-can-it-upload-to","is-there-an-official-tiktok-api","do-i-need-a-tiktok-mcp-server","is-there-a-skill-for-tiktok","related"]
---

Pas encore avec `co tiktok`. Aujourd’hui, la commande vérifie un fichier vidéo et une légende, puis affiche un plan de publication. Elle ne met pas de vidéo en ligne, n’enregistre pas de brouillon et ne publie pas. Claude Code ou Codex peut écrire la légende et vérifier le plan ; vous mettez la vidéo en ligne vous-même dans TikTok Studio. `co tiktok` est expérimental.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co

Vous n’avez pas besoin de vous connecter à TikTok pour cela.

```bash
pip install connectonion
co init
co skills link
```

## 2. Vérifiez le fichier et la légende

Le plan affiche la taille du fichier, son empreinte et la légende exacte. Une légende peut compter jusqu’à 2 200 caractères. Le nom du compte n’est pas vérifié.

```bash
co tiktok post clip.mp4 --caption "Lantern launch day" --account @yourhandle
```

![co tiktok post affiche un plan local et indique qu’aucun brouillon, envoi ou publication TikTok n’a été créé](/guides-img/tiktok.png)

## 3. Demandez des légendes à votre agent

Par exemple : « Écris trois légendes de moins de 150 caractères pour clip.mp4, laisse-moi en choisir une, puis lance co tiktok post pour la vérifier. »

## 4. Mettez la vidéo en ligne vous-même

Ouvrez TikTok Studio, choisissez le fichier, collez la légende et définissez qui peut voir la vidéo. Vous voyez la publication finale avant qu’elle ne parte.

```bash
co browser tab open tiktok --who me --for "upload one video"
co browser -t tiktok go_to https://www.tiktok.com/tiktokstudio/upload
```

## FAQ

### Pourquoi ne met-il pas la vidéo en ligne ?

Nous n’avons pas testé la publication avec un compte réel à un niveau auquel nous ferions confiance. D’ici là, la commande refuse, même avec `--confirm`.

### Peut-il lire les vues ou les commentaires ?

Non.

### Sur quel site vidéo peut-il mettre en ligne ?

YouTube. [co youtube](/guides/claude-code-youtube) met en ligne après un aperçu, et les nouvelles vidéos sont privées par défaut.

### Existe-t-il une API TikTok officielle ?

TikTok propose une Content Posting API, et les applications doivent passer sa validation avant de pouvoir publier publiquement. `co tiktok` ne l’utilise pas.

### Me faut-il un serveur MCP TikTok ?

Non. `co tiktok` est une commande ordinaire. `co tiktok --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour TikTok ?

Oui, `co-tiktok`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co tiktok`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [Référence de co tiktok](/cli/tiktok)
- [Mettre une vidéo en ligne sur YouTube avec Claude Code ou Codex](/guides/claude-code-youtube)
- [Donner à un agent IA un navigateur connecté à vos comptes](/guides/ai-agent-browser)

Mis à jour le 23 décembre 2026. Nous avons lancé le plan de publication avec ConnectOnion 1.9.9a5. Rien n’a été mis en ligne.
