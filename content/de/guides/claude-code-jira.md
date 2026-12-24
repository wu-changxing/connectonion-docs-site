---
title: "Claude Code oder Codex mit Jira verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex im Terminal Vorgänge, Kommentare und aktuelle Änderungen aus Jira Cloud lesen. Nur lesend, mit einem API-Token, das du selbst erstellst."
heading: "So verbindest du Claude Code oder Codex mit Jira"
lead: "Lass Claude Code oder Codex im Terminal Vorgänge, Kommentare und aktuelle Änderungen aus Jira Cloud lesen. Nur lesend, mit einem API-Token, das du selbst erstellst."
source: "5acd87f5dcbd"
anchors: ["install-the-preview","save-your-site-and-token","check-the-connection","read-what-changed","ask-your-agent","faq","can-it-create-or-update-jira-issues","does-it-work-with-jira-server-or-data-center","why-is-an-issue-missing","does-it-read-attachments","how-is-this-different-from-jira39s-mcp-server","is-there-a-skill-for-jira","related"]
---

Erstelle ein Atlassian-API-Token, speichere die Adresse deiner Site, deine E-Mail-Adresse und das Token mit `co env set` und führ dann `co jira verify` aus. Danach können Claude Code oder Codex Vorgänge, ihre Kommentare und alle Änderungen seit einem Datum lesen. `co jira` ist rein lesend: Vorgänge anlegen, bearbeiten oder verschieben geht nicht. Den Befehl gibt es in der Vorabversion 1.9.9, noch nicht in der stabilen Version.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Die Vorabversion installieren

Mit `--pre` darf pip eine Vorabversion installieren.

```bash
pip install --pre connectonion
co init
co skills link
```

## 2. Site und Token speichern

Erstelle das Token in den Sicherheitseinstellungen deines Atlassian-Kontos. In bash fragen diese Zeilen es ab, ohne es anzuzeigen oder im Shell-Verlauf zu speichern. Nimm nur die Adresse der Site, ohne `/browse/…`.

```bash
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
```

## 3. Die Verbindung prüfen

`verify` zeigt Konto und Site. `projects` zeigt, welche Projekte dieses Konto lesen kann.

```bash
co jira verify
co jira projects
```

![co jira --help listet changes, show, verify, projects und issues auf, alle rein lesend](/guides-img/jira.png)

## 4. Änderungen lesen

Ohne `--project` bekommst du die Vorgänge, bei denen du Bearbeiter, Autor oder Beobachter bist. Ein neuer Kommentar zählt als Änderung.

```bash
co jira changes --since 2026-12-21T00:00:00Z
co jira show ALPHA-1
```

## 5. Deinen Agenten fragen

Zum Beispiel: „Lies mit co jira, was sich seit Montag im Projekt ALPHA geändert hat. Gruppiere es nach Person und liste alles auf, was blockiert ist.“

## Häufige Fragen

### Kann der Agent Jira-Vorgänge anlegen oder ändern?

Nein. Wenn du das brauchst, nimm das Kommandozeilen-Tool oder den MCP-Server von Atlassian selbst.

### Funktioniert das mit Jira Server oder Data Center?

Der Befehl ist für Jira Cloud gemacht, wo die Adresse auf `atlassian.net` endet.

### Warum fehlt ein Vorgang?

Das Token sieht, was dein Konto sieht. Gelöschte Vorgänge und solche, die du nicht öffnen kannst, werden nicht aufgelistet.

### Liest der Befehl Anhänge?

Nein. Er liest die Felder, die Beschreibung und die Kommentare.

### Was ist der Unterschied zum MCP-Server von Jira?

Ein MCP-Server wird in jedem Client einzeln eingerichtet. `co jira` ist ein rein lesender Befehl, den jeder Agent mit einer Shell ausführen kann. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Jira?

Ja, `co-jira`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co jira` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Jira-CLI](/cli/jira)
- [Claude Code oder Codex ohne MCP-Server mit Linear verbinden](/guides/claude-code-linear)
- [Claude Code oder Codex mit Asana verbinden](/guides/claude-code-asana)

Aktualisiert am 23.12.2026. Wir haben jeden Befehl mit dem Hilfetext von ConnectOnion 1.9.9a5 abgeglichen. Mit einem echten Konto haben wir diese Seite noch nicht durchgespielt.
