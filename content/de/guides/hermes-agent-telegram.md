---
title: "Hermes Agent mit Telegram verbinden | ConnectOnion"
description: "Um Hermes Agent mit Telegram zu verbinden, führst du nach der Einrichtung co telegram check aus. Probier dann mit hermes chat --oneshot -q diese rein lesende Anfrage: „Fass den Zustand des Listeners zusammen, ohne Updates zu verbrauchen.“"
heading: "Wie verbinde ich Hermes Agent mit Telegram?"
lead: "Um Hermes Agent mit Telegram zu verbinden, führst du nach der Einrichtung co telegram check aus. Probier dann mit hermes chat --oneshot -q diese rein lesende Anfrage: „Fass den Zustand des Listeners zusammen, ohne Updates zu verbrauchen.“"
source: "97e89d835026"
anchors: ["hermes-agent-telegram-cli-mcp-skills","telegram","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-telegram","can-i-automate-incoming-messages","related"]
---

Um Hermes Agent mit Telegram zu verbinden, führst du nach der Einrichtung `co telegram check` aus. Probier dann mit `hermes chat --oneshot -q` diese rein lesende Anfrage: „Fass den Zustand des Listeners zusammen, ohne Updates zu verbrauchen.“

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Hermes Agent × Telegram: CLI, MCP, Skills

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

Hermes sucht in `~/.hermes/skills`. Trag `~/.claude/skills` bei `skills.external_dirs` in `~/.hermes/config.yaml` ein und lass vorhandene Einträge stehen.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 5. Prüfen, ob die Regel greift und nachfragt

Achte auf Skills, die mit co- beginnen. Sieh dir das Ergebnis des einmaligen Laufs an, bevor du etwas planst. Gib für Cron den genauen, rein lesenden Befehl an und lass den Job bei Fehlern anhalten. Erlaub in einem geplanten Prompt nie Antworten oder Änderungen.

```bash
hermes skills list | grep co-
```

## 6. Mit Hermes Agent ausprobieren

Fass den Zustand des Listeners zusammen, ohne Updates zu verbrauchen.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co telegram check] Summarize the listener state without consuming any updates."
```

## Häufige Fragen

### Wie verbinde ich Hermes Agent mit Telegram?

Führ `co skills link` aus und prüf dann `co telegram check` im Terminal, bevor du Hermes Agent den Befehl ausführen lässt. Die Prüfung meldet den Status von Token und Listener, ohne eine Nachricht zu senden.

### Kann ich eingehende Nachrichten automatisieren?

`co telegram send` ist stabil. Empfangen mit `receive` und Verarbeiten mit `consume` sind experimentell.

## Verwandte Seiten

- [Hermes Agent mit allen Apps verbinden](/guides/connect-hermes-agent-to-apps)
- [Claude Code mit Telegram verbinden](/guides/claude-code-telegram)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co telegram](/cli/telegram)

Aktualisiert am 23.12.2026. Mit der Doku zu 1.9.8 und der lokalen Hilfe der Vorabversion co 1.9.8a26 abgeglichen. Keine Läufe mit echten Konten oder Agenten.
