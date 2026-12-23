---
title: "CLI Telegram : envoyer et recevoir des messages | ConnectOnion"
description: "Une CLI Telegram pour un bot qui vous appartient. Envoyez des messages depuis un script, ou laissez Claude Code ou Codex les recevoir et y répondre avec co telegram. Sans webhook."
heading: "CLI Telegram (`co telegram`)"
source: "d0be9b5c17ea"
anchors: ["setup","send-from-the-terminal","use-it-as-an-agent-tool","listen-the-bot-as-a-directory-of-files","upgrades-reach-the-listener"]
---

> **`send` est stable ; `listen`, `receive`, `reply`, `done` et `consume` sont expérimentaux** : ils ont été testés sur des simulations, pas encore sur un vrai bot. La modification, la suppression et les réactions ne sont pas implémentées, et les commandes le disent.

Envoyez un message Telegram en texte brut depuis le terminal ou un agent avec un bot qui vous appartient, et recevez ce qu’on lui écrit sous forme de dossier de fichiers. La commande appelle Telegram directement : elle n’utilise ni crédits OpenOnion, ni identifiant OpenOnion.

## Configuration

1. Écrivez à [@BotFather](https://t.me/BotFather) dans Telegram et créez un bot.
2. Placez le jeton du bot dans votre fichier global d’identifiants :

   ```dotenv
   # ~/.co/keys.env
   TELEGRAM_BOT_TOKEN=123456789:your-token
   ```
3. Démarrez une discussion avec le bot, ajoutez-le au groupe de destination ou nommez-le administrateur du canal de destination. Telegram rejette un message quand le bot n’a pas le droit d’écrire à cet endroit.

Le jeton est un secret. `co status` et `co keys` indiquent s’il a été trouvé, mais masquent sa valeur par défaut. N’utilisez leur option explicite `--reveal` que dans un terminal privé, quand vous avez volontairement besoin de l’identifiant complet.

## Envoyer depuis le terminal

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram send @my_channel "Version 1.7 is ready for review"
```

Le premier argument est un ID de discussion numérique ou un nom d’utilisateur de canal. Les ID de groupe et de canal commencent par `-` (`-100123`) et sont traités comme des ID, pas comme des options. La commande sort avec le code 3 quand aucun jeton n’est défini, et avec le code 1, la raison donnée par Telegram et `Next: co telegram check` quand Telegram refuse : un script peut donc savoir si le message a été accepté.

## L’utiliser comme outil d’agent

```python
from connectonion import Agent, send_telegram

agent = Agent("operator", tools=[send_telegram])
agent.input("Tell @my_channel that the deployment needs review")
```

Ou appelez-le directement :

```python
from connectonion import send_telegram

result = send_telegram("@my_channel", "Deployment complete")
if not result["success"]:
    print(result["error"])
```

Les messages partent en texte brut ; aucun mode d’analyse HTML ou Markdown n’est activé.

## Écouter : le bot comme dossier de fichiers

Le même bot peut recevoir. `co telegram listen` interroge en long polling le `getUpdates` de Telegram avec le même jeton et écrit chaque message dans `~/.co/inbox/telegram/` : une ligne dans `received.jsonl` (le journal, jamais effacé) et un fichier dans `new/` (la file). Tout ce qui sait lire un fichier peut répondre. Les verbes sont les mêmes que pour [`co feishu`](feishu.md), et `send` ci-dessus reste exactement comme avant :

```bash
co telegram check                  # token, listener, connection, unread count
co telegram listen                 # hold the long poll, write the directory; Ctrl-C stops
co telegram receive                # block for the next message, take it, print one JSON line
echo "on it" | co telegram reply -100123.55   # quotes the message it answers, in its chat
co telegram done -100123.55        # took it, decided not to answer
co telegram consume -- claude -p   # one command per message, stdout is the reply
co telegram ls                     # what is waiting
co telegram chats                  # which conversations exist
co telegram log -f                 # everything, as it arrives
```

```json
{"id":"-100123.55","chat":"-100123","thread":null,"sender":"4242","sender_name":"Ellis Yew",
 "text":"@OpsBot look at the deploy","kind":"text","quoted":null,"mentioned":true,
 "at":"2026-09-02T10:31:07Z"}
```

- **L’ID est `<chat>.<message_id>`.** Telegram numérote les messages par discussion : un simple `55` venu d’un second groupe aurait été écarté comme doublon du premier. `reply` redécoupe l’ID pour produire la citation qu’attend Telegram.
- **`thread`** est le sujet du forum quand le groupe a des sujets, sinon `null`.
- **`mentioned`** vaut true dans une discussion privée et, dans un groupe, quand le message mentionne le nom d’utilisateur du bot avec @, est un `/command@YourBot` ou répond à l’un des messages du bot. Quand le mode confidentialité est activé (le réglage par défaut de BotFather), un groupe ne transmet de toute façon que les commandes, les @mentions et les réponses au bot ; désactivez-le avec `/setprivacy` et ajoutez à nouveau le bot si vous voulez qu’il voie tout.
- **`kind`** vaut `text`, ou le nom que Telegram donne à ce qui est arrivé : `photo`, `voice`, `document`, `sticker`… Le texte est la légende, ou `[photo]` s’il n’y en a pas. Le fichier lui-même n’est pas encore téléchargé.

`receive` et `consume` démarrent un processus d’écoute s’il n’y en a pas. Avec un jeton révoqué ou mal saisi, ce processus est refusé en moins d’une seconde ; les commandes le disent et sortent avec le code 3 au lieu d’attendre des messages qui ne peuvent pas arriver. La position de lecture reste volontairement en mémoire : Telegram garde pendant un jour les mises à jour non confirmées, donc un processus d’écoute arrêté pendant une heure rattrape son retard, et la boîte de réception écarte tout ce qu’elle a déjà journalisé. Un processus arrêté plus d’un jour manque ce qui est arrivé entre-temps : Telegram ne l’a plus.

Deux échecs arrêtent le processus d’écoute avec le code 3 au lieu de réessayer, car aucun redémarrage ne les corrige : le jeton a été révoqué (Telegram répond 401), ou quelqu’un d’autre lit les mises à jour de ce bot (409 : un autre `co telegram listen` avec le même jeton, ou un webhook défini sur le bot). Telegram remet chaque mise à jour à un seul lecteur : deux processus d’écoute verraient donc chacun une moitié aléatoire de la conversation.

`co telegram edit`, `delete` et `react` existent pour que les verbes soient les mêmes chez tous les fournisseurs ; ils vérifient la prise en charge avant d’exiger des identifiants, puis sortent avec le code `1` et `co telegram <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co telegram send`.

## Les mises à jour atteignent le processus d’écoute

Un processus d’écoute garde le code avec lequel il a démarré. Après une mise à jour, il se relance donc sur place dès qu’aucun envoi n’est en cours, et `check` indique les deux versions tant qu’elles diffèrent. Un processus démarré avant le suivi des versions ne peut pas le faire ; remplacez-le avec une seule commande :

```bash
co telegram listen --restart     # stop the running listener, start a background one on the installed code
```

Les détails sont les mêmes pour tous les fournisseurs ; voir [WhatsApp : les mises à jour atteignent le processus d’écoute](whatsapp.md#upgrades-reach-the-listener).

Pour que votre propre agent réponde, ajoutez le canal dans `~/.co/host.yaml`, sous `listen:`, avec la valeur `telegram`, puis lancez `co ai`, exactement comme pour Feishu.
