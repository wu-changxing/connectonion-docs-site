---
title: "Connecter un agent IA à Gmail et Outlook | ConnectOnion"
description: "Connectez un agent IA à Gmail avec co auth google ou à Outlook avec co auth microsoft. Aucune application OAuth à enregistrer : l’agent lit, cherche, envoie et répond avec co gmail et co outlook."
heading: "Comment connecter un agent IA à Gmail et Outlook"
lead: "Connectez un agent IA à Gmail avec co auth google ou à Outlook avec co auth microsoft. Aucune application OAuth à enregistrer : l’agent lit, cherche, envoie et répond avec co gmail et co outlook."
source: "f1b79e9ab246"
anchors: ["install-and-sign-in","connect-the-account","read-and-search-mail","send-and-reply","use-the-calendar","faq","do-i-need-to-register-an-oauth-app","can-the-agent-draft-without-sending","how-does-an-agent-written-in-python-use-it","can-i-use-more-than-one-google-account","related"]
---

Lancez `co auth google` pour Gmail ou `co auth microsoft` pour Outlook. L’autorisation passe par l’application OAuth d’OpenOnion : vous n’avez pas à enregistrer la vôtre, et les identifiants ne sont enregistrés que sur votre ordinateur. Ensuite, tout agent capable de lancer un shell utilise `co gmail` ou `co outlook` pour lister, lire, chercher, envoyer et répondre. Les deux couvrent aussi le calendrier.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez et connectez-vous

Installez le paquet et créez l’identité de l’agent.

```bash
pip install connectonion
co init
```

## 2. Connectez le compte

Choisissez le fournisseur. Chaque commande ouvre une fois sa page d’autorisation.

```bash
co auth google       # Gmail, Calendar, Drive, YouTube
co auth microsoft    # Outlook mail, contacts, calendar
```

## 3. Lisez et cherchez des e-mails

Les listes sont numérotées. Pour utiliser un numéro de ligne, passez l’ID de liste affiché à côté.

```bash
co gmail inbox --unread
co gmail search "from:billing@example.com newer_than:7d"
co gmail read 2 --listing <listing-id>
co outlook inbox
co outlook search "invoice"
```

## 4. Envoyez et répondez

Outlook peut programmer un envoi avec `--at`, et l’annuler avant qu’il ne parte.

```bash
co gmail send alice@example.com "Weekly report" "Attached." --attach report.pdf
co gmail reply <message-id> "Thanks, on it."
co outlook send bob@example.com "Tomorrow" "See you at 10." --at +2h
```

## 5. Utilisez le calendrier

Les mêmes connexions couvrent Google Agenda (avec les liens Meet) et le calendrier Outlook (avec les réunions Teams).

```bash
co gcalendar today
co gcalendar free 2026-09-28 --minutes 30
co outlook calendar today
```

## FAQ

### Dois-je enregistrer une application OAuth ?

Non. `co auth google` et `co auth microsoft` utilisent les applications OAuth d’OpenOnion. Les identifiants vous reviennent chiffrés avec une clé à usage unique générée par votre CLI, et ne sont enregistrés que sur votre ordinateur.

### L’agent peut-il rédiger un brouillon sans l’envoyer ?

Oui. `co gmail draft create` crée un brouillon non envoyé, et `co gmail draft send` exige un jeton de relecture ou une confirmation interactive.

### Comment un agent écrit en Python l’utilise-t-il ?

Il peut appeler les mêmes commandes `co` via un outil shell, ou utiliser les outils Gmail et Outlook du SDK Python de ConnectOnion.

### Puis-je utiliser plusieurs comptes Google ?

Oui. Les identifiants sont enregistrés dans le fichier env sélectionné. Placez `--env-file /absolute/path/.env` avant une commande pour utiliser le fichier propre à un projet.

## À lire aussi

- [Référence de co gmail](/cli/gmail)
- [Référence de co outlook](/cli/outlook)
- [Référence de co gcalendar](/cli/gcalendar)
- [Donner à Claude Code l’accès à Gmail](/guides/claude-code-gmail)

Mis à jour le 26 septembre 2026. Commandes vérifiées avec ConnectOnion 1.8.8.
