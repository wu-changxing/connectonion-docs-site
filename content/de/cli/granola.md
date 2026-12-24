---
title: "Granola-CLI: Meeting-Zusammenfassungen lesen (co granola) | ConnectOnion"
description: "Eine Granola-CLI, die nur liest. Liste deine persönlichen Ordner und Notizen auf und lies eine Meeting-Zusammenfassung im Terminal als Markdown oder JSON."
heading: "Granola-CLI (`co granola`)"
source: "4b190df5e3bb"
anchors: ["setup","browse-personal-folders-and-notes","rem-source-json-commands","privacy-boundaries-amp-exit-codes"]
---

`co granola` liest erzeugte Meeting-Zusammenfassungen aus deinen persönlichen Granola-Ordnern über die öffentliche API v1 von Granola. Jeder Befehl liest ausschließlich: Weder in Granola noch auf deiner Festplatte wird etwas geändert.

## Einrichtung

Erstelle in den Einstellungen von Granola einen persönlichen API-Schlüssel und speichere ihn in deinem verschlüsselten ConnectOnion-Speicher:

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

`GRANOLA_API_KEY` wird in der üblichen Reihenfolge von `co` gesucht: zuerst in der Prozessumgebung, dann in der aktiven `.env`, dann im verschlüsselten Speicher von `--secret`.

## Persönliche Ordner und Notizen durchsehen

```bash
co granola folders
co granola notes fld_example --limit 20
co granola show not_example --folder fld_example
```

Aufgelistet und gelesen werden nur persönliche Ordner (`space_id: null`). Ordner und Notizen aus geteilten Bereichen werden immer abgelehnt. Weil die API von Granola beim Auflisten eines Ordners auch dessen Unterordner einschließt, brauchst du für einen Ordner mit Unterordnern `--include-children`. Dabei wird geprüft, dass auch jeder Ordner darunter persönlich ist.

## JSON-Befehle als Quelle für REM

`co granola` setzt den Vertrag für eigenständige CLI-Quellen um (DD-081), mit ausdrücklichem `--folder` auf der Kommandozeile und ohne jede Kopplung an interne Zustandsdateien von REM:

```bash
co granola changes --since 2026-11-20T00:00:00Z --folder fld_example --json
co granola show not_example --folder fld_example --json
```

- `changes --json` gibt `{"since": "...", "until": "...", "items": [{"id", "version", "time", "title", "link"}]}` zurück, sortiert nach `updated_at`, das älteste zuerst. `until` wird festgehalten, bevor das Lesen beginnt. Übergibst du `until` als nächstes `--since`, verpasst du also keine gleichzeitigen Änderungen. Gelöschte Notizen sind nicht enthalten.
- `show --json` nimmt `<id>` oder `granola:<id>` und gibt `{"id", "version", "time", "created", "meeting_time", "title", "text", "author": null, "link", "folder_id"}` direkt aus Granola zurück.

## Datenschutzgrenzen und Exit-Codes

Private Notizblöcke, wörtliche Transkripte, E-Mail-Adressen von Teilnehmenden, Audio und Medienanhänge werden schon im Client entfernt und nie zurückgegeben. Jeder Titel und jede Zusammenfassung, die zu einem bekannten Muster für Zugangstokens passt, wird durch `[withheld: possible credential]` ersetzt.

- **Exit-Code `0`**: Lesen erfolgreich (auch bei einer leeren Liste).
- **Exit-Code `1`**: Schlüssel fehlt oder abgelehnt, Ablehnung wegen eines geteilten Bereichs oder eines Ordners außerhalb der Auswahl, Ratenlimit oder unvollständiges Blättern (stderr zeigt den Fehler und mit `Next:` den Befehl zur Lösung, stdout gibt kein unvollständiges JSON aus).
- **Exit-Code `2`**: Ungültiges CLI-Argument (zum Beispiel `--since` ohne Zeitzone).
