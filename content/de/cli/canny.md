---
title: "Canny-CLI: Feedback, Stimmen, Changelog (co canny) | ConnectOnion"
description: "Eine Canny-CLI, mit der du die meistgewählten Wünsche findest, Kommentare liest, einen Status änderst, antwortest und Changelog-Einträge schreibst. Änderungen erst als Vorschau."
heading: "Canny-CLI (`co canny`)"
source: "e7023aa5cfe3"
anchors: ["set-up","commands","the-five-most-voted-open-requests","mark-a-request-planned-and-tell-its-voters","changelog","a-post-you-can-open-but-no-listing-shows","free-plan","rate-limits","errors","not-built"]
---

Lies deine Canny-Boards, finde die Wünsche mit den meisten Stimmen, lies die Kommentare zu einem Wunsch, setz ihn auf geplant und sag es allen, die dafür gestimmt haben, antworte und schreib Changelog-Einträge. `co canny` ruft die REST-API von Canny direkt auf: kein MCP-Server, kein `npx`, und außer `connectonion` musst du nichts installieren.

Lesen ändert nichts. `status`, `comment` und `changelog create` geben eine Vorschau aus und ändern nichts, bis du `--yes` anhängst.

## Einrichten

1. Kopier deinen geheimen API-Schlüssel aus Canny: **Settings → API**.
2. Speichere ihn verschlüsselt dort, wo ihn jedes Projekt liest:

   ```bash
   co env set CANNY_API_KEY <key> --secret
   ```
3. Um einen Status zu ändern oder zu kommentieren, brauchst du eine weitere Einstellung. Canny hält fest, welcher Admin die Änderung gemacht hat, und ein API-Schlüssel sagt nicht, wer du bist. Gib deshalb einmal deine eigene Canny-Benutzer-ID an:

   ```bash
   co canny check --email you@example.com     # prints your id and whether you are an admin
   co env set CANNY_USER_ID <id>
   ```

   Nur ein Canny-Admin kann einen Status ändern. Zum Lesen ist diese Einstellung nicht nötig.
4. Prüf es:

   ```bash
   co canny check
   ```

   Der Befehl gibt aus, woher der Schlüssel kommt, den Workspace (abgelesen aus den URLs deiner Boards, weil die API keinen Endpunkt für das Unternehmen hat), die Boards, die der Schlüssel sieht, und die handelnde Person.

Der Schlüssel wird in dieser Reihenfolge gesucht: in deiner Shell, in der ausgewählten env-Datei (`~/.co/keys.env` oder die mit `co --env-file` angegebene Datei), dann im verschlüsselten Speicher, in den `co env set --secret` schreibt. So sucht jeder `co`-Befehl (`connectonion.environment.setting`). `CANNY_USER_ID` wird auf demselben Weg gefunden.

## Befehle

| Befehl | Was er macht | Ändert Canny |
| --- | --- | --- |
| `co canny check [--email <address>]` | Schlüssel, Workspace, Boards, handelnde Person. `--email` sucht die ID einer Person | nein |
| `co canny boards [--json]` | ID und Beitragszahl jedes Boards, öffentlich oder privat | nein |
| `co canny posts [--board <id or name>] [--status <status>] [--sort newest\|oldest\|score\|statusChanged\|trending] [-n 20] [--json]` | Beiträge: ID, Stimmen, Status, Board, Erstellungsdatum, Titel | nein |
| `co canny search "<words>" [--board ...] [-n 20] [--json]` | Beiträge, die zu den Wörtern passen, der beste Treffer zuerst | nein |
| `co canny post <id> [--json]` | ein Beitrag: Details, Stimmen, Status, Zuständige, ETA und die 20 neuesten Kommentare | nein |
| `co canny status <id> <status> [--comment "..."] [--notify] [--yes]` | ändert den Status. Mit `--notify` schickt Canny allen eine E-Mail, die abgestimmt haben und keine Admins sind | mit `--yes` |
| `co canny comment <id> "<text>" [--internal] [--yes]` | kommentiert als dein Admin. Mit `--internal` sieht es nur dein Team (nicht im Free-Tarif von Canny) | mit `--yes` |
| `co canny changelog [-n 10] [--json]` | Changelog-Einträge, unveröffentlichte zuerst | nein |
| `co canny changelog create "<title>" --details <text or -> [--publish] [--yes]` | ein neuer Eintrag, ohne `--publish` ein Entwurf. `-` liest den Text von stdin | mit `--yes` |

`--status` nimmt die eingebauten Status von Canny (`open`, `"under review"`, `planned`, `"in progress"`, `complete`, `closed`) oder jeden Status, den dein Team selbst angelegt hat, auch mehrere durch Kommas getrennt. `--sort score` zeigt die meisten Stimmen zuerst. Stimmen sind Cannys `score`.

`--json` gibt dieselben Felder wie die Textliste als ein JSON-Objekt auf stdout aus und verschiebt die Zeile `Next:` nach stderr, damit sich die Ausgabe weiter parsen lässt.

## Die fünf offenen Wünsche mit den meisten Stimmen

```bash
co canny posts --status open --sort score -n 5
```

```
5 posts; more match, raise -n to see them
6a2889c586d7b8843bf4cf05    72 votes  open          Feature Requests  2026-09-30  Dark mode
...
Next: co canny post 6a2889c586d7b8843bf4cf05
```

Jede Zeile beginnt mit der ID des Beitrags, die `post`, `status` und `comment` erwarten.

## Einen Wunsch auf geplant setzen und Abstimmende informieren

```bash
co canny status 6a2889c586d7b8843bf4cf05 planned --comment "On the roadmap for October" --notify
```

```
Change "Dark mode" (6a2889c586d7b8843bf4cf05): open -> planned.
Comment: On the roadmap for October
Votes: 72; this emails its non-admin voters
Recorded as Canny user 6a2889c586d7b8843bf4cf07 (CANNY_USER_ID)
Nothing changed: this was a preview.
Next: co canny status 6a2889c586d7b8843bf4cf05 planned --comment 'On the roadmap for October' --notify --yes
```

Führ die Zeile hinter `Next:` aus, um die Änderung vorzunehmen. Setzt du einen Status, den der Beitrag schon hat, nimmt Canny das an, zeichnet aber nichts auf und schickt niemandem eine E-Mail. Die Vorschau sagt dir das. Ein einfaches `co canny comment` schickt ebenfalls niemandem eine E-Mail. Um alle zu informieren, die abgestimmt haben, änderst du den Status mit `--notify`.

## Changelog

```bash
co canny changelog -n 5
cat notes.md | co canny changelog create "Dark mode" --details - --yes
```

Ohne `--publish` ist ein Eintrag ein Entwurf. Für Einträge, die hier über die API entstehen, schickt Canny keine E-Mail an Abonnenten. Das machst du im Changelog-Editor von Canny. Die API von Canny kann Einträge nicht löschen, prüf also die Vorschau.

## Ein Beitrag lässt sich öffnen, fehlt aber in jeder Liste

Listen (`posts`, `search`) und die Beitragszahl eines Boards stammen aus Cannys eigener Liste. Canny kann einen Beitrag dort weglassen, obwohl er sich über seine ID weiter öffnen lässt. Beobachtet am 01.10.2026 im Testkonto: Ein über `posts/create` angelegter Beitrag mit testartigem Text ("[co canny test] ...", "Safe to delete.") ließ sich mit `co canny post <id>` öffnen, nahm eine Statusänderung und einen Kommentar an und fehlte eine Stunde später immer noch in `posts/list`, `search` und der Beitragszahl des Boards. Ein zweiter, auf demselben Weg angelegter Beitrag mit gewöhnlichem Text wurde sofort aufgelistet und gezählt. Den Unterschied zeigt Cannys API in `posts/retrieve`: Der gelistete Beitrag hat ein `idea` (`source: api`) und die Stimme des Autors (`score: 1`). Der verborgene hat `idea: null` und `score: 0`, und `ideas/list` enthält ihn nicht. Das liegt am Verhalten von Canny, nicht an der Anfrage: `co canny` listet mit dem dokumentierten Aufruf `posts/list` auf. Die wahrscheinlichste Ursache ist Cannys Spamprüfung (Autopilot). Sie hält Beiträge zurück, die sie für wahrscheinlichen Spam hält, bis ein Admin sie freigibt. In der Admin-Oberfläche von Canny haben wir das nicht bestätigt. Fehlt ein Beitrag, den du erwartest, öffne ihn über seine ID und such ihn im Admin-Posteingang von Canny.

## Free-Tarif

Im Free-Tarif von Canny gibt es keine internen Kommentare. `co canny comment --internal --yes` wird mit `plan does not support internal comments` abgelehnt. Die Zeile `Next:` nennt denselben Kommentar ohne `--internal`, und zwar als Vorschau, weil dieser öffentlich ist.

## Anfragelimits

Je nach Tarif erlaubt Canny 5 bis 20 Anfragen pro Sekunde, 100 bis 600 pro Minute und 1.000 bis 15.000 pro Stunde. Darüber antwortet es mit HTTP 429 und einem `Retry-After`-Header. `co canny` wartet ein `Retry-After` von bis zu 60 Sekunden einmal ab und versucht es dann noch einmal. Bei einer längeren Wartezeit (einem Stundenfenster) oder einem zweiten 429 endet es mit Exit-Code 1 und nennt die Sekunden und den Befehl, den du noch einmal ausführst. Länger als eine Minute wird nie gewartet, ein Agent hängt also nie eine Stunde lang fest.

## Fehler

Jeder Fehler beendet den Befehl mit Exit-Code 1, gibt die Ursache auf stderr aus und endet mit einer Zeile `Next:`.

| Exit-Code | Ausgabe | Next |
| --- | --- | --- |
| 1 | `CANNY_API_KEY is not set in ~/.co/keys.env` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny rejected the API key (HTTP <code>: ...)` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny records which admin changed a status ...` (keine `CANNY_USER_ID`) | `co canny check --email you@example.com` |
| 1 | `No Canny board is named "..."` | `co canny boards` |
| 1 | `Canny refused v1/posts/retrieve (HTTP 400): invalid post id` | `co canny posts` |
| 1 | `Canny refused v1/comments/create (HTTP 400): plan does not support internal comments` | derselbe Kommentar ohne `--internal` (öffentlich) |
| 1 | `Canny's rate limit is reached (HTTP 429) ...` | derselbe Befehl, nach der Wartezeit |
| 2 | ein Verwendungsfehler (unbekanntes Flag, `-n 0`) | `co canny <command> --help` |

## Nicht gebaut

Beiträge anlegen, im Namen anderer abstimmen, Beiträge zusammenführen, Tags, Kategorien und das Löschen von Beiträgen oder Kommentaren. Cannys API kann das alles. Hier wurde es bisher nicht gebraucht.
