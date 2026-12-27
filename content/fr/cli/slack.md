---
title: "CLI Slack : lire, chercher et répondre (co slack) | ConnectOnion"
description: "Une CLI Slack expérimentale pour lire l’historique des canaux, chercher des messages et répondre dans les fils avec une application qui vous appartient. Sans URL publique."
heading: "CLI Slack (`co slack`)"
source: "d7d68ccdec9c"
anchors: ["setup","by-hand","what-lands","what-a-message-looks-like","sending","reading-the-workspace","when-the-connection-drops","upgrades-reach-the-listener"]
---

> **Expérimental.** `co slack` a été testé sur des simulations, pas encore sur un espace de travail réel. La modification, la suppression et les réactions ne sont pas implémentées, et les commandes le disent. La commande figure dans la 1.8.9 pour que chacun puisse essayer l’écoute et la réponse sur son propre espace de travail ; dites-nous ce qui casse. Les verbes de lecture (`channels`, `history`, `thread`, `search`) et `co auth slack` sont encore plus récents et n’ont pas non plus été testés sur un espace de travail réel.

Transformez une application Slack qui vous appartient en dossier de fichiers. Chaque message que votre bot peut voir devient une ligne dans un journal et un fichier dans une file ; tout ce qui sait lire un fichier peut y répondre. Les verbes sont les mêmes que pour [`co discord`](discord.md), sur une autre plateforme.

```bash
co slack check                          # both tokens, listener, connection, unread count
co slack listen                         # hold the Socket Mode connection; every message → ~/.co/inbox/slack/
co slack receive                        # block for the next message, take it, print one JSON line
echo "on it" | co slack reply C0123456789:1727500000.123456   # a reply, in that message's thread
co slack send C0123456789 "deployment finished"
co slack done C0123456789:1727500000.123456   # took it, decided not to answer
co slack consume -- claude -p           # one command per message, stdout is the reply
co slack ls                             # what is waiting
co slack chats                          # which channels have spoken
co slack log -f                         # everything, as it arrives

co slack channels                       # the channels and DMs the bot is in, from Slack
co slack history ops -n 20              # what #ops said lately, oldest first
co slack thread C0123456789:1727500000.123456   # a message and its replies
co slack search "deploy failed" --in ops       # needs SLACK_USER_TOKEN
```

Le processus d’écoute utilise le **Socket Mode** de Slack : il ouvre lui-même une connexion WebSocket vers Slack. Il n’y a donc ni URL publique, ni port ouvert, ni identifiant OpenOnion en jeu.

## Configuration

```bash
co auth slack
```

La commande affiche un lien qui crée l’application à partir d’un manifeste déjà rempli : Socket Mode activé, abonnement aux événements, onglet Messages activé et tous les scopes nécessaires à la boîte de réception et aux verbes de lecture. Il reste quelques clics et trois jetons à coller :

1. Ouvrez le lien. Slack affiche **Create from a manifest** avec le manifeste déjà en place (vérifié sur un espace de travail réel). Choisissez votre espace de travail, cliquez sur **Next**, puis sur **Create**. Les deux avertissements de Slack, « This manifest was created by a 3rd party » et « Socket Mode … requires additional setup », sont normaux ; l’étape 3 est cette configuration supplémentaire. (Si le formulaire s’ouvre vide, choisissez **From a manifest** → JSON et collez le manifeste affiché par la commande.)
2. **Install App** → **Install to Workspace** → **Allow**. Copiez le **Bot User OAuth Token** (`xoxb-…`) et, pour `co slack search`, le **User OAuth Token** (`xoxp-…`).
3. **Basic Information** → **App-Level Tokens** → **Generate Token and Scopes**, ajoutez `connections:write` et copiez le jeton `xapp-…`. Un manifeste ne peut pas créer celui-ci.

Chaque jeton est demandé dans une invite masquée, jamais en argument (il resterait dans l’historique de votre shell). Sans terminal, passez-les par un pipe, dans n’importe quel ordre ; leurs préfixes permettent de les distinguer :

```bash
printf '%s\n' "$BOT" "$APP" "$USER" | co auth slack
```

Chaque jeton est vérifié auprès de Slack avant toute écriture : `auth.test` pour les jetons de bot et d’utilisateur, `apps.connections.open` pour le jeton d’application. Si Slack en rejette un, la commande sort avec le code 1 et n’enregistre rien. Les scopes qui manquent à un jeton (lus dans l’en-tête `x-oauth-scopes` de Slack) sont listés avec l’étape qui les ajoute, et les jetons qui fonctionnent sont tout de même enregistrés. Ils vont dans le fichier env sélectionné (`~/.co/keys.env`, sauf si `co --env-file` en indique un autre) :

```dotenv
SLACK_BOT_TOKEN=xoxb-...     # reads channels, posts replies
SLACK_APP_TOKEN=xapp-...     # opens the Socket Mode connection
SLACK_USER_TOKEN=xoxp-...    # optional: co slack search runs as you
```

Appuyez sur Entrée à une invite pour garder le jeton déjà défini : relancer la commande pour ajouter plus tard le jeton utilisateur ne change donc rien d’autre.

Invitez ensuite le bot dans chaque canal qu’il doit entendre ou lire : `/invite @YourBot` dans ce canal. `co slack check` teste les deux jetons et nomme tout scope de lecture qui manque au jeton du bot.

Les jetons ne sont lus que par le processus local. Ils ne sont jamais envoyés à OpenOnion, jamais écrits dans la boîte de réception et jamais inclus dans une erreur. `co status` et `co keys` indiquent s’ils ont été trouvés et masquent leurs valeurs.

### À la main

Le manifeste correspond à l’application que vous construiriez à la main :

| où, dans les réglages de l’application | quoi |
| --- | --- |
| Socket Mode | activé, avec un jeton d’application qui a `connections:write` |
| OAuth & Permissions → Bot Token Scopes | `chat:write`, `app_mentions:read`, `im:history`, `channels:history` et, pour les verbes de lecture, `channels:read`, `groups:read`, `im:read`, `groups:history`, `users:read` |
| OAuth & Permissions → User Token Scopes | `search:read` (uniquement pour `co slack search`) |
| Event Subscriptions → bot events | `message.im`, `app_mention` et, en option, `message.channels` |
| App Home | Messages Tab activé, avec « Allow users to send … messages » coché |

Chaque fois que vous changez des scopes, Slack vous demande de réinstaller l’application ; faites-le, sinon le nouveau scope n’est pas dans le jeton.

## Ce qui arrive

- **Un message direct au bot** : toujours, avec `mentioned: true`.
- **Un message de canal qui @mentionne le bot** : toujours, avec `mentioned: true`.
- **Un message dans un fil que le bot a ouvert ou auquel il a répondu** : quand l’abonnement à `message.channels` est actif, avec `mentioned: true`, pour qu’une conversation puisse continuer sans @mention à chaque tour.
- **Tout autre message de canal** que le bot peut voir (avec `message.channels`) : écrit avec `mentioned: false`, comme pour Discord, si bien que `log` et `chats` montrent quand même le canal ; `co ai` et `consume` ne répondent qu’à ce qui est adressé au bot.
- **Jamais** : les messages de bots (y compris celui-ci), les modifications, les suppressions, les arrivées et les autres sous-types système.

Quand `message.channels` et `app_mention` sont tous deux actifs, Slack envoie une @mention deux fois, une par événement. Les deux ont le même ID : la boîte de réception n’en garde qu’une.

## À quoi ressemble un message

```json
{"id":"C0123456789:1727500000.123456","chat":"C0123456789","thread":"1727499000.000100",
 "sender":"U0123456789","sender_name":"","text":"<@U0BOT00000> check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2024-09-28T05:06:40Z"}
```

- **`id`** est `<channel>:<ts>`. Le `ts` de Slack n’est unique qu’à l’intérieur d’un canal ; le canal fait donc partie de l’ID.
- **`chat`** est l’ID du canal : `D…` pour un message direct, `C…` pour un canal, `G…` pour un canal privé.
- **`thread`** est le `ts` racine du fil quand le message est dans un fil, sinon `null`.
- **`sender_name`** n’est rempli que si Slack inclut un profil dans l’événement ; chercher les noms demanderait un autre scope, la commande ne le fait donc pas.
- **`kind`** vaut `text`, ou `image` / `audio` / `video` / `document` pour un fichier partagé sans texte ; le texte est alors `[image]`, etc. Le fichier n’est pas téléchargé (il faudrait `files:read`).

## Envoyer

`co slack reply <id>` répond **dans le fil** du message : dans le fil d’où il vient, ou dans un nouveau fil sous lui s’il s’agissait d’un message de premier niveau. C’est ce que conseille Slack (répondre à la racine du fil, jamais à une réponse). `co slack send <channel> "text"` publie au premier niveau du canal ; ajoutez `--reply-to <id>` pour publier plutôt dans le fil de ce message.

Le texte part vers Slack tel que vous l’avez tapé : Slack lit son propre *mrkdwn* (`*bold*`, `<https://x|link>`, `<@U123>` pour mentionner quelqu’un), pas du Markdown.

Slack conseille de rester sous 4 000 caractères par message et tronque un message de plus de 40 000 caractères au lieu de le refuser. `co slack` refuse tout ce qui dépasse 40 000 avant d’envoyer quoi que ce soit, car une réponse coupée sans avertissement est pire qu’une erreur ; en dessous, un long message s’affiche avec le « Show more » de Slack. À la première limite de débit (HTTP 429), la commande patiente pendant la durée indiquée par le `Retry-After` de Slack (30 secondes au plus), puis retente l’envoi ; à la seconde, elle le signale.

Slack n’a pas de clé d’idempotence pour une publication (le nonce de Discord n’a pas d’équivalent chez Slack). Si une réponse dépasse le délai après que Slack l’a acceptée, la renvoyer la publie une seconde fois ; regardez d’abord le fil.

`co slack edit`, `delete` et `react` existent pour que les verbes soient les mêmes chez tous les fournisseurs ; ils vérifient la prise en charge avant d’exiger des identifiants, puis sortent avec le code `1` et `co slack <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co slack send`.

## Lire l’espace de travail

La boîte de réception ne contient que ce qui est arrivé pendant qu’un processus d’écoute tournait, et seulement ce qui était adressé au bot ou dit là où il écoute. `channels`, `history`, `thread` et `search` interrogent directement Slack, par sa Web API : un agent peut donc répondre à « qu’est-ce que #ops a dit du déploiement aujourd’hui ? » sans avoir été présent.

```bash
co slack channels                        # id, #name or @person, kind, member count
co slack history ops -n 50               # latest 50, oldest first
co slack thread C0123456789:1727500000.123456
co slack search "deploy failed" --in ops --from alice -n 10
```

Chaque message s’affiche avec son heure locale, son auteur, son ID et son nombre de réponses, puis son texte en retrait en dessous :

```text
2024-09-28 15:10  Alice  C0123456789:1727500200.000200  (2 replies)
  @Bob deploy failed on staging
```

`--json` affiche la même chose avec un objet par ligne, sous les noms de champs de la boîte de réception :

```json
{"id":"C0123456789:1727500200.000200","chat":"C0123456789","thread":null,"at":"2024-09-28T05:10:00Z",
 "sender":"U0ALICE001","sender_name":"Alice","text":"@Bob deploy failed on staging","replies":2}
```

- **Des noms, pas des ID.** Les auteurs et les mentions `<@U…>` sont affichés par nom d’affichage, recherché une fois par personne et par exécution avec le jeton du bot (`users.info`, c’est pourquoi `users:read` figure parmi les scopes du bot). La recherche résout les noms de la même façon : elle a donc besoin du jeton du bot en plus du jeton utilisateur.
- **Les jetons enregistrés comme secrets comptent.** Chaque jeton est lu comme le fait `co env get` : le processus, le fichier env, puis le magasin dans lequel écrit `co env set NAME value --secret`.
- **L’étape suivante vient en dernier.** Chaque verbe de lecture se termine par une ligne `Next:` qui nomme un ID réel tiré de ce qu’il a affiché (un fil à ouvrir, ou le `send --reply-to` pour répondre dans un fil). Avec `--json`, cette ligne va sur stderr : stdout garde un objet JSON par ligne.
- **Les canaux par leur nom.** `history` et `thread` acceptent un ID ou un nom : `ops`, ou `'#ops'` entre guillemets, car un `#` sans guillemets ouvre un commentaire dans bash.
- **Répondre à ce que vous lisez.** Les ID sont ceux de la boîte de réception, `<channel>:<ts>`. `co slack send <channel> "text" --reply-to <id>` répond dans le fil de ce message. `co slack reply` est réservé aux messages reçus par la boîte de réception, puisqu’il les y marque comme traités.
- **Les fils.** `thread` avec l’ID d’une réponse lit tout le fil depuis sa racine. `history` montre le premier message d’un fil avec son nombre de réponses ; les réponses elles-mêmes sont dans `thread`.
- **La recherche s’exécute en votre nom.** Le `search.messages` de Slack refuse les jetons de bot : `search` utilise donc `SLACK_USER_TOKEN` (`xoxp-`, scope `search:read`) pour ce seul appel et voit ce que vous pouvez voir, pas seulement les canaux du bot. Sans ce jeton, elle sort avec le code 1 et explique comment l’ajouter. `--in` et `--from` deviennent les `in:#ops` et `from:@alice` de Slack ; les autres modificateurs (`before:`, `has:link`) peuvent aller dans le texte.

Le [skill co-slack](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-slack/SKILL.md) guide un agent dans les deux demandes courantes : « qu’est-ce que #ops a dit aujourd’hui » et « trouve le message sur X et réponds dans son fil ».

Tout ici est en lecture seule. Quand Slack refuse, l’erreur dit pourquoi et quoi lancer ensuite, et la commande sort avec le code 1 :

| Slack répond | signification | ensuite |
| --- | --- | --- |
| `missing_scope` | il manque au jeton le scope nommé par Slack | ajoutez-le sous OAuth & Permissions, Reinstall to Workspace, puis `co slack check` |
| `not_in_channel` | le bot n’a jamais été invité | `/invite @YourBot` dans ce canal |
| `channel_not_found` | ce canal n’existe pas pour ce jeton | `co slack channels` |
| `invalid_auth`, `token_revoked` | le jeton ne fonctionne plus | `co auth slack` |

À la première limite de débit (HTTP 429), la commande patiente pendant la durée indiquée par le `Retry-After` de Slack, 30 secondes au plus ; à la seconde, elle le signale.

## Quand la connexion tombe

Chaque événement envoyé par Slack est confirmé par l’ID de son enveloppe **après** avoir été écrit dans la boîte de réception. Si l’écriture échoue (disque plein), Slack n’est pas prévenu et renvoie donc l’événement ; un message que la boîte de réception possède déjà est journalisé comme doublon et n’est pas mis deux fois dans la file.

Slack renouvelle une connexion Socket Mode toutes les quelques heures : il envoie un message `disconnect`, et le processus d’écoute demande une nouvelle URL et se reconnecte. Une coupure réseau a le même effet, avec des délais croissants jusqu’à 30 secondes. Après un redémarrage complet du processus d’écoute, rien n’est rejoué en dehors de ce que Slack retente lui-même.

Certains échecs ne peuvent être corrigés par aucune reconnexion ; ils arrêtent `listen` avec le code 3 et indiquent quoi faire : un jeton rejeté par Slack (`invalid_auth`, `token_revoked`), un jeton `xoxb-` à la place du `xapp-` attendu (`not_allowed_token_type`) et le Socket Mode désactivé dans les réglages de l’application (`link_disabled`).

## Les mises à jour atteignent le processus d’écoute

Un processus d’écoute garde le code avec lequel il a démarré. Après une mise à jour, il se relance donc sur place dès qu’aucun envoi n’est en cours, et `check` indique les deux versions tant qu’elles diffèrent. Un processus démarré avant le suivi des versions ne peut pas le faire ; remplacez-le avec une seule commande :

```bash
co slack listen --restart     # stop the running listener, start a background one on the installed code
```

Les détails sont les mêmes pour tous les fournisseurs ; voir [WhatsApp : les mises à jour atteignent le processus d’écoute](whatsapp.md#upgrades-reach-the-listener).

Pour que votre propre agent réponde, ajoutez le canal dans `~/.co/host.yaml`, sous `listen:`, avec la valeur `slack`, puis lancez `co ai`, exactement comme pour Feishu.
