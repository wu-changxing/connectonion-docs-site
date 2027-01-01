---
title: "ConnectOnion installieren und erste co-Befehle ausführen | ConnectOnion"
description: "Installiere das Python-Paket, führ co init aus und verbinde deinen KI-Agenten mit Gmail, einem Browser oder Chat-Apps. Die Einrichtung prüfst du im Terminal."
heading: "Schnellstart"
lead: "Sieh dir deine Umgebung an, verbinde Outlook und Gmail und nutze dann dieselben co-Befehle für Mail, Browser, Dateien und Chat."
source: "af89a1b5b962"
anchors: ["install","give-your-agent-an-identity","inspect-and-choose-your-environment","send-and-read-email","connect-gmail","connect-outlook","the-aha-moment-work-across-environments","drive-a-browser","chat-apps","use-it-from-claude-code-and-codex","chat-with-your-agent","find-other-commands","next"]
---

Jeder Schritt hier ist ein `co`-Befehl, den du in deinem Terminal ausführst. Zuerst siehst du dir die Umgebung an, die dein Agent nutzt. Dann verbindest du Outlook, Gmail, einen Browser oder einen anderen Dienst und führst dessen Befehl aus. Du schreibst kein Python und brauchst keinen API-Schlüssel. Die gezeigte Ausgabe stammt von der CLI, nur die Adressen sind gekürzt.

## 1. Installieren

```bash
pip install connectonion
```

Python 3.11 oder neuer. Damit wird der Befehl `co` installiert.

## 2. Deinem Agenten eine Identität geben

```bash
co init
```

```text
🚀 Welcome to ConnectOnion!
✨ Setting up global configuration...
  ✓ Generated master keypair
  ✓ Your address: 0xcbef...3318
  ✓ Created ~/.co/keys.env
✓ Saved to ~/.co/keys.env
✓ Authenticated (Balance: $5.00)
✓ Global configuration: ~/.co/keys.env
```

Dieser eine Befehl gibt deinem Agenten drei Dinge:

- ein Schlüsselpaar und eine `0x`-Adresse, überall seine Identität
- ein OpenOnion-Konto mit **$5 Guthaben** für verwaltete Modelle, sodass du zum Start keinen Schlüssel von OpenAI, Anthropic oder Google brauchst
- ein eigenes Postfach unter `0x…@mail.openonion.ai`

Alles zusammen zeigt dir `co status`:

```text
│ Agent Address:
│ 0xcbef…3318
│ Email: 0xcbef…@mail.openonion.ai
│ Balance: $5.0000
```

`co status` listet auch alle Zugangsdaten auf, die es findet (OpenAI, Anthropic, Gemini, Telegram, Discord …), und hält die Werte verborgen.

## 3. Deine Umgebung ansehen und auswählen

```bash
co env                      # values hidden, with their source
co env path                 # the selected settings file
```

Standardmäßig nutzen Befehle die globale `~/.co/keys.env`, auch wenn du in einem Projektordner bist. `co init ./` fügt ConnectOnion ausdrücklich zum aktuellen Projekt hinzu. Die `.env` dieses Projekts wird dadurch für spätere CLI-Befehle **nicht** automatisch ausgewählt. Um diese Datei zu nutzen, setzt du `--env-file` vor jeden Befehl:

```bash
co init ./
co --env-file ./.env env
co --env-file ./.env outlook
```

Die ausgewählte Datei ersetzt die globale. Fehlende Werte werden nicht aus den globalen Einstellungen ergänzt. `co env` schwärzt Werte standardmäßig. Nimm `co env set KEY VALUE` für normale Einstellungen, aber verbinde Google und Microsoft mit `co auth`, damit ihre Token-Einträge zusammenbleiben. Sichtbar gemachte Werte und die Ausgabe von `co env get` gehören nicht in geteilte Logs. → [co env](/cli/env) · [Umgebung auswählen](/cli/environment)

## 4. E-Mails senden und lesen

```bash
co email inbox
```

```text
Inbox: no emails
Send one: co email send <to> "<subject>" "<body>"
```

```bash
co email send you@example.com "Hello" "Sent by my agent."
```

OpenOnion hostet das Postfach, du brauchst also weder einen E-Mail-Anbieter noch DNS-Einträge. → [co email](/cli/email)

## 5. Gmail verbinden

```bash
co auth google
```

```text
Opening Google consent. Credentials will be saved only on this computer.
Google connected. Actual granted scopes saved locally. Next: co status
```

Die Zustimmung läuft über die Google-App von OpenOnion. Du legst also weder ein Google-Cloud-Projekt noch einen Zustimmungsbildschirm an. Die Zugangsdaten kommen verschlüsselt mit einem Einmalschlüssel zurück, den deine CLI erzeugt hat. Danach:

```bash
co gmail inbox                 # recent mail, numbered, with a listing ID
co gmail read 1 --listing <id> # one email's full body
co gmail reply 1 "Thanks, on it." --listing <id>
co gcalendar today             # today's events
co gdrive list                 # recent Drive files
```

→ [co gmail](/cli/gmail) · [co gcalendar](/cli/gcalendar) · [co gdrive](/cli/gdrive)

## 6. Outlook verbinden

```bash
co auth microsoft                  # once, opens Microsoft consent
co outlook                         # recent inbox, numbered with a listing ID
co outlook read 1 --listing <id>   # use the ID printed by your own inbox
co outlook calendar today          # today's calendar
```

Eine Nachricht zu lesen markiert sie nicht als gelesen, außer du hängst `--mark-read` an. Outlook hat außerdem eigene Befehle zum Senden, Antworten und für Kontakte. Für ein separates Projektkonto nimmst du bei der Autorisierung und bei jedem weiteren Befehl dieselbe Auswahl:

```bash
co --env-file ./.env auth microsoft
co --env-file ./.env outlook
```

→ [co outlook](/cli/outlook)

## Der Aha-Moment: über Umgebungen hinweg arbeiten

Wenn du die nötigen Dienste verbunden hast, stell dir vor, du bittest deinen Coding-Agenten: „Lies den Kontext aus meinem Telegram-Bot, sieh in der offiziellen Doku nach, bitte den Agenten eines Teammitglieds, eine erlaubte Prüfung auszuführen, und schick mir dann eine Zusammenfassung per E-Mail.“ Die sichtbaren Befehle wären `co telegram receive`, `co search` und `co fetch`, `co call` und zum Schluss `co email send` mit einem ausdrücklich genannten Empfänger. Für den Suchschritt siehe die [Websuche-CLI für KI-Agenten](/cli/search).

![Die Vorabversion von co search beantwortet in einem geprüften Lauf mit Quellen von GitHub und der Website, was ConnectOnion ist](https://www.connectonion.com/aha-search.gif)

Dieses GIF zeigt **nur eine geprüfte, rein lesende Antwort von `co search ConnectOnion`**, nicht den ganzen Ablauf. Die konfigurierte Suchmaschine kann Guthaben deines Kontos verbrauchen. `co search` gibt es in der **Vorabversion 1.8.9**. `receive` bei Telegram ist experimentell und liest nur Nachrichten an einen Bot, den du kontrollierst. Ein entfernter Agent muss erreichbar sein und den angefragten Befehl erlauben. Um das Codex dieses Agenten zu nutzen, muss Codex dort zusätzlich installiert, angemeldet und erlaubt sein. E-Mails zu senden ist eine eigene, autorisierte Aktion. Für das GIF wurden keine Telegram-Nachricht, kein entfernter Agent und keine E-Mail verwendet.

## 7. Einen Browser steuern

```bash
co browser go_to https://example.com
co browser get_text
co browser "find the pricing page and summarise the plans"
```

`co browser` hält einen echten Browser offen. Eine Anmeldung, die du von Hand abschließt, auch mit 2FA, gilt deshalb für jeden späteren Befehl. `co browser help` listet alle Funktionen auf. → [co browser](/cli/browser-command)

## 8. Chat-Apps

```bash
co whatsapp listen             # scan the QR once; every message becomes a file
co whatsapp receive            # the next message, as one JSON line
co telegram send <chat> "Deploy finished."
```

Feishu, Lark und Discord nutzen dieselben Verben (`listen`, `receive`, `send`, `reply`). Für SMS gibt es `co sms pair`. → [co whatsapp](/cli/whatsapp) · [co telegram](/cli/telegram) · [co discord](/cli/discord) · [co feishu](/cli/feishu) · [co sms](/cli/sms)

## 9. Aus Claude Code und Codex nutzen

```bash
co skills link
```

```text
            Linking 30 bundled skill(s)
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━┓
┃ Skill                          ┃ claude ┃ codex  ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━┩
│ agent-identity                 │ linked │ linked │
│ co-browser                     │ linked │ linked │
│ co-google                      │ linked │ linked │
│ co-inbox                       │ linked │ linked │
│ …                              │        │        │
Next: What is linked now:  co skills list
```

Alles oben ist ein Shell-Befehl. Ein Coding-Agent braucht also nur seine Shell und diese Skills. Sag Claude Code oder Codex „sieh in mein Gmail“, und er kann selbst `co gmail inbox` ausführen. → [co skills](/cli/skills)

## 10. Mit deinem Agenten chatten

```bash
co ai
```

`co ai` startet den KI-Coding-Agenten von ConnectOnion und gibt einen Link zu `chat.openonion.ai` aus. Öffne ihn im Browser oder schick ihn jemandem: Die andere Person muss nichts installieren. `co ai "summarise my unread mail"` führt einen einzelnen Prompt aus und beendet sich. → [co ai](/cli/ai)

## 11. Weitere Befehle finden

```bash
co commands                    # every command and subcommand, one per line
co <command> --help            # the reference for any of them
co doctor                      # if something is off
```

Du findest dort das Gedächtnis (`co wiki`), deine eigenen Server (`co deploy --to`, `co server ssh`), Zeitpläne (`co schedule`), entfernte Agenten (`co call`) und mehr. → [Alle co-Befehle](/cli)

## Wie es weitergeht

- **Ein anderes Modell nutzen.** Speichere deinen eigenen Schlüssel von OpenAI, Anthropic oder Google mit `co env set` in `~/.co/keys.env`. Die verwalteten `co/`-Modelle funktionieren weiter.
- **Deinen eigenen Agenten in Python bauen.** Dieselben Fähigkeiten gibt es als Python-Tools: `co create my-agent`, danach liest du beim [Python SDK](/agent) weiter.
