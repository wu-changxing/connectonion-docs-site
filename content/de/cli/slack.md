---
title: "Slack-CLI: lesen, suchen und antworten (co slack) | ConnectOnion"
description: "Eine experimentelle Slack-CLI, mit der du über eine eigene App Kanalverläufe liest, Nachrichten durchsuchst und in Threads antwortest. Ohne öffentliche URL."
heading: "Slack-CLI (`co slack`)"
source: "d7d68ccdec9c"
anchors: ["setup","by-hand","what-lands","what-a-message-looks-like","sending","reading-the-workspace","when-the-connection-drops","upgrades-reach-the-listener"]
---

> **Experimentell.** `co slack` wurde gegen Fakes getestet, noch nicht mit einem echten Workspace. Edit, delete und react sind nicht umgesetzt und sagen das auch. Es ist in 1.8.9 enthalten, damit man listen und reply im eigenen Workspace ausprobieren kann. Sag uns, was nicht klappt. Die lesenden Verben (`channels`, `history`, `thread`, `search`) und `co auth slack` sind noch neuer und in einem echten Workspace genauso ungetestet.

Mach aus einer Slack-App, die dir gehört, ein Verzeichnis voller Dateien. Jede Nachricht, die dein Bot sehen kann, wird zu einer Zeile in einem Log und einer Datei in einer Warteschlange. Antworten kann alles, was eine Datei lesen kann. Es sind dieselben Verben wie bei [`co discord`](discord.md), nur für eine andere Plattform.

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

Der Listener nutzt den **Socket Mode** von Slack: Er verbindet sich über einen WebSocket nach außen mit Slack. Es gibt also keine öffentliche URL, keinen offenen Port und keine Zugangsdaten von OpenOnion.

## Einrichtung

```bash
co auth slack
```

Der Befehl gibt einen Link aus, der die App aus einem fertig ausgefüllten Manifest erstellt: Socket Mode an, Ereignisse abonniert, der Messages Tab an und alle Scopes, die der Posteingang und die lesenden Verben brauchen. Danach sind es ein paar Klicks und dreimal Einfügen:

1. Öffne den Link. Slack zeigt **Create from a manifest** mit dem Manifest schon darin (in einem echten Workspace geprüft). Wähl deinen Workspace, klick auf **Next** und dann auf **Create**. Die beiden Warnungen von Slack, "This manifest was created by a 3rd party" und "Socket Mode … requires additional setup", sind zu erwarten. Schritt 3 ist diese Einrichtung. (Öffnet sich das Formular leer, wähl **From a manifest** → JSON und füg das ausgegebene Manifest ein.)
2. **Install App** → **Install to Workspace** → **Allow**. Kopiere das **Bot User OAuth Token** (`xoxb-…`) und für `co slack search` das **User OAuth Token** (`xoxp-…`).
3. **Basic Information** → **App-Level Tokens** → **Generate Token and Scopes**, füg `connections:write` hinzu und kopiere das Token `xapp-…`. Dieses kann ein Manifest nicht erstellen.

Jedes Token wird mit verdeckter Eingabe abgefragt, nie als Argument (es stünde sonst im Verlauf deiner Shell). Ohne Terminal übergibst du sie per Pipe, in beliebiger Reihenfolge. Die Präfixe unterscheiden sie:

```bash
printf '%s\n' "$BOT" "$APP" "$USER" | co auth slack
```

Jedes Token wird bei Slack geprüft, bevor etwas geschrieben wird: `auth.test` für Bot- und User-Token, `apps.connections.open` für das Token auf App-Ebene. Lehnt Slack eines ab, ist der Exit-Code 1, und nichts wird gespeichert. Fehlen einem Token Scopes (gelesen aus dem Slack-Header `x-oauth-scopes`), werden sie mit dem Schritt aufgelistet, der sie ergänzt, und die funktionierenden Tokens trotzdem gespeichert. Sie landen in der ausgewählten env-Datei (`~/.co/keys.env`, außer `co --env-file` sagt etwas anderes):

```dotenv
SLACK_BOT_TOKEN=xoxb-...     # reads channels, posts replies
SLACK_APP_TOKEN=xapp-...     # opens the Socket Mode connection
SLACK_USER_TOKEN=xoxp-...    # optional: co slack search runs as you
```

Drückst du bei einer Abfrage Enter, bleibt das schon gesetzte Token erhalten. Führst du den Befehl später noch einmal aus, um das User-Token zu ergänzen, ändert sich sonst nichts.

Lade den Bot dann in jeden Kanal ein, den er hören oder lesen soll: `/invite @YourBot` in diesem Kanal. `co slack check` testet beide Tokens und nennt jeden lesenden Scope, der dem Bot-Token fehlt.

Die Tokens liest nur der lokale Prozess. Sie werden nie an OpenOnion gesendet, nie in den Posteingang geschrieben und tauchen in keiner Fehlermeldung auf. `co status` und `co keys` zeigen, ob sie gefunden wurden, und verbergen ihre Werte.

### Von Hand

Das Manifest ergibt dieselbe App, die du von Hand bauen würdest:

| Wo in den App-Einstellungen | Was |
| --- | --- |
| Socket Mode | an, mit einem Token auf App-Ebene, das `connections:write` hat |
| OAuth & Permissions → Bot Token Scopes | `chat:write`, `app_mentions:read`, `im:history`, `channels:history` und für die lesenden Verben `channels:read`, `groups:read`, `im:read`, `groups:history`, `users:read` |
| OAuth & Permissions → User Token Scopes | `search:read` (nur für `co slack search`) |
| Event Subscriptions → Bot-Ereignisse | `message.im`, `app_mention` und auf Wunsch `message.channels` |
| App Home | Messages Tab an, mit Häkchen bei "Allow users to send … messages" |

Immer wenn du Scopes änderst, fordert Slack dich auf, die App neu zu installieren. Tu das, sonst steckt der neue Scope nicht im Token.

## Was ankommt

- **Eine Direktnachricht an den Bot**: immer, mit `mentioned: true`.
- **Eine Kanalnachricht, die den Bot mit @ erwähnt**: immer, mit `mentioned: true`.
- **Eine Nachricht in einem Thread, den der Bot begonnen oder in dem er geantwortet hat**: wenn `message.channels` abonniert ist, mit `mentioned: true`. So geht eine Unterhaltung weiter, ohne dass jede Nachricht eine @-Erwähnung braucht.
- **Jede andere Kanalnachricht**, die der Bot sehen kann (mit `message.channels`): geschrieben mit `mentioned: false`, wie bei Discord. `log` und `chats` zeigen also weiterhin, was im Raum los ist. `co ai` und `consume` beantworten nur, was an den Bot gerichtet ist.
- **Nie**: Nachrichten von Bots (auch von diesem), Bearbeitungen, Löschungen, Beitritte und andere Systemtypen.

Sind `message.channels` und `app_mention` beide an, sendet Slack eine @-Erwähnung zweimal, einmal pro Ereignis. Beide haben dieselbe ID, der Posteingang behält also eine.

## So sieht eine Nachricht aus

```json
{"id":"C0123456789:1727500000.123456","chat":"C0123456789","thread":"1727499000.000100",
 "sender":"U0123456789","sender_name":"","text":"<@U0BOT00000> check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2024-09-28T05:06:40Z"}
```

- **`id`** ist `<channel>:<ts>`. Der `ts` von Slack ist nur innerhalb eines Kanals eindeutig, deshalb gehört der Kanal zur ID.
- **`chat`** ist die Kanal-ID: `D…` für eine Direktnachricht, `C…` für einen Kanal, `G…` für einen privaten.
- **`thread`** ist der `ts` der ersten Nachricht, wenn die Nachricht in einem Thread steht, sonst `null`.
- **`sender_name`** ist nur gefüllt, wenn Slack im Ereignis ein Profil mitschickt. Namen nachzuschlagen bräuchte einen weiteren Scope, deshalb geschieht es nicht.
- **`kind`** ist `text` oder `image` / `audio` / `video` / `document` für eine ohne Text geteilte Datei. Der Text ist dann `[image]` und so weiter. Die Datei wird nicht heruntergeladen (dafür wäre `files:read` nötig).

## Senden

`co slack reply <id>` antwortet **im Thread** der Nachricht: in dem Thread, aus dem sie kam, oder in einem neuen darunter, wenn sie keine Antwort war. Das empfiehlt Slack selbst (auf den Anfang des Threads antworten, nie auf eine Antwort). `co slack send <channel> "text"` postet direkt in den Kanal, nicht in einen Thread. Mit `--reply-to <id>` postest du stattdessen in den Thread dieser Nachricht.

Der Text geht an Slack, wie du ihn tippst: Slack liest sein eigenes *mrkdwn* (`*bold*`, `<https://x|link>`, `<@U123>`, um jemanden zu erwähnen), nicht Markdown.

Slack empfiehlt, eine Nachricht unter 4.000 Zeichen zu halten, und kürzt eine über 40.000, statt sie abzulehnen. `co slack` lehnt alles über 40.000 ab, bevor etwas gesendet wird, denn eine still abgeschnittene Antwort ist schlimmer als ein Fehler. Darunter zeigt Slack eine lange Nachricht mit „Mehr anzeigen“. Ein Ratenlimit (HTTP 429) wird so lange abgewartet, wie `Retry-After` von Slack vorgibt (höchstens 30 Sekunden), und dann wiederholt. Ein zweites wird gemeldet.

Slack hat für Beiträge keinen Idempotenzschlüssel (die Nonce von Discord hat dort keine Entsprechung). Läuft eine Antwort in ein Timeout, nachdem Slack sie angenommen hat, postet eine Wiederholung sie ein zweites Mal. Sieh zuerst in den Thread.

`co slack edit`, `delete` und `react` gibt es, damit die Verben zu allen anderen Providern passen. Sie prüfen die Unterstützung, bevor sie Zugangsdaten verlangen, und enden mit Exit-Code `1` und `co slack <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co slack send`.

## Den Workspace lesen

Im Posteingang steht nur, was ankam, während ein Listener lief, und nur, was an den Bot gerichtet war oder dort stand, wo er zuhört. `channels`, `history`, `thread` und `search` fragen Slack direkt über seine Web-API. So kann ein Agent beantworten, was #ops heute zum Deployment gesagt hat, ohne dabei gewesen zu sein.

```bash
co slack channels                        # id, #name or @person, kind, member count
co slack history ops -n 50               # latest 50, oldest first
co slack thread C0123456789:1727500000.123456
co slack search "deploy failed" --in ops --from alice -n 10
```

Jede Nachricht erscheint mit Ortszeit, Verfasser, ID und Zahl der Antworten, darunter eingerückt der Text:

```text
2024-09-28 15:10  Alice  C0123456789:1727500200.000200  (2 replies)
  @Bob deploy failed on staging
```

`--json` gibt dasselbe als ein Objekt pro Zeile aus, mit den Feldnamen des Posteingangs:

```json
{"id":"C0123456789:1727500200.000200","chat":"C0123456789","thread":null,"at":"2024-09-28T05:10:00Z",
 "sender":"U0ALICE001","sender_name":"Alice","text":"@Bob deploy failed on staging","replies":2}
```

- **Namen statt IDs.** Verfasser und Erwähnungen wie `<@U…>` erscheinen mit Anzeigenamen, die pro Lauf und Person einmal mit dem Bot-Token nachgeschlagen werden (`users.info`, deshalb gehört `users:read` zu den Bot-Scopes). Die Suche löst Namen genauso auf und braucht deshalb neben dem User-Token auch das Bot-Token.
- **Als Secret gespeicherte Tokens zählen.** Jedes Token wird so gelesen, wie `co env get` es liest: aus dem Prozess, der env-Datei und dann aus dem Speicher, in den `co env set NAME value --secret` schreibt.
- **Der nächste Schritt steht am Ende.** Jedes lesende Verb endet mit einer Zeile `Next:`, die eine echte ID aus der Ausgabe nennt (einen Thread zum Öffnen oder das `send --reply-to`, um darin zu antworten). Mit `--json` geht diese Zeile nach stderr, damit stdout ein JSON-Objekt pro Zeile bleibt.
- **Kanäle mit Namen.** `history` und `thread` nehmen eine ID oder einen Namen: `ops`, oder `'#ops'` in Anführungszeichen, weil ein `#` ohne sie in bash einen Kommentar beginnt.
- **Auf Gelesenes antworten.** Die IDs sind die des Posteingangs, `<channel>:<ts>`. `co slack send <channel> "text" --reply-to <id>` antwortet im Thread dieser Nachricht. `co slack reply` ist für Nachrichten, die der Posteingang empfangen hat, denn es markiert sie dort als beantwortet.
- **Threads.** Gibst du `thread` die ID einer Antwort, liest es den ganzen Thread ab der ersten Nachricht. `history` zeigt die erste Nachricht eines Threads mit der Zahl der Antworten. Die Antworten selbst stehen in `thread`.
- **Die Suche läuft in deinem Namen.** `search.messages` von Slack lehnt Bot-Tokens ab. Deshalb nutzt `search` für diesen einen Aufruf `SLACK_USER_TOKEN` (`xoxp-`, Scope `search:read`) und sieht, was du sehen kannst, nicht nur die Kanäle des Bots. Ohne dieses Token ist der Exit-Code 1, und du erfährst, wie du es ergänzt. `--in` und `--from` werden zu `in:#ops` und `from:@alice` von Slack. Andere Filter (`before:`, `has:link`) kannst du in den Text schreiben.

Der [Skill co-slack](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-slack/SKILL.md) führt einen Agenten durch die zwei häufigsten Bitten: „Was hat #ops heute gesagt?“ und „Such die Nachricht zu X und antworte in ihrem Thread“.

Alles hier liest nur. Lehnt Slack etwas ab, sagt der Fehler, warum und was du als Nächstes ausführst, und der Exit-Code ist 1:

| Slack meldet | Bedeutung | Nächster Schritt |
| --- | --- | --- |
| `missing_scope` | dem Token fehlt der Scope, den Slack nennt | unter OAuth & Permissions ergänzen, Reinstall to Workspace, `co slack check` |
| `not_in_channel` | der Bot wurde nie eingeladen | `/invite @YourBot` in diesem Kanal |
| `channel_not_found` | für dieses Token gibt es den Kanal nicht | `co slack channels` |
| `invalid_auth`, `token_revoked` | das Token funktioniert nicht mehr | `co auth slack` |

Ein Ratenlimit (HTTP 429) wird so lange abgewartet, wie `Retry-After` von Slack vorgibt, höchstens 30 Sekunden. Ein zweites wird gemeldet.

## Wenn die Verbindung abbricht

Jedes Ereignis von Slack wird über seine Envelope-ID bestätigt, **nachdem** es in den Posteingang geschrieben wurde. Schlägt das Schreiben fehl (volle Festplatte), erfährt Slack nichts und sendet das Ereignis noch einmal. Eine Nachricht, die der Posteingang schon hat, wird als Duplikat protokolliert und nicht zweimal eingereiht.

Slack erneuert eine Socket-Mode-Verbindung alle paar Stunden: Es sendet eine Nachricht `disconnect`, und der Listener holt sich eine neue URL und verbindet sich wieder. Bei einem Netzausfall passiert dasselbe, mit wachsenden Pausen bis zu 30 Sekunden. Über einen vollständigen Neustart des Listeners hinweg wird nichts nachgespielt, außer was Slack selbst wiederholt.

Manche Fehler behebt keine neue Verbindung. Sie beenden `listen` mit Exit-Code 3 und sagen, was zu tun ist: ein Token, das Slack ablehnt (`invalid_auth`, `token_revoked`), ein `xoxb-`-Token an der Stelle des `xapp-`-Tokens (`not_allowed_token_type`) und ein in den App-Einstellungen abgeschalteter Socket Mode (`link_disabled`).

## Upgrades erreichen den Listener

Ein laufender Listener behält den Code, mit dem er gestartet ist. Nach einem Upgrade startet er sich deshalb an Ort und Stelle neu, sobald gerade nichts gesendet wird, und `check` nennt beide Versionen, solange sie sich unterscheiden. Ein Listener aus der Zeit vor der Versionserfassung kann das nicht. Ihn ersetzt du mit einem Befehl:

```bash
co slack listen --restart     # stop the running listener, start a background one on the installed code
```

Die Einzelheiten sind bei jedem Provider gleich, siehe [WhatsApp: Upgrades erreichen den Listener](whatsapp.md#upgrades-reach-the-listener).

Soll dein eigener Agent antworten, trägst du den Kanal in `~/.co/host.yaml` unter `listen:` als `slack` ein und führst `co ai` aus, genau wie bei Feishu.
