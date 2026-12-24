---
title: "Connecter un agent IA à Microsoft et Outlook | ConnectOnion"
description: "Envoyez des e-mails via Outlook et lisez les événements de votre calendrier depuis vos agents IA. Configuration en 30 secondes. Apprenez à utiliser l’intégration Microsoft dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Intégration Microsoft"
source: "bcd92e695031"
anchors: ["quick-start","what-happens","prerequisites","what-gets-saved","security-notes","permissions-requested","privacy-first","using-microsoft-oauth-in-agents","send-email-via-outlook","read-calendar-events","outlook-tool-methods","microsoft-calendar-tool-methods","troubleshooting","not-authenticated-with-openonion","authorization-timeout","credentials-not-working","revoke-access","google-vs-microsoft"]
---

Envoyez des e-mails via Outlook et lisez les événements de votre calendrier depuis vos agents IA. Configuration en 30 secondes.

## Démarrage rapide

```bash
co auth microsoft
```

### Ce qui se passe :

1. Démarre un callback temporaire sur `127.0.0.1` avec une clé de chiffrement éphémère
2. Ouvre le navigateur sur l’écran d’autorisation OAuth de Microsoft
3. Vous autorisez l’accès à Mail et Calendar
4. Le résultat chiffré revient directement à la CLI ; les identifiants ne sont enregistrés dans le `.env` local et le fichier global `~/.co/keys.env` qu’en cas de succès
5. Les outils Outlook et Calendar sont utilisables immédiatement

C’est tout. Vos agents peuvent maintenant envoyer des e-mails via Outlook et lire votre calendrier Microsoft.

## Prérequis

Avant de lancer `co auth microsoft`, vous devez vous authentifier auprès d’OpenOnion :

```bash
co auth
```

Cela crée votre `OPENONION_API_KEY`, nécessaire au fonctionnement de l’OAuth Microsoft.

## Ce qui est enregistré

Après une authentification réussie, votre fichier `.env` contient :

```bash
# Microsoft OAuth Credentials
MICROSOFT_ACCESS_TOKEN=eyJ0eXAi...
MICROSOFT_REFRESH_TOKEN=0.ATcA...
MICROSOFT_TOKEN_EXPIRES_AT=2025-12-31T23:59:59
MICROSOFT_SCOPES=Mail.Read,Mail.Send,Calendars.Read,Calendars.ReadWrite
MICROSOFT_EMAIL=your.email@outlook.com
```

### Notes de sécurité

- Les identifiants sont enregistrés à la fois dans le `.env` local et dans `~/.co/keys.env`
- Sur les systèmes Unix, les droits du fichier sont réglés sur `0600` (lecture et écriture réservées au propriétaire)
- oo-api ne stocke ni jeton Microsoft ni identifiants chiffrés
- L’actualisation passe par un proxy backend sans état ; la CLI enregistre les nouveaux jetons dans les fichiers env locaux
- Vous pouvez révoquer l’accès à tout moment dans les paramètres de votre compte Microsoft

## Autorisations demandées

Quand vous lancez `co auth microsoft`, nous demandons ces scopes de l’API Microsoft Graph :

| Scope | But | Ce que les agents peuvent faire |
| --- | --- | --- |
| Mail.Read | Lire les e-mails de l’utilisateur | Lire la boîte de réception, rechercher des e-mails |
| Mail.Send | Envoyer des e-mails en votre nom | Envoyer des e-mails via Outlook |
| Calendars.Read | Lire les événements du calendrier | Lire votre calendrier pour vérifier vos disponibilités |
| Calendars.ReadWrite | Créer et modifier des événements | Créer et mettre à jour des événements du calendrier |
| User.Read | Obtenir votre profil | Identifier le compte Microsoft connecté |

### La confidentialité d’abord

Nous ne demandons que les autorisations nécessaires. Nous ne pouvons pas :

- ✕ Supprimer vos e-mails
- ✕ Accéder à votre OneDrive ni à d’autres services
- ✕ Accéder à vos contacts au-delà du profil de base

## Utiliser l’OAuth Microsoft dans des agents

Une fois authentifiés, vos agents peuvent utiliser les outils Microsoft :

### Envoyer un e-mail via Outlook

```python
from connectonion import Agent, Outlook

outlook = Outlook()

agent = Agent(
    "Outlook Assistant",
    tools=[outlook]
)

agent.input("Send an email to alice@example.com saying hello")
```

### Lire les événements du calendrier

```python
from connectonion import Agent, MicrosoftCalendar

calendar = MicrosoftCalendar()

agent = Agent(
    "Calendar Assistant",
    tools=[calendar]
)

agent.input("What's on my calendar this week?")
```

## Méthodes de l’outil Outlook

L’outil `Outlook` offre ces fonctions :

```python
from connectonion import Outlook

outlook = Outlook()

# Reading emails
outlook.read_inbox(last=10, unread=False)  # Get recent inbox emails
outlook.get_sent_emails(max_results=10)    # Get sent emails
outlook.search_emails("quarterly report")   # Search all emails
outlook.get_email_body(email_id)           # Get full email content

# Sending emails
outlook.send(to="alice@example.com", subject="Hello", body="Hi there!")
outlook.send(to="alice@example.com", subject="Hello", body="Hi!", cc="bob@example.com")
outlook.reply(email_id, body="Thanks for your message")

# Actions
outlook.mark_read(email_id)     # Mark email as read
outlook.mark_unread(email_id)   # Mark email as unread
outlook.archive_email(email_id) # Move to archive folder

# Stats
outlook.count_unread()          # Count unread emails in inbox
outlook.get_my_email()          # Get connected Microsoft email address
```

## Méthodes de l’outil Microsoft Calendar

L’outil `MicrosoftCalendar` offre :

```python
from connectonion import MicrosoftCalendar

calendar = MicrosoftCalendar()

# Reading events
calendar.list_events(days_ahead=7, max_results=20)  # Get upcoming events
calendar.get_today_events()                          # Get today's events
calendar.get_event(event_id)                         # Get event details

# Creating events
calendar.create_event(
    title="Team Meeting",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    description="Weekly sync",
    attendees="alice@example.com,bob@example.com",
    location="Conference Room A"
)

# Create Teams meeting (with auto-generated meeting link)
calendar.create_teams_meeting(
    title="Project Sync",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    attendees="alice@example.com,bob@example.com"
)

# Updating & deleting
calendar.update_event(event_id, title="Updated Title")
calendar.delete_event(event_id)

# Meetings & availability
calendar.get_upcoming_meetings(days_ahead=7)   # Get events with attendees
calendar.find_free_slots("2025-01-15", duration_minutes=60)  # Find free time
calendar.check_availability("2025-01-15 14:00")  # Check if specific time is free
```

## Dépannage

### "Not authenticated with OpenOnion"

Lancez d’abord `co auth` pour obtenir votre `OPENONION_API_KEY` :

```bash
co auth
co auth microsoft
```

### L’autorisation expire

Si l’autorisation n’est pas terminée dans la fenêtre du navigateur en 5 minutes :

```bash
co auth microsoft
```

La commande attend sur son callback localhost temporaire. Le backend ne garde pas le résultat pour une consultation ultérieure.

### Les identifiants ne fonctionnent pas

Vérifiez que les identifiants sont bien enregistrés :

```bash
# Check local .env
cat .env | grep MICROSOFT_

# Check global keys
cat ~/.co/keys.env | grep MICROSOFT_
```

S’ils existent mais ne fonctionnent pas, authentifiez-vous de nouveau :

```bash
co auth microsoft
```

### Révoquer l’accès

Pour déconnecter votre compte Microsoft :

- 1. Allez sur [Autorisations du compte Microsoft](https://account.live.com/consent/Manage)
- 2. Trouvez « OpenOnion » et cliquez sur « Supprimer »

## Google et Microsoft

Les deux intégrations suivent le même schéma en CLI :

| Fonctionnalité | Google | Microsoft |
| --- | --- | --- |
| Commande | co auth google | co auth microsoft |
| E-mail | Gmail | Outlook |
| Calendrier | Google Agenda | Calendrier Microsoft |
| API | Google APIs | Microsoft Graph API |
