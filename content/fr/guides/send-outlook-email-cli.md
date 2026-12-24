---
title: "Envoyer un e-mail Outlook en ligne de commande | ConnectOnion"
description: "Connectez-vous avec co auth microsoft, puis envoyez, enregistrez en brouillon, programmez ou répondez avec co outlook. Un agent IA utilise les mêmes commandes. Commencez avec --draft si vous voulez envoyer vous-même."
heading: "Comment envoyer un e-mail Outlook depuis la CLI ou avec un agent IA"
lead: "Connectez-vous avec co auth microsoft, puis envoyez, enregistrez en brouillon, programmez ou répondez avec co outlook. Un agent IA utilise les mêmes commandes. Commencez avec --draft si vous voulez envoyer vous-même."
source: "5575ffe9d4b5"
anchors: ["install-co-and-sign-in","send-a-message","save-a-draft-instead","schedule-or-cancel","reply-in-the-thread","let-an-agent-draft-and-keep-send-behind-approval","faq","how-do-i-send-outlook-email-from-the-terminal","can-an-ai-agent-send-the-mail","how-do-i-send-a-saved-draft","does-a-personal-outlookcom-account-work","related"]
---

Lancez `co auth microsoft`, puis `co outlook send` avec le destinataire, l’objet et le corps du message. Ajoutez `--draft` pour enregistrer le message dans les brouillons d’Outlook sans l’envoyer. `--at` programme un envoi. `co outlook reply` répond dans le fil. Un agent IA capable de lancer une commande de terminal utilise ces mêmes commandes. Sans `--draft`, `co outlook send` envoie en votre nom.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et connectez-vous

`--core` ne demande que les e-mails, le calendrier, les contacts et les personnes. La connexion complète demande aussi OneNote, OneDrive, Teams et To Do. Envoyer un brouillon ou un message programmé exige le scope Mail.ReadWrite de `co auth microsoft`.

```bash
pip install connectonion
co init
co auth microsoft --core
```

## 2. Envoyez un message

Les trois arguments sont obligatoires : destinataire, objet, corps. `--cc` et `--bcc` acceptent des adresses séparées par des virgules. `--attach` peut être répété. La limite d’envoi de Graph est d’environ 3 Mo pour l’ensemble des pièces jointes.

```bash
co outlook send bob@example.com "Subject line" "Body text"
co outlook send bob@example.com "Report" "See attached." --attach report.pdf
```

## 3. Enregistrez plutôt un brouillon

`--draft` place le message dans les brouillons d’Outlook et affiche un lien. Cette commande ne l’envoie jamais. `--draft` avec `--at` est refusé. Listez les brouillons, puis envoyez ou supprimez avec le numéro affiché par `co outlook drafts`.

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook drafts
co outlook send-draft 1
co outlook delete-draft 2
```

## 4. Programmez ou annulez

`--at` accepte `+30m`, `+2h` ou une heure UTC au format ISO. Le message attend dans les envois programmés jusqu’à ce que vous l’annuliez ou qu’Exchange l’envoie.

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook scheduled
co outlook cancel 1
```

## 5. Répondez dans le fil

Un numéro de ligne exige l’ID de liste donné par `inbox` ou `search`. `--all` répond à toutes les personnes des champs À et Cc d’origine. `reply --draft` garde la réponse sans l’envoyer.

```bash
co outlook inbox
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
```

## 6. Laissez un agent rédiger et gardez l’envoi soumis à approbation

Demandez à l’agent d’utiliser `--draft` et de vous montrer la commande. Un corps de message long peut être remplacé par `-` : la commande lit alors stdin : `co outlook send alice@example.com "Weekly update" - < body.txt`.

## FAQ

### Comment envoyer un e-mail Outlook depuis le terminal ?

Après `co auth microsoft`, lancez `co outlook send` avec le destinataire, l’objet et le corps du message. L’envoi est immédiat, sauf si vous ajoutez `--draft` ou `--at`.

### Un agent IA peut-il envoyer l’e-mail ?

Oui, s’il peut lancer `co outlook send`. L’e-mail part du compte connecté. Préférez `--draft` tant que vous n’avez pas vérifié le texte.

### Comment envoyer un brouillon enregistré ?

`co outlook drafts` liste les brouillons non envoyés. `co outlook send-draft 1` envoie le brouillon 1 tel qu’il est maintenant dans Outlook. Ajoutez `--at +2h` pour programmer l’envoi de ce brouillon.

### Est-ce que cela marche avec un compte Outlook.com personnel ?

Oui, pour les e-mails. Les réunions Teams font exception et demandent un compte professionnel ou scolaire. Voir le [guide Outlook](/guides/claude-code-outlook).

## À lire aussi

- [Connecter Claude Code ou Codex à Outlook](/guides/claude-code-outlook)
- [Référence de co outlook](/cli/outlook)
- [Connecter un agent IA à Gmail et Outlook](/guides/ai-agent-gmail)
- [中文版：命令行发送 Outlook 邮件](/zh/guides/send-outlook-email-cli)

Mis à jour le 23 décembre 2026. Les commandes ont été vérifiées dans public/cli/outlook.md et dans le guide Outlook de ce site. Nous n’avons pas envoyé de vrai message pour cette page.
