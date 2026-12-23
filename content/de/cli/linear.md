---
title: "Linear-CLI: Issues auflisten, anlegen und ändern (co linear) | ConnectOnion"
description: "Eine Linear-CLI für das Terminal und für KI-Agenten. Issues suchen, lesen, anlegen, ändern und kommentieren. Änderungen zeigen eine Vorschau, bis du --yes anhängst."
heading: "Linear-CLI (`co linear`)"
source: "357412b79284"
anchors: ["setup","names-not-ids","commands","read","write-preview-then-yes","errors","limits","testing"]
---

Linear-Issues im Terminal auflisten, lesen, suchen, anlegen, ändern und kommentieren, und zwar als du selbst. Gebaut auf der GraphQL-API von Linear (`https://api.linear.app/graphql`) mit einem persönlichen API-Schlüssel (#2049).

Lesende Befehle ändern nie etwas. `create`, `update` und `comment` geben eine Vorschau aus und ändern nichts, bis du `--yes` anhängst.

> Stand: am 2026-10-01 mit einem echten Workspace geprüft (alle Lesebefehle, ein unbekanntes Issue und ein unbekannter Status sowie anlegen → kommentieren → ändern über den real_api-Test) und in den Unit-Tests mit einem nachgebauten Linear, siehe [Tests](#testing).

## Einrichtung

1. Öffne in Linear **Settings → Security & access → Personal API keys** und erstelle einen Schlüssel. Er beginnt mit `lin_api_`.
2. Speichere ihn verschlüsselt:

   ```bash
   co env set LINEAR_API_KEY lin_api_... --secret
   ```

   Ohne `--secret` wird er im Klartext in `~/.co/keys.env` geschrieben, was ebenfalls funktioniert. Ein in deiner Shell exportierter `LINEAR_API_KEY` hat Vorrang vor beiden.
3. Prüf ihn:

   ```bash
   co linear check
   # ✓ Linear workspace Acme linear.app/acme
   #   Acting as Ellis <ellis@example.com>
   # Next: co linear issues --mine
   ```

Der Schlüssel handelt mit deinen Rechten. Issues und Kommentare, die er erstellt, sind deine.

## Namen statt IDs

Issues nennst du mit der Kennung, die alle verwenden, `ENG-123`. Alles andere heißt so, wie Linear es anzeigt, und der Befehl schlägt die ID nach:

| Du gibst an | Das bedeutet | Auflisten mit |
| --- | --- | --- |
| `--team ENG` | ein Team-Kürzel (oder der genaue Teamname) | `co linear teams` |
| `--state "In Progress"` | ein Workflow-Status, bei `update` aus dem Team des Issues | `co linear states --team ENG` |
| `--project "Q4 Launch"` | ein Projektname | `co linear projects` |
| `--label bug` | ein Label dieses Teams oder des Workspace | `co linear labels --team ENG` |
| `--assignee me` / `--assignee bo@example.com` | du oder die E-Mail-Adresse eines Mitglieds | `co linear users` |
| `--priority 2` / `--priority high` | 0 keine, 1 dringend, 2 hoch, 3 mittel, 4 niedrig |  |

Groß- und Kleinschreibung spielt bei Namen keine Rolle. Ein unbekannter Name endet mit Exit-Code 1, listet die gültigen auf und nennt den Befehl, der sie anzeigt:

```text
✗ No label in ENG 'bgu'. Valid: Bug, auth
Next: co linear labels --team ENG
```

## Befehle

### Lesen

```bash
co linear issues --mine                         # your open issues, newest update first
co linear issues --team ENG --state "In Progress" -n 50
co linear issues --project "Q4 Launch" --json
co linear issue ENG-123                         # details, labels, link, description, comments
co linear search "login redirect"               # Linear's full-text search, open or closed
co linear teams | projects | states | labels | users
co linear check
```

`issues` lässt abgeschlossene und abgebrochene Issues weg, außer `--state` nennt einen solchen Status (`--state Done` listet Erledigtes auf). Listen geben eine Zeile pro Issue aus:

```text
2 open issues assigned to you
ENG-2  In Progress  High         Ellis  2026-09-30  Login redirect loops
ENG-1  Todo         No priority  -      2026-09-01  Old crash
Next: co linear issue ENG-2
```

`--json` gibt dieselben Felder (`id`, `title`, `state`, `assignee`, `priority`, `updated`) als JSON-Array auf stdout aus. Die Zeile `Next:` geht nach stderr, damit sich stdout parsen lässt. `co linear issue ENG-123 --json` ergänzt `url`, `team`, `project`, `labels`, `created`, `description` und `comments`.

### Schreiben: erst Vorschau, dann `--yes`

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority 2 --assignee me
co linear update ENG-123 --state Done --assignee me --priority 1
co linear comment ENG-123 "Fixed in #42"
```

Jeder Befehl gibt aus, was er tun würde, mit schon aufgelösten Namen, und den genauen Befehl mit `--yes`:

```text
Preview — would change ENG-2 Login redirect loops. Nothing changed in Linear.
  state:       In Progress → Done
Next: co linear update ENG-2 --state Done --yes
```

Eine lange Beschreibung oder ein langer Kommentar kann mit `-` aus der Standardeingabe kommen:

```bash
cat report.md | co linear create "Crash on login" --team ENG --description - --yes
echo "Fixed in #42" | co linear comment ENG-123 - --yes
```

`create` setzt das Issue auf den Standardstatus des Teams. `update` ändert nur die Felder, die du angibst. Linear benachrichtigt alle, die das Issue abonniert haben, über Änderungen und Kommentare.

## Fehler

Jeder Fehler endet mit Exit-Code 1 und gibt auf stderr die Ursache und genau einen Befehl mit `Next:` aus.

| Ursache | Ausgabe | Nächster Schritt |
| --- | --- | --- |
| kein Schlüssel | `LINEAR_API_KEY is not set in ~/.co/keys.env. Create a personal API key in Linear Settings → Security & access → Personal API keys, then save it` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| Schlüssel widerrufen oder falsch | `Linear rejected LINEAR_API_KEY: You need to authenticate to access this operation. …` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| unbekanntes Issue | `No issue ENG-999 in this workspace` | `co linear search "<words from its title>"` |
| unbekannter Name | `No team 'XYZ'. Valid: ENG, OPS` | der Befehl zum Auflisten |
| jeder andere GraphQL-Fehler | `Linear: <Linear's message>` | `co linear check` |

`update` ohne eine Änderung endet mit Exit-Code 2 und nennt `co linear update --help`.

## Grenzen

- Listen lesen eine Seite mit bis zu 250 Einträgen (Teams, Status, Labels, Projekte, Mitglieder). Ein größerer Workspace wird noch nicht seitenweise gelesen.
- Zuweisen kannst du an `me` oder eine E-Mail-Adresse. Ein Anzeigename wird nicht erkannt.
- Kein Löschen, kein Archivieren, kein Bearbeiten von Labels, keine Cycles und kein OAuth in dieser Version.

## Tests

```bash
pytest tests/unit/test_linear_commands.py                 # fake Linear, no network
pytest -m real_api tests/e2e/real_api/test_real_co_linear.py -s
```

Der echte Test findet den Schlüssel auf demselben Weg wie die Befehle (Shell, `~/.co/keys.env`, dann der Speicher von `--secret`) und wird übersprungen, wenn er nirgends gesetzt ist.

Der echte Test liest jede Liste, legt dann im ersten Team (oder in `LINEAR_TEST_TEAM`) ein Issue mit dem Titel `[co linear real_api test] safe to close …` an, kommentiert es und setzt es auf einen abgeschlossenen Status. Das geschlossene Issue bleibt im Workspace.
