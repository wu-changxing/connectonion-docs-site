---
title: "CLI WhatsApp : envoyer et recevoir des messages"
description: "WhatsApp CLI non officiel pour envoyer et lire des messages avec co whatsapp. Associez un numéro dédié depuis votre téléphone et lisez les messages en JSON."
heading: "CLI WhatsApp pour les agents IA (`co whatsapp`)"
source: "297eff162af1"
anchors: ["stable-commands-198post1", "linked-device-cli-compared-with-the-whatsapp-cloud-api", "why-not-the-official-api", "setup", "the-directory", "which-message-a-reply-answers", "photos-documents-and-voice-notes", "joining-a-group-its-earlier-messages", "groups-find-the-chat-id", "groups-when-the-bot-answers", "sending-needs-the-listener-running", "upgrades-reach-the-listener", "a-new-person-check-the-number-save-a-name-then-send", "reading-a-chat-back-your-own-side-included", "sending-photos-and-files", "answer-every-message-with-a-program", "the-protocol-snapshot", "environment", "preview-199a12", "sending-to-a-group-by-its-name", "mentioning-someone-in-a-group", "voice-notes-as-text", "large-file-downloads", "process-messages-without-replying", "frequently-asked-questions", "is-there-a-whatsapp-cli", "can-claude-code-or-codex-use-a-whatsapp-cli", "can-i-send-a-whatsapp-message-from-the-command-line-on-linux-or-mac", "is-there-a-ban-risk", "can-it-work-in-groups", "what-was-checked"]
---

Avec WhatsApp CLI de ConnectOnion, la commande `co whatsapp` vous permet d'envoyer du texte, des images et des fichiers, et de lire les nouveaux messages des conversations individuelles et des groupes. Un script ou un agent IA peut utiliser la même commande. Chaque message reçu est enregistré sur une ligne de journal et dans un fichier de la file d'attente.

`co whatsapp` est un client non officiel reposant sur neonize et whatsmeow. Comme pour WhatsApp Web, il faut un téléphone pour associer l'ordinateur, qui se connecte ensuite directement à WhatsApp. Il n'utilise pas la Cloud API de Meta, et les messages ne transitent pas par OpenOnion.

Avant d'associer un numéro, lisez la section sur le [risque de bannissement](#linked-device-cli-compared-with-the-whatsapp-cloud-api). Meta bannit les numéros qui automatisent le client grand public : associez uniquement un numéro dédié.

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen                               # after installing libmagic; scan the QR code
co whatsapp send +61412345678 "The backup finished"   # run this and the next line in a second terminal
co whatsapp receive -t 60
```

`send` et `reply` envoient le message immédiatement, sans demander de confirmation. Pour les pièces jointes et les scripts, consultez [l'envoi de messages WhatsApp en ligne de commande](/guides/send-whatsapp-message-command-line) (en anglais). Pour qu'un agent lise les messages et y réponde, consultez [Claude Code et WhatsApp](/guides/claude-code-whatsapp) (en anglais).

## Commandes de la version stable (1.9.8.post1)

| Commande | Fonction |
|---|---|
| `co whatsapp listen` | Associe le numéro par QR code ou, avec `--phone`, par code d'association, puis maintient la connexion. |
| `co whatsapp check` | Vérifie l'appareil associé, la connexion et le processus d'écoute, sans rien envoyer. |
| `co whatsapp ls` | Affiche les messages non lus en les laissant dans la file d'attente. |
| `co whatsapp receive` | Retire le message suivant de la file d'attente et l'affiche sur une ligne JSON. |
| `co whatsapp send` | [Envoie du texte, une photo ou un fichier](/guides/send-whatsapp-message-command-line) vers un identifiant de conversation, un contact enregistré ou un numéro de téléphone. |
| `co whatsapp reply` | Répond à un message reçu, dans la même conversation. |
| `co whatsapp edit` | Modifie le texte d'un message envoyé par ce compte. |
| `co whatsapp delete` | Supprime un message pour tous les participants de la conversation. |
| `co whatsapp react` | Ajoute une réaction à un message. |
| `co whatsapp done` | Marque un message reçu comme traité, sans y répondre. |
| `co whatsapp chats` | Affiche les conversations enregistrées par cette boîte de réception, avec leurs identifiants. |
| `co whatsapp log` | Affiche les messages reçus au format JSON ; `--chat` limite la lecture à une conversation. |
| `co whatsapp lookup` | Vérifie si un numéro est sur WhatsApp, sans prévenir la personne. |
| `co whatsapp download` | Télécharge la photo, la vidéo, le message vocal ou le document d'un message reçu. |
| `co whatsapp group create`, `group add` | Crée un groupe ou ajoute des personnes à un groupe administré par ce compte. |
| `co whatsapp contacts add`, `ls`, `rm` | Enregistre, affiche ou supprime des noms locaux associés à des numéros de téléphone. |
| `co whatsapp consume` | Exécute votre programme pour chaque message reçu et envoie sa sortie comme réponse. |

Exécutez `co whatsapp <command> --help` pour afficher les options d'une commande. Les fonctionnalités réservées à la version préliminaire sont regroupées sous [Version préliminaire (1.9.9a12)](#preview-199a12).

## À lire avant d’associer un numéro

**Risque de bannissement.** `co whatsapp` est un client non officiel. Il associe un **appareil supplémentaire** par l'intermédiaire de neonize et de whatsmeow, selon le même mécanisme que WhatsApp Web : le compte reste sur le téléphone, et cet ordinateur devient l'un des quatre appareils supplémentaires autorisés. Avant de scanner quoi que ce soit, il faut connaître deux conséquences.

**Utilisez un numéro réservé à cet usage.** Jamais un numéro personnel, jamais le numéro principal d’un employé. Un appareil connecté voit toutes les discussions du numéro : le brancher sur un numéro personnel fait donc passer les conversations privées de cette personne par votre file et, si vous y raccordez un agent, par un modèle. Achetez une carte SIM ou utilisez un téléphone de rechange.

**Les conditions de WhatsApp ne couvrent pas cet usage.** L’utilisation automatisée du client grand public est contraire à la Business Messaging Policy, et Meta bannit des numéros pour cette raison. Personne ne peut vous garantir qu’un numéro survivra. C’est le prix de la seule chose que l’API officielle ne sait pas faire, et c’est pourquoi il s’agit d’un extra que vous choisissez d’installer, et non d’un élément installé par défaut.

## Pourquoi pas l’API officielle

La WhatsApp Cloud API est la voie prise en charge, et elle est réellement meilleure, jusqu’au moment où vous avez besoin de groupes. Elle ne peut pas rejoindre un groupe créé par un humain ; il n’existe aucun point d’accès pour cela. Elle ne peut que créer elle-même des groupes, limités à 8 participants, et il faut pour cela un Official Business Account, accordé au mérite et demandé par l’intermédiaire d’un fournisseur de solutions. Si votre usage est « un bot est présent dans le groupe client que nous avons déjà créé et répond quand nous le mentionnons avec @ », la Cloud API n’offre aucun moyen d’y arriver. Cette commande, si.

Utilisez la Cloud API chaque fois que vous le pouvez : échanges individuels avec des clients, notifications, tout ce que vous livreriez à vos propres utilisateurs.

## Configuration

```bash
pip install 'connectonion[whatsapp]'

# …and libmagic, which the extra cannot install for you:
brew install libmagic        # macOS
apt install libmagic1        # Debian/Ubuntu
dnf install file-libs        # Fedora/RHEL
pip install python-magic-bin # Windows (this one does bundle the library)

co whatsapp listen
```

L’extra installe neonize, qui importe `python-magic`, une *liaison* vers la bibliothèque système `libmagic`. pip installe la liaison ; la bibliothèque à laquelle elle se lie vient du système. `pip install 'connectonion[whatsapp]'` réussit donc, et le premier `co whatsapp listen` s’arrête quand même, en nommant libmagic et la commande pour votre plateforme. Installez-la une fois et le problème ne revient pas.

Un QR code s’affiche dans le terminal. Sur le téléphone, ouvrez **Paramètres → Appareils connectés → Connecter un appareil** et scannez-le. L’association est stockée dans `~/.co/inbox/whatsapp/session.db` (ou là où pointe `WHATSAPP_SESSION`), et ce fichier *est* l’appareil connecté : si vous le copiez, vous avez copié l’appareil ; si vous le supprimez, l’appareil est dissocié. Il est créé en mode 0700 avec le reste de la boîte de réception.

**Vous n’êtes pas devant cet écran ?** Le QR code change environ toutes les 20 secondes et il faut le voir. Demandez plutôt un code, avec le numéro du téléphone qui fera l’association :

```bash
co whatsapp listen --phone +61412345678
```

```text
Pairing code: H7J4-6CTZ
On the phone with +61412345678: WhatsApp > Settings > Linked devices > Link a device > Link with phone number instead, then type the code. It lasts a few minutes.
```

Le code peut être envoyé en texte simple à la personne qui tient le téléphone. Si WhatsApp refuse d’en émettre un, par exemple parce que le numéro n’a pas de compte, `listen` s’arrête avec le code 3 et la raison donnée par WhatsApp. `--phone` ne peut pas être combiné avec `--restart`, car le code s’affiche au premier plan.

```bash
co whatsapp check                # says what is missing, if anything
```

`check` sort avec le code 3 et nomme ce qui manque : l’extra, un appareil non associé, ou une implémentation du protocole assez ancienne pour commencer à échouer.

## Le dossier

```
~/.co/inbox/whatsapp/
├── received.jsonl      every message ever received
├── sent.jsonl          every reply
├── own.jsonl           what the account owner typed on their phone (a record, never queued)
├── new/                unread, one file each
├── cur/                taken by a consumer
├── outbox/             replies waiting for the listener (see below)
├── media/              photos, documents and voice notes, as they arrived
├── session.db          the linked device
├── contacts.json       names you saved with `contacts add`
└── log
```

Tous les autres fournisseurs utilisent la même structure de répertoire. La [référence de la CLI Feishu](/fr/cli/feishu) décrit les commandes en détail, et elles fonctionnent ici de la même manière.

`chat` est le JID du groupe (`1203630000000@g.us`) pour un message de groupe et celui du correspondant (`447700900123@s.whatsapp.net`) pour un message direct : dans les deux cas, `reply` arrive donc là où la question a été posée.

### À quel message une réponse répond

Une réponse reçue porte `quoted` (id, sender, text, kind, `from_me`) et, juste après son `text`, un `reply_to` d’une ligne :

```json
{"text":"Yes please","reply_to":"↩ replying to you: \"Cover for the launch video, v2\" (id 3EB0COVER)", …}
```

Une réaction affiche `↩ reacting to …` avec le texte du message sur lequel elle porte, tiré de votre propre journal. `co whatsapp log` ajoute cette ligne aux réponses enregistrées avant qu’elle n’existe. Lisez `text` et `reply_to` ensemble avant d’agir sur une réponse courte.

## Photos, documents et messages vocaux

Un message multimédia arrive avec un `kind` qui dit ce qu’il est (`image`, `video`, `audio`, `document`, `sticker`), et ses octets sont récupérés à l’arrivée, dans `media/`. L’enregistrement nomme le fichier :

```json
{"id":"3EB0…","chat":"447700900123@s.whatsapp.net","kind":"image","text":"",
 "media":{"path":"/Users/you/.co/inbox/whatsapp/media/3EB0….jpg",
          "mime":"image/jpeg","size":184320}}
```

Un consommateur qui reçoit cela peut donc ouvrir le fichier, et celui qui ne sait pas lire les images peut au moins dire quel fichier il renonce à lire.

Un document garde son extension (`3EB0….pdf`, pas `.bin`), et l’enregistrement porte le nom sous lequel il a été envoyé dans `media.name` (#2853).

**À l’arrivée, et encore plus tard.** Le fichier est récupéré dès l’arrivée du message, car WhatsApp retire les médias de ses serveurs au bout d’un certain temps. L’enregistrement garde aussi ce qu’il faut pour une récupération ultérieure (`attachments` : le chemin du fichier sur les serveurs de WhatsApp, sa clé et ses hashes) : un fichier manqué par le processus d’écoute peut donc être récupéré après coup :

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6             # → ~/.co/inbox/whatsapp/media/3EB0….pdf
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./files
```

Aucun processus d’écoute n’est nécessaire : il s’agit d’une requête HTTPS vers le serveur de médias de WhatsApp et d’un déchiffrement local, avec vérification de chaque hash. La commande sort avec le code 4 quand WhatsApp n’a plus le fichier, et avec le code 1 et une autre phrase pour un message sans média, ou pour un message reçu avant que co ne garde les clés (#2853). La clé se trouve dans `received.jsonl`, en mode 0700 comme le reste de la boîte de réception ; quiconque peut le lire peut ouvrir ce fichier.

**En cas d’échec, c’est dit.** Un fichier expiré ou injoignable laisse `{"media":{"error":"…"}}` dans l’enregistrement et une ligne dans `log`, et n’écrit aucun fichier : un document de zéro octet est pire qu’une erreur, car un consommateur le lit comme un document vide.

Dans la version stable 1.9.8.post1, les fichiers de plus de 64 Mo sont refusés de la même manière, afin que la boîte de réception ne remplisse pas le disque. Pour télécharger des fichiers plus volumineux, consultez [Version préliminaire (1.9.9a12)](#preview-199a12).

**Ce que signifie `kind`.** Il nomme ce qu’une personne a envoyé : `text`, `image`, `audio`, etc. WhatsApp joint aussi des métadonnées de livraison aux messages (`messageContextInfo` sur presque tous les messages de groupe, et un `senderKeyDistributionMessage` la première fois que quelqu’un écrit dans un groupe). Ces métadonnées ne déterminent jamais le type. Jusqu’à #1858, elles le faisaient : 46 % des messages de groupe d’un propriétaire arrivaient avec `kind: "messagecontextinfo"`, et un consommateur qui ne répondait qu’à `text` les sautait. Une trame qui ne porte que ces métadonnées n’est pas un message et n’est pas enregistrée. Avant #1837, elle l’était, et comme le vrai premier message de l’expéditeur partage son ID, il était ensuite écarté comme doublon.

Dans la version stable, un message vocal est enregistré comme fichier audio avec `kind: "audio"`. La transcription dès la réception est disponible dans la [version préliminaire](#preview-199a12).

## Rejoindre un groupe : ses messages antérieurs

Quand quelqu’un ajoute ce numéro à un groupe avec l’option de WhatsApp « partager les messages récents » activée, son téléphone envoie environ une seconde plus tard un paquet chiffré de ces messages. Le processus d’écoute le télécharge, l’ouvre et écrit chaque message dans `received.jsonl` avec son expéditeur, son heure et son type propres, et `"history": true`. Aucun n’est mis en file : rien ne répond donc à une question posée avant l’arrivée du compte ; `co whatsapp log --chat <id>` les affiche. Les photos et documents qu’ils contiennent gardent ce dont `download` a besoin. Le paquet lui-même est aussi enregistré (`kind: "history"`), avec le nombre de messages qu’il contenait ou la raison pour laquelle ils n’ont pas pu être lus. Seules les entrées de ce groupe sont acceptées (#2853).

neonize (tout comme whatsmeow) ne sait pas ouvrir ces paquets : co le fait donc lui-même. La dérivation de clé (« Group History ») et le contenu compressé avec zlib viennent d’un client open source qui implémente le côté envoi ; ils n’ont pas encore été vérifiés sur un paquet venu d’un vrai téléphone. Si la clé est fausse, la vérification du MAC échoue et l’enregistrement du paquet le dit : rien n’est deviné.

## Groupes : trouver l'identifiant de la conversation

Exécutez `co whatsapp chats` pour afficher les conversations enregistrées par cette boîte de réception. L'identifiant d'un groupe se termine par `@g.us`. Passez cet identifiant à `send`. Le numéro associé doit être membre du groupe.

```bash
co whatsapp chats
co whatsapp send 1203630000000@g.us "Files attached below"
```

## Groupes : quand le bot répond

Dans un groupe, `mentioned` vaut true quand le message mentionne le numéro associé avec @, répond à quelque chose qu’il a dit ou contient son numéro dans le texte. Dans un message direct, il vaut toujours true. Activez `mention_only` sur le canal et l’agent ne répond qu’à ceux-là ; sinon, il répond à tout ce qui s’écrit dans le groupe.

Tant que la connexion n’est pas établie, le numéro n’est pas encore connu : rien dans un groupe n’est donc considéré comme adressé à l’agent. Un canal `mention_only` se tait pendant ce moment au lieu de répondre à tout le monde.

## L’envoi a besoin du processus d’écoute

WhatsApp autorise une seule connexion par appareil connecté. Il n’y a aucun point d’accès REST vers lequel publier : chaque octet passe par le socket que tient `co whatsapp listen`, et un second processus qui ouvrirait la même session présenterait la même identité d’appareil et prendrait la connexion au processus d’écoute.

`co whatsapp send` et `co whatsapp reply` ne se connectent donc pas. Ces deux commandes écrivent le texte dans `outbox/`, le processus d’écoute le récupère et l’envoie, et la réponse revient par le même chemin. S’il n’y en a aucun en cours, elles en démarrent d’abord un en arrière-plan, comme le fait `receive` (#1860). Avant cela, 5 des 7 envois en échec d’un propriétaire étaient une attente de 30 secondes d’un processus d’écoute que personne n’avait démarré. Si le processus d’écoute ne peut pas démarrer, ou démarre et ne répond jamais, `send` le dit :

```
No listener answered in 30s, so nothing was sent. WhatsApp allows one connection
per linked device, so sending goes through the listener rather than opening a
second one. Next: co whatsapp listen
```

« Nothing was sent » est une promesse, et elle est tenue. Avant l’affichage de l’échec, la demande est retirée de `outbox/` en une étape atomique ; le processus d’écoute s’approprie une demande par le même genre d’étape, et un seul des deux l’obtient donc. S’il a été le plus rapide, `send` attend sa réponse au lieu de signaler un échec. Une demande dont l’émetteur a disparu (tué, ou informé depuis longtemps de l’échec) est jetée par le processus d’écoute suivant, avec une ligne dans `log`, jamais envoyée en retard.

`send` et `reply` fonctionnent donc sans l’extra installé tant qu’un processus d’écoute tourne. Sans processus d’écoute ni extra, rien ne pourrait jamais envoyer : elles sortent donc aussitôt avec le code 3 et affichent la commande pip, comme `check`.

## Les mises à jour atteignent le processus d’écoute

Un processus d’écoute tourne longtemps, et mettre à jour `co` ne change pas le code qu’un processus en cours a chargé. Celui d’un propriétaire tournait depuis le 21 septembre, pendant six versions. Le téléchargement des médias ajouté le 22 ne s’est jamais exécuté pour lui : toutes les photos envoyées arrivaient donc sans fichier, alors que `check` disait que tout allait bien (#1859). Cela vaut pour le `listen` de tous les fournisseurs, pas seulement WhatsApp.

- Le processus d’écoute enregistre dans `listener.json` la version avec laquelle il a démarré.
- Une fois par minute, il la compare à la version installée. Après une mise à jour, il se relance sur place (même pid, même fichier de session, sans nouvelle association), en attendant qu’aucun envoi ne soit en cours. Le journal indique `installed 1.8.9b15, running 1.8.9b13: restarting`. WhatsApp garde les messages d’un appareil hors ligne et les livre à la reconnexion : rien n’est donc perdu dans l’intervalle.
- `check` indique les deux versions tant qu’elles diffèrent.
- Un processus d’écoute relancé ou démarré automatiquement garde les options du précédent (`--raw`), enregistrées dans `listener.json` (#1882). Auparavant, le remplaçant revenait sans options, et l’archive brute et les vrais noms s’arrêtaient en silence.
- Chaque arrêt du processus d’écoute laisse une ligne dans `log` : `stopped by SIGTERM`, `stopped by listen --restart (pid N)` ou l’exception. `--restart` arrête un processus d’écoute au premier plan (dans un volet tmux, par exemple) et démarre le nouveau en arrière-plan ; il le précise.
- Le processus d’écoute en arrière-plan démarre dans le dossier de la boîte de réception : une copie de travail de connectonion présente dans le dossier d’où vous avez lancé la commande n’est donc jamais ce qu’il charge (#1878). Une relance est tentée une fois par version installée : si les versions diffèrent encore après, le journal le dit et elle n’est pas retentée.
- Un processus d’écoute démarré avant l’existence de ce mécanisme ne peut pas se relancer. `check` indique `listener started before version tracking`, et une seule commande le remplace :

```bash
co whatsapp listen --restart     # stop the running listener, start a background one
```

Le nouveau processus d’écoute tourne avec le Python du `co` que vous avez tapé, quelle que soit l’installation de l’ancien (un venv séparé est laissé tel quel et n’est simplement plus utilisé). Ce `co` a donc besoin de l’extra whatsapp. Sans lui, `--restart` sort avec le code 3 et la commande d’installation, et laisse tourner l’ancien processus au lieu de l’arrêter sans rien démarrer (#3001).

## Une nouvelle personne : vérifier le numéro, enregistrer un nom, puis envoyer

Avec le numéro de mobile d’un nouveau client, un agent peut savoir s’il a WhatsApp et à qui il appartient, et l’enregistrer sous un nom, avant que quoi que ce soit ne parvienne à cette personne (#2964).

```bash
co whatsapp lookup +61412345678                     # or: 0412345678 --country AU
{"phone": "+61412345678", "on_whatsapp": true, "jid": "61412345678@s.whatsapp.net",
 "name": "Alex E.", "business": "", "about": "Building things", "has_photo": true, "saved_as": ""}

co whatsapp contacts add 61412345678@s.whatsapp.net --name "Alex Example" --note "Acme, new client"
co whatsapp send "Alex Example" "Hi Alex, it's the Acme team"
```

**`lookup PHONE...`** affiche une ligne JSON par numéro. La commande interroge les serveurs de WhatsApp, avec les mêmes requêtes que la synchronisation des contacts d’un téléphone, et n’envoie rien à la personne : elle peut donc tourner sans surveillance. Comme `send`, elle passe par le processus d’écoute et en démarre un s’il n’y en a pas.

- `on_whatsapp: false` est une réponse, pas une erreur : la ligne le dit, et la commande sort avec le code **4** quand un des numéros n’a pas de compte. Le code 2 signale un numéro qui n’en est pas un, 1 un processus d’écoute qui n’a pas répondu.
- `name` vient des contacts synchronisés de cet appareil : vide pour quelqu’un qui n’a jamais écrit à ce numéro. `business` est un nom d’entreprise vérifié, `about` le texte Infos du profil, `has_photo` indique si une photo de profil est visible pour ce compte (une photo masquée par les réglages de confidentialité vaut false).
- Les numéros portent leur indicatif de pays (`+61412345678`, `0061…`). Un numéro qui commence par 0 est refusé sauf si `--country AU` dit comment le lire, car `0412345678` envoyé tel quel désigne un autre compte ou aucun, ce qui ressemblerait exactement à « pas sur WhatsApp ». `--country` suit les règles de numérotation propres à ce pays (l’Italie garde son 0). C’est la seule partie qui a besoin de l’extra `whatsapp` ; sans lui, `--country` indique comment l’installer, et les numéros écrits avec leur indicatif de pays fonctionnent tels quels.

**`contacts add WHO --name NAME [--note TEXT]`** enregistre un nom, en local, dans `~/.co/inbox/whatsapp/contacts.json`. WHO est le `jid` affiché par `lookup`, ou un numéro de téléphone. `contacts ls` les liste (jid, nom, note), et `contacts rm NAME|JID|NUMBER` en oublie un. Un nom désigne une seule personne : un nom déjà utilisé est donc refusé.

Le nom enregistré est celui qu’affichent `chats`, `ls` et `log` pour cette personne, et celui que le processus d’écoute écrit dans `sender_name` pour les nouveaux messages. Il s’applique aussi quand la personne écrit depuis un groupe qui la désigne par LID, lequel n’a aucun chiffre en commun avec son numéro : la table LID de la session relie les deux. `log --sender "Alex Example"` retrouve la personne par ce nom.

**`send` accepte un nom enregistré ou un numéro de téléphone** en plus d’un ID de discussion. Un numéro de téléphone, ou un contact enregistré par numéro plutôt que par jid, est d’abord vérifié : le processus d’écoute demande le compte à WhatsApp et envoie au jid que WhatsApp donne, ou refuse avec `+61498765432 is not on WhatsApp, so nothing was sent` et sort avec le code 1. `sent.jsonl` enregistre le jid.

## Relire une discussion, vos propres messages compris

`co whatsapp log --chat <id> --since 2d` affiche les messages de cette discussion des deux derniers jours, du plus ancien au plus récent, y compris ce que ce compte a dit : les réponses envoyées par `co` (depuis `sent.jsonl`) et ce que le propriétaire a tapé sur le téléphone (depuis `own.jsonl`), chacune marquée `"from_me": true` et listée une seule fois. Un envoi en échec n’est pas listé. `--sender` se limite aux messages de quelqu’un d’autre et laisse donc les nôtres de côté (#3001).

## Envoyer des photos et des fichiers

```bash
co whatsapp send 447700900123@s.whatsapp.net --image ./shortlist.png "Tonight's three options"
co whatsapp send 447700900123@s.whatsapp.net --file ./itinerary.pdf
co whatsapp send 120363…@g.us --image ./map.png --reply-to 3EB0C127D8F1A2B4E5F6
co whatsapp reply 3EB0C127D8F1A2B4E5F6 --image ./map.png "Here it is"
```

Une fiche de notation, une capture de carte ou un itinéraire mis en page étaient auparavant aplatis en un pavé de texte, et un texte chargé en données est exactement ce que les gens sautent dans une discussion de groupe (#1856).

- `--image PATH` envoie une photo : JPEG, PNG ou WebP, jusqu’à 16 Mo, affichée directement dans la discussion. Tout autre type, ou une image plus lourde, part avec `--file`.
- `--file PATH` envoie n’importe quel fichier jusqu’à 100 Mo comme document, avec son nom et son type, pour que le téléphone propose de l’ouvrir.
- Le texte est la légende. Il est facultatif et lu comme du Markdown, comme pour tout envoi sans `--plain`. Avec `--image` ou `--file`, une légende omise signifie pas de légende : stdin n’est pas lu, et un script ne peut donc pas rester bloqué à en attendre une.
- `reply MESSAGE_ID --image PATH` / `--file PATH` répond à un message reçu avec une pièce jointe, dans sa discussion et en le citant, comme un agent répond à un texte.
- `--reply-to` cite un message, comme avec un texte. `react` et `delete` fonctionnent sur l’ID affiché. `edit` ne change que du texte et ne s’applique donc pas.
- L’envoi passe par le même `outbox/` que le texte et, comme lui, démarre un processus d’écoute s’il n’y en a pas. La demande porte le chemin absolu du fichier, et le processus d’écoute lit le fichier à cet endroit ; le fichier doit seulement rester en place jusqu’à l’affichage de l’ID.
- Le processus d’écoute qui envoie peut venir d’une installation plus ancienne que le `co` que vous avez tapé (son propre venv, démarré il y a des semaines). Un processus antérieur aux images lisait la demande comme du texte et répondait seulement `'text'` (#3001). Désormais, `send` vérifie d’abord la version du processus d’écoute en cours et, s’il est trop ancien, sort avec le code 1 en indiquant cette version et `co whatsapp listen --restart`. Rien n’est mis en file.
- Vérifié avant toute mise en file : un fichier manquant ou vide, les deux options à la fois, une image que WhatsApp n’affichera pas directement ou un fichier au-delà de la limite sortent avec le code 1 et une phrase qui indique la correction. Rien n’est envoyé.
- `sent.jsonl` enregistre la légende dans `text` et la pièce jointe dans `media: {kind, path, size}` : `log` montre donc ce qui est parti.

`co feishu send`, `co lark send`, `co discord send` et `co slack send` acceptent les deux mêmes options et les refusent sans rien envoyer ; seul WhatsApp les implémente pour l’instant.

## Répondre à chaque message avec un programme

```bash
echo "on it" | co whatsapp reply 3EB0A1
co whatsapp consume -- claude -p       # one command per message; its output is sent as the reply
```

Ne laissez `consume` s'exécuter que si vous avez approuvé les réponses automatiques. Tout ce que le programme écrit sur la sortie standard est envoyé à l'expéditeur.

Dans un projet contenant `.co/host.yaml`, `consume` ne répond qu'aux expéditeurs autorisés par `trust:` et indique à la commande qui est l'expéditeur (`CO_CALLER_ADDRESS`, `CO_CALLER_TRUST`). Ajoutez des personnes avec `co trust add whatsapp:+<phone>` ; les paramètres de confiance sont décrits dans `co trust --help`.

## L’instantané du protocole

L’extra épingle `neonize` à une version exacte plutôt qu’avec `>=`. Le wheel contient un instantané compilé de l’implémentation du protocole WhatsApp par whatsmeow : un changement de version est donc un changement de protocole et mérite d’être volontaire.

Le revers, c’est que l’instantané vieillit, et que lorsque WhatsApp change quelque chose sous un ancien instantané, les échecs ne disent pas leur nom. `check` lit la date de l’instantané dans la bibliothèque partagée et la signale une fois qu’elle a plus de six mois.

Il peut aussi vieillir plus vite. En novembre 2026, WhatsApp a commencé à refuser neonize 0.4.3 à la connexion, `Client outdated (405)`, et la version épinglée est donc maintenant 0.10.0. Un processus d’écoute refusé ainsi s’arrête avec `WhatsApp rejected this client as outdated (405)`, la commande de mise à jour et le code de sortie 3, au lieu de retenter une connexion qui ne peut pas réussir. `check` nomme un neonize installé plus ancien que la version épinglée, ce que garde un processus d’écoute dans son propre venv après une mise à jour de co. Le fichier de session est repris : un processus d’écoute en 0.10.0 ouvre une session associée sous 0.4.3 sans nouveau scan du QR code.

## Environnement

| Variable | Valeur par défaut | Ce qu’elle fait |
| --- | --- | --- |
| `WHATSAPP_SESSION` | `~/.co/inbox/whatsapp/session.db` | Où est stocké l’appareil connecté |
| `CO_INBOX_HOME` | `~/.co/inbox` | Déplace toute la racine de la boîte de réception, avec tous les fournisseurs |

## Version préliminaire (1.9.9a12)

Ces fonctionnalités existent uniquement dans la version préliminaire, vérifiée avec la **1.9.9a12**. La version stable 1.9.8.post1 ne les inclut pas. Pour les essayer, installez la version préliminaire dans un environnement Python distinct :

```bash
pip install --pre 'connectonion[whatsapp]'
co --version
```

### Envoyer à un groupe par son nom

`co whatsapp group ls` demande à WhatsApp, par le processus d’écoute, dans quels groupes se trouve ce compte, et affiche l’ID de discussion, le nombre de membres et le nom de chacun. Un groupe absent de la liste est un groupe dont le compte ne fait pas partie, et il ne peut pas y écrire : le compte envoie en tant qu’appareil connecté, il doit donc être membre.

```bash
co whatsapp group ls --search acme
co whatsapp group ls --json
co whatsapp send "Acme onboarding" "Files attached below"
```

`send` essaie d’abord un contact enregistré, un ID de discussion et un numéro de téléphone, puis un nom de groupe. Un nom exact, sans tenir compte de la casse, l’emporte ; sinon, c’est l’unique groupe dont le nom contient le texte. Quand plusieurs groupes correspondent, rien n’est envoyé et les candidats sont listés, car un message envoyé au mauvais groupe ne peut pas être repris. Utilisez alors l’ID de discussion.

### Mentionner quelqu’un dans un groupe

`--mention` fait notifier une personne par WhatsApp, comme lorsque vous touchez son nom après `@` sur le téléphone. Donnez un numéro de téléphone avec son indicatif de pays, un ID de discussion ou le nom d’un contact enregistré, une fois par personne :

```bash
co whatsapp send "Acme onboarding" "Can you check the invoice?" --mention 61411111111
co whatsapp reply 3EB0C4A1 "Done" --mention Priya --mention 61422222222
```

WhatsApp ne notifie que les personnes listées dans les mentions du message. Un numéro de téléphone tapé dans le texte sous la forme `@61411111111` est ajouté à la liste pour vous, mais pas un nom enregistré ni un LID ; `--mention` prend en charge les trois. `@<number>` est ajouté au début du texte pour toute personne qu’il ne montre pas déjà, afin que les autres membres du groupe voient à qui s’adresse le message. Pour l’instant, une mention accompagne un texte, pas une image ni un fichier, et un numéro et un LID ne peuvent pas être mentionnés dans le même message. Les autres boîtes de réception refusent `--mention` et n’envoient rien. Le processus d’écoute doit tourner en version 1.9.9a1 ou ultérieure ; un plus ancien est refusé avant tout envoi.

### Les messages vocaux en texte

Un message vocal arrive avec `kind: "audio"` et sans aucun mot : un agent n’a donc rien à quoi répondre. Démarrez le processus d’écoute avec `--transcribe` et chaque message vocal est converti en texte à son arrivée : la transcription va dans `text`, avec `transcribed: true`, avant la mise en file du message, si bien qu’un consommateur la lit comme un texte tapé. L’option est désactivée par défaut, car chaque message vocal appelle un modèle et coûte des crédits. Quand la transcription échoue, l’enregistrement reste tel quel, avec `media.transcript_error`, et le fichier `.ogg` est toujours là. L’option est conservée après `listen --restart` et les mises à jour automatiques.

```bash
co whatsapp listen --transcribe
```

### Téléchargement de fichiers volumineux

**Gros fichiers.** Le processus d’écoute ne récupère à l’arrivée rien qui dépasse 64 Mo, pour qu’une boîte de réception ne puisse pas remplir le disque qui l’héberge. Un tel enregistrement indique `{"media":{"skipped":"too large to fetch on arrival","size":…,"next":"co whatsapp download <id>"}}` et garde ses clés. `co whatsapp download` écrit au fil de l’eau sur le disque au lieu de garder le fichier en mémoire : un document jusqu’à la limite de 2 Go de WhatsApp (c’est ainsi que l’on envoie une vidéo non compressée) peut donc être récupéré ; `--max-size 500M` fixe un plafond plus bas. Les fichiers de plus de 100 Mo affichent la progression tous les 100 Mo, et aucun fichier partiel ne reste si une vérification échoue (#3079).

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./video --max-size 2G
```

### Traiter un message sans répondre

`co whatsapp consume --no-reply` affiche la sortie de votre programme dans le terminal au lieu de l'envoyer dans la conversation :

```bash
co whatsapp consume --once --no-reply -- cat
```

Sans `--no-reply`, et toujours dans la version stable, `consume` envoie la sortie du programme comme réponse WhatsApp.

## Questions fréquentes

### Existe-t-il une CLI pour WhatsApp ?

Oui. Installez `connectonion[whatsapp]` et utilisez `co whatsapp` pour envoyer et recevoir des messages et y répondre depuis un terminal. L'outil est associé à votre compte comme appareil supplémentaire. Meta propose aussi la WhatsApp Cloud API officielle, qui est la solution prise en charge pour écrire à des clients.

### Claude Code ou Codex peuvent-ils utiliser une CLI WhatsApp ?

Oui, tous les deux peuvent exécuter `co whatsapp` dans un shell. Consultez [Claude Code et WhatsApp](/guides/claude-code-whatsapp) (en anglais), [Codex et WhatsApp](/fr/guides/codex-whatsapp) ou [connecter n'importe quel agent d'IA à WhatsApp](/fr/guides/ai-agent-whatsapp). Aucun serveur MCP n'est nécessaire ; [CLI vs MCP](/fr/guides/cli-vs-mcp) explique dans quels cas utiliser chaque interface.

### Puis-je envoyer un message WhatsApp en ligne de commande sous Linux ou sur Mac ?

Oui. Installez l'extension WhatsApp et libmagic, associez le numéro une seule fois, puis exécutez `co whatsapp send +61412345678 "The backup finished"` avec le numéro complet du destinataire. Le [guide d'envoi](/guides/send-whatsapp-message-command-line) (en anglais) traite aussi des fichiers et des scripts shell.

### Le numéro risque-t-il d'être banni ?

Oui. Les conditions de WhatsApp ne couvrent pas ce client non officiel, et Meta bannit les numéros qui automatisent le client grand public. Utilisez uniquement un numéro dédié.

### Est-ce que cela fonctionne dans les groupes ?

Oui. Ajoutez le numéro associé au groupe, trouvez l'identifiant `@g.us` du groupe avec `co whatsapp chats` et envoyez le message à cet identifiant. Le processus d'écoute enregistre les messages envoyés à ces groupes. Pour envoyer un message à un groupe en indiquant son nom, il faut la [version préliminaire (1.9.9a12)](#preview-199a12).

## Ce qui a été vérifié

Les commandes de cette page ont été vérifiées sous Linux avec `--help` de la version stable 1.9.8.post1 et de la version préliminaire 1.9.9a12. Pour cette révision, aucun compte WhatsApp n'a été associé et aucun message n'a été envoyé.
