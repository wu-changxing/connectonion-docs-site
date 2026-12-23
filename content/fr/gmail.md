---
title: "Gmail pour agents IA en Python | ConnectOnion"
description: "Lisez, recherchez, organisez et analysez vos messages Gmail avec un outil d’agent, ou copiez son code dans votre projet pour le personnaliser."
heading: "Gmail"
lead: "Donnez à vos agents un accès complet à Gmail. Lisez, recherchez, organisez et analysez les e-mails."
source: "b0cba9d448ca"
anchors: ["usage","quick-start","setup","from-the-terminal","agent-methods","reading-emails","readinboxlast10-unreadfalse","listinboxlast10-unreadfalse","getsentemailsmaxresults10","getallemailsmaxresults50","getemailbodyemailid","getemailattachmentsemailid","search","listsearchquery-maxresults10","searchemailsquery-maxresults10","actions","markreademailid","markunreademailid","archiveemailemailid","staremailemailid","labels","getlabels","addlabelemailid-label","getemailswithlabellabel-maxresults10","stats","countunread","crm-features","getallcontactsmaxemails500","analyzecontactemail-maxemails50","complete-example","customizing","troubleshooting","missing-gmailreadonly-scope","credentials-not-found"]
---

## Utilisation

Option 1 : importer directement

```python
from connectonion import Gmail

agent = Agent("assistant", tools=[Gmail()])
```

Option 2 : copier et personnaliser

```bash
co copy gmail
```

```python
from tools.gmail import Gmail  # Your local copy
```

## Démarrage rapide

```python
from connectonion import Agent, Gmail

gmail = Gmail()
agent = Agent("assistant", tools=[gmail])

agent.input("Show me my recent emails")
agent.input("Find emails from alice@example.com")
```

## Configuration

Authentifiez-vous auprès de Google :

```bash
co auth google
```

Votre agent peut maintenant lire et gérer Gmail.

**Changer de compte ?** Relancez `co auth google` pour connecter un autre compte Google.

## Depuis le terminal

Le même compte est à une commande de vous : [co gmail](/cli/gmail) s’appuie sur cet outil, vous pouvez donc lire, répondre, envoyer et rechercher sans écrire d’agent :

```bash
co gmail
co gmail read 3
co gmail reply 3 "Sounds good."
co gmail search "from:alice@example.com is:unread"
```

Les listes sont numérotées, et les numéros renvoient à la dernière liste affichée. Une sortie redirigée contient les ID de message complets.

## Méthodes de l’agent

### Lire les e-mails

#### read_inbox(last=10, unread=False)

Lit les e-mails de la boîte de réception

- `last` - Nombre d’e-mails (par défaut : 10)
- `unread` - Uniquement les e-mails non lus (par défaut : False)

#### list_inbox(last=10, unread=False)

Récupère la même chose que `read_inbox`, mais renvoie une liste de **dictionnaires** (id, sender, subject, date, unread) au lieu d’un texte mis en forme. C’est à partir de cette structure que `co gmail` affiche son tableau, et c’est ce qu’il vous faut pour traiter les e-mails plutôt que les afficher.

- `last` - Nombre d’e-mails (par défaut : 10)
- `unread` - Uniquement les e-mails non lus (par défaut : False)

#### get_sent_emails(max_results=10)

Récupère les e-mails que vous avez envoyés

#### get_all_emails(max_results=50)

Récupère les e-mails de tous les dossiers (réception, envoyés, archives)

#### get_email_body(email_id)

Récupère le contenu complet d’un e-mail

#### get_email_attachments(email_id)

Liste les pièces jointes (nom de fichier, taille)

### Rechercher

#### list_search(query, max_results=10)

Même syntaxe de requête Gmail que `search_emails`, mais renvoie une liste de **dictionnaires** (id, sender, subject, date, unread) : des résultats structurés que vous pouvez filtrer, trier ou passer directement à `get_email_body()`.

#### search_emails(query, max_results=10)

Recherche avec la syntaxe de requête de Gmail

Exemples de requêtes :

- "from:alice@example.com"
- "subject:meeting"
- "is:unread has:attachment"
- "after:2024/01/01 before:2024/06/01"

### Actions

#### mark_read(email_id)

Marque un e-mail comme lu

#### mark_unread(email_id)

Marque un e-mail comme non lu

#### archive_email(email_id)

Archive un e-mail (le retire de la boîte de réception)

#### star_email(email_id)

Ajoute une étoile à un e-mail

### Libellés

#### get_labels()

Liste tous les libellés Gmail

#### add_label(email_id, label)

Ajoute un libellé à un e-mail

#### get_emails_with_label(label, max_results=10)

Récupère les e-mails qui portent un libellé donné

### Statistiques

#### count_unread()

Compte les e-mails non lus

### Fonctions CRM

#### get_all_contacts(max_emails=500)

Extrait tous les contacts uniques des e-mails

- Extraction rapide par expressions régulières
- Renvoie une liste de contacts avec e-mail et nom

#### analyze_contact(email, max_emails=50)

Analyse un contact donné à l’aide d’un LLM

- Fournit le contexte de la relation, les sujets, les habitudes et des tags
- Exemple : `gmail.analyze_contact("alice@example.com")`

## Exemple complet

```python
from connectonion import Agent, Gmail, Memory

gmail = Gmail()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[gmail, memory],
    system_prompt="You help manage emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and save important deadlines to memory")
agent.input("Archive all newsletter emails from this week")
agent.input("Find all emails from alice@example.com about the project")
agent.input("Who are my top 10 most frequent contacts?")
agent.input("Analyze my relationship with bob@company.com")
```

## Personnaliser

Besoin de modifier le comportement de Gmail ? Copiez le code source dans votre projet :

```bash
co copy gmail
```

Importez-le ensuite depuis votre copie locale :

```python
# from connectonion import Gmail  # Before
from tools.gmail import Gmail      # After - customize freely!
```

## Dépannage

#### Scope gmail.readonly manquant

Lancez `co auth google`

#### Identifiants introuvables

Lancez `co auth google`
