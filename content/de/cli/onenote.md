---
title: "OneNote-CLI: Seiten lesen und anlegen (co onenote) | ConnectOnion"
description: "Eine OneNote-CLI, mit der du oder ein KI-Agent im Terminal Notizbücher auflistet, eine Seite als Text liest und neue Seiten anlegt."
heading: "OneNote-CLI (`co onenote`)"
source: "ae8acce21f79"
anchors: ["rem-source-commands","for-agents","when-it-refuses"]
---

Deine OneNote-Notizbücher im Terminal, und derselbe Zugriff für Agenten über `OneNote()` (#1887). Dafür braucht es `Notes.ReadWrite`, das `co auth microsoft` seit 1.8.9b20 anfragt, oder bei einem Geschäfts-, Schul- oder Unikonto `Notes.ReadWrite.All`. Ein persönliches Microsoft-Konto (outlook.com) akzeptiert nur `Notes.ReadWrite`. Eine Anmeldung aus 1.8.9b19 hat nur `.All` angefragt und wird von OneNote womöglich abgelehnt. Melde dich neu an, wenn es weiter fehlschlägt (#1910).

```bash
co onenote ls                                  # notebooks; sections numbered 1, 2, ...
co onenote pages 2                             # pages in section 2, numbered 1, 2, ...
co onenote read 1                              # read page 1 from that list
co onenote create 2 "Week 5" "Results went here."  # confirm the target section, then create
co onenote                                     # recent pages across all notebooks
co onenote pages                               # same, with --limit 20 by default
co onenote ls --ids                            # also print section IDs for scripts
co onenote pages 2 --ids                       # also print page IDs for scripts
```

- `ls` nummeriert Abschnitte über alle Notizbücher hinweg, `pages` nummeriert Seiten. Lange Graph-IDs sind standardmäßig ausgeblendet, `--ids` zeigt sie. Nummern beziehen sich auf die letzte Liste derselben Art. Sie wird 15 Minuten gespeichert und ist an das ausgewählte Microsoft-Konto gebunden. Eine leere Liste ersetzt die alten Nummern. Jede Liste gibt außerdem eine ID hinter `Listing:` aus. Mit `--listing <id>` legst du dich auf genau diese Zeilen fest, wenn inzwischen eine andere Liste angezeigt wurde. Seiten- und Abschnitts-IDs funktionieren weiterhin direkt.
- Einen Abschnitt findest du auch über seinen exakten Namen oder seine ID. Kommt ein Abschnittsname mehrfach vor, wird er abgelehnt, und du siehst alle Treffer. Nimm dann eine Nummer aus `ls` oder die ID des Abschnitts.
- Auch eine Seite kannst du über ihren exakten Titel oder ihre ID lesen. Mehrfach vorhandene Titel werden mit allen passenden IDs abgelehnt. Mit einer Nummer aus `pages` ist die Angabe eindeutig.
- Legst du eine Seite nur mit einer Abschnittsnummer an, zeigt der Befehl Notizbuch und Abschnitt und fragt nach einer Bestätigung. Die Vorgabe ist Nein. Für ein Skript ohne Rückfragen nimmst du die ID eines Abschnitts oder eine Nummer zusammen mit `--listing <id>`.
- `read` wandelt das HTML der Seite in Text um. Bilder und Anhänge werden genannt, nicht heruntergeladen.
- `create` schreibt den Text als Absätze. Eine vorhandene Seite ändert es nie.
- Graph kann langsam sein. Aufrufe warten bis zu 60 Sekunden. Nach einem Timeout siehst du eine Zeile zur Behebung statt eines Python-Tracebacks. Läuft `create` in einen Timeout, sieh im Abschnitt nach, bevor du es noch einmal versuchst: Die Seite gibt es vielleicht schon.
- Mit einem Geschäfts-, Schul- oder Unikonto und dem Scope `.All` sind auch Kursnotizbücher und mit dir geteilte Notizbücher dabei. Ein persönliches Konto nutzt `Notes.ReadWrite`.

Namen kannst du weiter verwenden, wo sie praktisch sind:

```bash
co onenote pages "Lab notes"
co onenote read "Week 5"
co onenote create "Lab notes" "Week 6" "From a script"
```

## Befehle für REM als Quelle

`co onenote changes` und `co onenote show` sind die zwei JSON-Befehle, die eine REM-Quelle beantwortet (DD-081). Der Umfang wird auf der Kommandozeile übergeben. Die Befehle lesen keinen REM-Zustand und schreiben nichts, funktionieren also in einer normalen Shell genauso:

```bash
co onenote ls --ids                                                  # find the section ID
co onenote changes --since 2026-11-20T00:00:00Z --section 1-example --json
co onenote show 0-example --section 1-example --json
```

- `changes --json` gibt `{"since", "until", "items": [{"id", "version", "time", "title", "link"}]}` aus, die älteste Änderung zuerst. Der Befehl liest nur die Metadaten der Seiten, nie ihren Inhalt. `until` wird vor Beginn des Lesens festgehalten. Gib es beim nächsten Mal als `--since` an. `version` und `time` sind `lastModifiedDateTime` aus Graph, das einzige Merkmal für die Revision einer Seite, das OneNote herausgibt.
- `show --json` gibt `{"id", "version", "time", "created", "title", "text", "author": null, "link", "section_id", "notebook_id"}` aus. Es nimmt `<id>` oder `onenote:<id>`. Mit `--section` wird eine Seite aus einem anderen Abschnitt abgelehnt, bevor ihr Inhalt gelesen wird. Graph nennt keinen Autor einer Seite, deshalb ist `author` immer `null`.
- Der Abschnitt muss in der eigenen Notizbuchliste des angemeldeten Kontos stehen (`co onenote ls`). Text oder Titel, die wie Zugangsdaten aussehen, werden durch `[withheld: possible credential]` ersetzt. Ein Link, der nicht per https auf einen Microsoft-Host zeigt oder ein Token enthält, kommt als `null` zurück.
- Exit-Code 0 heißt vollständig gelesen, auch bei leeren `items`. Exit-Code 1 ist ein Fehler bei Anmeldung, Scope, Graph oder beim Blättern durch die Seiten. Mehr als 1000 geänderte Seiten werden abgelehnt, nicht abgeschnitten. Exit-Code 2 ist ein ungültiges Argument, etwa `--since` ohne Zeitzone. Fehler gehen mit einer Zeile `Next:` nach stderr. Auf stdout steht nie ein Teilergebnis.

## Für Agenten

```python
from connectonion import Agent, OneNote

agent = Agent("notes", tools=[OneNote()])
agent.input("What did I write about the week 5 results?")
```

`OneNote()` bietet `list_notebooks`, `list_sections`, `list_pages`, `list_recent_pages`, `read_page`, `read_page_by_title` und `create_page`. Die Zeilennummern aus dem Terminal ändern an diesen Methoden für Agenten nichts. Zugangsdaten, Token-Erneuerung und Wiederholungen bei Drosselung sind dieselben wie bei `Outlook()`.

## Wenn der Befehl ablehnt

| Meldung | Was du tun kannst |
| --- | --- |
| `Missing Microsoft Notes.ReadWrite scope` | `co auth microsoft` (neu anmelden, eine Anmeldung von vor 1.8.9 hat nicht nach OneNote gefragt) |
| `OneNote refused this sign-in (HTTP 401)` | Führ `co auth microsoft` aus, um `Notes.ReadWrite` für ein persönliches Konto zu bekommen. |
| `No section named …` | `co onenote ls` zeigt die exakten Namen und IDs |
| `Several sections are named …` | gib stattdessen die ID des Abschnitts an |
