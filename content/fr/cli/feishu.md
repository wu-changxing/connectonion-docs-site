---
title: "CLI Feishu et CLI Lark pour bots (co feishu, co lark) | ConnectOnion"
description: "Une CLI Feishu et Lark : créez un bot avec un QR code, recevez ses messages en JSON et répondez depuis le terminal. Compatible avec Claude Code et Codex."
heading: "CLI Feishu et Lark (`co feishu`, `co lark`)"
source: "7b02e36352f7"
anchors: ["setup","the-directory","the-verbs","sending-to-a-person-or-a-group-by-name","changing-a-message-after-it-has-gone-out","markdown-not-plain-text","your-own-agent-no-flags","any-other-agent-two-lines","what-the-tool-does-for-you","the-free-edition39s-api-quota","lark","keeping-it-running","upgrades-reach-the-listener","what-it-does-not-do","integration-acceptance","recovering-a-disconnected-listener"]
---

Transformez un bot Feishu en un dossier de fichiers. Chaque message envoyé au bot devient une ligne dans un journal et un fichier dans une file ; tout ce qui sait lire un fichier peut y répondre. `co lark` est le même outil pour Lark (Feishu hors de Chine), avec ses propres identifiants.

La commande appelle Feishu directement, par la connexion longue du SDK officiel. C’est elle qui ouvre la connexion : elle fonctionne donc sur un ordinateur portable derrière un NAT, sans adresse publique, sans identifiant OpenOnion et sans rien facturer.

## Configuration

```bash
co auth feishu
```

Le SDK de Feishu (`lark-oapi`) est livré avec connectonion : il n’y a rien d’autre à installer.

`co auth feishu` affiche un QR code et un lien. Scannez-le avec Feishu ou Lark, approuvez, et l’application existe, dans votre propre tenant et à votre nom, avec ses identifiants écrits dans `~/.co/keys.env`.

**Vous avez déjà un bot ?** `co auth feishu --app-id cli_…` autorise celui-là au lieu d’en créer un nouveau. Il garde donc les groupes où il se trouve et les autorisations qu’il a déjà, ce qui est en général ce que vous voulez, puisqu’une nouvelle application n’est dans aucun groupe. Si `lark-cli` est installé, `co auth feishu` liste les ID d’application qu’il a configurés, pour que vous puissiez en copier un. Seuls les ID sont lus : le secret placé à côté est une référence au trousseau de clés, et le copier dans un fichier en clair serait une régression (#1497). Vous n’avez ni console développeur à ouvrir ni rien à copier. La commande commence par Feishu et passe d’elle-même à Lark si votre tenant s’y trouve : vous n’avez donc rien à choisir au préalable non plus.

Ajoutez ensuite le bot à un groupe et mentionnez-le avec @, ou envoyez-lui un message direct.

```bash
co feishu check                  # says what is missing, if anything
```

`check` se termine avec le code 3 et nomme l’élément manquant.

<details> <summary>Utiliser une application que vous avez déjà</summary>

`co auth feishu` crée toujours une nouvelle application, car Feishu n’a pas d’API qui liste celles que vous possédez. Pour utiliser une application existante, configurez-la à la main :

1. Sur [https://open.feishu.cn/app](https://open.feishu.cn/app) (Lark : [https://open.larksuite.com/app](https://open.larksuite.com/app)), activez la capacité **bot**.
2. Dans *Permissions*, ajoutez `im:message.group_at_msg:readonly` (messages de groupe qui mentionnent le bot avec @), `im:message:send_as_bot` (répondre) et **`im:message.group_msg`** : c’est ce dernier qui permet au processus d’écoute de relire ce qu’il a manqué pendant une déconnexion ; sans lui, aucune récupération n’est possible. C’est un scope sensible : il permet à l’application de lire tous les messages des groupes où elle se trouve. Ajoutez `im:message.p2p_msg:readonly` si des personnes écriront directement au bot.
3. Dans *Events*, choisissez **long connection** et abonnez-vous à `im.message.receive_v1`. Aucune URL de requête n’est nécessaire. Chaque type de message transporté devient un enregistrement de la boîte de réception avec son propre `kind` : texte, post, image, fichier, audio, média, sticker et les autres ; les fichiers et les images gardent leurs clés de ressource dans `attachments`. Vous pouvez aussi vous abonner aux événements de discussion qu’enregistre l’écoute de WhatsApp ; ils arrivent de la même façon :
   | Événement Lark | `kind` dans la boîte | adressé au bot |
   | --- | --- | --- |
   | `im.message.reaction.created_v1` | `reaction` (sur un message que cette boîte connaît) | non |
   | `im.message.recalled_v1` | `recall` | non |
   | `im.chat.member.bot.added_v1` | `joined` | oui |
   | `im.chat.member.bot.deleted_v1`, `im.chat.member.user.added_v1` / `deleted_v1` / `withdrawn_v1`, `im.chat.updated_v1`, `im.chat.disbanded_v1` | `group-info` | non |
   `im.message.reaction.deleted_v1` et `im.message.message_read_v1` font l’objet d’un accusé de réception puis sont écartés. Tout autre événement produit le `processor not found` du SDK dans le log, et Feishu le renvoie ; désabonnez-vous-en. Lark n’a pas d’événement de modification de message pour les bots : les modifications ne sont donc pas transmises.
4. Publiez-la dans votre tenant, puis écrivez ses identifiants dans `~/.co/keys.env`. Par défaut, `co env set` refuse ces deux noms, car un secret d’application tapé à la main vient d’un endroit que la commande ne peut pas vérifier ; indiquez donc d’où ils viennent :

   ```bash
   co env set FEISHU_APP_ID cli_xxx --from-console
   co env set FEISHU_APP_SECRET xxx --from-console --secret
   ```

   `--secret` chiffre la valeur au lieu de la laisser dans le fichier. Vous pouvez aussi les écrire avec un éditeur :

   ```dotenv
   FEISHU_APP_ID=cli_xxx
   FEISHU_APP_SECRET=xxx
   # Lark uses its own pair
   LARK_APP_ID=cli_yyy
   LARK_APP_SECRET=yyy
   ```

</details>

## Le dossier

```text
~/.co/inbox/feishu/
├── received.jsonl   every message received, one JSON line, appended, never deleted
├── sent.jsonl       every message sent, and every send that failed
├── done.jsonl       durable completion IDs, including messages handled without replying
├── queue.lock       short kernel lock for queue mutations (never delete lock files)
├── new/             messages nobody has taken yet, one file each
│   └── 1756808267-om_9f8e
├── cur/             taken but not yet replied; back to new/ after an hour
├── bad/             files that were in new/ but are not messages (a zero-byte file from a full disk); one log line each
├── log              the tool's own log: connected, reconnecting, send failed
├── listen.lock      held by the running listener (a kernel lock)
└── listen.pid       the running listener's pid, for you
```

La réception, la finalisation et la récupération des messages abandonnés intégrées se coordonnent avec le même verrou noyau de courte durée. Le nettoyage ne peut pas s’intercaler entre l’horodatage de la prise en charge et le renommage. La finalisation est vidée dans `done.jsonl` avant le retrait de la file : une nouvelle distribution ne ressuscite donc pas un message auquel son consommateur a choisi de ne pas répondre. La finalisation est ainsi enregistrée sans faire croire qu’une réponse a été envoyée. Les fichiers de verrou restent en place ; le noyau libère le verrou quand un processus se termine.

Seuls les fichiers nommés `<arrival>-<id>` appartiennent à l’outil. Tout ce qui arrive d’autre dans `new/` (`.DS_Store`, le fichier d’échange d’un éditeur, une note) est laissé tel quel : jamais pris en charge, jamais déplacé, jamais supprimé.

Le fichier dans `new/` et la ligne dans `received.jsonl` contiennent les mêmes octets :

```json
{"id":"om_9f8e","chat":"oc_a1b2","thread":null,"sender":"on_7c6d",
 "sender_name":"Eric Fu","text":"@OpsAgent look at today's failed deploys",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-02T10:31:07Z"}
```

`sender_name` est le nom de la personne à qui appartient cet ID, vide quand la plateforme n’en a pas. `sender` reste la clé : un nom n’est pas unique et peut changer.

`quoted` contient le message auquel on répond, `{"id", "sender", "text", "kind", "from_me"}`, et vaut `null` sinon. `from_me` distingue une réponse au bot d’une réponse à quelqu’un d’autre dans le même groupe, deux événements différents ; `mentioned` lit la même valeur.

Le comportement décrit ci-dessous pour les types de messages, les pièces jointes et les expéditeurs typés exige la préversion facultative **1.9.3rc15**. Après sa publication, installez-la avec `python -m pip install --upgrade 'connectonion==1.9.3rc15'`.

`kind` dit ce qui est arrivé : `text` pour tout ce qui se lit comme des mots, sinon le terme propre à la plateforme ; `image`, `sticker`, `audio` et les autres gardent leur vrai type. Feishu peut conserver un texte de remplacement comme `[file]` ; fiez-vous à `kind`, pas à ce texte, pour décider du traitement. Un post enrichi qui contient des fichiers ou des images a `kind: post` ; un post qui ne contient que du texte est `text`.

Les messages Feishu et Lark contiennent aussi `attachments` et `sender_ids`, facultatifs, quand la plateforme les a fournis. Ils sont conservés dans la file, avec `receive` et avec `consume`, sans qu’il faille `listen --raw` :

```json
{
  "kind": "file",
  "attachments": [
    {
      "type": "file",
      "key": "file_v3_example",
      "name": "receipts.zip"
    }
  ],
  "sender_ids": {
    "union_id": "on_example",
    "open_id": "ou_example"
  }
}
```

`attachments` contient les références d’origine des ressources, y compris la liste de fichiers séparée et les images intégrées des posts enrichis. Chaque élément a un `type` et une `key`, plus un `name` quand il existe. Les types sont `file`, `image`, `audio`, `media` ou `folder` ; une référence à un dossier n’est pas un fichier téléchargeable. Des références répétées au même couple type/clé n’apparaissent qu’une fois par message. Seuls ces champs de métadonnées sont exposés, pas le reste des données du fournisseur. Le processus d’écoute enregistre un ZIP comme un fichier ; il ne télécharge, n’extrait, n’envoie et n’exécute pas son contenu. Ces étapes et les contrôles correspondants reviennent au programme consommateur.

Le consommateur de boîte de réception intégré à Host transmet aussi à l’agent l’enregistrement JSON normalisé, pour les messages qui ne sont pas du texte ou qui ont des pièces jointes. Les messages en texte simple gardent leur entrée texte habituelle. Les clés d’origine des pièces jointes restent ainsi disponibles jusqu’à la dernière étape, l’entrée de l’agent, sans exposer `raw` ni changer les permissions de l’expéditeur.

`chat` indique d’où vient le message ; répondez-y et la réponse arrive à côté de la question. `sender` garde sa préférence actuelle pour `union_id`, avec repli sur `open_id` ; une réponse d’historique peut n’en fournir qu’un. `sender_ids` nomme les identifiants réellement fournis : une application qui utilise des liaisons propres à une app peut donc vérifier `sender_ids.open_id` sans changer ses clés existantes. Un ID venant d’une autre app ne doit pas être traité comme une liaison de la même app. `mentioned` dit si le bot a été mentionné avec @ (toujours vrai dans un message direct). Rien d’autre de Feishu n’est conservé, sauf si vous lancez `listen --raw` : les titres de groupes et les fiches de contact n’arrivent donc jamais par accident dans un prompt.

La récupération de l’historique interroge les conversations déjà enregistrées par ce processus d’écoute, y compris une conversation mémorisée juste avant l’interruption d’une première écriture dans le journal. Elle conserve l’ID, l’horodatage, le type et les références de pièces jointes du message d’origine, et utilise la même déduplication que la boîte de réception. Une boîte de réception neuve ne découvre ni n’importe automatiquement d’anciennes discussions ; une migration doit établir explicitement ses conversations connues et le point de départ de la récupération.

Vous n’avez pas besoin des commandes ci-dessous pour consommer le dossier :

```bash
ls ~/.co/inbox/feishu/new/                # how many are waiting
tail -f ~/.co/inbox/feishu/received.jsonl # watch live
grep on_7c6d ~/.co/inbox/feishu/received.jsonl | jq -r .text
co feishu receive --no-start -t 0       # claim with a fresh visibility timestamp
co feishu done MESSAGE_ID              # finish durably without sending a reply
```

Le dossier par défaut suit `$AGENT_CONFIG_PATH`, en général `~/.co`. Un second ensemble d’applications reçoit sa propre racine : `CO_INBOX_HOME=~/.co/inbox-ops co feishu listen`. La variable déplace toute la racine plutôt qu’un seul canal, car en déplacer un sans les autres n’a jamais donné qu’une machine configurée à moitié.

## Les verbes

```bash
co feishu listen                 # hold the connection, write the directory; Ctrl-C stops
co feishu receive                # block until a message arrives, take it, print it as one JSON line
co feishu receive -t 300         # give up after 5 minutes (exit 124, like timeout(1)); -t 0 looks once
co feishu send oc_a1b2 "all green"
echo "all green" | co feishu send oc_a1b2          # text from stdin, like mail
co feishu reply om_9f8e "fixed"                     # back to the chat and thread that message came from
co feishu done om_9f8e           # took it, decided not to answer; do not bring it back
co whatsapp edit om_9f8e "the corrected text"   # replace a message this account sent
co whatsapp delete om_9f8e       # delete a message for everyone
co feishu check                  # credentials, connectivity, listener, unread; exit 3 on a problem
co feishu ls                     # unread: id, chat, sender, text
co feishu log -f                 # the tool's log, following
co feishu listen --raw           # also keep Feishu's own payload on each received.jsonl line
co feishu receive --no-start     # wait for a message but never start a listener (a cron job, a test)
co feishu consume -- ./answer.sh   # the loop: receive, run the command, reply with its stdout
```

`receive` prend un message déjà dans la file sans avoir besoin d’un processus d’écoute ; quand la file est vide, la commande démarre un `listen` en arrière-plan si aucun ne tourne : vous n’avez donc pas de daemon à garder en tête. Si ce processus s’arrête aussitôt (pas de SDK, identifiants refusés par la plateforme), `receive` et `consume` affichent la raison trouvée dans le log et se terminent avec le code du processus : 3 quand une personne doit agir, 1 sinon. Si le processus d’écoute s’arrête plus tard, pendant que `receive` attend, cela se remarque en moins d’une seconde et non à la fin du délai. `listen` au premier plan sert à le regarder travailler et aux gestionnaires de services ; un seul processus d’écoute par dossier. Un second `listen` sur le même dossier affiche `already listening (pid N)` et se termine avec le code 1.

Les codes de sortie sont les mêmes pour tous les verbes :

| code | signification | que faire |
| --- | --- | --- |
| 0 | terminé |  |
| 1 | la plateforme ou le processus d’écoute a refusé ; sa propre phrase est sur stderr | lisez-la ; `log` contient la même ligne |
| 2 | usage : option inconnue, rien à envoyer | `co feishu <verb> --help` |
| 3 | non configuré : il manque un identifiant, le SDK ou la capacité bot | `check` nomme l’élément |
| 124 | `receive -t N` n’a rien vu en N secondes | comme `timeout(1)` |

`listen` n’affiche jamais de traceback. Quand Feishu refuse les identifiants, la commande écrit une ligne (`Feishu refused the credentials: 10003 invalid param`), renvoie à `log`, libère le verrou et se termine avec le code 1, sans ouvrir la connexion longue : une paire que Feishu vient de refuser ne peut pas se connecter, et les nouvelles tentatives du SDK cacheraient sinon le refus derrière des lignes `connect failed` toutes les deux minutes.

`reply ID` n’a besoin que de l’ID : la discussion et le fil sont lus dans `received.jsonl`. La commande refuse de répondre deux fois au même message, sauf si vous passez `--again` : une boucle relancée ne peut donc pas publier en double. Un message pris mais sans réponse ni `done` revient dans `new/` au bout d’une heure, en supposant que son consommateur s’est arrêté ; `done` est la façon pour un consommateur de dire qu’il a choisi le silence. `done` refuse un ID que cette boîte n’a jamais reçu (code 1, `Next: co feishu ls`) : sinon, l’ID serait enregistré comme terminé, et le vrai message portant cet ID serait écarté le jour de son arrivée. `send` et `reply` affichent l’ID que Feishu a donné au nouveau message, et se terminent avec le code 1 et la raison donnée par Feishu en cas de refus.

### Envoyer à une personne ou à un groupe par son nom

`send` accepte la personne ou le groupe à qui l’on vous a demandé d’écrire, pas seulement un ID de discussion (#3000) :

```bash
co feishu send alex@example.com "Hello"        # an email
co feishu send +61412345678 "Hello"            # a phone; +country code outside mainland China
co feishu send "Ops Room" "Deploy done"        # a group the bot is in, by its exact name (any case)
co feishu send on_7c6d "Hello"                 # a person's id, the `sender` of a received message
co feishu send ou_4f2a "Hello"                 # an open id, as other tools print it
co feishu send oc_a1b2 "Hello"                 # a chat id, as before
co feishu send Alex "Hello"                    # a saved contact (below)
```

L’ordre des essais : un ID ou une adresse e-mail est utilisé tel quel ; vient ensuite un contact enregistré ; puis ce qui ressemble à un numéro de téléphone est recherché ; tout le reste est un nom de groupe. Un nom qui ne correspond à rien, ou deux groupes de même nom, sont refusés avec les ID parmi lesquels choisir, et rien n’est envoyé. `sent.jsonl` enregistre l’ID auquel le nom a abouti.

Pour trouver des personnes et des groupes sans rien envoyer :

```bash
co feishu lookup alex@example.com     # → on_… (the id send takes); exit 1 if the bot cannot see them
co feishu groups                      # every group the bot is in: chat id, name, "external" for a shared group
co feishu contacts add Alex alex@example.com
co feishu contacts add "Sam Lee" +61412345678   # the number is looked up once, now
co feishu contacts add Ops oc_a1b2
co feishu contacts ls
co feishu contacts rm Alex
```

`groups` interroge Feishu et liste donc aussi les groupes où personne n’a encore écrit ; `chats` ne liste que les conversations dont cette boîte a reçu des messages. Les contacts sont des noms locaux dans `~/.co/inbox/feishu/contacts.json` ; rien ne change sur Feishu, et `co lark` garde les siens.

Ce qu’il faut en plus des scopes accordés par `co auth` :

| pour | scope | sans lui |
| --- | --- | --- |
| envoyer à une adresse e-mail ou à un ID | aucun |  |
| chercher un numéro de téléphone ou y envoyer, enregistrer un téléphone comme contact | `contact:user.id:readonly` | refusé, avec le scope et un lien qui l’accorde |
| `groups`, envoyer à un groupe par son nom | `im:chat:readonly` | idem |

Le lien est la même page en un clic que `check` affiche pour la récupération de l’historique : approuvez et relancez la commande. Une personne dont Feishu confirme l’existence mais que le bot ne peut pas voir se trouve hors de la plage de contacts de l’app (Developer Console > Permissions) ; une personne à qui le bot ne peut pas écrire (erreur 230013) se trouve hors de sa zone de disponibilité (App Release > Version Management), et le refus le précise.

### Changer un message après son envoi

`edit` remplace le texte d’un message envoyé par ce compte ; `delete` en supprime un pour tout le monde. Les deux prennent l’ID affiché par `send` ou `reply`.

```bash
ID=$(co whatsapp send 61400000000@s.whatsapp.net "deploy finished at **14:02**")
co whatsapp edit "$ID" "deploy finished at **14:20**"
co whatsapp delete "$ID"
```

WhatsApp marque une modification comme venant de vous et le vérifie : **vous ne pouvez donc modifier que vos propres messages**. Si vous demandez à modifier un message reçu, la commande le dit au lieu de signaler un ID incorrect. `delete` fonctionne aussi sur le message de quelqu’un d’autre quand ce compte est administrateur du groupe ; c’est WhatsApp qui en décide et qui donne sa raison en cas de refus.

**WhatsApp uniquement, pour l’instant.** `co feishu edit`, `delete` et `react` (et les mêmes verbes avec `co lark`) vérifient la prise en charge par le fournisseur avant d’exiger des identifiants et se terminent avec le code `1` et `co feishu <verb> is not implemented. WhatsApp is the only provider with it so far; Feishu and Lark have the endpoint for it (...) and nobody has wired it up. Next: co feishu send` : une fonction absente ne passe donc jamais pour un ID incorrect ou des identifiants manquants.

### Du Markdown, pas du texte brut

`send`, `reply` et `edit` lisent leur texte comme du Markdown et le traduisent dans les marques propres à WhatsApp, car c’est généralement un modèle qui écrit le texte, et un modèle écrit en Markdown. Sans traduction, `**ready**` arrive avec ses astérisques.

| vous écrivez | cela arrive sous la forme |
| --- | --- |
| `**ready**` | *ready* en gras |
| `*maybe*` | *maybe* en italique |
| `~~dropped~~` | dropped barré |
| `# Deploy failed` | *Deploy failed* en gras |
| `- one` | one |
| `[the run](https://…)` | the run: https://… |

Rien n’est converti dans un bloc de code délimité ni entre `` `backticks` ``. `--plain` envoie les caractères exactement comme vous les avez tapés.

Feishu et Lark affichent eux-mêmes le Markdown, donc rien n’y est traduit : `send` et `reply` partent comme un message `post` contenant un seul élément `md`, et le gras, l’italique, les listes, les liens et les blocs de code arrivent mis en forme. Les tableaux ne font pas partie de l’élément `md` de Feishu ; un tableau `| a | b |` arrive sous forme de lignes. `--plain` envoie un message `text`, avec les caractères exactement comme vous les avez tapés.

## Votre propre agent, sans option

Indiquez les canaux auxquels l’agent répond dans `~/.co/host.yaml`, à côté du nom et du niveau de confiance qui s’y trouvent déjà :

```yaml
name: oo
trust: open
listen:
  feishu:
    chats: [oc_a1b2]      # absent or empty = every group the bot is in
    mention_only: true    # a group needs an @; a direct message is already one
  lark: {}
```

Démarrez-le ensuite comme d’habitude :

```bash
co ai                     # answers the channels in the file
co server                 # so does a deployed Host
```

La ligne de commande sert à remplacer ce fichier pour une exécution, pas à le configurer : `co ai --listen lark` ne répond que sur Lark cette fois-ci, `co ai --no-listen` ne répond nulle part. Un canal nommé en ligne de commande prend quand même ses options dans le fichier. Un canal inconnu, ou un `host.yaml` impossible à analyser, arrête le démarrage et indique lequel : sinon, un agent que personne ne peut joindre ressemble exactement à un agent qui fonctionne.

Chaque conversation garde sa propre session : une question de suivi se souvient donc de celle qui précède, et deux fils du même groupe ne se mélangent pas. Une discussion ne voit jamais les messages d’une autre : une nouvelle discussion part du prompt système, pas de la dernière discussion qui a parlé. Sur un Host, le tour est enregistré dans `.co/session_results.jsonl` à côté des tours interactifs, avec `via: feishu` et l’expéditeur.

En 1.8.5, toute personne qui peut s’adresser au bot peut lui donner des ordres. Une application que vous avez créée est limitée à votre tenant et aux groupes où le bot a été invité : il s’agit donc de votre entreprise, pas de tout Internet. Les listes d’expéditeurs autorisés arrivent en 1.9.

Les deux surveillent le processus d’écoute dont ils dépendent, comme le fait `receive`. S’il s’arrête, il est redémarré. S’il se termine avec le code 3 (SDK manquant, jeton refusé par la plateforme), c’est signalé une fois avec la raison, `feishu: the listener exited 3: …`, et ce canal ne reçoit plus de réponse jusqu’à ce que vous corrigiez le problème et redémarriez ; l’interface web, les autres canaux et le Host lui-même continuent. S’il se termine d’une autre façon et refuse de redémarrer, c’est signalé une fois et une nouvelle tentative a lieu chaque minute ; pendant ce temps, les messages déjà dans la file reçoivent toujours une réponse.

## N’importe quel autre agent, en deux lignes

```bash
m=$(co feishu receive)                       # {"id":"om_9f8e","chat":"oc_a1b2","text":"...",...}
echo "done, all green" | co feishu reply om_9f8e
```

Ou laissez l’outil gérer la boucle à votre place :

```bash
co feishu consume -- claude -p                 # one claude per message; its stdout is the reply
co feishu consume -- codex exec -
co feishu consume -- ./answer.sh
```

`consume` lance la commande avec le JSON du message sur stdin et ces variables : `CO_PROVIDER`, `CO_CHAT`, `CO_THREAD`, `CO_SENDER`, `CO_MSG_ID` et `CO_CHAT_DIR` (un dossier par discussion où la commande peut garder son propre état). Un stdout non vide est renvoyé comme réponse et le message est terminé. Un stdout vide avec le code 0 signifie que la commande choisit le silence : c’est terminé aussi, et noté dans `log`. Un code différent de zéro, ou une réponse refusée par Feishu, n’envoie rien, est signalé sur stderr avec l’ID du message pendant que la boucle continue, et laisse le message pris : il revient dans `new/` au bout d’une heure, comme si le consommateur s’était arrêté. Un échec passager est donc réessayé, et une question n’est jamais consommée en silence. Une commande qui ne peut pas du tout s’exécuter (`./answer.sh` sans son bit d’exécution) est refusée avec le code 2 avant qu’un message soit pris.

`consume` s’appelait `serve` en 1.8.5b1, et l’ancien nom a disparu, sans alias : ce projet ne livre pas de commandes cachées, et `serve` n’a été public que quelques heures dans une bêta facultative. Le nom a changé parce que rien ici ne sert quoi que ce soit : la commande prend des messages dans une file et remet chacun à une autre commande, ce que cette conception appelle partout un consommateur, et ce que `lark-cli event consume` appelle ainsi également. Un verbe qu’un autre agent peut deviner vaut mieux qu’un verbe qu’il faut lui apprendre.

`consume` lance une commande à la fois, car les commandes écrites pour lui ont toujours tourné seules et certaines ne supportent pas d’être lancées deux fois en même temps. `--workers N` répond à N conversations en même temps ; dans une même conversation, les messages restent dans l’ordre, quel que soit N.

Pendant qu’une commande tourne, `consume` continue de le signaler : l’heure se compte donc depuis le dernier signe de vie, pas depuis la prise du message. Une commande qui dure quatre-vingt-dix minutes n’est pas interrompue ; celle dont le processus s’est arrêté est proposée au consommateur suivant, comme avant. Un message distribué quatre fois sans jamais aboutir est marqué comme terminé avec une ligne `gave up` dans le log : quelque chose en lui fait échouer celui qui le prend, et le redistribuer ferait échouer le consommateur suivant aussi, toutes les heures, indéfiniment.

## Ce que l’outil fait pour vous

- Accuse réception auprès de Feishu dans sa fenêtre de trois secondes, en ne faisant rien d’autre que d’écrire les deux fichiers ; l’agent tourne ailleurs.
- Écrit la ligne du journal et le fichier de la file avant l’accusé de réception : un plantage juste après ne fait donc rien perdre.
- Écarte les messages redistribués d’après leur ID, comparé au journal : un doublon est donc écarté même après un redémarrage.
- Remet dans `new/` au bout d’une heure un message pris mais resté sans réponse : un consommateur arrêté en pleine tâche ne le fait donc pas disparaître.
- Se reconnecte de lui-même et écrit chaque tentative dans `log`.
- Réessaie trois fois, avec des délais croissants, un envoi soumis à la limite de débit. Feishu autorise cinq messages par seconde et par groupe, partagés entre tous les bots de ce groupe.
- Récupère un nouveau jeton de tenant quand Feishu indique que celui du cache n’est plus bon : changer le secret de l’app dans la console ne fait donc pas échouer toutes les réponses de `consume` pendant les deux heures de vie de l’ancien jeton.
- Garde un seul processus d’écoute par dossier, avec un verrou tenu par le noyau : après un SIGKILL ou un redémarrage de la machine, le verrou est libre, et le `receive` suivant lance un nouveau processus au lieu d’attendre un pid disparu.
- Traite une nouvelle distribution comme la récupération qu’elle est. Si la ligne du journal a été écrite mais pas le fichier de la file (un plantage entre les deux), le message redistribué est mis en file, pas écarté comme doublon ; seul un message en file, pris ou déjà traité est un doublon.
- Fait de `reply --again` une vraie seconde publication. Feishu limite une clé de réponse à une publication par heure ; une nouvelle tentative du même texte la réutilise et est écartée, alors que `--again` utilise une nouvelle clé et passe.

## Le quota d’API de l’édition gratuite

L’édition gratuite de Feishu (基础免费版) plafonne depuis novembre 2024 **l’ensemble des applications créées dans un tenant, toutes réunies, à 10 000 appels d’API comptés par mois**, et refuse les appels comptés pour le reste du mois une fois ce total atteint (erreur `99991403`). Les éditions payantes lèvent ce plafond. En juin 2026, Feishu a porté le plafond gratuit à 1 000 000, à titre temporaire ; la console d’administration (管理后台 > 费用中心 > 权益数据) affiche le chiffre qui s’applique à vous aujourd’hui.

Ce que cet outil consomme, d’après la liste des appels comptés publiée par Feishu :

| appel | compté ? | quand |
| --- | --- | --- |
| recevoir un message par la connexion longue | non (abonnement à un événement) | chaque message |
| `tenant_access_token` | non (authentification) | chaque processus, une fois au plus |
| `bot/v3/info` | oui | une fois par démarrage de `listen` et par `check` |
| `messages/{id}/reply`, `messages` (envoi) | oui | une fois par `reply` ou `send` |
| `contact/v3/users/batch_get_id` | oui | une fois par `lookup`, par `send` vers un téléphone, par `contacts add` d’un téléphone |
| `im/v1/chats` | oui | une fois par tranche de 100 groupes, par `groups` et par `send` vers un nom de groupe |

10 000 par mois, c’est donc 10 000 réponses, et l’écoute ne coûte rien. N’appelez pas `check` à intervalles réguliers : un bot qui se testait lui-même chaque minute, c’est ainsi que d’autres ont épuisé le mois entier en une semaine.

## Lark

`co lark` est le même outil avec trois différences : le domaine est `open.larksuite.com`, les identifiants sont `LARK_APP_ID` et `LARK_APP_SECRET`, et le dossier est `~/.co/inbox/lark/`. Tous les verbes, options, fichiers et codes de sortie ci-dessus sont identiques. Un tenant sur Feishu et un tenant sur Lark sont deux applications avec deux dossiers ; rien n’est partagé entre eux. Les messages d’erreur nomment la plateforme à laquelle vous parlez : `co lark` ne vous envoie donc jamais vers la console de Feishu.

## Le garder en marche

`receive`, `consume`, `co ai` et un Host redémarrent un processus d’écoute arrêté : une boucle de consommation suffit donc dans la plupart des cas. Pour garder la connexion ouverte même quand rien ne consomme, lancez `listen` sous le gestionnaire de services que vous avez déjà. Sur macOS :

```xml
<!-- ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>ai.openonion.co-feishu-listen</string>
  <key>ProgramArguments</key><array><string>/usr/local/bin/co</string><string>feishu</string><string>listen</string></array>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>/tmp/co-feishu-listen.err</string>
</dict></plist>
```

```bash
launchctl load ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist
```

Sous Linux, l’équivalent est une unité `systemd --user` avec `Restart=always`. Dans les deux cas, le processus lit lui-même `~/.co/keys.env` : l’unité ne contient donc aucun secret. Le processus d’écoute n’écrit rien sur stdout ; toute son activité est dans `log`.

## Les mises à jour atteignent le processus d’écoute

Un processus d’écoute en marche garde le code avec lequel il a démarré : après une mise à jour, il se redémarre donc sur place dès qu’aucun envoi n’est en cours, et `check` nomme les deux versions tant qu’elles diffèrent. Un processus démarré avant le suivi des versions ne peut pas le faire ; remplacez-le avec une seule commande :

```bash
co feishu listen --restart     # stop the running listener, start a background one on the installed code
```

Les détails sont les mêmes pour tous les fournisseurs ; voir [WhatsApp : les mises à jour atteignent le processus d’écoute](whatsapp.md#upgrades-reach-the-listener).

## Ce que l’outil ne fait pas

Il ne décide pas de qui peut commander un agent. Le scope `group_at_msg` de Feishu limite déjà ce qui atteint le bot aux messages qui le mentionnent avec @ ; tout réglage plus fin, comme une liste d’expéditeurs autorisés, relève de ce qui consomme le dossier. Il ne transporte ni images, ni fichiers, ni cartes (un message qui n’est pas du texte arrive avec son type entre crochets, `[image]`), et ne diffuse pas de réponses partielles.

Les messages sont en texte brut sur le disque, dans un dossier que vous seul pouvez lire. Le journal grossit ; faites-le tourner avec `logrotate` comme n’importe quel autre.

## Acceptation de l’intégration 1.8.5

L’implémentation est en cours d’intégration par-dessus la version stable 1.8.4. Des tests synthétiques couvrent la finalisation durable après un silence, une nouvelle distribution après une écriture partielle, les fins de JSONL tronquées, les collisions d’ID dangereuses et un nettoyage qui se produit en même temps que l’horodatage de la prise en charge. Un fichier non lu mal formé est mis en quarantaine par receive comme par ls ; les messages valides restent disponibles. Les écritures dans la file et le journal sont vidées sur le disque avant la fin de la remise.

La remise réelle dans les canaux et le comportement du fournisseur pendant une coupure réseau restent des critères d’acceptation distincts. Des tests de concurrence en local n’établissent pas que Feishu conserve les événements pendant une déconnexion de durée quelconque. N’arrêtez pas un processus d’écoute ou une automatisation d’interrogation existants seulement pour lancer un test synthétique.

## Récupérer après une déconnexion

La version candidate se met à jour avec l’historique au démarrage et après une reconnexion du SDK. Elle n’utilise que les conversations déjà enregistrées dans cette boîte ; elle ne découvre ni n’importe toutes les discussions auxquelles le bot a accès. La première exécution fixe une nouvelle limite d’historique à l’heure de démarrage du processus d’écoute. Conservez `recovery.json` avec la boîte de réception quand vous redémarrez : le supprimer efface cette limite.

Chaque page d’historique passe par la même déduplication par ID de message et les mêmes enregistrements durables de finalisation que les événements WebSocket. Un passage réussi fait avancer le point de reprise ; une page en échec, une autorisation refusée ou une erreur de stockage le laisse inchangé, et la récupération est retentée à la reconnexion ou au redémarrage suivant, jamais à intervalles réguliers, car chaque page d’historique est un appel d’API décompté du quota du tenant. Une exécution fait au plus 40 appels, conversations les plus récentes d’abord, avec au plus 2 pages (100 messages) par conversation. Une conversation que Lark rejette (230001 conteneur non valide, 230002 bot absent de la discussion) est notée une fois dans le log et sautée ; les autres sont quand même récupérées. Seul un véritable ID de fil (`omt_…`) est lu comme un fil. `co lark check` signale un échec de récupération en suspens.

**Un autre client sur la même app.** Lark ne transmet chaque événement qu’à une seule connexion longue par app_id. Si un second processus (une autre machine, un ancien script) se connecte avec le même bot, il prend en silence une partie des messages. Quand une récupération trouve un message adressé au bot et envoyé pendant que ce processus d’écoute était connecté, elle écrit `WARNING message <id> reached the bot but not this listener — another client may be connected with this app_id` dans le log, et `co lark check` l’affiche. Le message lui-même est remis par la récupération ; la solution est d’arrêter l’autre client. Ce travail se fait hors du rappel WebSocket, pour que la récupération de l’historique ne retarde pas les accusés de réception des événements en direct.

La récupération a besoin du scope de bot **`im:message.group_msg`** et d’un accès à chaque conversation connue. Sans lui, chaque passage échoue avec `230027 … need scope: im:message.group_msg`, le point de reprise est retenu au lieu d’avancer, et `co <provider> check` affiche un lien qui l’accorde, en un clic et sans Developer Console. Une application créée par `co auth` le demande dès le départ.

La récupération des groupes n’admet que les messages qui mentionnent ce bot ; elle ne transforme pas une discussion de groupe sans rapport en travail pour l’agent. Les discussions directes connues gardent leur statut de messages directs. Les fils connus et ceux découverts dans l’historique sont paginés séparément. La récupération n’est pas garantie pour les messages de conversations que la boîte n’a jamais vues, les messages supprimés et l’historique que le fournisseur n’expose plus. Ces limites valent aussi pour `co feishu`.

Mesuré sur un tenant Lark réel le 15 septembre 2026 : processus d’écoute tué, un message publié pendant une coupure de 90 secondes, processus redémarré. Résultat : `history recovery complete: 1 new message(s)`, le message mis en file exactement une fois, et aucune ligne WebSocket `received` pour lui ; c’est donc la récupération qui l’a remis, pas une nouvelle distribution de la plateforme. La perte du 8 septembre, à l’origine de ce critère, s’explique par l’absence du scope ci-dessus, qu’aucune voie de configuration n’accordait à l’époque. Voir [l’exécution](https://github.com/openonion/connectonion/blob/main/docs/acceptance/1.8.5/lark-live-2026-09-15.md).

Ce que nous n’affirmons pas : cette exécution a reproduit un processus d’écoute tué et un autre figé, pas un transport interrompu dont les reconnexions sont refusées. Ce qu’elle montre, c’est que quand la plateforme ne redistribue pas un message, la récupération le fait.
