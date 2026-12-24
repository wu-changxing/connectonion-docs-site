---
title: "Mit KI aus Meeting-Notizen Linear-Issues machen | ConnectOnion"
description: "Lies eine Meeting-Notiz aus Obsidian oder Granola, lass Claude Code die Issues entwerfen, prüf die Vorschauen und leg sie dann in Linear an. Mit allen Befehlen."
heading: "So machst du mit Claude Code aus Meeting-Notizen Linear-Issues"
lead: "Lies eine Meeting-Notiz aus Obsidian oder Granola, lass Claude Code die Issues entwerfen, prüf die Vorschauen und leg sie dann in Linear an. Mit allen Befehlen."
source: "2d078386fb07"
anchors: ["install-co-and-connect-linear","read-the-note","let-the-agent-draft-without-creating","check-the-list-then-create","faq","can-this-run-without-me","does-it-work-with-notion-or-google-docs-notes","can-i-use-jira-or-asana","how-do-i-avoid-duplicates-next-week","related"]
---

Lies die Notiz mit `co obsidian` oder `co granola`, lass Claude Code pro Aufgabe ein Linear-Issue entwerfen und leg die Issues mit `co linear create` an. Jeder dieser Befehle zeigt eine Vorschau, bis er `--yes` enthält. Du gibst also eine Liste frei, bevor etwas bei deinem Team ankommt. Der Agent sollte zuerst in Linear suchen, weil dieselbe Aufgabe oft in zwei Meetings auftaucht.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und Linear verbinden

Obsidian braucht keine Anmeldung. Für Granola speicherst du auch `GRANOLA_API_KEY`, siehe [die Granola-Anleitung](/guides/claude-code-granola).

```bash
pip install connectonion
co init
co skills link
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 2. Die Notiz lesen

Nimm die App, in der deine Notizen liegen.

```bash
co obsidian read "2026-12-21 Weekly sync" --vault Studio --folder Meetings
# or
co granola show <note-id>
```

![co obsidian gibt eine Notiz zum wöchentlichen Sync aus, mit einer verspäteten Demo, einer Zusage zum Preis und einer offenen Frage](/guides-img/meeting-notes.png)

## 3. Den Agenten entwerfen lassen, ohne etwas anzulegen

Füg das in Claude Code oder Codex ein.

```text
Read the note "2026-12-21 Weekly sync" with co obsidian (vault Studio, folder Meetings).
For each action someone agreed to, search Linear for an existing issue first.
Then run co linear create for the new ones, team ENG, without --yes.
Show me the previews in one list, with the sentence from the note that each one comes from.
Leave out ideas and open questions.
```

## 4. Die Liste prüfen, dann anlegen

Vergleich jedes Issue mit dem Satz aus der Notiz, von dem es stammt. Modelle machen aus einem Vielleicht gern eine Aufgabe und raten einen Verantwortlichen. Sag dem Agenten dann, welche er anlegen soll, oder führ den Befehl selbst aus.

```bash
co linear create "Send pricing to the team" --team ENG --assignee sam@example.com --yes
```

## Häufige Fragen

### Kann das ohne mich laufen?

Das Entwerfen kannst du einplanen. Das Anlegen solltest du selbst übernehmen, denn ein Issue benachrichtigt andere, und Aufräumen macht Arbeit.

### Funktioniert das mit Notizen aus Notion oder Google Docs?

Ja. Ersetz den Leseschritt durch `co notion page` oder `co gdrive get`.

### Kann ich Jira oder Asana nehmen?

Dafür nicht. `co jira` liest nur, und `co asana` ändert Aufgaben, legt aber keine an.

### Wie vermeide ich nächste Woche Duplikate?

Bitte den Agenten, die Namen der neuen Issues mit `co obsidian append` ans Ende der Notiz zu schreiben. Dann sieht er, was schon erfasst ist.

## Verwandte Seiten

- [Claude Code oder Codex ohne MCP-Server mit Linear verbinden](/guides/claude-code-linear)
- [Claude Code oder Codex mit Granola verbinden](/guides/claude-code-granola)
- [Claude Code oder Codex mit Obsidian verbinden](/guides/claude-code-obsidian)

Aktualisiert am 23.12.2026. Den Obsidian-Schritt und die Verbindungsprüfung für Linear haben wir mit ConnectOnion 1.9.9a5 ausgeführt. Issues haben wir keine angelegt. Diesen Befehl haben wir mit seinem Hilfetext abgeglichen.
