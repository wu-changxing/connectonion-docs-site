---
title: "Transférer une session entre Claude Code et Codex | ConnectOnion"
description: "Transférez une session Codex vers Claude Code, ou l’inverse. Relisez le brouillon expurgé, envoyez-le à vous-même ou à un collègue, puis reprenez dans le dossier du projet."
heading: "Transférer une session entre Claude Code et Codex ou la partager avec un collègue"
lead: "Transférez une session Codex vers Claude Code, ou l’inverse. Relisez le brouillon expurgé, envoyez-le à vous-même ou à un collègue, puis reprenez dans le dossier du projet."
source: "380bf72224ee"
anchors: ["install-the-skill-and-cli","preview-the-session-in-the-project-folder","check-the-redactions-and-approve-the-exact-draft","paste-the-line-and-resume-the-conversation","ask-a-question-or-return-the-result","protect-the-handoff-link","faq","can-i-import-a-codex-session-into-claude-code-on-another-computer","how-do-i-share-a-claude-code-session-with-a-colleague","can-i-export-a-claude-code-conversation-to-markdown","related"]
---

**Pour continuer une session Codex dans Claude Code, envoyez-la à vous-même.** Relisez le brouillon expurgé, approuvez-le, puis collez la ligne affichée par `send` dans une nouvelle conversation Claude Code, dans le même dossier de projet. Pour aller dans l’autre sens, partez de Claude Code et collez dans Codex. Même sur une seule machine, `co handoff`, encore expérimental, passe par le [service de handoff chiffré](https://handoff.openonion.ai). Il n’y a pas d’import hors ligne.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez le skill et la CLI

Installez le [skill handoff](https://github.com/openonion/handoff) dans votre agent de code et mettez à jour la CLI ConnectOnion. La commande pip autorise les préversions. Le destinataire a besoin d’un accès réseau et de Codex ou de Claude Code.

```bash
npx skills add openonion/handoff
pip install --upgrade --pre connectonion
```

## 2. Prévisualisez la session dans le dossier du projet

Dans la session d’origine, demandez : « Prépare un handoff pour [bob@example.com](mailto:bob@example.com) et montre-moi l’aperçu. » Ou utilisez l’exemple de terminal ci-dessous pour l’envoyer à vous-même. Remplacez `you@example.com` par votre propre adresse e-mail ou par un contact enregistré. Un destinataire est obligatoire ; ce peut aussi être une adresse d’agent `0x` complète.

Utilisez `--agent claude` pour partir de Claude Code. Sans `--agent`, co prend la session prise en charge la plus récente de ce dossier. Utilisez `--session` avec un ID ou un chemin pour en choisir une plus ancienne.

```bash
co handoff send you@example.com "Continue the slugify tests in Claude Code" --agent codex
```

## 3. Vérifiez ce qui est masqué et approuvez ce brouillon précis

La première commande n’affiche qu’un aperçu. Vérifiez le destinataire, vos messages, les réponses citées (les plus longues peuvent être raccourcies), le rapport, l’emplacement du code et les modifications jointes. Pour corriger, relancez l’aperçu avec `--edit`. Utilisez `--no-code` pour laisser de côté les commits non poussés et les modifications non commitées. Le rapport et la notification n’existent qu’avec `--lang en` ou `--lang zh`.

Une fois satisfait du résultat, et pas avant, gardez le même destinataire et remplacez l’ID d’exemple par celui du brouillon relu. L’envoi exige `--draft <id> --yes`.

```bash
co handoff send you@example.com --draft ho-1a2b3c4d --yes
```

## 4. Collez la ligne et reprenez la conversation

Copiez la ligne affichée par `send` ou incluse dans la notification. Dans le même dossier, ouvrez une nouvelle conversation dans l’autre outil et collez-la. Un collègue doit ouvrir son propre dossier de projet. L’agent lance `co handoff accept <code>` avec le code du prompt. L’acceptation communique votre adresse d’agent à l’expéditeur.

Cherchez `Handoff from <sender>: <title>` dans la barre latérale de Codex ou avec `/resume`, ou lancez `claude --resume` dans Claude Code. Si la conversation est introuvable, lancez `co handoff thread <id> --agent claude` dans le dossier du projet avec l’ID du handoff accepté. Pour Codex, utilisez `--agent codex`.

## 5. Posez une question ou renvoyez le résultat

Le destinataire utilise le code du prompt pour `co handoff ask <code> "Should we keep underscores?"` et `co handoff done <code> "Added slugify tests"`. Ajoutez `--file result.patch` pour renvoyer un patch. L’expéditeur utilise l’ID du handoff pour `co handoff status <id>` et `co handoff answer <id> "Yes, keep them"`.

## 6. Protégez le lien du handoff

Relisez l’aperçu même après le masquage automatique. Si des identifiants sont détectés, l’envoi est bloqué. Les appels d’outils et leur sortie restent en local. Le handoff est chiffré sur votre machine, mais la notification est un e-mail ordinaire. Le lien contient la clé : gardez-le privé, tout comme la ligne à coller. La durée de conservation est limitée. Utilisez `co handoff withdraw <id>` pour supprimer la page et empêcher la récupération avant l’échéance. Les e-mails déjà distribués et les copies téléchargées, eux, restent.

## FAQ

### Puis-je importer une session Codex dans Claude Code sur un autre ordinateur ?

Oui. Envoyez-la à vous-même, puis collez la ligne dans Claude Code, dans le dossier du projet sur le second ordinateur. Les deux appareils ont besoin d’un accès au service au moment d’envoyer ou de recevoir.

### Comment partager une session Claude Code avec un collègue ?

Lancez `co handoff send bob@example.com "Review the slugify tests" --agent claude` avec son adresse. Relisez l’aperçu et approuvez ce brouillon pour la même adresse. Votre collègue peut coller la ligne dans Codex ou Claude Code.

### Puis-je exporter une conversation Claude Code en Markdown ?

Il n’existe pas de commande d’export en Markdown. Vous pouvez copier l’aperçu Markdown sans l’envoyer.

## À lire aussi

- [Référence de la commande co handoff](/cli/handoff)

Mis à jour le 23 décembre 2026. Commandes vérifiées dans l’aide de co 1.9.8a26+rempages.1.
