---
title: "Claude Code oder Codex mit Asana verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex Asana-Projekte und -Aufgaben auflisten, Kommentare lesen, Fälligkeiten ändern und Aufgaben erledigen. Jede Änderung zeigt erst eine Vorschau."
heading: "So verbindest du Claude Code oder Codex mit Asana"
lead: "Lass Claude Code oder Codex Asana-Projekte und -Aufgaben auflisten, Kommentare lesen, Fälligkeiten ändern und Aufgaben erledigen. Jede Änderung zeigt erst eine Vorschau."
source: "587b4a97c3e5"
anchors: ["install-co","connect-asana","list-projects-and-tasks","change-a-task","ask-your-agent","faq","can-it-create-tasks","why-does-it-refuse-to-change-a-due-day","will-followers-be-notified","i-have-several-workspaces-how-do-i-choose","do-i-need-a-asana-mcp-server","is-there-a-skill-for-asana","related"]
---

Mit `co auth asana` speicherst du ein persönliches Zugriffstoken. Danach können Claude Code oder Codex mit `co asana` Projekte und Aufgaben auflisten, eine Aufgabe samt Kommentaren lesen, Änderungen ansehen, eine Fälligkeit verschieben, eine Aufgabe als erledigt markieren und kommentieren. Änderungen zeigen nur eine Vorschau, bis der Befehl `--yes` enthält. Neue Aufgaben kann der Befehl nicht anlegen.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren

Einen MCP-Server musst du nicht hinzufügen.

```bash
pip install connectonion
co init
co skills link
```

## 2. Asana verbinden

Standardmäßig erstellt der Befehl das Token für dich im `co`-Browser. Dafür kopiert er deine Chrome-Cookies für asana.com und entfernt sie danach wieder. Wenn du das Token lieber selbst erstellst, nimm `--paste`.

```bash
co auth asana --paste
co asana check
```

## 3. Projekte und Aufgaben auflisten

Nimm die Zeilennummer aus der ersten Liste für den zweiten Befehl. Angezeigt werden nur offene Aufgaben, außer du hängst `--status all` an.

```bash
co asana projects
co asana tasks 1 --assignee me --due-to 2027-01-15
co asana task 1
```

![co asana --help sagt, dass update und comment ohne --yes nur eine Vorschau zeigen](/guides-img/asana.png)

## 4. Eine Aufgabe ändern

Führ den Befehl einmal aus, um alten und neuen Wert zu sehen, und dann noch einmal mit `--yes`.

```bash
co asana update 1209876543210987 --due-on 2027-01-20
co asana update 1209876543210987 --due-on 2027-01-20 --yes
```

## 5. Deinen Agenten fragen

Zum Beispiel: „Liste mit co asana meine überfälligen Aufgaben auf. Schlag für jede eine neue Fälligkeit vor und zeig mir die Vorschauen.“

## Häufige Fragen

### Kann der Agent Aufgaben anlegen?

Nein. Er kann eine Fälligkeit ändern, eine Aufgabe als erledigt markieren oder wieder öffnen und kommentieren.

### Warum lässt sich eine Fälligkeit nicht ändern?

Wenn die Aufgabe zu einer bestimmten Uhrzeit fällig ist, würde ein neues Datum die Uhrzeit löschen. Ändere diese Aufgabe in Asana.

### Werden Follower benachrichtigt?

Asana informiert die Follower einer Aufgabe über einen Kommentar. Er erscheint unter deinem Namen.

### Ich habe mehrere Workspaces. Wie wähle ich einen aus?

Häng `--workspace` mit dem Namen oder der ID an, die `co asana check` ausgibt.

### Brauche ich einen MCP-Server für Asana?

Nein. `co asana` ist ein gewöhnlicher Befehl. `co asana --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Asana?

Ja, `co-asana`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co asana` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Referenz zu co asana](/cli/asana)
- [Claude Code oder Codex ohne MCP-Server mit Linear verbinden](/guides/claude-code-linear)
- [Claude Code oder Codex ohne MCP-Server mit Notion verbinden](/guides/claude-code-notion)

Aktualisiert am 23.12.2026. Wir haben jeden Befehl mit dem Hilfetext von ConnectOnion 1.9.8 und 1.9.9a5 abgeglichen. Mit einem echten Konto haben wir diese Seite noch nicht durchgespielt.
