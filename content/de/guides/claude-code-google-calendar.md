---
title: "Claude Code oder Codex mit Google Calendar verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex deinen Google Kalender lesen, freie Zeiten finden und Termine oder Meet-Links erstellen. Jede Änderung zeigt eine Vorschau, bis du sie bestätigst."
heading: "So verbindest du Claude Code oder Codex mit Google Calendar"
lead: "Lass Claude Code oder Codex deinen Google Kalender lesen, freie Zeiten finden und Termine oder Meet-Links erstellen. Jede Änderung zeigt eine Vorschau, bis du sie bestätigst."
source: "781012be1678"
anchors: ["install-co-and-connect-google","read-your-calendar","preview-an-event","create-it","ask-your-agent","faq","why-does-free-time-look-wrong","can-it-see-other-people39s-calendars","can-it-delete-events","does-it-support-outlook-calendars","how-is-this-different-from-google-calendar39s-mcp-server","is-there-a-skill-for-google-calendar","related"]
---

Führ einmal `co auth google` aus. Danach können Claude Code oder Codex mit `co gcalendar` die Termine von heute lesen, freie Zeiten finden und Termine mit Google-Meet-Link erstellen. Erstellen, Ändern und Löschen zeigen nur eine Vorschau, bis der Befehl `--yes` enthält. So kannst du erst Datum und Zeitzone prüfen.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und Google verbinden

Dieselbe Anmeldung gilt für Gmail, Drive und YouTube.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Deinen Kalender lesen

Diese Befehle ändern nichts. `co gcalendar` arbeitet nur mit deinem Hauptkalender.

```bash
co gcalendar today
co gcalendar list --days 7
```

## 3. Einen Termin als Vorschau ansehen

Eine Uhrzeit ohne Zeitverschiebung gilt als UTC. Gib deine eigene an, etwa `+11:00` für Sydney im Sommer, sonst landet der Termin zur falschen Stunde.

```bash
co gcalendar create "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00
```

![co gcalendar create gibt eine Vorschau mit Titel und UTC-Zeiten aus und sagt, dass nichts geändert wurde](/guides-img/google-calendar.png)

## 4. Den Termin erstellen

Führ denselben Befehl mit `--yes` aus. Für einen Videoanruf nimmst du `meet`. Dann bekommt jeder Teilnehmer eine Einladung per E-Mail.

```bash
co gcalendar meet "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00 --attendees sam@example.com --yes
```

## 5. Deinen Agenten fragen

Nenn die Zeitzone in deiner Anfrage: „Finde am Dienstagnachmittag 30 freie Minuten, Sydney-Zeit, und zeig mir den Termin, bevor du ihn erstellst.“

## Häufige Fragen

### Warum sehen die freien Zeiten falsch aus?

`co gcalendar free` prüft 09:00 bis 17:00 UTC. In Sydney ist das abends und nachts. Für Ortszeiten lass den Agenten die Termine des Tages auflisten und die Lücken selbst ausrechnen.

### Kann der Agent die Kalender anderer Leute sehen?

Nein. Er liest deinen Hauptkalender und kann deshalb nicht sagen, ob ein Teilnehmer frei ist.

### Kann er Termine löschen?

Ja, mit `co gcalendar delete` und `--yes`. Ohne `--yes` siehst du eine Vorschau.

### Werden Outlook-Kalender unterstützt?

Nimm `co outlook calendar`, siehe die [Outlook-Anleitung](/guides/claude-code-outlook).

### Was ist der Unterschied zum MCP-Server von Google Calendar?

Ein MCP-Server wird in jedem Client einzeln eingerichtet. `co gcalendar` ist ein Befehl, den jeder Agent mit einer Shell ausführen kann. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Google Calendar?

Ja, `co-google`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co gcalendar` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Google-Calendar-CLI](/cli/gcalendar)
- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)
- [Claude Code oder Codex mit Outlook verbinden](/guides/claude-code-outlook)

Aktualisiert am 22.12.2026. Die Screenshots stammen aus ConnectOnion 1.9.9a5 auf einem Mac. Die Befehle haben wir mit der Hilfe der stabilen Version 1.9.8 abgeglichen.
