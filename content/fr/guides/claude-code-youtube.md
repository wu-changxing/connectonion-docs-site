---
title: "Publier sur YouTube avec Claude Code ou Codex | ConnectOnion"
description: "Avec co youtube, mettez des vidéos en ligne, modifiez les titres et lisez les chiffres d’une chaîne depuis le terminal. Chaque envoi exige un code d’aperçu : rien ne part par accident."
heading: "Comment mettre une vidéo en ligne sur YouTube avec Claude Code ou Codex"
lead: "Avec co youtube, mettez des vidéos en ligne, modifiez les titres et lisez les chiffres d’une chaîne depuis le terminal. Chaque envoi exige un code d’aperçu : rien ne part par accident."
source: "e5315cad9f0b"
anchors: ["install-co-and-connect-google","find-your-channel-id","preview-the-upload","upload-it","ask-your-agent","faq","can-it-publish-a-video-as-public","can-it-upload-shorts","can-it-upload-to-tiktok-as-well","can-it-read-another-channel","do-i-need-a-youtube-mcp-server","is-there-a-skill-for-youtube","related"]
---

Lancez `co auth google`, puis demandez à Claude Code ou Codex de préparer un envoi avec `co youtube put --dry-run`. La commande affiche le plan exact et un code de confirmation. La vidéo n’est mise en ligne que si la commande est relancée avec ce code, et les nouvelles vidéos sont privées par défaut. La même commande lit les informations d’une chaîne et modifie les titres et les descriptions.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et connectez Google

Si vous avez connecté Google avant l’ajout de YouTube, relancez `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Trouvez l’ID de votre chaîne

C’est l’`id` qui commence par `UC`. Il est nécessaire pour chaque envoi : une vidéo ne peut donc pas partir sur la mauvaise chaîne.

```bash
co youtube channel @yourhandle
```

## 3. Affichez l’aperçu de l’envoi

Rien n’est envoyé. Vérifiez dans le plan le fichier, le titre, la chaîne et la confidentialité.

```bash
co youtube put clip.mp4 --title "Demo" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run
```

![co youtube affiche les informations de la chaîne, puis un aperçu d’envoi en mode privé avec un code de confirmation](/guides-img/youtube.png)

## 4. Mettez la vidéo en ligne

Copiez la commande affichée par l’aperçu. Elle se termine par `--confirm` et un code. Si vous changez le titre ou le fichier, l’ancien code cesse de fonctionner et il faut refaire l’aperçu.

## 5. Demandez à votre agent

Essayez : « Écris trois titres pour clip.mp4, laisse-moi en choisir un, puis montre-moi l’aperçu de l’envoi. » Rendez la vidéo publique vous-même dans YouTube Studio, après l’avoir regardée.

## FAQ

### Peut-il publier une vidéo en mode public ?

L’envoi a une option `--privacy`, réglée par défaut sur privé. Google peut limiter au mode privé les envois des applications qu’il n’a pas validées : vérifiez donc le résultat dans YouTube Studio.

### Peut-il mettre en ligne des Shorts ?

Il envoie le fichier tel quel. C’est YouTube qui décide si une vidéo compte comme un Short, d’après son format et sa durée.

### Peut-il aussi publier sur TikTok ?

Non. [co tiktok](/cli/tiktok) peut vérifier un plan de publication, mais ne met rien en ligne.

### Peut-il lire une autre chaîne ?

Oui, ses informations publiques et ses vidéos récentes : `co youtube list @YouTube`.

### Me faut-il un serveur MCP YouTube ?

Non. `co youtube` est une commande ordinaire. `co youtube --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour YouTube ?

Oui, `co-google`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co youtube`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [Référence de co youtube](/cli/youtube)
- [Référence de co tiktok](/cli/tiktok)
- [Connecter Claude Code ou Codex à Google Drive](/guides/claude-code-google-drive)

Mis à jour le 22 décembre 2026. Captures d’écran réalisées avec ConnectOnion 1.9.9a5 sur un Mac. Commandes vérifiées dans l’aide de la version stable 1.9.8.
