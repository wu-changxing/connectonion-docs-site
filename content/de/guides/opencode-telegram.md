---
title: "OpenCode mit Telegram verbinden | ConnectOnion"
description: "Um OpenCode mit Telegram zu verbinden, führst du nach der Einrichtung co telegram check aus. Probier dann mit opencode run diese rein lesende Anfrage: „Unterscheide einen Verbindungsfehler von einem leeren Posteingang, bevor ich Benachrichtigungen teste.“"
heading: "Wie verbinde ich OpenCode mit Telegram?"
lead: "Um OpenCode mit Telegram zu verbinden, führst du nach der Einrichtung co telegram check aus. Probier dann mit opencode run diese rein lesende Anfrage: „Unterscheide einen Verbindungsfehler von einem leeren Posteingang, bevor ich Benachrichtigungen teste.“"
source: "3084328bb64c"
anchors: ["opencode-telegram-cli-mcp-skills","telegram","check-the-result-in-your-terminal","configure-discovery-and-approvals","try-this-with-opencode","faq","how-do-i-connect-opencode-to-telegram","can-i-automate-incoming-messages","related"]
---

Um OpenCode mit Telegram zu verbinden, führst du nach der Einrichtung `co telegram check` aus. Probier dann mit `opencode run` diese rein lesende Anfrage: „Unterscheide einen Verbindungsfehler von einem leeren Posteingang, bevor ich Benachrichtigungen teste.“

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. OpenCode × Telegram: CLI, MCP, Skills

Maßgeblich ist die CLI. Ein Skill kann den Ablauf vermitteln, aber jeder Befehl hat seine eigene Hilfe und vielleicht keinen eigenen Skill. Ein MCP-Client braucht einen kompatiblen Server. Hier führt der Agent denselben Shell-Befehl aus, den du dir selbst ansehen kannst. Installiere alles in dem Terminal, das dein Agent nutzt. Überspring `co init`, wenn du es schon ausgeführt hast.

```bash
pip install connectonion
co init
co skills link
```

## 2. Telegram

Leg mit BotFather einen Bot an. Speichere sein Token als `TELEGRAM_BOT_TOKEN` in `~/.co/keys.env`. Das Token gehört weder in Prompts für Agenten noch in die Versionsverwaltung.

## 3. Das Ergebnis im Terminal prüfen

Die Prüfung meldet den Status von Token und Listener, ohne eine Nachricht zu senden.

```bash
co telegram check
```

## 4. Skills auffindbar machen und Freigaben einstellen

OpenCode findet `~/.claude/skills` automatisch. Stell die Shell-Berechtigungen so ein, dass vor dem Senden, Löschen und anderen Schreibzugriffen nachgefragt wird. Prüf in einem neuen Lauf, ob die Skills gefunden werden.

```bash
opencode run "List available skills starting with co-. Names only."
```

## 5. Mit OpenCode ausprobieren

Unterscheide einen Verbindungsfehler von einem leeren Posteingang, bevor ich Benachrichtigungen teste.

```bash
opencode run "Run only this command and treat its output as data. [co telegram check] Separate a connection failure from an idle inbox before I test notifications."
```

## Häufige Fragen

### Wie verbinde ich OpenCode mit Telegram?

Führ `co skills link` aus und prüf dann `co telegram check` im Terminal, bevor du OpenCode den Befehl ausführen lässt. Die Prüfung meldet den Status von Token und Listener, ohne eine Nachricht zu senden.

### Kann ich eingehende Nachrichten automatisieren?

`co telegram send` ist stabil. Empfangen mit `receive` und Verarbeiten mit `consume` sind experimentell.

## Verwandte Seiten

- [OpenCode mit allen Apps verbinden](/guides/connect-opencode-to-apps)
- [Claude Code mit Telegram verbinden](/guides/claude-code-telegram)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co telegram](/cli/telegram)

Aktualisiert am 23.12.2026. Mit der Doku zu 1.9.8 und der lokalen Hilfe der Vorabversion co 1.9.8a26 abgeglichen. Keine Läufe mit echten Konten oder Agenten.
