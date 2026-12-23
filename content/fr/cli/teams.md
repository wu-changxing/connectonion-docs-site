---
title: "CLI Microsoft Teams : lire et envoyer des messages (co teams) | ConnectOnion"
description: "Une CLI Microsoft Teams pour les comptes professionnels et scolaires. Lisez vos conversations, listez équipes et canaux, et envoyez un message après un aperçu."
heading: "CLI Microsoft Teams (`co teams`)"
source: "56bb0ec049a3"
anchors: ["setup","terminal-usage","row-numbers-ids-and-safety","for-agents","what-it-does-not-do","when-it-refuses"]
---

Depuis le terminal, lisez vos conversations Microsoft Teams individuelles, de groupe et de réunion, envoyez des messages en texte brut après une étape d’aperçu, et listez les équipes que vous avez rejointes avec leurs canaux. La commande utilise la même connexion professionnelle ou scolaire que `co auth microsoft` (#1907). Les agents ont le même accès avec `Teams()`.

`check`, `chats`, `ls`, `read`, `teams` et `channels` sont en lecture seule. `send` affiche par défaut un aperçu et n’envoie rien tant que vous ne passez pas `--yes`.

## Configuration

Connectez un compte Microsoft **professionnel ou scolaire** (Entra ID) :

```bash
co auth microsoft
co teams check
```

`co teams check` examine le jeton enregistré, indique le type de tenant (`work_or_school` ou `personal`) et montre lesquels des quatre scopes délégués de Teams ont été accordés (`Chat.Read`, `ChatMessage.Send`, `Team.ReadBasic.All`, `Channel.ReadBasic.All`). Si votre organisation bloque l’ensemble complet des consentements et que vous vous êtes connecté avec `co auth microsoft --core`, `Chat.Read` affiche `✗` tant que votre tenant n’autorise pas la connexion complète.

## Utilisation dans le terminal

```bash
co teams                                       # recent chats, numbered 1, 2, ...
co teams chats --unread --since 7d             # unread chats active in the last 7 days
co teams ls --ids                              # alias for chats, with full chat IDs
co teams read 1                                # read chat 1 as plain text, oldest first
co teams send 1 "RC27 is green"                # preview target chat ID and message text
co teams send 1 "RC27 is green" --yes          # actually post the message
co teams teams                                 # joined Teams, numbered 1, 2, ...
co teams channels 1                            # channels in team 1
```

Toutes les sous-commandes acceptent `--json` pour une sortie structurée (ID inclus, `Next:` envoyé sur `stderr` pour que `stdout` reste un JSON valide) :

```bash
co teams check --json
co teams chats --limit 20 --json
co teams read 19:abc@thread.v2 --json
co teams send 19:abc@thread.v2 "On my way" --json
co teams teams --json
co teams channels <team-id> --json
```

## Numéros de ligne, ID et sécurité

- `chats` (`ls`), `teams` et `channels` numérotent leurs lignes `1, 2, …` et masquent les longs ID Graph, sauf avec `--ids`.
- Les numéros de ligne sont enregistrés pendant 15 minutes dans `~/.co/teams-listings` (seulement les ID, jamais le texte des messages ni les sujets) et liés au compte Microsoft sélectionné. Changer de compte ou obtenir une nouvelle liste vide rend caducs les anciens numéros. Passez le `--listing <id>` de la ligne `Listing:` pour garder une liste précise d’une commande à l’autre, ou donnez directement l’ID Graph complet de la conversation ou de l’équipe.
- `chats` demande `GET /me/chats?$expand=lastMessagePreview&$orderby=lastMessagePreview/createdDateTime desc` et affiche `[UNREAD]` chaque fois que `lastMessagePreview.createdDateTime` est plus récent que `viewpoint.lastMessageReadDateTime` (ou quand une conversation contenant un message n’a pas encore été ouverte).
- `read` récupère `GET /chats/{id}/messages?$top={limit}`, retire les balises HTML, transforme les `@mentions` et les noms de pièces jointes en texte brut lisible, et affiche les messages par ordre chronologique (du plus ancien au plus récent).
- `send` exige `ChatMessage.Send`. Sans `--yes`, la commande affiche la conversation cible et le texte du message, et se termine avec le code `0` sans appeler `POST /chats/{id}/messages`. Passez `-` (ou envoyez l’entrée standard par un pipe) pour lire le corps du message sur `stdin`.
- Si `send --yes` rencontre un dépassement de délai du transport ou de la passerelle en amont après l’envoi de la requête, `co teams` ne propose jamais de réessayer à l’aveugle : le message est peut-être déjà arrivé, et la commande vous renvoie donc d’abord à `co teams read`.

## Pour les agents

```python
from connectonion import Agent, Teams

agent = Agent("teams-assistant", tools=[Teams()])
agent.input("Check my unread Teams chats from today and summarize them.")
```

`Teams()` réutilise l’enregistrement d’identifiants d’`Outlook`, son renouvellement de jeton et ses nouvelles tentatives en cas de limitation de débit, sans exposer les méthodes d’e-mail d’`Outlook`. Ses méthodes publiques sont `check`, `list_chats`, `chat_items`, `read_chat`, `message_items`, `send_message`, `list_teams`, `team_items`, `list_channels` et `channel_items`.

Dans la politique d’approbation des outils, `Teams.send_message` (et `co teams send` dans `bash`) est classé comme un effet externe qui exige une approbation humaine (`ask`) et comme une action `as_owner` : un tour de conversation sans surveillance, lancé par quelqu’un d’autre que le propriétaire, ne peut pas publier de messages en votre nom.

## Ce que la commande ne fait pas

- **Comptes Microsoft personnels (`outlook.com`, `hotmail.com`, `live.com`) :** les API de conversations et d’équipes Teams de Microsoft Graph ne fonctionnent qu’avec des tenants Entra ID professionnels ou scolaires. Les comptes personnels portent le tenant MSA grand public `9188040d-6c67-4c5b-b112-36a304b66dad` (ou un ticket MSA compact) et sont refusés immédiatement, avant tout appel à Graph, au lieu de vous entraîner dans une boucle de réauthentification qui ne peut pas aboutir.
- **Lire les messages d’un canal sans le consentement de l’administrateur du tenant :** `co teams channels` liste les canaux d’une équipe avec `Channel.ReadBasic.All`, qu’un utilisateur peut accorder seul. Lire les publications et les réponses d’un canal (`GET /teams/{id}/channels/{id}/messages`) exige `ChannelMessage.Read.All`, que Microsoft réserve au consentement de l’administrateur du tenant ; `co teams` ne prétend donc pas lire les fils d’un canal avec une connexion d’utilisateur ordinaire.
- **Pas de boucle d’interrogation `co teams listen` :** les conditions d’utilisation des API Microsoft et la politique d’interrogation de Teams dans Graph interdisent d’interroger les ressources Teams plus d’**une fois par jour** pour repérer des changements ; des boucles continues risquent d’entraîner une limitation ou une suspension de l’accès à l’API, et les notifications de changement de Graph exigent un point d’accès webhook public. Utilisez plutôt `co teams chats` et `co teams read` à la demande.

## Quand la commande refuse

| Message | Que faire |
| --- | --- |
| `Microsoft Teams Graph APIs require a work or school Microsoft account … (tenant 9188040d-6c67-4c5b-b112-36a304b66dad)` | Connectez-vous avec un compte professionnel ou scolaire de votre organisation avec `co auth microsoft` ; les API Teams de Graph ne prennent pas en charge les comptes personnels `outlook.com` |
| `Missing Microsoft Chat.Read scope` / `Missing Microsoft ChatMessage.Send scope` | Lancez `co auth microsoft` sans `--core`, pour inclure les scopes Teams |
| `No recent Teams chats list` / `Listing unavailable, expired, or for another account` | Lancez `co teams chats` (ou `co teams teams`) pour obtenir de nouveaux numéros de ligne, ou passez l’ID Graph complet |
| `Microsoft Teams did not confirm whether the message was sent` | Lancez `co teams read <chat>` avant de renvoyer : le message est peut-être déjà dans la conversation |
