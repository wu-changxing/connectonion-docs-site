---
title: "CLI Discord : lire les salons et gérer un serveur | ConnectOnion"
description: "Une CLI Discord expérimentale pour un bot qui vous appartient : lisez les salons, publiez des messages, gérez rôles et membres avec co discord. Les changements sur le serveur passent d’abord par un aperçu."
heading: "CLI Discord (`co discord`)"
source: "f54074982278"
anchors: ["read-messages-already-on-this-computer","preview-a-history-import","connect-a-server","preview-apply-and-verify","inbox","bot-inbox-setup","as-your-own-account-experimental","what-a-message-looks-like","sending","when-the-connection-drops","upgrades-reach-the-listener"]
---

**Expérimental.** Utilisez un bot pour administrer un serveur. Un compte personnel associé ne change que l’identité de la boîte de réception. Lancez `co discord bot` pour vérifier l’identité d’administration et `co discord check` pour vérifier la boîte de réception.

## Lire les messages déjà sur cet ordinateur

```bash
co discord inbox --dm --since 7d --json
co discord search "agenda" --dm -n 10
co discord read 345 --json
co discord chats
co discord inbox --chat 234 --sender Ellis
```

Ces requêtes lisent les messages reçus localement, y compris ceux déjà traités. Elles ne touchent pas à la file et ne démarrent jamais de processus d’écoute. Utilisez les ID de messages et de salons de vos propres résultats. Les listes montrent d’abord les dates les plus récentes. Le stockage local peut contenir des enregistrements de connexions antérieures sur cette machine.

`--dm` n’inclut que les messages privés confirmés, personnels et à deux. Les groupes privés, les salons de serveur, les messages privés de bots et les anciens messages de type inconnu sont exclus. Un arrêt de l’écoute laisse un trou. Consultez l’application Discord pour les messages plus anciens, y compris ceux que vous avez envoyés. Un résultat local vide ne dit rien des messages absents du journal. Utilisez `co discord check` pour vérifier la connexion actuelle.

Le skill **co-discord** fourni guide Codex et Claude Code. Lancez `co skills link --only co-discord` pour ne lier que lui, ou `co skills link` pour lier tous les skills fournis. Vérifiez les deux sources avec `co skills discover --no-save`.

## Afficher l’aperçu d’un import d’historique

Discord [interdit les comptes personnels automatisés](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots) et peut en fermer un. Utilisez l’application Discord pour vérifier les trous sans courir ce risque. Les commandes suivantes sont des aperçus hors ligne.

```bash
co discord backfill --limit 20
co discord backfill --chat 234 --before 345 --limit 20
```

Avec `--yes`, la commande contacte Discord avec le compte personnel associé et enregistre du texte en clair sur cette machine. Par défaut, elle parcourt les 50 derniers enregistrements d’une conversation privée récente à deux. Choisissez jusqu’à dix conversations avec `--chats`, ou un ID de salon privé avec `--chat`. Chaque parcours couvre jusqu’à `--limit` enregistrements (1–1000), des deux côtés, y compris ceux sans texte lisible. Utilisez l’ID de discussion et l’ID « avant » renvoyés pour continuer à remonter. Une page pleine peut être la dernière. Un refus ou une limite de débit arrête l’import, sans nouvelle tentative automatique.

```bash
co discord inbox --dm --include-sent
co discord search "agenda" --dm --include-sent --json
```

L’archive conserve le texte des messages et une mention à la place des pièces jointes. Elle ignore les bots, les webhooks et les événements vides. Elle ne télécharge pas les pièces jointes et ne met pas à jour un ancien texte après modification. Répéter un import saute les ID déjà présents, ne touche pas aux entrées en attente dans la file et n’envoie aucun accusé de lecture. L’historique reste sur le disque après la dissociation du compte. Le processus d’écoute ne traite toujours que le trafic en direct.

## Connecter un serveur

1. Créez un bot dans le [Discord Developer Portal](https://discord.com/developers/applications).
2. Lancez `co discord setup` pour vérifier la destination. Lancez ensuite `co discord setup --yes` et collez le jeton du bot dans l’invite masquée. Après vérification, il remplace `DISCORD_BOT_TOKEN` dans le fichier env sélectionné (normalement `~/.co/keys.env`). Une valeur définie dans le shell doit d’abord être supprimée.
3. Ouvrez le lien d’installation affiché par setup ou `co discord bot`, choisissez le serveur et accordez les permissions nécessaires dans les paramètres du serveur. Le lien ne demande aucune permission supplémentaire. Pour changer des rôles, placez le rôle du bot au-dessus de ceux qu’il gère. Lister les membres exige le Server Members Intent.
4. Lancez `co discord server list`. Remplacez les ID des exemples ci-dessous par ceux de vos résultats. Les commandes de serveur fonctionnent sans le processus d’écoute de la boîte de réception.

| Objectif | Commencez ici |
| --- | --- |
| Inspecter un serveur, son journal d’audit, ses événements, ses fils actifs ou ses emojis | `co discord server --help` |
| Gérer les salons et les catégories, lire l’historique, épingler ou envoyer des messages | `co discord channel --help` |
| Créer, modifier ou supprimer des rôles | `co discord role --help` |
| Attribuer des rôles, définir des pseudos et des exclusions temporaires, expulser, bannir ou débannir | `co discord member --help` |
| Lister, créer ou révoquer des invitations | `co discord invite --help` |

## Prévisualiser, appliquer et vérifier

Chaque changement d’administration par le bot reste en aperçu hors ligne tant que vous n’ajoutez pas `--yes`. Un aperçu ne vérifie que les arguments locaux. Discord vérifie les accès au moment où vous appliquez. Contrôlez l’ID visé avant de confirmer. **Pour la boîte de réception, `send` et `reply` envoient immédiatement.**

```bash
co discord server list
co discord channel list 123
co discord channel create 123 notes --reason "Weekly meeting notes"
co discord channel create 123 notes --reason "Weekly meeting notes" --yes
co discord channel list 123 --json
```

```bash
co discord member list 123 --limit 50
co discord role list 123
co discord member grant 123 345 456
co discord member show 123 345
co discord member timeout 123 345 10
co discord member timeout 123 345 0
co discord invite create 234 --uses 1 --hours 24
```

Modifier un rôle avec `--permissions` remplace tout le champ de bits décimal des permissions. L’attribution et le retrait changent une appartenance à la fois. Une exclusion temporaire de zéro minute l’annule. Bannir un utilisateur conserve l’historique de ses messages. Traitez les codes d’invitation comme des informations privées.

```bash
co discord channel history 234 --limit 20
co discord channel send 234 "New release"
co discord edit 345 "Updated release" --channel 234
co discord react 345 "👍" --channel 234
co discord react 345 "👍" --channel 234 --remove
co discord channel pin 234 345
co discord delete 345 --channel 234
```

Utilisez `--channel` avec un ID de message issu de l’historique en direct. Sans cette option, la CLI cherche le salon dans les journaux locaux de la boîte de réception. Seul l’auteur peut modifier un message. Supprimer celui de quelqu’un d’autre exige la permission Manage Messages. L’historique des salons et les listes de serveurs renvoient une seule page. Le curseur est décrit dans l’aide de la commande.

Toutes les commandes d’administration acceptent `--json`, avec un résultat unique sur stdout et les conseils sur stderr. Le code de sortie 0 inclut les aperçus. Le code 1 signifie qu’une requête ou un enregistrement a échoué, 2 une entrée non valide et 3 que le jeton du bot manque. En cas de dépassement de délai, vérifiez le serveur avant de répéter une écriture. Pour HTTP 429, attendez le délai indiqué. La CLI ne retente jamais automatiquement une écriture d’administration.

## Boîte de réception

Transformez en dossier de fichiers un bot Discord qui vous appartient ou (expérimental, et contraire aux conditions de Discord) votre propre compte. Chaque message que le bot peut voir devient une ligne dans un journal et un fichier dans une file ; tout ce qui sait lire un fichier peut y répondre. Les verbes sont les mêmes que pour [`co feishu`](feishu.md), sur une autre plateforme.

```bash
co discord check                        # token, listener, connection, unread count
co discord listen                       # hold the Gateway connection; every message → ~/.co/inbox/discord/
co discord receive                      # block for the next message, take it, print one JSON line
echo "on it" | co discord reply 123456789012345678   # a reply to that message, in its channel
co discord send 234567890123456789 "deployment finished"
co discord done 123456789012345678      # took it, decided not to answer
co discord consume -- claude -p         # one command per message, stdout is the reply
co discord ls                           # what is waiting
co discord chats                        # which channels have spoken
co discord log -f                        # everything, as it arrives
```

Le processus d’écoute appelle le Gateway de Discord : il n’y a donc aucun point d’accès public à ouvrir et aucun identifiant OpenOnion en jeu.

### Configurer la boîte de réception du bot

1. Créez une application sur [https://discord.com/developers/applications](https://discord.com/developers/applications), puis ajoutez-lui un bot sur la page **Bot**.
2. Sur la même page, sous **Privileged Gateway Intents**, activez **Message Content Intent**. Sans cela, Discord ferme la connexion avec le code 4014, et `co discord listen` s’arrête en le signalant.
3. Invitez le bot sur votre serveur (OAuth2 → URL Generator, scope `bot`) avec les permissions View Channels, Read Message History et Send Messages.
4. Placez le jeton dans votre fichier global d’identifiants :

   ```dotenv
   # ~/.co/keys.env
   DISCORD_BOT_TOKEN=...
   ```

Le jeton n’est lu que par le processus local. Il n’est jamais envoyé à OpenOnion, jamais écrit dans la boîte de réception et jamais inclus dans une erreur. `co status` et `co keys` indiquent s’il a été trouvé et masquent sa valeur.

## Avec votre propre compte (expérimental)

> **Avertissement.** Cela automatise un compte utilisateur normal (un « self-bot »). Les conditions de Discord l’interdisent ([article d’assistance 115002192352](https://support.discord.com/hc/articles/115002192352)), et Discord peut limiter ou fermer le compte pour cette raison. **Associez d’abord un compte jetable** et faites-le tourner une semaine ou deux avant d’associer celui auquel vous tenez.

```bash
co discord link --yes                 # shows a QR; scan it with the Discord phone app
co discord link --token --yes         # or paste a token (hidden input, or piped on stdin)
co discord check                      # says "acting as your own Discord account @you"
co discord listen                     # DMs and group DMs → ~/.co/inbox/discord/
co discord reply 123456789012345678 "yes, after lunch"
```

`link` affiche l’avertissement ci-dessus et exige `--yes`, ou un `y` à l’invite. Le QR code est celui de la fonction « Log in with QR code » de Discord : le téléphone montre quel compte va être connecté, vous confirmez dessus, et co reçoit un jeton pour une nouvelle session que lui seul utilise. Si Discord demande un captcha, co le dit et n’associe rien ; utilisez alors `--token`. Vous pouvez aussi placer `DISCORD_USER_TOKEN=...` dans `~/.co/keys.env`. Utilisez un jeton qu’aucun autre client n’utilise : une session partagée par deux clients est précisément ce qui fait signaler des comptes.

Le jeton est conservé dans `~/.co/inbox/discord/user-session.json`, lisible par vous seul (mode 0600). Il donne un accès complet au compte. Supprimez le fichier pour dissocier le compte. Tant qu’il existe, les opérations de la boîte de réception utilisent le compte associé. L’administration du serveur, `channel send`, `edit`, `delete` et `react` utilisent toujours le bot.

Ce que cela fait et ne fait pas :

- **Reçoit** les messages privés et les groupes privés. Les messages de serveurs sont ignorés, sauf si l’ID du salon figure dans `DISCORD_USER_CHANNELS=<id>,<id>` dans `~/.co/keys.env`. Les messages du compte lui-même ne sont jamais mis dans la file.
- **Répond et envoie** uniquement dans les messages privés et groupes privés que le compte a déjà (le processus d’écoute les apprend) et dans les salons de la liste autorisée. Avant chaque message, il affiche « typing… » et attend un moment qui augmente avec la longueur.
- **Plafonne** les envois à 3 par minute et par salon, et à 10 par minute au total. Un envoi au-delà du plafond est refusé, pas mis en attente.
- **Refuse** d’ouvrir une nouvelle conversation privée, d’envoyer une demande d’ami, de rejoindre un serveur ou de publier dans un autre salon. Ce sont les actions qui font fermer des comptes.
- **S’arrête pour de bon** quand Discord proteste : une réponse 401, « account disabled » ou « verify your account », un captcha ou une fermeture 4004 du Gateway. co arrête le processus d’écoute, écrit la raison dans `user-stopped.json` et ne se reconnecte pas de lui-même. Réglez le problème du compte dans l’application officielle, puis relancez `co discord link --yes`.
- S’identifie auprès du Gateway comme le client web (Chrome, invisible). La version de client qu’il présente est une constante dans `connectonion/inbox/discord_user.py` ; elle devient obsolète à mesure que Discord publie de nouvelles versions.

## À quoi ressemble un message

```json
{"id":"123456789012345678","chat":"234567890123456789","thread":null,
 "sender":"456789012345678901","sender_name":"Ellis","text":"@OpsBot check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-05T05:00:00.000000+00:00"}
```

- **`id`** est l’ID de message de Discord, unique sur toute la plateforme.
- **`chat`** est l’ID du salon. Dans Discord, un fil est un salon à part entière : un message dans un fil a donc l’ID du fil comme `chat`, et y répondre répond dans le fil.
- **`mentioned`** vaut true pour un message privé et, sur un serveur, quand le message mentionne le bot ou répond à l’un de ses messages. Les mentions de rôle et `@everyone` ne comptent pas.
- **`kind`** vaut `text`, ou `image` / `audio` / `video` / `document` pour une pièce jointe sans texte ; le texte est alors `[image]`, etc. Le fichier n’est pas encore téléchargé.
- Les messages de bots (y compris celui-ci) et de webhooks ne sont jamais écrits.

## Envoyer

Une réponse cite le message auquel elle répond et ne notifie personne : ni la personne à qui l’on répond, ni un rôle, ni `@everyone`, quoi que dise le texte. Discord limite un message à 2000 caractères ; un message plus long est refusé avant tout envoi. À la première limite de débit (HTTP 429), la commande patiente, puis retente l’envoi ; à la seconde, elle le signale.

Une réponse porte un nonce dérivé du message et du texte : si elle est retentée après un dépassement de délai, Discord renvoie le message déjà publié au lieu de le publier deux fois. `co discord reply --again` est une seconde publication volontaire et reçoit un nouveau nonce.

## Quand la connexion tombe

Le processus d’écoute envoie ses battements à l’intervalle demandé par Discord. Si un battement reste sans confirmation, il ferme lui-même le socket au lieu d’attendre sur une connexion qui ne livre plus rien, puis il se reconnecte et **reprend** la session, et Discord rejoue ce qui a été manqué. Un message rejoué que la boîte de réception possède déjà est journalisé comme doublon et n’est pas mis deux fois dans la file. L’état de la session est en mémoire : un redémarrage complet du processus d’écoute s’identifie donc de zéro, et ce qui est arrivé pendant que rien ne tournait n’est pas rejoué.

Certaines fermetures ne peuvent être corrigées par aucune reconnexion ; elles arrêtent `listen` avec le code 3 et indiquent quoi faire : 4004 (le jeton a été rejeté), 4014 (Message Content intent est désactivé) et les erreurs de sharding et d’intents 4010–4013.

## Les mises à jour atteignent le processus d’écoute

Un processus d’écoute garde le code avec lequel il a démarré. Après une mise à jour, il se relance donc sur place dès qu’aucun envoi n’est en cours, et `check` indique les deux versions tant qu’elles diffèrent. Un processus démarré avant le suivi des versions ne peut pas le faire ; remplacez-le avec une seule commande :

```bash
co discord listen --restart     # stop the running listener, start a background one on the installed code
```

Les détails sont les mêmes pour tous les fournisseurs ; voir [WhatsApp : les mises à jour atteignent le processus d’écoute](whatsapp.md#upgrades-reach-the-listener).

Pour que votre propre agent réponde, ajoutez le canal dans `~/.co/host.yaml`, sous `listen:`, avec la valeur `discord`, puis lancez `co ai`, exactement comme pour Feishu.
