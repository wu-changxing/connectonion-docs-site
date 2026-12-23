---
title: "Connecter Claude Code ou Codex à Google Agenda | ConnectOnion"
description: "Claude Code ou Codex lit votre Google Agenda (Google Calendar), trouve des créneaux libres et crée des événements ou des liens Meet. Chaque changement reste en aperçu jusqu’à votre confirmation."
heading: "Comment connecter Claude Code ou Codex à Google Agenda"
lead: "Claude Code ou Codex lit votre Google Agenda, trouve des créneaux libres et crée des événements ou des liens Meet. Chaque changement reste en aperçu jusqu’à votre confirmation."
source: "781012be1678"
anchors: ["install-co-and-connect-google","read-your-calendar","preview-an-event","create-it","ask-your-agent","faq","why-does-free-time-look-wrong","can-it-see-other-people39s-calendars","can-it-delete-events","does-it-support-outlook-calendars","how-is-this-different-from-google-calendar39s-mcp-server","is-there-a-skill-for-google-calendar","related"]
---

Lancez `co auth google` une fois. Claude Code ou Codex peut alors utiliser `co gcalendar` pour lire les événements du jour, trouver des créneaux libres et créer des événements avec un lien Google Meet. Créer, modifier et supprimer n’affichent qu’un aperçu tant que la commande ne contient pas `--yes` : vous pouvez donc vérifier d’abord la date et le fuseau horaire.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et connectez Google

La même connexion couvre Gmail, Drive et YouTube.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Lisez votre agenda

Ces commandes ne modifient rien. `co gcalendar` ne travaille qu’avec votre agenda principal.

```bash
co gcalendar today
co gcalendar list --days 7
```

## 3. Affichez l’aperçu d’un événement

Une heure sans décalage horaire est comprise en UTC. Ajoutez le vôtre, par exemple `+11:00` pour Sydney en été, sinon l’événement tombera à la mauvaise heure.

```bash
co gcalendar create "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00
```

![co gcalendar create affiche un aperçu avec le titre et les heures UTC et indique que rien n’a été modifié](/guides-img/google-calendar.png)

## 4. Créez-le

Lancez la même commande avec `--yes`. Pour un appel vidéo, utilisez `meet`, qui envoie une invitation par e-mail à chaque participant.

```bash
co gcalendar meet "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00 --attendees sam@example.com --yes
```

## 5. Demandez à votre agent

Précisez le fuseau horaire dans votre demande : « Trouve 30 minutes libres mardi après-midi, heure de Sydney, et montre-moi l’événement avant de le créer. »

## FAQ

### Pourquoi les créneaux libres semblent-ils faux ?

`co gcalendar free` vérifie de 09:00 à 17:00 UTC, soit le soir et la nuit à Sydney. Pour des heures locales, demandez à l’agent de lister les événements du jour et d’en déduire les trous.

### Peut-il voir l’agenda d’autres personnes ?

Non. Il lit votre agenda principal et ne peut donc pas savoir si un participant est libre.

### Peut-il supprimer des événements ?

Oui, avec `co gcalendar delete` et `--yes`. Sans `--yes`, vous voyez un aperçu.

### Prend-il en charge les calendriers Outlook ?

Utilisez `co outlook calendar` ; voir le [guide Outlook](/guides/claude-code-outlook).

### Quelle différence avec le serveur MCP de Google Agenda ?

Un serveur MCP se configure dans chaque client. `co gcalendar` est une commande unique que tout agent doté d’un shell peut lancer. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Google Agenda ?

Oui, `co-google`. Lancez `co skills link` pour l’ajouter à Claude Code et Codex : ils sauront ainsi quand utiliser `co gcalendar`. Il est facultatif : un agent peut aussi lancer la commande quand vous le lui demandez.

## À lire aussi

- [CLI Google Agenda](/cli/gcalendar)
- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)
- [Connecter Claude Code ou Codex à Outlook](/guides/claude-code-outlook)

Mis à jour le 22 décembre 2026. Captures d’écran réalisées avec ConnectOnion 1.9.9a5 sur un Mac. Commandes vérifiées dans l’aide de la version stable 1.9.8.
