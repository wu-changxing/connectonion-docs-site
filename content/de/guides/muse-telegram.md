---
title: "Wie teste ich einen Telegram-Bot für Muse? | ConnectOnion"
description: "In Metas öffentlichen Muse-Unterlagen fanden wir keine integrierte Telegram-Anbindung. Probiere den experimentellen Empfang mit einem eigenen Bot aus."
heading: "Wie teste ich einen Telegram-Bot für Muse?"
lead: "In Metas öffentlichen Muse-Unterlagen fanden wir keine integrierte Telegram-Anbindung. Probiere den experimentellen Empfang mit einem eigenen Bot aus."
source: "d5fb206eec37"
anchors: ["install-connectonion","prepare-a-test-bot","check-a-direct-message","do-i-need-mcp-or-a-muse-skill","faq","will-muse-reply-automatically","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Bot vorbereiten

Erstelle ihn über BotFather und speichere TELEGRAM_BOT_TOKEN laut CLI-Anleitung lokal. Der Token gehört in keinen Chat.

```bash
co telegram check
co telegram listen
```

## 3. Testnachricht schicken

Lass den Empfang laufen und schreibe dem Bot direkt. Prüfe in einem zweiten Terminal den Text und die Absender-ID.

```bash
co telegram ls
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Antwortet Muse automatisch?

Die Abfrage verschickt nichts. Der Bot kann deine privaten Unterhaltungen nicht durchsuchen.

## Weitere Anleitungen

- [Telegram CLI](/cli/telegram)
- [Muse × Feishu/Lark](/guides/muse-feishu)
