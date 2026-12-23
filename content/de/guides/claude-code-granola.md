---
title: "Claude Code oder Codex mit Granola verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex deine Meeting-Zusammenfassungen aus Granola im Terminal lesen. Nur lesend, nur persönliche Ordner, keine Transkripte oder E-Mail-Adressen von Teilnehmern."
heading: "So verbindest du Claude Code oder Codex mit Granola"
lead: "Lass Claude Code oder Codex deine Meeting-Zusammenfassungen aus Granola im Terminal lesen. Nur lesend, nur persönliche Ordner, keine Transkripte oder E-Mail-Adressen von Teilnehmern."
source: "24a4769ce474"
anchors: ["install-co","save-your-api-key","find-a-folder-and-its-notes","read-one-summary","ask-your-agent","faq","can-it-read-the-full-transcript","why-is-a-folder-missing","can-it-get-only-new-notes","can-it-write-back-to-granola","related"]
---

Erstelle in den Einstellungen von Granola einen persönlichen API-Schlüssel und speichere ihn mit `co env set GRANOLA_API_KEY`. Danach können Claude Code oder Codex mit `co granola` deine persönlichen Ordner auflisten und Meeting-Zusammenfassungen lesen. Der Zugriff ist rein lesend. Transkripte, private Notizfelder, E-Mail-Adressen von Teilnehmern und Ordner in geteilten Bereichen gibt der Befehl nie zurück.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren

Die Notizen kommen vom Granola-Dienst, die App muss also nicht geöffnet sein.

```bash
pip install connectonion
co init
co skills link
```

## 2. Deinen API-Schlüssel speichern

`--secret` speichert ihn verschlüsselt.

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

## 3. Einen Ordner und seine Notizen finden

Kopiere die Ordner-ID aus der ersten Liste in den zweiten Befehl.

```bash
co granola folders
co granola notes <folder-id> --limit 10
```

![co granola --help sagt, dass Transkripte, E-Mail-Adressen von Teilnehmern und Ordner in geteilten Bereichen nie gelesen oder ausgegeben werden](/guides-img/granola.png)

## 4. Eine Zusammenfassung lesen

Nimm die Notiz-ID aus der Liste.

```bash
co granola show <note-id>
```

## 5. Deinen Agenten fragen

Zum Beispiel: „Lies die Notizen dieser Woche in meinem Ordner Kunden und liste jede Zusage auf, die wir gemacht haben, mit dem Meeting, aus dem sie stammt.“

## Häufige Fragen

### Kann der Agent das ganze Transkript lesen?

Nein. Er liest die Zusammenfassung des Meetings.

### Warum fehlt ein Ordner?

Ordner in geteilten Bereichen werden übersprungen. Verschieb oder kopiere die Notizen in einen persönlichen Ordner.

### Kann ich nur neue Notizen abrufen?

Ja. `co granola changes --since 2026-12-21T00:00:00Z --folder <folder-id>` listet auf, was nach diesem Zeitpunkt aktualisiert wurde.

### Kann der Agent etwas in Granola zurückschreiben?

Nein. Schick das Ergebnis woandershin, etwa nach [Linear](/guides/meeting-notes-to-linear-issues) oder [Obsidian](/guides/claude-code-obsidian).

## Verwandte Seiten

- [Referenz zu co granola](/cli/granola)
- [Aus Meeting-Notizen Linear-Issues machen](/guides/meeting-notes-to-linear-issues)
- [Claude Code oder Codex mit Notion verbinden](/guides/claude-code-notion)

Aktualisiert am 23.12.2026. Wir haben jeden Befehl mit dem Hilfetext von ConnectOnion 1.9.8 und 1.9.9a5 abgeglichen. Mit einem echten Konto haben wir diese Seite noch nicht durchgespielt.
