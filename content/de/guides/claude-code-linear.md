---
title: "Claude Code oder Codex ohne MCP-Server mit Linear verbinden | ConnectOnion"
description: "Gib Claude Code oder Codex mit einem API-Schlüssel Zugriff auf deine Linear-Issues. Im Terminal auflisten, suchen, anlegen, ändern und kommentieren, vor jeder Änderung mit Vorschau."
heading: "Claude Code oder Codex ohne MCP-Server mit Linear verbinden"
lead: "Gib Claude Code oder Codex mit einem API-Schlüssel Zugriff auf deine Linear-Issues. Im Terminal auflisten, suchen, anlegen, ändern und kommentieren, vor jeder Änderung mit Vorschau."
source: "ab407cd54627"
anchors: ["install-co","save-a-linear-api-key","read-your-issues","preview-an-issue-then-create-it","ask-your-agent","faq","how-is-this-different-from-linear39s-mcp-server","can-it-act-as-a-bot-user","will-teammates-be-notified","can-it-close-an-issue","is-there-a-skill-for-linear","related"]
---

Erstelle in Linear einen persönlichen API-Schlüssel und speichere ihn mit `co env set LINEAR_API_KEY`. Danach können Claude Code oder Codex mit `co linear` deine Issues auflisten, eines samt Kommentaren lesen, suchen, anlegen, ändern und kommentieren. Anlegen, Ändern und Kommentieren zeigen nur eine Vorschau, bis der Befehl `--yes` enthält. Alles, was so passiert, erscheint in Linear unter deinem Namen.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren

Einen MCP-Server musst du nicht hinzufügen.

```bash
pip install connectonion
co init
co skills link
```

## 2. Einen Linear-API-Schlüssel speichern

Öffne in Linear Settings, dann Security & access, dann Personal API keys. `--secret` speichert den Schlüssel verschlüsselt.

```bash
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 3. Deine Issues lesen

Issues haben die Namen, die du schon kennst, etwa `ENG-123`. Erledigte Issues werden weggelassen, außer du fragst nach diesem Status.

```bash
co linear issues --mine
co linear issue ENG-123
co linear search "login redirect"
```

## 4. Ein Issue als Vorschau ansehen, dann anlegen

Namen von Teams, Labels und Personen werden zuerst geprüft. Ein falscher Name stoppt den Befehl, und du bekommst die gültigen Namen aufgelistet.

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority high
co linear create "Login redirect loops" --team ENG --label bug --priority high --yes
```

![co linear --help sagt, dass Lesebefehle nur lesen und dass create, update und comment ohne --yes nur eine Vorschau zeigen](/guides-img/linear.png)

## 5. Deinen Agenten fragen

Probier in einem Code-Ordner: „Lies ENG-123, finde die Ursache in diesem Repository und zeig mir den Kommentar, den du posten würdest.“ Sieh dir die Vorschau an und sag dem Agenten dann, dass er posten soll.

## Häufige Fragen

### Was ist der Unterschied zum MCP-Server von Linear?

Ein MCP-Server wird in jedem Client einzeln eingerichtet. `co linear` ist ein Befehl, den Claude Code, Codex, ein Skript oder ein geplanter Job gleichermaßen ausführen können. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Kann der Agent als Bot-Nutzer auftreten?

Er handelt als die Person, die den Schlüssel erstellt hat. Für einen eigenen Namen erstellst du den Schlüssel mit einem separaten Linear-Mitglied.

### Werden Teammitglieder benachrichtigt?

Ja. Linear informiert die Abonnenten eines Issues über Kommentare und Änderungen, genau wie bei Änderungen in der App.

### Kann er ein Issue schließen?

Ja: `co linear update ENG-123 --state Done --yes`. Die Statusnamen unterscheiden sich je nach Team. `co linear states --team ENG` listet sie auf.

### Gibt es einen Skill für Linear?

Ja, `co-linear`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co linear` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Linear-CLI](/cli/linear)
- [Aus Meeting-Notizen Linear-Issues machen](/guides/meeting-notes-to-linear-issues)
- [Claude Code oder Codex mit Jira verbinden](/guides/claude-code-jira)

Aktualisiert am 23.12.2026. Die Verbindungsprüfung haben wir mit ConnectOnion 1.9.9a5 ausgeführt. Die anderen Befehle haben wir mit dem Hilfetext von 1.9.8 und 1.9.9a5 abgeglichen.
