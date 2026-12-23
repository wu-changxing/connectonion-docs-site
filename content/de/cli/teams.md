---
title: "Microsoft-Teams-CLI: Chats lesen und senden (co teams) | ConnectOnion"
description: "Eine Microsoft-Teams-CLI für Geschäfts-, Schul- und Unikonten. Chats lesen, Teams und Kanäle auflisten und Nachrichten nach einer Vorschau senden."
heading: "Microsoft-Teams-CLI (`co teams`)"
source: "56bb0ec049a3"
anchors: ["setup","terminal-usage","row-numbers-ids-and-safety","for-agents","what-it-does-not-do","when-it-refuses"]
---

Lies deine Einzel-, Gruppen- und Besprechungschats aus Microsoft Teams im Terminal, sende Chatnachrichten als reinen Text nach einer Vorschau und liste die Teams auf, in denen du bist, samt ihren Kanälen. Das läuft über dieselbe Anmeldung mit Geschäfts-, Schul- oder Unikonto aus `co auth microsoft` (#1907). Agenten bekommen denselben Zugriff über `Teams()`.

`check`, `chats`, `ls`, `read`, `teams` und `channels` sind rein lesend. `send` gibt standardmäßig eine Vorschau aus und sendet nichts, bis du `--yes` anhängst.

## Einrichtung

Verbinde ein Microsoft-Konto für **Arbeit, Schule oder Uni** (Entra ID):

```bash
co auth microsoft
co teams check
```

`co teams check` sieht sich das gespeicherte Token an, meldet die Art des Tenants (`work_or_school` oder `personal`) und zeigt, welche der vier delegierten Teams-Scopes erteilt sind (`Chat.Read`, `ChatMessage.Send`, `Team.ReadBasic.All`, `Channel.ReadBasic.All`). Sperrt deine Organisation die volle Zustimmung und hast du dich mit `co auth microsoft --core` angemeldet, zeigt `Chat.Read` ein `✗`, bis dein Tenant die volle Anmeldung erlaubt.

## Im Terminal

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

Jeder Unterbefehl kann mit `--json` strukturiert ausgeben (mit IDs, `Next:` geht nach `stderr`, damit `stdout` gültiges JSON bleibt):

```bash
co teams check --json
co teams chats --limit 20 --json
co teams read 19:abc@thread.v2 --json
co teams send 19:abc@thread.v2 "On my way" --json
co teams teams --json
co teams channels <team-id> --json
```

## Zeilennummern, IDs und Sicherheit

- `chats` (`ls`), `teams` und `channels` nummerieren ihre Zeilen mit `1, 2, …` und blenden lange Graph-IDs aus, solange du nicht `--ids` angibst.
- Zeilennummern werden 15 Minuten unter `~/.co/teams-listings` gespeichert (nur IDs, nie Nachrichtentext oder Themen) und sind an das ausgewählte Microsoft-Konto gebunden. Wechselst du das Konto oder fällt eine neue Liste leer aus, gelten ältere Zeilennummern nicht mehr. Mit `--listing <id>` aus der Zeile `Listing:` legst du dich über mehrere Befehle auf eine bestimmte Liste fest. Oder du gibst direkt die volle Graph-ID eines Chats oder Teams an.
- `chats` fragt `GET /me/chats?$expand=lastMessagePreview&$orderby=lastMessagePreview/createdDateTime desc` ab und setzt `[UNREAD]`, wenn `lastMessagePreview.createdDateTime` neuer ist als `viewpoint.lastMessageReadDateTime` (oder wenn ein Chat mit einer Nachricht noch nie geöffnet wurde).
- `read` ruft `GET /chats/{id}/messages?$top={limit}` ab, entfernt HTML-Tags, löst `@mentions` und Namen von Anhängen in sauberen Text auf und gibt die Nachrichten in zeitlicher Reihenfolge aus (die älteste zuerst).
- `send` braucht `ChatMessage.Send`. Ohne `--yes` gibt es den Zielchat und den Nachrichtentext aus und endet mit Exit-Code `0`, ohne `POST /chats/{id}/messages` aufzurufen. Mit `-` (oder über eine Pipe) liest es den Nachrichtentext von `stdin`.
- Läuft `send --yes` nach dem Absenden der Anfrage in einen Timeout der Verbindung oder eines Gateways, schlägt `co teams` nie vor, es blind noch einmal zu versuchen. Die Nachricht ist vielleicht schon angekommen, deshalb verweist es dich zuerst auf `co teams read`.

## Für Agenten

```python
from connectonion import Agent, Teams

agent = Agent("teams-assistant", tools=[Teams()])
agent.input("Check my unread Teams chats from today and summarize them.")
```

`Teams()` nutzt den Datensatz mit Zugangsdaten, die Token-Erneuerung und die Wiederholungen bei Drosselung von `Outlook`, ohne die Mail-Methoden von `Outlook` anzubieten. Die öffentlichen Methoden sind `check`, `list_chats`, `chat_items`, `read_chat`, `message_items`, `send_message`, `list_teams`, `team_items`, `list_channels` und `channel_items`.

In den Regeln für die Tool-Freigabe gilt `Teams.send_message` (und `co teams send` in `bash`) als Wirkung nach außen, die ein Mensch freigeben muss (`ask`), und als Aktion `as_owner`. Läuft eine Chat-Runde unbeaufsichtigt und nicht im Namen des Besitzers, kann sie keine Nachrichten als du senden.

## Was der Befehl nicht kann

- **Persönliche Microsoft-Konten (`outlook.com`, `hotmail.com`, `live.com`):** Die Chat- und Team-APIs von Microsoft Graph für Teams funktionieren nur in Entra-ID-Tenants für Arbeit, Schule oder Uni. Persönliche Konten tragen den MSA-Tenant für Privatkunden `9188040d-6c67-4c5b-b112-36a304b66dad` (oder ein kompaktes MSA-Ticket). Sie werden sofort abgelehnt, noch vor dem Aufruf von Graph, statt dich in eine Schleife aus Neuanmeldungen zu schicken, die nicht gelingen kann.
- **Nachrichten in Kanälen lesen ohne Zustimmung des Tenant-Admins:** `co teams channels` listet die Kanäle eines Teams über `Channel.ReadBasic.All` auf. Das kannst du allein erlauben. Beiträge und Antworten in Kanälen zu lesen (`GET /teams/{id}/channels/{id}/messages`) braucht `ChannelMessage.Read.All`, und das behält Microsoft der Zustimmung durch Tenant-Admins vor. `co teams` tut deshalb nicht so, als könnte es mit einer normalen Benutzeranmeldung Kanal-Threads lesen.
- **Kein `co teams listen` mit ständiger Abfrage:** Die Nutzungsbedingungen der Microsoft-APIs und die Polling-Regeln von Graph für Teams verbieten, Teams-Ressourcen öfter als **einmal am Tag** auf Änderungen abzufragen. Bei Dauerabfragen drohen Drosselung oder Sperrung des API-Zugangs, und Änderungsbenachrichtigungen von Graph brauchen einen öffentlichen Webhook-Endpunkt. Nimm stattdessen bei Bedarf `co teams chats` und `co teams read`.

## Wenn der Befehl ablehnt

| Meldung | Was du tun kannst |
| --- | --- |
| `Microsoft Teams Graph APIs require a work or school Microsoft account … (tenant 9188040d-6c67-4c5b-b112-36a304b66dad)` | Melde dich über `co auth microsoft` mit einem Geschäfts-, Schul- oder Unikonto einer Organisation an. Persönliche `outlook.com`-Konten werden von den Teams-APIs in Graph nicht unterstützt |
| `Missing Microsoft Chat.Read scope` / `Missing Microsoft ChatMessage.Send scope` | Führ `co auth microsoft` ohne `--core` aus, damit die Teams-Scopes dabei sind |
| `No recent Teams chats list` / `Listing unavailable, expired, or for another account` | Führ `co teams chats` (oder `co teams teams`) aus, um neue Zeilennummern zu bekommen, oder gib die volle Graph-ID an |
| `Microsoft Teams did not confirm whether the message was sent` | Führ `co teams read <chat>` aus, bevor du noch einmal sendest. Die Nachricht steht vielleicht schon im Chat |
