---
title: "Claude Code oder Codex ohne MCP-Server mit Notion verbinden | ConnectOnion"
description: "Leg fest, welche Notion-Seiten dein Agent sehen darf. Danach können Claude Code oder Codex mit co notion suchen, lesen und Datenbanken abfragen. Ohne MCP-Server."
heading: "Claude Code oder Codex ohne MCP-Server mit Notion verbinden"
lead: "Leg fest, welche Notion-Seiten dein Agent sehen darf. Danach können Claude Code oder Codex mit co notion suchen, lesen und Datenbanken abfragen. Ohne MCP-Server."
source: "3e22540740db"
anchors: ["install-co-and-choose-pages","check-what-it-can-see","search-and-read","query-a-database","ask-your-agent","faq","can-it-search-inside-pages","can-it-write-to-notion","i-would-rather-paste-a-token-can-i","how-is-this-different-from-notion39s-mcp-server","is-there-a-skill-for-notion","related"]
---

Führ `co auth notion` aus und wähl die Seiten, die du freigeben möchtest. Danach können Claude Code oder Codex mit `co notion` Seitentitel durchsuchen, Seiten lesen und Datenbanken abfragen. Sie sehen nur, was du ausgewählt hast, und die Seiten darunter. Die stabile Version kann Notion lesen. Seiten anlegen und bearbeiten geht in der Vorabversion 1.9.9.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und Seiten auswählen

Notion öffnet sich in deinem Browser. Wähl einen Workspace, klick auf „Seiten auswählen“ und erlaube den Zugriff. Um später mehr freizugeben, führst du den Befehl noch einmal aus.

```bash
pip install connectonion
co init
co skills link
co auth notion
```

## 2. Prüfen, was sichtbar ist

Eine leere Liste heißt meistens, dass keine Seite freigegeben wurde, nicht dass etwas kaputt ist.

```bash
co notion check
co notion pages
```

## 3. Suchen und lesen

Die Suche sieht sich Titel an, nicht den Text der Seiten. Ein Ergebnis öffnest du mit der Zeilennummer, einem Link oder einer ID.

```bash
co notion search "roadmap"
co notion page 1
```

![co notion --help in der Vorabversion 1.9.9 listet Lesebefehle auf und Schreibbefehle, die ohne --yes nur eine Vorschau zeigen](/guides-img/notion.png)

## 4. Eine Datenbank abfragen

`columns` zeigt die echten Spaltennamen. Gib sie deinem Agenten, damit er richtig filtert.

```bash
co notion pages --type database
co notion columns 1
co notion db 1
```

## 5. Deinen Agenten fragen

Zum Beispiel: „Lies mit co notion die Projektdatenbank und liste alles auf, was diese Woche fällig ist und keinen Verantwortlichen hat.“

## Häufige Fragen

### Kann der Agent in Seiten suchen?

Nein. Die Suche von Notion vergleicht Titel. Lass den Agenten passende Seiten über den Titel finden und dann lesen.

### Kann er in Notion schreiben?

In der Vorabversion 1.9.9 ja. `create`, `append`, `add` und `update` zeigen eine Vorschau und ändern Notion nur mit `--yes`.

### Ich möchte lieber ein Token einfügen. Geht das?

Ja. `co auth notion --paste` nimmt das Token einer internen Verbindung an. Eine interne Verbindung sieht nichts, bis du ihr in Notion Seiten gibst.

### Was ist der Unterschied zum MCP-Server von Notion?

Ein MCP-Server wird in jedem Client einzeln eingerichtet. `co notion` ist ein Befehl, den jeder Agent mit einer Shell ausführen kann. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Notion?

Ja, `co-notion`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co notion` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Notion-CLI](/cli/notion)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [Claude Code mit deinen Apps verbinden](/guides/connect-claude-code-to-apps)

Aktualisiert am 22.12.2026. Die Screenshots stammen aus ConnectOnion 1.9.9a5 auf einem Mac. Die Befehle haben wir mit der Hilfe der stabilen Version 1.9.8 abgeglichen.
