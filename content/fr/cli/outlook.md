---
title: "CLI Outlook : e-mails, calendrier et Teams (co outlook) | ConnectOnion"
description: "Une CLI Outlook sans application Azure à enregistrer. Lisez, cherchez, rédigez, programmez et envoyez vos e-mails, et gérez votre calendrier et vos réunions Teams."
heading: "CLI Outlook (co outlook)"
source: "28e7ff50cf52"
anchors: ["quick-start","poll-a-shared-mailbox-without-writing-to-it","listen-for-new-mail","more-than-one-microsoft-account","setup","commands","co-outlook-contact-manage-contacts","co-outlook-show-the-inbox","co-outlook-inbox-list-received-email","co-outlook-read-ltgt-read-one-message","co-outlook-reply-ltgt-ltmessagegt-reply","co-outlook-send-lttogt-ltsubjectgt-ltmessagegt-send","co-outlook-sent-list-sent-email","co-outlook-search-ltquerygt-search","co-outlook-scheduled-co-outlook-cancel-ltgt-manage-scheduled-sends","co-outlook-calendar-your-calendar","same-functions-in-your-agent","troubleshooting"]
---

Gérez les e-mails, les contacts et le calendrier de votre compte Outlook directement dans le terminal. C’est le même accès à Microsoft Graph que celui de vos agents avec l’[outil Outlook](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md) et l’[outil Microsoft Calendar](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/microsoft_calendar.md), sous forme de commandes.

Outlook est un seul produit avec trois volets (Courrier, Calendrier, Contacts), et `co outlook --help` est organisé de la même façon : **Mail**, **Send**, **Scheduled sends**, **Contacts**, **Calendar**.

## Démarrage rapide

```bash
# Connect your Microsoft account (one-time)
co auth microsoft

# Check your inbox (the zero-arg default)
co outlook

# Read message #3 from that list (the listing prints its token)
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read

# Send a message
co outlook send alice@example.com "Hello" "Thanks for the meeting today!"

# Save and find contacts
co outlook contact add "Nadia Marsh" marsh@example.com
co outlook contact search nadia

# Your calendar
co outlook calendar today
co outlook calendar teams "Design review" 2026-09-10T10:00:00Z 2026-09-10T11:00:00Z --attendees a@x.com --yes
```

C’est l’ensemble des commandes. La suite n’est que du détail. Chaque commande se termine en nommant la suivante, même quand sa sortie passe dans un pipe : un agent qui pilote `co outlook` n’a donc jamais à deviner un nom de commande.

## Interroger une boîte mail partagée sans y écrire

Demandez d’abord au propriétaire de la boîte mail d’accorder dans Exchange un accès en lecture à l’utilisateur connecté. Utilisez un fichier env distinct si vous vous servez aussi d’un compte complet pour envoyer.

```bash
co auth microsoft --read-only
co outlook folders --mailbox quotes@example.com --json
co outlook inbox --mailbox quotes@example.com --folder "Inbox/Quotes" --since 2026-12-10T10:00:00Z --until 2026-12-10T10:10:00Z --json
co outlook read MESSAGE_ID --mailbox quotes@example.com --json
co outlook download MESSAGE_ID --mailbox quotes@example.com --dir ./samples
```

Le profil en lecture seule demande `User.Read Mail.Read Mail.Read.Shared offline_access`. Il refuse un consentement plus large. Le service de connexion d’OpenOnion doit prendre en charge le profil `read-only`. Pour un client public Microsoft Entra appartenant à votre tenant, activez les flux de client public, accordez les mêmes autorisations déléguées et utilisez plutôt la commande suivante. La connexion et le renouvellement du jeton passent alors directement par Microsoft.

```bash
co auth microsoft --read-only --app-id APPLICATION_UUID --tenant DIRECTORY_UUID
```

Ne saisissez le code affiché que pour une connexion que vous avez lancée vous-même. Aucun secret client n’est nécessaire. Utilisez `co auth microsoft` pour remplacer cet accès en lecture par un accès complet. L’option existante `--core` inclut les autorisations d’écriture et d’envoi.

Utilisez `--folder` seul pour votre propre compte. La sélection d’un dossier ou d’une boîte mail avec `--since` parcourt toutes les pages, sauf si `-n` se limite aux messages les plus récents. L’intervalle inclut le début et exclut la fin. Une fois le tableau JSON entier traité avec succès, prenez l’heure de fin précédente comme prochain début. Faites se chevaucher un court intervalle et dédoublonnez par boîte mail et par `id` immuable, pour tolérer les arrivées tardives. La liste JSON contient `folderPath`, `internetMessageId`, `parentFolderId`, `webLink` et `hasAttachments` quand ils sont disponibles. Passez la même boîte mail à chaque lecture et à chaque téléchargement. Les messages joints sont enregistrés en fichiers MIME `.eml`. Ni les lectures d’une boîte partagée ni les lectures en JSON n’autorisent `--mark-read`.

Voir chez Microsoft le [guide de l’accès délégué aux e-mails](https://learn.microsoft.com/en-us/graph/outlook-share-messages-folders), les [ID immuables](https://learn.microsoft.com/en-us/graph/outlook-immutable-id) et la [connexion par code d’appareil](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code).

## Écouter les nouveaux e-mails

`co outlook listen` traite une boîte mail comme une boîte de réception de chat, de la même façon que `co telegram listen`. La commande suit la requête delta de Microsoft Graph et écrit chaque nouvel e-mail dans `~/.co/inbox/outlook`, où `co outlook receive` le remet sur une ligne JSON. Elle ne fait que lire : elle ne marque, ne déplace et ne supprime jamais d’e-mail ; une connexion `--read-only` suffit donc.

```bash
co outlook listen                         # runs in the background; one listener per computer
co outlook receive -t 60                  # the next email as JSON; exit 124 if none came
co outlook reply ID "Thanks, quote attached"   # replies and marks the listened email done
co outlook done ID                        # handled without a reply
co outlook ls                             # queued, not yet taken
co outlook log --since 7d                 # everything the listener has seen
co outlook check                          # sign-in, mailbox, folders and queue
```

Chaque e-mail arrive avec l’objet et le corps en texte brut dans `text`, l’adresse de l’expéditeur dans `sender` et la conversation dans `chat`. Les ID sont immuables : `co outlook read ID` et `co outlook reply ID` continuent donc de fonctionner après qu’une règle a déplacé l’e-mail. Un e-mail avec des fichiers nomme la commande `co outlook download` à utiliser pour les récupérer.

Les réglages sont des variables d’environnement, par exemple dans le `.env` du projet :

| Variable | Par défaut | Ce qu’elle fait |
| --- | --- | --- |
| `CO_OUTLOOK_MAILBOX` | votre propre boîte mail | Une boîte mail partagée, comme `quotes@example.com`. Exige `Mail.Read.Shared`, que demande `co auth microsoft --read-only` |
| `CO_OUTLOOK_FOLDERS` | `Inbox` | Chemins de dossiers séparés par des virgules, tels que les affiche `co outlook folders` |
| `CO_OUTLOOK_FROM` | tout le monde | Seulement ces expéditeurs, séparés par des virgules. Si elle est définie, le courrier indésirable est lu aussi |
| `CO_OUTLOOK_EVERY` | `60s` | Fréquence de vérification : `90`, `90s`, `5m`. Jamais moins de 15 secondes |
| `CO_OUTLOOK_SINCE` | maintenant | Jusqu’où remonte la première écoute : `7d`, `12h` ou une date |

Le courrier indésirable n’est lu qu’avec `CO_OUTLOOK_FROM`. La demande de devis d’un nouveau client y arrive souvent, mais sans liste d’expéditeurs, l’écoute mettrait en file tous les spams pour que votre agent y réponde.

Le processus d’écoute ne répond pas de lui-même. Un gestionnaire de `host.yaml` qui répond aux e-mails ne répond dans le fil que depuis votre propre boîte mail ; une réponse au nom d’une boîte partagée, c’est à vous de l’envoyer avec `co outlook reply`.

## Plusieurs comptes Microsoft

Connectez un second compte, par exemple une boîte mail qu’une entreprise partenaire vous a donnée dans son propre tenant Microsoft 365, sans vous déconnecter du vôtre :

```bash
co auth microsoft --add                         # sign in to the second account; your default stays
co outlook accounts                             # list them; * marks the default
co outlook --account sam@partner.example inbox  # one command as the second account
co outlook accounts default sam@partner.example # make it the default from now on
co outlook accounts remove sam@partner.example  # forget it on this computer
```

`--account` se place avant la commande et fonctionne avec toutes les commandes `co outlook`, calendrier et contacts compris. Sans cette option, les commandes utilisent le compte par défaut.

Le compte par défaut est l’enregistrement `MICROSOFT_*` de `~/.co/keys.env`, comme avant : rien ne change si vous n’avez qu’un compte. Chaque compte supplémentaire a son propre fichier dans `~/.co/microsoft-accounts/`, qui ne contient que la connexion de ce compte ; renouveler un compte n’en touche donc jamais un autre. `co outlook accounts default` échange les enregistrements des deux fichiers ; aucune des deux connexions n’est perdue. Le compte par défaut ne peut pas être supprimé tant qu’un autre ne l’a pas remplacé.

Pour un compte qui appartient à un projet distinct, `co --env-file PATH auth microsoft` et `co --env-file PATH outlook inbox` le gardent plutôt dans le fichier env de ce projet.

## Configuration

`co outlook` a besoin d’un compte Microsoft connecté :

```bash
co auth microsoft
```

La commande ouvre le parcours OAuth de Microsoft et enregistre les identifiants `MICROSOFT_*` (jeton d’accès, jeton d’actualisation, scopes, adresse e-mail, expiration) dans le fichier global `~/.co/keys.env`, ou dans celui que nomme `co --env-file PATH auth microsoft`. Un dossier de projet ne sélectionne jamais d’identifiants à lui seul.

Le jeton d’accès enregistré sert tant qu’il est valide ; il n’est renouvelé que dans les cinq minutes qui précèdent son expiration, ou après une réponse 401 de Microsoft Graph. Avant la 1.8.4, chaque commande écartait le jeton enregistré et passait d’abord par le service de renouvellement : une panne d’oo-api faisait donc passer pour expirée une boîte mail parfaitement accessible (#1312).

Les identifiants Microsoft restent locaux à la CLI. oo-api effectue l’échange OAuth et le renouvellement comme un proxy sans état, tandis qu’Outlook enregistre les nouveaux jetons dans le fichier env sélectionné ; le serveur ne conserve pas la paire de jetons.

Les commandes de contacts exigent `Contacts.ReadWrite` et celles du calendrier exigent `Calendars`. Si votre authentification date d’avant ces demandes, relancez une fois `co auth microsoft` pour les accorder : un renouvellement ne peut pas élargir les scopes. Voir [Intégration Microsoft](../integrations/microsoft.md) pour tous les scopes demandés.

## Commandes

### `co outlook contact` : gérer les contacts

Les contacts sont volontairement réduits au minimum pour commencer : un nom d’affichage et une adresse e-mail.

```bash
# Create
co outlook contact add "Nadia Marsh" marsh@example.com

# List (25 by default)
co outlook contact list
co outlook contact list -n 50

# Find by a case-insensitive name or email substring
co outlook contact search nadia
co outlook contact search gmail.com -n 10
```

`list` et `search` affichent un tableau Rich dans un terminal. Quand la sortie passe dans un pipe, chaque contact est une ligne séparée par des tabulations avec `name`, `email` et l’ID Microsoft Graph complet, pour que les scripts ne reçoivent pas de valeurs tronquées.

### `co outlook` : afficher la boîte de réception

Sans sous-commande, affiche vos e-mails les plus récents. Identique à `co outlook inbox`.

```bash
co outlook
```

### `co outlook inbox` : lister les e-mails reçus

```bash
co outlook inbox                 # last 10
co outlook inbox -n 25           # last 25  (alias: --last)
co outlook inbox -u              # only unread  (alias: --unread)
```

Les messages non lus sont marqués d’un `●` vert. Le `#` tout à gauche est le numéro de l’e-mail. Chaque liste de la boîte de réception ou de recherche affiche aussi une ligne `Listing: <listing-id> (expires in 15 minutes ...)` ; un numéro ne désigne une ligne que dans *cette* liste, passez donc les deux : `co outlook read 3 --listing <listing-id>`. L’ID de liste est lié au compte connecté, expire au bout de 15 minutes, et une liste ultérieure (même vide) ne change jamais ce que désignent les lignes d’un ID plus ancien. Un numéro seul, sans `--listing`, est refusé plutôt que deviné : avant la 1.8.9, une seule numérotation enregistrée survivait à `inbox --json` et aux recherches vides, et `reply 1` pouvait répondre à une autre personne que celle affichée à l’écran (#1754). La sortie `--json` contient les ID complets des messages et ne fige aucune liste ; les ID complets fonctionnent partout sans ID de liste.

**Options**

- `--last, -n` : nombre d’e-mails à afficher (10 par défaut)
- `--unread, -u` : seulement les messages non lus

### `co outlook read <#>` : lire un message

```bash
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read
co outlook read <message-id>
```

Affiche le message complet (expéditeur, objet, date, contenu). Accepte un `#` avec l’ID `--listing` de la liste (boîte de réception ou recherche) qui l’a affiché, ou un ID de message Graph complet. Par défaut, le message reste non lu. Utilisez `--mark-read` quand l’ouvrir doit le marquer comme lu ; cette option exige le scope `Mail.ReadWrite`.

### `co outlook reply <#> <message>` : répondre

```bash
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply <message-id> "Sounds good, see you then."
```

Envoie une réponse dans le fil à un e-mail de cette liste (ou à un ID de message complet). Utilisez `-` comme message pour lire le corps de la réponse sur stdin, et `--at +2h` (ou une heure ISO en UTC) pour programmer la réponse comme un envoi programmé. Une réponse programmée est un brouillon de réponse qu’Exchange garde jusque-là : elle exige donc le scope `Mail.ReadWrite` et apparaît dans `co outlook scheduled` comme tout autre envoi programmé.

**Options**

- `--listing` : ID de liste affiché avec le tableau ; obligatoire avec un `#`
- `--all` : répondre à toutes les personnes de l’e-mail (À et Cc d’origine), pas seulement à l’expéditeur
- `--cc` : destinataires en Cc (séparés par des virgules) ; la réponse reste dans son fil
- `--bcc` : destinataires en Cci (séparés par des virgules)
- `--attach, -a FILE` : joindre un fichier local ; à répéter pour plusieurs fichiers
- `--at` : programmer l’envoi : `+30m`, `+2h` ou une heure ISO en UTC

**Mettre une autre personne en copie** : `--cc` et `--bcc` sont appliqués à l’action de réponse de Graph (ou au brouillon de réponse différée avec `--at`). Le message garde donc ses en-têtes `In-Reply-To` / `References` et arrive dans la conversation existante. Avant la 1.8.4b1, la seule façon de mettre quelqu’un en copie était un nouveau `co outlook send` avec « RE: » dans l’objet, que le destinataire voyait comme un nouveau fil sans historique (#1247) :

```bash
co outlook reply 3 "Looping in Sam so he has the context." --listing <listing-id> --cc sam@example.com
```

**Répondre à un fil de groupe** : une réponse simple n’atteint que l’expéditeur. `--all` envoie la requête au `replyAll` de Graph (ou crée un brouillon avec `createReplyAll` quand `--at` est utilisé) : toutes les personnes en À et en Cc d’origine reçoivent la réponse dans le même fil. Avant la 1.8.9b19, la seule façon de toutes les joindre était un nouveau `co outlook send` avec « Re: » dans l’objet, soit un nouveau fil chez chaque destinataire (#1834) :

```bash
co outlook reply 3 "Thanks both, Thursday works." --listing <listing-id> --all
```

`--all` se combine avec `--cc`, `--bcc`, `--attach` et `--at`. Avec `--cc`, les personnes nommées s’ajoutent aux Cc d’origine sans les remplacer, et vous n’êtes pas mis en copie de votre propre réponse.

**Pièces jointes** : mêmes fichiers, même limite et même option que `send`, et c’est toujours une vraie réponse :

```bash
co outlook reply 3 "Signed copy attached." --listing <listing-id> \
    --attach signed.pdf --attach cover.png
```

Les fichiers accompagnent l’action de réponse de Graph : le message reste donc dans la conversation d’origine au lieu de partir comme un nouvel e-mail. Les pièces jointes et `--at` se combinent : une réponse programmée garde ses fichiers (ils sont ajoutés au brouillon de réponse avant sa programmation).

### `co outlook send <to> <subject> <message>` : envoyer

```bash
co outlook send bob@example.com "Subject line" "Body text"
```

Les trois arguments sont positionnels et obligatoires. `to`, `--cc` et `--bcc` acceptent des adresses séparées par des virgules pour plusieurs destinataires.

**Options**

- `--cc` : destinataires en Cc (séparés par des virgules)
- `--bcc` : destinataires en Cci (séparés par des virgules)
- `--attach, -a FILE` : joindre un fichier local ; à répéter pour plusieurs fichiers
- `--at` : programmer l’envoi : `+30m`, `+2h` ou une heure ISO en UTC

**Pièces jointes** : captures d’écran, PDF, images, tout ce que vous voulez :

```bash
co outlook send bob@example.com "Report" "See attached." \
    --attach report.pdf --attach screenshot.png
```

> La limite de `sendMail` dans Graph est d’environ 3 Mo au total pour les pièces jointes. Une personne qui lance la CLI peut nommer explicitement un fichier situé hors du projet ; les outils `Outlook()` destinés aux agents restent limités aux fichiers du projet.

**Envoi programmé** : le message est créé comme un brouillon avec une heure d’envoi différé, et Exchange le garde jusque-là. Créer le brouillon exige le scope `Mail.ReadWrite`, que `co auth microsoft` accorde par défaut ; un jeton émis avant l’ajout de ce scope demande de relancer une fois `co auth microsoft` :

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook send bob@example.com "Launch" "We're live!" --at 2026-07-06T15:30:00Z
```

`+30m` / `+2h` partent de maintenant ; toute autre valeur est lue comme une heure ISO en UTC. La confirmation indique comment revenir en arrière, car un envoi programmé est celui que vous avez le plus de chances de vouloir annuler (#1314) :

```
✓ Scheduled for 2026-09-09T22:30:00Z to bob@example.com
  From: you@example.com
  Cancel before it goes out: co outlook scheduled, then co outlook cancel <#>
Next: co outlook scheduled
```

**Enregistrer comme brouillon** : `--draft` place le message dans les Brouillons d’Outlook au lieu de l’envoyer, pour que vous le terminiez et l’envoyiez vous-même. L’option accepte `--cc`, `--bcc` et `--attach`, exige le même scope `Mail.ReadWrite` et affiche un lien qui ouvre le brouillon. `reply --draft` garde la réponse dans son fil, avec À et Cc déjà remplis. Un brouillon n’est jamais envoyé : `--draft` avec `--at` est donc refusé (#2729) :

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
co outlook drafts          # unsent drafts, newest first, numbered, with links; scheduled sends are left out
co outlook send-draft 1               # send draft 1 as it now reads in Outlook
co outlook send-draft 1 --at +2h      # or schedule it: it moves to co outlook scheduled
co outlook delete-draft 2             # delete draft 2
```

`send-draft` et `delete-draft` n’acceptent de numéros que ceux de la dernière liste `co outlook drafts` et lisent d’abord le message : tout ce qui n’est pas un brouillon (un e-mail reçu ou envoyé) est refusé, et n’est ni envoyé ni supprimé.

**Messages longs** : passez `-` comme message pour lire le corps sur stdin :

```bash
co outlook send alice@example.com "Weekly update" - < body.txt
```

### `co outlook sent` : lister les e-mails envoyés

```bash
co outlook sent            # last 10
co outlook sent -n 25      # last 25
```

### `co outlook search <query>` : chercher

```bash
co outlook search "quarterly report"
co outlook search invoice -n 25
```

Cherche dans l’objet et le corps avec la recherche de Microsoft Graph.

### `co outlook scheduled` / `co outlook cancel <#>` : gérer les envois programmés

```bash
co outlook scheduled      # what's queued, and when it sends
co outlook cancel 1       # cancel it before Exchange sends it
```

Affiche chaque e-mail en attente d’envoi programmé (les brouillons à envoi différé), numéroté pour cancel, avec le destinataire, l’objet et l’heure d’envoi locale :

```
                     ⏰ Outlook — scheduled sends
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┓
┃ To                          ┃ Subject                ┃ Sends at     ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━┩
│ greta.holloway@unsw.edu.au │ RE: Access to the MCIC │ Jul 07 08:00 │
└─────────────────────────────┴────────────────────────┴──────────────┘
```

Les e-mails programmés restent dans les Brouillons jusqu’à l’heure d’envoi ; `cancel` supprime le message en attente, qui ne part donc jamais. (Certains tenants Exchange professionnels ou scolaires refusent la suppression avec une erreur 403 ; dans ce cas, utilisez la fonction d’annulation d’Outlook, « Cancel Send ».)

### `co outlook calendar` : votre calendrier

L’équivalent Microsoft de ce que `co gcalendar` fait pour Google, sous-commande par sous-commande (`teams` là où Google a `meet`). Les ID d’événements sont des ID Graph stables, jamais des numéros de ligne. Les lectures s’exécutent tout de suite ; chaque écriture affiche par défaut un aperçu et la commande `--yes` exacte qui l’exécute.

| Commande | Méthode Python de `MicrosoftCalendar` |
| --- | --- |
| `list --days 7 -n 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-10 --minutes 30` | `find_free_slots` |
| `create TITLE START END [--attendees … --location … --description …]` | `create_event` |
| `teams TITLE START END --attendees EMAILS` | `create_teams_meeting` |
| `update EVENT_ID --title … --start … --end …` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

```bash
co outlook calendar                                 # bare = upcoming events
co outlook calendar today
co outlook calendar free 2026-09-10 --minutes 30
co outlook calendar create "Standup" 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00
# {"mode": "preview", "operation": "create", ...}
# No changes made.
# Next: co outlook calendar create Standup 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00 --yes
```

Heures : un décalage ISO est converti en UTC, et une heure sans fuseau signifie UTC ; Graph reçoit tous les événements avec `timeZone: UTC`. Chaque heure affichée nomme son fuseau : les listes indiquent `UTC`, et une création saisie avec un décalage est confirmée avec ce décalage (`Start: 2026-09-10 09:00 AM +10:00`), pour que vous puissiez la comparer à ce que vous avez tapé. Avant la 1.8.9, les heures s’affichaient sans fuseau, et une réunion à 16 h à Sydney apparaissait comme `06:00 AM` (#1755). `update` conserve les champs omis ; une chaîne vide n’efface pas un champ. `free` couvre 09:00–17:00 UTC sur ce seul calendrier, pas sur ceux des participants. Exige le scope `Calendars`.

Le code de sortie 0 correspond à une lecture, un aperçu ou une écriture réussie ; 1 à un échec de l’opération, avec une commande de récupération ; 2 à des arguments incorrects. Une erreur Graph affiche son statut HTTP et une commande suivante, jamais le corps de la réponse.

## Les mêmes fonctions dans votre agent

La CLI est une fine couche au-dessus de l’[outil Outlook](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md) : tout ce que fait `co outlook`, votre agent peut le faire aussi :

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Check my inbox and send the report to alice@example.com")
```

Ou appelez l’outil directement :

```python
outlook = Outlook()
outlook.list_inbox(last=10, unread=True)
outlook.add_contact("Nadia Marsh", "marsh@example.com")
outlook.list_contacts(max_results=25)
outlook.search_contacts("nadia")
outlook.send(
    "alice@example.com", "Report", "See attached.",
    attachments=["report.pdf"],
    send_at="2026-07-06T15:30:00Z",
)
```

## Dépannage

Chaque échec nomme la couche réellement en cause : la ligne `Next:` affichée est donc la correction (#1313). Trois couches peuvent échouer, et chacune a sa commande :

| Cause affichée | Couche | Commande suivante |
| --- | --- | --- |
| `Microsoft account not connected` | aucun enregistrement local | `co auth microsoft` |
| `Microsoft <scope> permission missing` (Mail, `Contacts.ReadWrite`, `Calendars`) | l’enregistrement date d’avant ce scope | `co auth microsoft` ; un renouvellement ne peut pas élargir les scopes |
| `No OpenOnion API key …` / `OpenOnion authentication failed while refreshing provider access.` | votre clé OpenOnion est absente ou invalide ; l’autorisation Microsoft est bonne | `co auth` |
| `Microsoft authorization expired or was revoked.` | Microsoft a refusé le jeton d’actualisation | `co auth microsoft` |
| `Microsoft access token is expiring and the saved record has no refresh token.` | enregistrement local incomplet | `co auth microsoft` |
| `Microsoft Graph API error (HTTP nnn).` | Graph a refusé l’appel ; le corps n’est jamais affiché | l’étape suivante propre à la commande (`co outlook inbox`, `co outlook calendar list`) |

Autres cas :

- **`No email #N in your inbox`** → le numéro est hors limites ; lancez `co outlook inbox` pour actualiser la liste.
- **`co outlook cancel` refusé avec une erreur 403** → certains tenants Exchange professionnels ou scolaires empêchent l’API de supprimer les messages différés ; utilisez Cancel Send dans Outlook. Avec un compte personnel outlook.com, l’annulation fonctionne normalement.

Les réunions Teams exigent un compte Microsoft professionnel ou scolaire. Avant de créer quoi que ce soit, `co outlook calendar teams` lit le champ `allowedOnlineMeetingProviders` du calendrier ; si `teamsForBusiness` n’y figure pas (un compte personnel outlook.com renvoie `unknown`), la commande se termine avec le code 1 et le message « This Microsoft account can't create Teams meetings » ; aucun événement n’est créé et aucune invitation n’est envoyée. Sans ce contrôle, Graph ignorerait la demande Teams, créerait quand même l’événement et enverrait à chaque participant une invitation sans lien.

Si, sur un compte qui autorise Teams, la création renvoie quand même un événement sans lien de réunion utilisable, la commande se termine avec le code 1 et conserve l’ID de l’événement. Lancez `co outlook calendar read EVENT_ID` pour examiner cet événement ; ne relancez pas la création. Si l’ID de l’événement manque, listez le calendrier avant toute nouvelle écriture.
