---
title: "Connecter Claude Code ou Codex à Gmail | ConnectOnion"
description: "Installez ConnectOnion, connectez-vous, autorisez Google et liez le skill Gmail. Lisez d’abord un message vous-même, puis laissez Claude Code ou Codex utiliser votre boîte de réception."
heading: "Comment connecter Claude Code ou Codex à Gmail"
lead: "Installez ConnectOnion, connectez-vous, autorisez Google et liez le skill Gmail. Lisez d’abord un message vous-même, puis laissez Claude Code ou Codex utiliser votre boîte de réception."
source: "b1f41157bdeb"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","link-the-skills-into-claude-code-and-codex","list-your-inbox-and-copy-the-listing-line","read-that-message","if-the-listing-has-expired","ask-your-agent","optional-send-mail","faq","does-this-work-with-outlook-too","where-are-the-gmail-credentials-stored","can-i-limit-what-the-agent-can-access","does-it-also-work-with-google-calendar-and-drive","do-i-need-a-google-cloud-project-or-oauth-client","how-is-this-different-from-gmail39s-mcp-server-or-connector","is-there-a-skill-for-gmail","related"]
---

Sur une nouvelle installation, il faut quatre commandes : `pip install connectonion`, `co init` pour vous connecter à OpenOnion, `co auth google` pour connecter votre compte Google, et `co skills link` pour lier à Claude Code et Codex les skills fournis avec ConnectOnion, dont co-google. Lisez ensuite un message vous-même avec `co gmail inbox` et `co gmail read` : vous saurez ainsi que la connexion fonctionne avant qu’un agent ne l’utilise. Vous ne créez aucun projet Google Cloud, et les identifiants ne sont enregistrés que sur votre ordinateur.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez ConnectOnion et connectez-vous

`co init` crée votre identité et vous connecte à OpenOnion, ce dont la connexion Google a besoin. Sautez cette commande si vous l’avez déjà lancée sur cet ordinateur.

```bash
pip install connectonion
co init
```

## 2. Connectez votre compte Google

L’autorisation passe par l’application Google d’OpenOnion. Les identifiants vous reviennent chiffrés avec une clé à usage unique générée par votre CLI. Par défaut, la commande demande l’accès à Gmail, Agenda, Drive et YouTube ; passez `--scopes` pour en demander moins. La [référence de co auth](/cli/auth) liste les scopes et explique comment vous reconnecter.

```bash
co auth google
# Opening Google consent. Credentials will be saved only on this computer.
# Google connected. Actual granted scopes saved locally. Next: co status
```

## 3. Liez les skills à Claude Code et Codex

Cette commande lie les skills fournis aux deux agents. co-google oriente le travail sur votre compte Google vers les commandes Gmail, Drive, Agenda et YouTube.

```bash
co skills link
```

## 4. Listez votre boîte de réception et copiez la ligne Listing

`co gmail inbox` affiche une ligne `Listing:` au-dessus des messages. Un numéro de ligne ne fonctionne qu’avec cet ID de liste. La sortie ci-dessous est un exemple ; vos lignes et votre ID seront différents.

```bash
co gmail inbox --unread
# Listing: 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 (expires in 15 minutes; use --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 with a row number)
#  #  From                 Subject              Received
#  1  Alice <alice@…>      ● Notes from today   Dec 21 09:14
```

## 5. Lisez ce message

Passez le numéro de ligne et l’ID de liste que vous venez de copier. La lecture ne change rien dans la boîte mail : le message reste non lu, sauf si vous ajoutez `--mark-read`. Si le message s’affiche, Gmail est connecté.

```bash
co gmail read 1 --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3
```

## 6. Si la liste a expiré

Une liste est valable 15 minutes. Passé ce délai, `read` indique que la liste est indisponible ou expirée. Relancez `co gmail inbox` et choisissez la ligne dans la nouvelle liste, ou utilisez l’ID complet du message, qui se passe de liste. Ne réutilisez pas un numéro de ligne d’une ancienne liste.

```bash
co gmail inbox --unread
co gmail read <message-id>
```

## 7. Demandez à votre agent

Dans Claude Code ou Codex, demandez par exemple : « résume mes e-mails Gmail non lus d’aujourd’hui ». L’agent lance `co gmail` avec son outil shell habituel : ses réglages d’approbation des commandes s’appliquent donc comme d’habitude.

## 8. Facultatif : envoyez un e-mail

L’envoi est une étape distincte de la première lecture. Créez un brouillon, regardez-le et ne l’envoyez qu’après relecture ; la [référence de co gmail](/cli/gmail) décrit en détail le brouillon, la relecture et l’envoi.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for today."
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## FAQ

### Est-ce que cela marche aussi avec Outlook ?

Oui. Lancez `co auth microsoft`, puis suivez [le guide Outlook](/guides/claude-code-outlook).

### Où sont stockés les identifiants Gmail ?

Par défaut dans votre fichier global `~/.co/keys.env`, sur votre ordinateur. Pour séparer un projet, placez `--env-file /absolute/path/.env` avant la commande.

### Puis-je limiter ce à quoi l’agent a accès ?

Oui. `co auth google --scopes` accepte une liste de scopes limités, séparés par des virgules, à la place des accès par défaut à Gmail, Agenda, Drive et YouTube.

### Est-ce que cela marche aussi avec Google Agenda et Drive ?

Oui. La même connexion couvre `co gcalendar` (événements et liens Meet) et `co gdrive` (lister, chercher, télécharger, envoyer).

### Me faut-il un projet Google Cloud ou un client OAuth ?

Non. L’autorisation passe par l’application Google d’OpenOnion : vous n’avez ni projet cloud, ni écran de consentement, ni procédure de validation à gérer.

### Quelle différence avec le serveur MCP ou le connecteur de Gmail ?

Un serveur MCP ou un connecteur se configure dans chaque client. `co gmail` est une commande unique que tout agent doté d’un shell peut lancer. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Gmail ?

Oui, `co-google`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co gmail`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [Résumé quotidien de vos e-mails avec Claude Code ou Codex](/guides/daily-email-summary-claude-code)
- [CLI Gmail](/cli/gmail)
- [Connecter un agent IA à Gmail et Outlook](/guides/ai-agent-gmail)

Mis à jour le 26 septembre 2026. Commandes vérifiées avec ConnectOnion 1.8.8.
