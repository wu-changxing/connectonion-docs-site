---
title: "Claude Code per CLI mit deinen Apps verbinden | ConnectOnion"
description: "Gib Claude Code eine Kommandozeile für Gmail, Slack, Notion, YouTube und mehr. Installiere co, verlinke die Skills und erlaube dann nur die Befehle, denen du vertraust."
heading: "So verbindest du Claude Code mit Gmail, Slack, Notion und anderen Apps"
lead: "Gib Claude Code eine Kommandozeile für Gmail, Slack, Notion, YouTube und mehr. Installiere co, verlinke die Skills und erlaube dann nur die Befehle, denen du vertraust."
source: "709505c05595"
anchors: ["install-co-and-link-its-skills","connect-an-app","ask-in-plain-words","allow-reading-keep-approval-for-sending","run-it-without-a-person","faq","do-i-need-an-mcp-server","can-claude-code-send-email-without-asking-me","does-this-use-my-claude-subscription","does-it-work-in-the-claude-app-or-on-claudeai","related"]
---

Installiere ConnectOnion, führ `co skills link` aus, und Claude Code kann deine Apps über sein normales Bash-Tool nutzen. Einen MCP-Server musst du nicht hinzufügen. Jede App verbindest du einmal, zum Beispiel mit `co auth google`. Claude Code fragt, bevor es einen Befehl ausführt. Für unbeaufsichtigte Läufe erlaubst du mit `--allowedTools` nur genau die Befehle, die du brauchst.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und die Skills verlinken

`co skills link` legt die Skills von ConnectOnion in `~/.claude/skills` ab. Sie sagen Claude Code, welcher `co`-Befehl zu einer Aufgabe passt.

```bash
pip install connectonion
co init
co skills link
```

## 2. Eine App verbinden

Eine Google-Anmeldung gilt für Gmail, Calendar, Drive und YouTube. Die anderen findest du in [allen App-Anleitungen](/guides).

```bash
co auth google
```

## 3. In normaler Sprache fragen

Öffne Claude Code und frag nach einem Ergebnis, nicht nach einem Befehl: „Liste mit co meine ungelesenen Gmail-Nachrichten auf und sag mir, welche eine Antwort brauchen.“ Claude Code zeigt jeden Befehl und wartet auf deine Freigabe.

## 4. Lesen erlauben, Senden weiter freigeben

Trag in `.claude/settings.json` Regeln für Befehle ein, die nur lesen. Bei allem anderen, etwa beim Senden von Mails, wird weiter gefragt.

```json
{
  "permissions": {
    "allow": ["Bash(co gmail inbox *)", "Bash(co gmail read *)", "Bash(co gmail search *)"]
  }
}
```

## 5. Unbeaufsichtigt laufen lassen

Bei `claude -p` ist niemand da, der etwas freigeben könnte. Ein Befehl, der nicht erlaubt ist, wird deshalb abgelehnt. Erlaube den einen, den der Lauf braucht.

```bash
claude -p "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence." --allowedTools "Bash(co youtube *)"
```

![Claude Code im Print-Modus führt co youtube aus und antwortet, dass der Kanal rund 46,9 Millionen Abonnenten hat](/guides-img/claude-code.png)

## Häufige Fragen

### Brauche ich einen MCP-Server?

Nein. Claude Code hat schon eine Shell, und `co` ist ein Programm, das es ausführen kann. Deine vorhandenen MCP-Server können bleiben, siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Kann Claude Code E-Mails senden, ohne mich zu fragen?

Nur wenn du es erlaubst. Eine Regel wie `Bash(co gmail *)` umfasst das Senden genauso wie das Lesen. Liste die Lesebefehle deshalb einzeln auf.

### Läuft das über mein Claude-Abo?

Claude Code nutzt wie gewohnt dein eigenes Claude-Konto. Die meisten `co`-Befehle sprechen direkt mit der App und nutzen kein Modell.

### Funktioniert das in der Claude-App oder auf claude.ai?

Nein. Es braucht einen Agenten, der auf deinem Computer Befehle ausführen kann.

## Verwandte Seiten

- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)
- [Claude Code oder Codex ohne MCP-Server mit Slack verbinden](/guides/claude-code-slack)
- [Codex mit deinen Apps verbinden](/guides/connect-codex-to-apps)

Aktualisiert am 22.12.2026. Die Screenshots stammen aus ConnectOnion 1.9.9a5 auf einem Mac. Die Befehle haben wir mit der Hilfe der stabilen Version 1.9.8 abgeglichen.
