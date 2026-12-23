---
title: "Connecter Claude Code ou Codex à Outlook | ConnectOnion"
description: "Connectez-vous avec co auth microsoft, puis laissez Claude Code ou Codex lire, chercher, rédiger et envoyer vos e-mails Outlook et consulter votre calendrier en ligne de commande."
heading: "Comment connecter Claude Code ou Codex à Outlook"
lead: "Connectez-vous avec co auth microsoft, puis laissez Claude Code ou Codex lire, chercher, rédiger et envoyer vos e-mails Outlook et consulter votre calendrier en ligne de commande."
source: "9becb00c3a7b"
anchors: ["install-connectonion-and-sign-in","connect-your-microsoft-account","read-one-message-yourself","link-the-skills-then-ask-your-agent","let-it-draft-and-send-it-yourself","schedule-a-message-or-cancel-it","use-the-calendar","faq","does-it-work-with-a-personal-outlookcom-account","my-company-blocks-new-apps-what-happens","can-i-stop-the-agent-from-sending-mail","where-is-the-sign-in-stored","how-is-this-different-from-outlook39s-mcp-server","is-there-a-skill-for-outlook","related"]
---

Lancez `co auth microsoft` une fois et connectez-vous à votre compte Microsoft dans le navigateur. Claude Code ou Codex peut alors lancer `co outlook` pour lire et chercher des e-mails, enregistrer des brouillons que vous terminerez, envoyer ou programmer des messages et travailler avec votre calendrier. Vous n’enregistrez aucune application dans Azure. Commencez par des brouillons : `co outlook send --draft` enregistre le message dans Outlook et n’envoie rien.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez ConnectOnion et connectez-vous

Sautez `co init` si vous l’avez déjà lancé sur cet ordinateur.

```bash
pip install connectonion
co init
```

## 2. Connectez votre compte Microsoft

La connexion par défaut demande aussi l’accès à OneNote, OneDrive, Teams et To Do. Ajoutez `--core` si vous ne voulez que les e-mails, le calendrier, les contacts et les personnes.

```bash
co auth microsoft --core
```

## 3. Lisez un message vous-même

La boîte de réception affiche des lignes numérotées et un ID de liste. Passez les deux à `read`. La lecture laisse le message non lu, sauf si vous ajoutez `--mark-read`.

```bash
co outlook inbox
co outlook read 1 --listing <listing-id>
```

## 4. Liez les skills, puis demandez à votre agent

`co skills link` ajoute à Claude Code et Codex les skills fournis avec ConnectOnion. Demandez ensuite quelque chose que vous pouvez vérifier, par exemple : « trouve dans Outlook le dernier e-mail de facture d’Example Pty Ltd et résume-le ».

```bash
co skills link
```

## 5. Laissez-le rédiger, et envoyez vous-même

Avec `--draft`, le message va dans vos Brouillons Outlook et la commande affiche un lien pour l’ouvrir. Sans `--draft`, il est envoyé en votre nom.

```bash
co outlook send sam@example.com "Quote for June" "Hi Sam, here is the quote." --draft
co outlook drafts
```

## 6. Programmez un message, ou annulez-le

`--at` accepte un délai ou une heure UTC. Un message programmé peut être annulé tant qu’il n’est pas parti.

```bash
co outlook send sam@example.com "Reminder" "See you tomorrow." --at +2h
co outlook scheduled
co outlook cancel <number>
```

## 7. Utilisez le calendrier

La création d’une réunion Teams affiche un aperçu tant que vous n’ajoutez pas `--yes`. Les réunions Teams exigent un compte professionnel ou scolaire.

```bash
co outlook calendar
co outlook calendar teams "Design review" 2027-01-12T00:00:00Z 2027-01-12T01:00:00Z --attendees sam@example.com
```

## FAQ

### Fonctionne-t-il avec un compte Outlook.com personnel ?

Oui, pour les e-mails et le calendrier. Seule exception, les réunions Teams : Microsoft ne les autorise que sur les comptes professionnels ou scolaires, et la commande s’arrête avant de créer quoi que ce soit.

### Mon entreprise bloque les nouvelles applications. Que se passe-t-il ?

Certains tenants Microsoft 365 exigent qu’un administrateur approuve une application avant que quiconque puisse s’y connecter. Si vous voyez un écran d’approbation, votre administrateur doit d’abord l’autoriser.

### Puis-je empêcher l’agent d’envoyer des e-mails ?

Demandez-lui d’utiliser `--draft`, et laissez l’approbation des commandes activée dans Claude Code ou Codex pour voir chaque `co outlook send` avant son exécution.

### Où la connexion est-elle enregistrée ?

Dans votre fichier env, sur votre propre ordinateur : `~/.co/keys.env`, sauf si vous en choisissez un autre avec `--env-file`.

### Quelle différence avec le serveur MCP d’Outlook ?

Un serveur MCP se configure dans chaque client. `co outlook` est une commande unique que tout agent doté d’un shell peut lancer. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Outlook ?

Oui, `co-mail-and-drive`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co outlook`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [CLI Outlook](/cli/outlook)
- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)
- [Référence de co auth](/cli/auth)

Mis à jour le 22 décembre 2026. Commandes vérifiées dans l’aide de ConnectOnion 1.9.8.
