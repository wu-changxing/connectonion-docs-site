---
title: "Telegram-Bot für Claude Code und Codex: senden und antworten | ConnectOnion"
description: "Erstelle mit BotFather einen Telegram-Bot und speichere sein Token. Danach senden Claude Code oder Codex mit co telegram Benachrichtigungen von deinem Computer aus oder beantworten Nachrichten."
heading: "Telegram-Bot für Claude Code und Codex: Benachrichtigungen senden und Nachrichten beantworten"
lead: "Erstelle mit BotFather einen Telegram-Bot und speichere sein Token. Danach senden Claude Code oder Codex mit co telegram Benachrichtigungen von deinem Computer aus oder beantworten Nachrichten."
source: "924d5effb313"
anchors: ["install-connectonion","create-a-bot-and-save-its-token","check-the-bot","find-your-chat-id","send-a-message","let-claude-answer-messages","faq","do-i-need-a-server-or-a-webhook","why-does-the-bot-ignore-messages-in-a-group","what-if-my-computer-is-off","is-it-safe-to-let-claude-answer-everyone","do-i-need-a-telegram-mcp-server","is-there-a-skill-for-telegram","related"]
---

Erstelle in Telegram mit @BotFather einen Bot, trag sein Token als `TELEGRAM_BOT_TOKEN` in `~/.co/keys.env` ein und führ `co telegram check` aus. Danach können Claude Code oder Codex mit `co telegram send` Nachrichten senden. Wenn Claude den Leuten antworten soll, die dem Bot schreiben, führ `co telegram consume -- claude -p` aus. Senden ist stabil. Empfangen und Antworten sind experimentell.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. ConnectOnion installieren

Aufrufe an Telegram gehen mit deinem eigenen Bot direkt an Telegram und verbrauchen deshalb kein OpenOnion-Guthaben.

```bash
pip install connectonion
```

## 2. Einen Bot erstellen und sein Token speichern

Schreib @BotFather, sende `/newbot` und beantworte die Fragen. Trag das Token, das du bekommst, in die env-Datei ein. Behandle es wie ein Passwort.

```bash
# ~/.co/keys.env
TELEGRAM_BOT_TOKEN=123456789:your-token
```

## 3. Den Bot prüfen

Das testet das Token und sendet nichts.

```bash
co telegram check
```

## 4. Deine Chat-ID finden

Ein Bot kann keine Unterhaltung beginnen. Schick ihm zuerst von deinem eigenen Telegram-Konto eine Nachricht und hol sie dann aus der Warteschlange. Das Feld `chat` ist die ID, an die du sendest.

```bash
co telegram receive
# {"id":"4242.7","chat":"4242","sender_name":"Ellis Yew","text":"hello",...}
```

## 5. Eine Nachricht senden

Das ist die erste nützliche Aufgabe für einen Coding-Agenten: Bitte ihn, dir zu schreiben, wenn eine lange Aufgabe fertig ist.

```bash
co telegram send 4242 "The tests passed."
```

## 6. Claude Nachrichten beantworten lassen

`consume` führt für jede Nachricht einen Befehl aus, mit der Nachricht auf der Standardeingabe, und schickt zurück, was der Befehl ausgibt. `--once` verarbeitet eine Nachricht und hört dann auf. Das ist der sicherere erste Test.

```bash
co telegram consume --once claude -p
co telegram consume -- claude -p
```

## Häufige Fragen

### Brauche ich einen Server oder einen Webhook?

Nein. Der Listener fragt von deinem Computer aus bei Telegram nach neuen Nachrichten. Hat der Bot schon einen Webhook oder nutzt ein zweiter Listener dasselbe Token, lehnt Telegram diesen hier ab.

### Warum ignoriert der Bot Nachrichten in einer Gruppe?

Standardmäßig gibt Telegram einem Bot nur Befehle, Erwähnungen und Antworten an ihn weiter. Ändere das mit `/setprivacy` in BotFather und füg den Bot dann neu zur Gruppe hinzu.

### Was passiert, wenn mein Computer aus ist?

Telegram hebt ungelesene Updates einen Tag lang auf. Nach einer kürzeren Pause holt der Listener auf. Alles Ältere ist verloren.

### Ist es sicher, Claude jedem antworten zu lassen?

Jeder, der den Bot findet, kann ihm einen Prompt schicken. Teste mit `--once` und gib dem Befehl keinen Zugriff auf Dateien oder Konten, an die Fremde nicht kommen sollen.

### Brauche ich einen MCP-Server für Telegram?

Nein. `co telegram` ist ein gewöhnlicher Befehl. `co telegram --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Telegram?

Noch nicht. Bitte deinen Agenten, `co telegram --help` zu lesen. Dort ist jede Option erklärt.

## Verwandte Seiten

- [Telegram-CLI](/cli/telegram)
- [Einen KI-Agenten mit WhatsApp verbinden](/guides/ai-agent-whatsapp)
- [Einen KI-Agenten mit Telegram, Discord, Feishu oder SMS verbinden](/guides/ai-agent-chat-apps)

Aktualisiert am 22.12.2026. Befehle mit dem Hilfetext von ConnectOnion 1.9.8 abgeglichen.
