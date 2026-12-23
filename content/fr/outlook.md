---
title: "Outlook pour agents IA en Python | ConnectOnion"
description: "Utilisez des outils Outlook basés sur Microsoft Graph pour lire, rechercher, envoyer et gérer des messages depuis un agent Python."
heading: "Outlook"
lead: "Donnez à vos agents un accès complet à Outlook via l’API Microsoft Graph. Lisez, recherchez, envoyez et gérez les e-mails."
source: "6bf2d1bf3be1"
anchors: ["usage","quick-start","setup","cli-co-outlook","send-options","-cc-bcc","-attach-a","-at","message-","manage-scheduled-sends","agent-methods","reading-emails","readinboxlast10-unreadfalse","getsentemailsmaxresults10","getemailbodyemailid","search","searchemailsquery-maxresults10","sending-emails","sendto-subject-body-ccnone-bccnone","replyemailid-body","actions","markreademailid","markunreademailid","archiveemailemailid","stats","countunread","getmyemail","complete-example","customizing","troubleshooting","missing-microsoft-mail-scopes","credentials-not-found","token-expired","related","microsoft-integration","gmail"]
---

## Utilisation

Option 1 : importer directement

```python
from connectonion import Outlook

agent = Agent("assistant", tools=[Outlook()])
```

Option 2 : copier et personnaliser

```bash
co copy outlook
```

```python
from tools.outlook import Outlook  # Your local copy
```

## Démarrage rapide

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Show me my recent emails")
agent.input("Send an email to alice@example.com saying hello")
```

## Configuration

Authentifiez-vous auprès de Microsoft :

```bash
co auth microsoft
```

Votre agent peut maintenant lire et gérer les e-mails Outlook.

**Changer de compte ?** Relancez `co auth microsoft` pour connecter un autre compte Microsoft.

## CLI : co outlook

Pas besoin d’un agent pour utiliser votre boîte mail : la même connexion Outlook alimente une CLI. Après `co auth microsoft`, gérez vos e-mails directement depuis le terminal :

```bash
co outlook
```

```bash
co outlook inbox --unread
co outlook inbox --last 25
```

```bash
co outlook read 3
```

```bash
co outlook send alice@example.com "Quarterly report" "Draft attached, feedback welcome."
```

```bash
co outlook reply 3 "Sounds good, see you then."
```

```bash
co outlook sent
co outlook search "invoice"
```

### Options d’envoi

#### --cc, --bcc

Destinataires en CC / BCC (séparés par des virgules s’il y en a plusieurs)

#### --attach, -a

Joint un fichier local : images, captures d’écran, PDF. Répétez l’option pour plusieurs fichiers. Microsoft Graph limite le total à environ 3 Mo.

#### --at

Programme l’envoi : `+30m`, `+2h` ou une heure ISO en UTC comme `2026-07-06T15:30:00Z`. Utilise la remise différée d’Exchange : l’e-mail attend côté serveur, même si votre machine est hors ligne.

#### message = '-'

Lit le corps de l’e-mail depuis stdin : redirigez-y la sortie d’une commande ou un fichier.

```bash
co outlook send alice@example.com "Screenshots" "See attached" --cc bob@example.com --attach shot1.png --attach shot2.png --at +2h
```

### Gérer les envois programmés

Les e-mails programmés restent dans les brouillons jusqu’à l’heure d’envoi. Consultez la file d’attente, et annulez avant qu’Exchange n’envoie le message :

```bash
co outlook scheduled
```

```bash
co outlook cancel 1
```

`cancel` supprime le message en attente pour qu’il ne parte jamais. Certains tenants Exchange professionnels ou scolaires refusent la suppression avec une erreur 403 : dans ce cas, utilisez la fonction « Cancel Send » d’Outlook. Avec les comptes personnels outlook.com, l’annulation fonctionne normalement.

## Méthodes de l’agent

### Lire les e-mails

#### read_inbox(last=10, unread=False)

Lit les e-mails de la boîte de réception

- `last` - Nombre d’e-mails (par défaut : 10)
- `unread` - Uniquement les e-mails non lus (par défaut : False)

#### get_sent_emails(max_results=10)

Récupère les e-mails que vous avez envoyés

#### get_email_body(email_id)

Récupère le contenu complet d’un e-mail, en-têtes compris

### Rechercher

#### search_emails(query, max_results=10)

Recherche des e-mails avec la recherche de Microsoft Graph

Exemples de requêtes :

- "quarterly report"
- "meeting notes"
- "invoice"

### Envoyer des e-mails

#### send(to, subject, body, cc=None, bcc=None)

Envoie un e-mail via l’API Microsoft Graph

- `to` - Adresse du destinataire (séparées par des virgules s’il y en a plusieurs)
- `subject` - Objet de l’e-mail
- `body` - Corps de l’e-mail (texte brut)
- `cc` - Destinataires en CC (facultatif)
- `bcc` - Destinataires en BCC (facultatif)

#### reply(email_id, body)

Répond à un e-mail existant

### Actions

#### mark_read(email_id)

Marque un e-mail comme lu

#### mark_unread(email_id)

Marque un e-mail comme non lu

#### archive_email(email_id)

Déplace un e-mail dans le dossier d’archives

### Statistiques

#### count_unread()

Compte les e-mails non lus de la boîte de réception

#### get_my_email()

Renvoie l’adresse e-mail Microsoft connectée

## Exemple complet

```python
from connectonion import Agent, Outlook, Memory

outlook = Outlook()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[outlook, memory],
    system_prompt="You help manage Outlook emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and summarize them")
agent.input("Send an email to alice@example.com about the project update")
agent.input("Find all emails about the quarterly report")
agent.input("How many unread emails do I have?")
```

## Personnaliser

Besoin de modifier le comportement d’Outlook ? Copiez le code source dans votre projet :

```bash
co copy outlook
```

Importez-le ensuite depuis votre copie locale :

```python
# from connectonion import Outlook  # Before
from tools.outlook import Outlook    # After - customize freely!
```

## Dépannage

#### Scopes Microsoft Mail manquants

Lancez `co auth microsoft`

#### Identifiants introuvables

Lancez `co auth microsoft`

#### Jeton expiré

Les jetons s’actualisent automatiquement. Si le problème persiste, relancez `co auth microsoft`.

## Voir aussi

#### Intégration Microsoft

Configuration OAuth complète et intégration du calendrier

#### Gmail

Intégration Gmail pour les utilisateurs de Google
