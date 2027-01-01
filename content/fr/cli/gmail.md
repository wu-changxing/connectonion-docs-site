---
title: "CLI Gmail pour Claude Code, Codex et scripts (co gmail) | ConnectOnion"
description: "Une CLI Gmail sans projet Google Cloud à configurer. Lisez, cherchez, rédigez des brouillons, envoyez et répondez depuis le terminal, ou laissez faire Claude Code ou Codex."
heading: "CLI Gmail (`co gmail`)"
source: "0defe3aa7781"
anchors: ["quick-start","setup","how-it-compares-with-other-gmail-command-line-tools","commands","co-gmail-show-the-inbox","co-gmail-read-ltgt-read-one-email","co-gmail-reply-ltgt-ltmessagegt-reply","co-gmail-draft-build-and-review-an-unsent-message","co-gmail-send-lttogt-ltsubjectgt-ltmessagegt-send-immediately","co-gmail-sent-recently-sent","co-gmail-search-ltquerygt-search","piping","structured-pages-and-mailbox-actions","human-output","using-it-from-an-agent","troubleshooting","see-also"]
---

Envoyez et lisez les e-mails de votre compte Gmail directement dans le terminal : c’est le même accès à l’API Gmail que celui de vos agents avec l’[outil Gmail](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md), sous forme de commande.

## Démarrage rapide

```bash
# Connect your Google account (one-time)
co auth google

# Check your inbox (the zero-arg default)
co gmail

# Read message #3 from the inbox list
co gmail read 3 --listing <listing-id>

# Create, review, and then explicitly send a draft
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft list               # choose the new draft's row from this listing
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

Utilisez la ligne qui correspond à votre brouillon ; `create` affiche son ID complet mais ne lui attribue pas la ligne 1. Vous pouvez utiliser directement cet ID au lieu de relancer la liste.

## Configuration

`co gmail` a besoin d’un compte Google connecté :

```bash
co auth google
```

Cette commande ouvre le parcours OAuth de Google et enregistre les identifiants `GOOGLE_*` (jeton d’accès, jeton d’actualisation, scopes, e-mail) dans le fichier env sélectionné : par défaut le fichier global `~/.co/keys.env`. Utilisez `co --env-file /absolute/project/.env auth google` pour choisir explicitement un autre fichier. Les jetons s’actualisent automatiquement : le jeton d’accès est renouvelé au début de chaque commande, et vous n’autorisez donc qu’une fois. Créer et modifier des brouillons exige le scope `gmail.modify` ; reconnectez-vous si un ancien jeton ne l’a pas.

Voir [Intégration Google](../integrations/google.md) pour les scopes demandés.

## Comparaison avec d’autres outils Gmail en ligne de commande

`co gmail` ne demande ni projet Google Cloud ni mot de passe d’application : vous vous connectez à Google une fois, dans le navigateur. Les autres outils du tableau demandent un projet, un mot de passe d’application ou un jeton que vous fournissez.

| Outil | Lit les e-mails | À préparer d’abord | À choisir quand |
| --- | --- | --- | --- |
| `co gmail` | Oui | `co auth google`, dans le navigateur | Vous voulez Gmail dans le terminal, ou dans Claude Code ou Codex, et relire un brouillon avant son envoi |
| [`gwscli`](https://developers.google.com/workspace/guides/workspace-cli), la CLI officielle de Google Workspace | Oui | Un projet Google Cloud et un client OAuth | Vous voulez l’outil de Google lui-même |
| [`gog`](https://github.com/openclaw/gogcli) | Oui | Un projet Google Cloud et un client OAuth de bureau | Vous voulez une seule commande pour presque tout Google Workspace, avec un mode lecture seule |
| [Himalaya](https://github.com/pimalaya/himalaya) | Oui | Un mot de passe d’application, ou un jeton fourni par un autre programme | Vous lisez aussi les e-mails d’autres fournisseurs, par IMAP, JMAP ou Microsoft Graph |
| [`msmtp`](https://marlam.de/msmtp/) | Non, il envoie seulement | Un mot de passe d’application, ou un jeton OAuth | Un serveur ou un script doit seulement envoyer des e-mails |

Un mot de passe d’application ne fonctionne que sur un compte avec la validation en deux étapes, et Google [déconseille les mots de passe d’application](https://support.google.com/accounts/answer/185833).

Les autres outils sont décrits d’après leur propre documentation, consultée le 1er janvier 2027.

## Commandes

### `co gmail` : afficher la boîte de réception

Sans sous-commande, affiche vos e-mails les plus récents. Identique à `co gmail inbox`.

```bash
co gmail                 # 10 most recent
co gmail inbox -n 25     # last 25
co gmail inbox -u        # unread only
```

Chaque liste affiche un jeton `Listing:`. Un numéro exige ce jeton, par exemple `co gmail read 3 --listing <listing-id>`. Les ID complets s’en passent. Les listes sont figées pendant 15 minutes et liées au compte confirmé par le fournisseur. Ouvrir une autre liste (boîte de réception, recherche, envoyés ou liste vide) ne peut pas changer une ligne antérieure. Jusqu’à 128 listes sont conservées ; une liste expirée, évincée, corrompue ou d’un autre compte échoue avec le code de sortie 1. Relancez la liste ou utilisez un ID complet. Les anciens caches de dernière liste sont ignorés ; un numéro seul échoue désormais au lieu de désigner un message ambigu.

Un ● vert signale un message non lu.

### `co gmail read <#>` : lire un e-mail

```bash
co gmail read 3 --listing <listing-id>                    # by listing number
co gmail read 18f2c9d0a1b2c3d4     # by full message id
co gmail read 3 --listing <listing-id> --mark-read         # explicitly consume it
```

Affiche les en-têtes dans un cadre et le corps en dessous. Par défaut, l’état non lu est conservé ; `--mark-read` permet de le changer, avec `gmail.modify` ou l’autorisation d’accès complet. Une autorisation connue comme étant en lecture seule sort avec le code 1 ; si les métadonnées de scope locales manquent, c’est le fournisseur qui décide. La commande n’annonce jamais une réussite quand le marquage demandé a échoué.

### `co gmail reply <#> <message>` : répondre

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Sounds good, see you then."
cat reply.txt | co gmail reply 18f2c9d0a1b2c3d4 -
```

La réponse reste dans le fil : elle part dans la conversation d’origine. Un message `-` lit le corps sur stdin.

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Signed copy attached." --cc sam@example.com --attach signed.pdf
co gmail reply 18f2c9d0a1b2c3d4 "Thanks both" --all
co gmail reply 18f2c9d0a1b2c3d4 "Draft for review" --draft --attach signed.pdf
```

- `--cc`, `--bcc` et `--attach/-a` (répétable) fonctionnent comme avec `co gmail send`, et la réponse reste dans son fil. Un fichier manquant donne le code de sortie `1` avant tout envoi.
- `--all` garde aussi les To et Cc d’origine. Vos propres adresses sont retirées, de même que les doublons.
- `--draft` enregistre la réponse sans l’envoyer, dans le même fil (threadId, `In-Reply-To`, `References`), et affiche son ID de brouillon. Gmail enregistre la réponse avec toutes ses pièces jointes dans un seul brouillon. Si une pièce jointe locale échoue à la validation, la commande s’arrête avant de créer le brouillon. `co gmail draft attach`, `review` et `send` travaillent ensuite dessus, et il reste dans le fil.
- Il n’y a pas de `--at`. L’API de Gmail ne propose pas d’envoi programmé : tant que la retenue côté serveur (#934) n’existe pas, `--draft` est le moyen de retenir une réponse avant son départ.

### `co gmail draft` : préparer et relire un message non envoyé

Le parcours par brouillon est la voie sûre quand il y a des pièces jointes ou des fichiers Drive. Créer, joindre, retirer, remplacer et prévisualiser n’envoient aucun e-mail. `draft review` est la relecture finale de référence ; `preview` reste une commande d’inspection pour les appels existants. L’envoi exige un jeton issu de cette relecture précise, ou la confirmation dans un vrai terminal, où la réponse par défaut est non. Un `yes` passé par un pipe ne peut pas approuver.

```bash
co gmail draft list
co gmail draft create alice@example.com "Report" "Please review."
co gmail draft list               # select the matching row before using a number
co gmail draft attach <draft-id> report.pdf
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

Les numéros de brouillon utilisent `--listing <listing-id>` issu de `co gmail draft list`, avec les mêmes règles de compte et d’expiration que les messages. Les jetons de messages ne peuvent pas désigner des brouillons. Un ID complet de brouillon Gmail fonctionne sans liste. Les numéros de pièces jointes viennent de `draft preview` et renvoient toujours au manifeste actuel des pièces jointes de ce brouillon. Créer un brouillon affiche son ID et ne change aucune liste figée. Le cache, qui ne contient que des ID, se trouve dans `gmail-listings/` dans le dossier de configuration global ; il stocke une empreinte du compte, pas l’adresse du compte ni le contenu des messages. Répondre non, fermer l’entrée ou interrompre l’invite de confirmation conserve le brouillon, donne le code de sortie 1 et réaffiche la commande de relecture.

Utilisez des fichiers locaux ou Drive sans copier d’abord le contenu de Drive sur le disque :

```bash
co gdrive list -n 20
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id>          # attach Drive row 3 as bytes
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id> --link   # append its Drive URL instead
co gmail draft remove <draft-id> 2
co gmail draft replace <draft-id> 1 corrected.pdf
co gmail draft replace <draft-id> 1 3 --drive --drive-listing <Drive-listing-id>
co gmail draft replace <draft-id> 1 <Drive-file-id> --drive --link
```

Google Docs, Sheets, Slides et Drawings sont exportés dans les mêmes formats qu’avec `co gdrive get`. Un lien Drive ne change pas les permissions de partage du fichier ; le destinataire doit tout de même y avoir accès. La taille totale des pièces jointes décodées ne doit pas dépasser 25 000 000 octets ; le MIME final doit tenir dans 35 000 000 octets. Ce sont des Mo décimaux, ce qui conserve la constante existante du SDK. `review --json` inclut le compte, From, To/Cc/Bcc, le corps et son empreinte, les ID de brouillon et de fil, le manifeste des sources, les tailles par fichier et totale, les tailles du MIME final et en base64, les limites, les avertissements et le jeton de relecture. Le champ `items` réunit d’abord les fichiers, puis les liens gérés. L’ancien `attachments` garde sa forme limitée aux fichiers. La taille inconnue d’un lien vaut `null`.

Les enregistrements Drive gérés font l’aller-retour dans le MIME du fournisseur ; une URL quelconque dans le corps ne devient jamais un élément géré. Les liens gardent leur partage inchangé, et l’accès du destinataire n’est pas vérifié. Pour modifier indépendamment le texte d’un lien géré, il faut retirer ou remplacer cet élément. Les modifications ordinaires changent le jeton de relecture. Les métadonnées de source sont retirées du message sortant après avoir été incluses dans le hash de relecture.

L’envoi récupère à nouveau le brouillon et rejette tout jeton modifié, puis fournit le MIME exact qui a été relu, avec l’ID du brouillon, dans une seule requête Gmail `drafts.send`. Une modification tardive chez le fournisseur ne peut pas remplacer les octets sortants, même si la consommation du brouillon peut faire perdre cette modification. Gmail n’offre pas de comparaison-échange pour les modifications de brouillons ; évitez les modifications simultanées. Le contrôle préalable à la création ou à la mise à jour rejette les sources non valides et le MIME trop gros avant l’écriture chez le fournisseur. Si la réponse du fournisseur à une mise à jour se perd, celle-ci peut tout de même avoir abouti ; inspectez le brouillon avant de réessayer.

Un marqueur d’envoi privé, propre au compte et au brouillon, est conservé dans le dossier global `gmail-send-attempts/` avant l’envoi. Il stocke des hashes et des ID de reçu, jamais le contenu du message. Après une réponse ambiguë, une nouvelle commande d’envoi vérifie d’abord le Message-ID déterministe. Comme Gmail peut réécrire cet en-tête, les nouvelles tentatives portent aussi `X-ConnectOnion-Send-Attempt` dans le MIME relu. Si le Message-ID est introuvable, la reprise inspecte au plus 100 enregistrements de métadonnées de messages envoyés depuis les cinq minutes précédant l’envoi, et exige exactement un en-tête de tentative correspondant. Une page de résultats supplémentaire, un marqueur en double ou l’absence de correspondance laissent le résultat incertain ; rien n’est renvoyé. Les anciens enregistrements de tentative sans cet en-tête restent protégés mais ne peuvent pas utiliser cette solution de secours. Ne supprimez pas cet enregistrement pour forcer une nouvelle tentative. Un reçu confirmé peut être renvoyé même après que Gmail a retiré le brouillon. Un rejet HTTP explicite permet une nouvelle tentative volontaire plus tard. Il s’agit d’une protection locale contre les renvois, pas d’une garantie Gmail d’envoi exactement une fois entre d’autres clients ou machines. Le comportement existant de l’envoi et de la réponse directs reste distinct.

Le script d’acceptation en conditions réelles vérifie le contenu stocké chez le fournisseur et indique séparément si le libellé de boîte de réception a été observé ; le routage dans la boîte mail ne change pas le reçu d’envoi, et ce n’est pas une preuve SMTP indépendante de livraison.

### `co gmail send <to> <subject> <message>` : envoyer immédiatement

```bash
co gmail send alice@example.com "Report" "See notes below."
co gmail send alice@example.com "Report" - < body.txt
co gmail send a@x.com,b@y.com "Update" "Shipping today" --cc lead@x.com
co gmail send alice@example.com "Report" "Attached" -a report.pdf -a chart.csv
```

Les destinataires sont séparés par des virgules. `--cc` et `--bcc` prennent la même forme. Un message `-` lit le corps sur stdin. Répétez `-a`/`--attach` pour joindre plusieurs fichiers ; leur taille totale ne doit pas dépasser 25 Mo. Comme c’est la personne aux commandes qui choisit explicitement ces chemins, la CLI peut joindre un fichier hors du projet en cours. Les outils `Gmail()` destinés aux agents restent limités aux fichiers du projet.

Cette commande envoie immédiatement ; elle existe pour la rétrocompatibilité et l’automatisation. Utilisez `co gmail draft` quand une personne doit vérifier les destinataires, le corps et le manifeste des pièces jointes avant l’envoi.

### `co gmail sent` : envoyés récemment

```bash
co gmail sent
co gmail sent -n 25
```

Liste en lecture seule, avec les ID complets des messages et son propre jeton de liste figée. Lisez un message envoyé directement par son ID, ou utilisez sa ligne avec ce jeton. Les anciennes listes de boîte de réception et de recherche gardent leurs lignes d’origine.

### `co gmail search <query>` : chercher

Accepte toute la syntaxe de recherche de Gmail, pas seulement des mots simples :

```bash
co gmail search "invoice"
co gmail search "from:alice@example.com is:unread"
co gmail search "subject:meeting after:2026/07/01" -n 25
```

Les résultats de recherche suivent les mêmes règles d’ID complet et de `--listing` que la boîte de réception.

## Utilisation dans un pipe

### Pages structurées et actions sur la boîte mail

```bash
co gmail inbox --json
co gmail search "in:sent" -n 25 --json
co gmail search "in:sent" -n 25 --cursor <next-cursor> --json
co gmail read <message-id> --json
co gmail draft list --json
co gmail draft preview <draft-id> --json
co gmail mark <message-id> --read
co gmail mark <message-id> --unread
co gmail archive <message-id>
co gmail star <message-id> --remove
co gmail label list --json
co gmail label add <message-id> <label-name-or-id>
co gmail label remove <message-id> <label-name-or-id>
co gmail attachments <message-id> --json
co gmail download <message-id> --all --to ~/Downloads --json
co gmail download <message-id> --attachment <attachment-id> --to ~/Downloads --json
co gmail unanswered --within-days 30 --last 20 --json
```

Chaque nouvelle commande de boîte mail accepte `--json`, tout comme inbox, sent, search, read, draft list, preview, review et send. `co gmail --json` correspond à la boîte de réception par défaut. Le JSON utilise une seule enveloppe de schéma 1 : `provider`, `account`, `operation`, `status`, `complete`, `data`, `error`, `next_command`. Il n’affiche ni invite ni texte supplémentaire sur stdout. Les nouvelles commandes placent les conseils destinés aux humains sur stderr. Les échecs d’exécution ou partiels sortent avec le code 1 ; les options non valides et les arguments manquants avec le code 2. Une lecture avec `--mark-read` échoue quand cette modification échoue. Si les métadonnées de scope sont inconnues, c’est le fournisseur qui décide.

`data.next_cursor` poursuit avec le même compte, la même requête, le même filtre et la même limite pendant 15 minutes. `data.truncated` signale d’autres pages candidates ; `complete` signifie que la page ou l’opération demandée est terminée, pas que toute la boîte mail a été récupérée. Les messages et les brouillons acceptent 1–500 éléments ; unanswered parcourt 1–100 fils par page et peut renvoyer moins de correspondances. Les nombres donnés par le fournisseur sont des estimations. Celle de unanswered porte explicitement sur les fils candidats. Les pages en direct peuvent répéter ou omettre des lignes si la boîte change. Les listes pour humains indiquent aussi s’il existe d’autres résultats chez le fournisseur.

La commande unanswered choisit le dernier message hors brouillon selon l’horodatage du fournisseur, vérifie qu’il est entrant et dans la période choisie, et inclut les conversations que vous avez lancées. L’identité exacte et normalisée de la boîte mail et la preuve SENT du fournisseur évitent les correspondances partielles et les alias devinés. `--exclude-automated` est facultatif et filtre les en-têtes Auto-Submitted et bulk/list/junk. Les noms d’expéditeur comme support, billing et invoice ne sont pas filtrés automatiquement.

Les pièces jointes entrantes comprennent les fichiers nommés imbriqués et les parties explicitement en ligne. Les ID de pièces jointes du fournisseur et les identifiants en ligne `part:<partId>` sont stables à l’intérieur du message. Les octets d’un message joint sont téléchargés comme un seul fichier ; ses enfants imbriqués sont aussi listés quand le fournisseur les donne comme parties MIME. Le téléchargement exige un dossier de destination existant et exactement un sélecteur : `--all` ou `--attachment ID`. Les noms sont nettoyés ; en cas de collision, un suffixe est ajouté. Les fichiers et liens symboliques existants ne sont jamais écrasés. Les fichiers temporaires privés ne deviennent visibles qu’après la vérification du base64 et de la taille. Limites : 25 Mo par fichier, 100 Mo par appel, 100 pièces jointes, profondeur MIME de 30/1 000 nœuds et 40 Mo par réponse d’API reçue en flux. Les systèmes de fichiers sans placement atomique par lien physique signalent un échec. Les résultats partiels conservent les fichiers terminés et incluent chaque chemin, hash ou erreur ; inspectez-les avant de réessayer.

Les actions exigent `gmail.modify` ou l’autorisation d’accès complet. Lire, lister et télécharger exigent l’accès en lecture à Gmail. Aucune création de libellé, réponse automatique, partage Drive ni envoi programmé n’est ajouté. [DD-068](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/068-gmail-mailbox-pages-and-downloads.md) consigne les décisions de transport et de pagination.

### Sortie pour humains

Dans un terminal, vous obtenez un tableau Rich aux colonnes tronquées. Dans un pipe, vous obtenez à la place la liste simple avec les **ID complets des messages** : les scripts et les agents ne reçoivent donc jamais une valeur tronquée :

```bash
co gmail inbox -n 50 | grep "ID:"
co gmail draft list | cat
co gmail draft preview <draft-id> | cat
```

Les formes simples dans un pipe gardent le conseil littéral de commande suivante, même après un échec : l’étape de reprise reste ainsi visible pour les scripts et les agents.

## L’utiliser depuis un agent

La CLI s’appuie sur le même outil `Gmail` que vos agents :

```python
from connectonion import Agent, Gmail

agent = Agent("assistant", tools=[Gmail()])
agent.input("Any unread mail from Alice?")
```

Ou appelez-le directement :

```python
gmail = Gmail()
gmail.list_inbox(last=10, unread=True)
gmail.list_search("from:alice@example.com")
gmail.send("alice@example.com", "Report", "See attached.")

draft = gmail.create_draft("alice@example.com", "Report", "Please review.")
gmail.add_draft_attachment(draft["id"], "report.pdf")
gmail.get_draft(draft["id"])
```

## Dépannage

| Code / résultat | Commande de reprise |
| --- | --- |
| 0, résultat de boîte de réception ou de recherche | `co gmail read <full-message-id>` |
| 1, permission manquante | `co auth google` |
| 1, numéro de message inconnu ou cache de numérotation illisible | `co gmail inbox` |
| 1, échec de connexion pendant un envoi ou une réponse | `co gmail sent` |
| 1, confirmation de brouillon refusée ou périmée | `co gmail draft review <draft-id> --json` |
| 1, envoi de brouillon incertain | `co gmail sent --json` |
| 2, argument de lecture manquant | `co gmail read --help` |

Lisez la cause affichée et la commande suivante, même quand vous passez la sortie dans un pipe. Le corps des erreurs du fournisseur est omis. Un échec de connexion après l’envoi peut signifier que la réponse s’est perdue après la livraison : vérifiez les messages envoyés avant de répéter l’envoi ou la réponse.

- **« Google account not connected »** → lancez `co auth google`.
- **Scopes Gmail manquants** → relancez `co auth google` pour redonner votre consentement.
- **Liste de brouillons indisponible** → lancez `co gmail draft list` et utilisez l’ID complet, ou le numéro avec `--listing`.
- **`Draft has no attachment #N`** → lancez `co gmail draft preview <draft>` et utilisez le numéro du manifeste actuel.
- **Un lien Drive s’ouvre avec un accès refusé pour le destinataire** → changez vous-même le partage dans Drive, ou joignez les octets du fichier avec `--drive` au lieu de `--link`.
- **Liste de messages indisponible** → relancez la liste avec `co gmail inbox`, puis utilisez un ID complet ou le nouveau jeton. Si le compte ne correspond pas, aucune autre liste ne prend le relais.
- **Un compte de projet voulu n’est plus sélectionné** → utilisez `co --env-file /absolute/project/.env gmail inbox`. Par défaut, les réglages globaux sont utilisés ; voir [la migration de l’environnement](environment.md).

## Voir aussi

- [`co outlook`](outlook.md) : les mêmes commandes pour une boîte mail Outlook
- [`co email`](email.md) : l’adresse propre à votre agent, sans OAuth
- [Outil Gmail](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md) : la liste complète des méthodes pour les agents
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
