---
title: "Telegram-CLI: Nachrichten senden und beantworten (co telegram) | ConnectOnion"
description: "Eine Telegram-CLI für einen Bot, der dir gehört. Sende Nachrichten aus einem Skript oder lass Claude Code oder Codex sie empfangen und beantworten. Ohne Webhook."
heading: "Telegram-CLI (`co telegram`)"
source: "d0be9b5c17ea"
anchors: ["setup","send-from-the-terminal","use-it-as-an-agent-tool","listen-the-bot-as-a-directory-of-files","upgrades-reach-the-listener"]
---

> **`send` ist stabil. `listen`, `receive`, `reply`, `done` und `consume` sind experimentell** und wurden gegen Fakes getestet, noch nicht mit einem echten Bot. Edit, delete und react sind nicht umgesetzt und sagen das auch.

Sende mit einem Bot, der dir gehört, eine Telegram-Nachricht als Klartext aus dem Terminal oder aus einem Agenten, und empfange, was Leute ihm schicken, als Verzeichnis voller Dateien. Der Aufruf geht direkt an Telegram. Er verbraucht kein OpenOnion-Guthaben und braucht keine Zugangsdaten von OpenOnion.

## Einrichtung

1. Schreib in Telegram an [@BotFather](https://t.me/BotFather) und erstelle einen Bot.
2. Leg das Bot-Token in deine globale Datei für Zugangsdaten:

   ```dotenv
   # ~/.co/keys.env
   TELEGRAM_BOT_TOKEN=123456789:your-token
   ```
3. Beginne einen Chat mit dem Bot, füg ihn der Zielgruppe hinzu oder mach ihn zum Administrator des Zielkanals. Telegram lehnt eine Nachricht ab, wenn der Bot dort nicht schreiben darf.

Das Token ist geheim. `co status` und `co keys` zeigen, ob es gefunden wurde, verbergen seinen Wert aber standardmäßig. Nimm ihre ausdrückliche Option `--reveal` nur in einem privaten Terminal, wenn du den vollständigen Wert wirklich brauchst.

## Aus dem Terminal senden

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram send @my_channel "Version 1.7 is ready for review"
```

Das erste Argument ist eine numerische Chat-ID oder ein Kanalname. IDs von Gruppen und Kanälen beginnen mit `-` (`-100123`) und gelten als IDs, nicht als Optionen. Der Befehl endet mit Exit-Code 3, wenn kein Token gesetzt ist, und mit 1, dem Grund von Telegram und `Next: co telegram check`, wenn Telegram ablehnt. Skripte erkennen so, ob die Nachricht angenommen wurde.

## Als Tool für Agenten nutzen

```python
from connectonion import Agent, send_telegram

agent = Agent("operator", tools=[send_telegram])
agent.input("Tell @my_channel that the deployment needs review")
```

Oder ruf es direkt auf:

```python
from connectonion import send_telegram

result = send_telegram("@my_channel", "Deployment complete")
if not result["success"]:
    print(result["error"])
```

Nachrichten gehen als Klartext raus. Ein Modus für HTML oder Markdown ist nicht eingeschaltet.

## Zuhören: der Bot als Verzeichnis voller Dateien

Derselbe Bot kann auch empfangen. `co telegram listen` fragt mit demselben Token per Long Polling `getUpdates` von Telegram ab und schreibt jede Nachricht nach `~/.co/inbox/telegram/`: eine Zeile in `received.jsonl` (das Log, das nie gelöscht wird) und eine Datei in `new/` (die Warteschlange). Antworten kann alles, was eine Datei lesen kann. Die Verben sind dieselben wie bei [`co feishu`](feishu.md), und `send` von oben bleibt genau, wie es war:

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

- **Die ID ist `<chat>.<message_id>`.** Telegram nummeriert Nachrichten pro Chat. Eine bloße `55` aus einer zweiten Gruppe wäre sonst als Duplikat der ersten verworfen worden. `reply` zerlegt die ID wieder in das Zitat, das Telegram verlangt.
- **`thread`** ist das Forumsthema, wenn die Gruppe Themen hat, sonst `null`.
- **`mentioned`** ist in einem privaten Chat true, und in einer Gruppe, wenn die Nachricht den Benutzernamen des Bots mit @ erwähnt, ein `/command@YourBot` ist oder auf eine Nachricht des Bots antwortet. Bei eingeschaltetem Datenschutzmodus (Standard bei BotFather) liefert eine Gruppe dem Bot ohnehin nur Befehle, @-Erwähnungen und Antworten an ihn. Soll er alles sehen, schalte den Modus mit `/setprivacy` aus und füg den Bot neu hinzu.
- **`kind`** ist `text` oder die Bezeichnung von Telegram für das, was ankam: `photo`, `voice`, `document`, `sticker`… Der Text ist die Bildunterschrift oder `[photo]`, wenn es keine gibt. Die Datei selbst wird noch nicht heruntergeladen.

`receive` und `consume` starten einen Listener, wenn keiner läuft. Bei einem widerrufenen oder vertippten Token wird dieser Listener innerhalb einer Sekunde abgelehnt. Beide sagen das dann und enden mit Exit-Code 3, statt auf Nachrichten zu warten, die nicht ankommen können. Der Offset der Abfrage liegt absichtlich nur im Arbeitsspeicher: Telegram hebt unbestätigte Updates einen Tag lang auf. Ein Listener, der eine Stunde aus war, holt also auf, und der Posteingang verwirft, was er schon protokolliert hat. War ein Listener länger als einen Tag aus, fehlt ihm, was dazwischen ankam. Telegram hat es dann nicht mehr.

Zwei Fehler beenden den Listener mit Exit-Code 3, statt es weiter zu versuchen, weil kein Neustart sie behebt: Das Token wurde widerrufen (Telegram antwortet mit 401), oder jemand anderes liest die Updates dieses Bots (409: ein weiteres `co telegram listen` mit demselben Token oder ein Webhook am Bot). Telegram gibt jedes Update nur an einen Leser. Zwei Listener sähen also je eine zufällige Hälfte der Unterhaltung.

`co telegram edit`, `delete` und `react` gibt es, damit die Verben zu allen anderen Providern passen. Sie prüfen die Unterstützung, bevor sie Zugangsdaten verlangen, und enden mit Exit-Code `1` und `co telegram <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co telegram send`.

## Upgrades erreichen den Listener

Ein laufender Listener behält den Code, mit dem er gestartet ist. Nach einem Upgrade startet er sich deshalb an Ort und Stelle neu, sobald gerade nichts gesendet wird, und `check` nennt beide Versionen, solange sie sich unterscheiden. Ein Listener aus der Zeit vor der Versionserfassung kann das nicht. Ihn ersetzt du mit einem Befehl:

```bash
co telegram listen --restart     # stop the running listener, start a background one on the installed code
```

Die Einzelheiten sind bei jedem Provider gleich, siehe [WhatsApp: Upgrades erreichen den Listener](whatsapp.md#upgrades-reach-the-listener).

Soll dein eigener Agent antworten, trägst du den Kanal in `~/.co/host.yaml` unter `listen:` als `telegram` ein und führst `co ai` aus, genau wie bei Feishu.
