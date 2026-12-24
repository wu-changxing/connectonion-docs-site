---
title: "Asana-CLI: Aufgaben, Fälligkeiten, Kommentare (co asana) | ConnectOnion"
description: "Eine Asana-CLI, mit der du Projekte und Aufgaben liest, Fälligkeiten änderst, Aufgaben erledigst und kommentierst. Änderungen zeigen eine Vorschau, bis du sie bestätigst."
heading: "Asana-CLI (`co asana`)"
source: "b2e01a971d3a"
anchors: ["setup","rows-names-and-gids","read","for-co-rem-changes-and-show","write-preview-then-yes","errors","limits","testing"]
---

Lies deine Asana-Projekte, Aufgaben und die Diskussion dazu im Terminal, verschieb eine Fälligkeit, markiere eine Aufgabe als erledigt oder offen und kommentiere, alles unter deinem eigenen Namen. Der Befehl nutzt die REST-API von Asana (`https://app.asana.com/api/1.0`) mit einem persönlichen Zugriffstoken. Die Anleitung für Agenten ist der Skill `co-asana` (`connectonion/useful_skills/co-asana/SKILL.md`).

`check`, `projects`, `tasks`, `task`, `stories`, `changes` und `show` sind rein lesend. `update` und `comment` geben eine Vorschau aus und ändern nichts, bis du `--yes` anhängst.

> Stand: Die Beispiele unten stammen vom 02.11.2026. Dafür liefen die echten Befehle gegen den synthetischen Workspace in `examples/co-asana-evals` (ohne Netzwerk). Die Lesebefehle, `update` und `comment` wurden während der Entwicklung (Oktober 2026) auch mit einem echten Workspace ausgeführt. Die Zeilen von `projects` und `tasks` sind im Spaltenlayout zu sehen, das diese Befehle seit dem 12.11.2026 ausgeben. Die Daten sind dieselben.

## Einrichtung

Führ in einem Terminal aus:

```bash
co auth asana
```

Der Befehl erstellt das Token im co-Browser, in einem eigenen Tab (`co-auth-asana`). Der gemeinsame Haupt-Tab bleibt unberührt. Hat der co-Browser keine Asana-Cookies, fragt der Befehl einmal, ob er deine Chrome-Cookies für asana.com hineinkopieren darf (sonst wird nichts kopiert), oder er wartet, bis du dich in seinem Fenster angemeldet hast. Er öffnet die Entwicklerkonsole von Asana und das Formular für ein neues Token, benennt das Token `co on <this computer> <date>` und markiert, was für dich übrig bleibt: Du akzeptierst die API-Bedingungen von Asana und klickst auf **Create token**. Danach liest der Befehl das Token aus, prüft es bei Asana und speichert es verschlüsselt, so wie es auch `co env set ASANA_ACCESS_TOKEN <pat> --secret` tut (das geht ebenfalls). Funktioniert ein vorhandenes Token bereits, bleibt es erhalten und es wird kein neues erstellt. Das Token wird nie ausgegeben.

Egal wie der Vorgang endet: Bevor du etwas einfügen sollst, wird der Inhalt des Konsolen-Tabs durch eine einzige Zeile ersetzt, damit das Token nicht auf dem Bildschirm stehen bleibt. Die Asana-Cookies, die der Befehl kopiert hat oder die durch deine Anmeldung entstanden sind, werden wieder aus dem co-Browser gelöscht. Asana-Cookies, die der co-Browser schon vorher hatte, bleiben unberührt.

In manchen Fällen wechselt der Befehl zum Einfügen von Hand: wenn der co-Browser nicht verfügbar ist, wenn er nicht sagen kann, welche Cookies er enthält, wenn er Asana-Cookies hat, aber keine Anmeldung (eine dort eingegebene Anmeldung ließe sich nicht unterscheiden und löschen), oder wenn kein Token zustande kommt (keine Anmeldung, kein Klick auf Create innerhalb von fünf Minuten). Dann öffnet er [https://app.asana.com/0/my-apps](https://app.asana.com/0/my-apps) in deinem Standardbrowser und fragt das Token mit verdeckter Eingabe ab. `co auth asana --paste` geht direkt dorthin und nutzt den co-Browser nie. Ohne Terminal liest der Befehl eine Zeile von der Standardeingabe (`co auth asana --paste < token.txt`) und bricht nach 30 Sekunden ab, wenn nichts kommt.

Ein `ASANA_ACCESS_TOKEN`, das du in deiner Shell exportiert hast, hat Vorrang vor dem gespeicherten. So prüfst du die Verbindung:

```text
$ co asana check
✓ Asana: acting as Alex Chen <alex@atlas.example>
  Workspace: Atlas Studio  1209000000000010
Next: co asana projects
```

`co asana` ohne Unterbefehl gibt dasselbe aus, `co asana --help` zeigt die Befehle.

Das Token handelt mit deinen Berechtigungen. Kommentare, die es schreibt, sind deine, und Asana benachrichtigt die Follower der Aufgabe.

## Zeilen, Namen und GIDs

| Das gibst du an | Daher kommt es |
| --- | --- |
| eine Zeilennummer bei `tasks` | aus der letzten Liste von `co asana projects` |
| eine Zeilennummer bei `task`, `stories` | aus der letzten Liste von `co asana tasks` |
| einen Projektnamen bei `tasks` | der exakte Name, in Anführungszeichen, wenn er Leerzeichen enthält |
| `--workspace` | ein Name oder eine GID aus `co asana check`, nur bei mehreren Workspaces nötig |
| `--assignee` | `me`, eine E-Mail-Adresse oder die GID einer Person |
| eine GID | aus `--ids`, `--json` oder der ersten Zeile von `co asana task` |

Zeilen gelten 15 Minuten und gehören zu dem Konto, das sie aufgelistet hat. Jede Liste gibt `Listing: <id>` aus. Mit `--listing <id>` legst du dich auf eine ältere Liste fest. `update` und `comment` nehmen die GID einer Aufgabe oder eine Zeile, diese aber nur zusammen mit ihrem `--listing`. Mit `--json` werden keine Zeilen gespeichert: Skripte arbeiten mit GIDs.

## Lesen

```text
$ co asana projects
4 projects in Atlas Studio
1.  2026-11-02  Studio  Atlas Website
2.  2026-10-28  Studio  Marketing
3.  2026-10-25  Studio  Events
4.  2026-10-20  Studio  Archive 2025
Listing: 271aa0b04b894c3db8d4a01ff2db881f (15 min; optional --listing ID pins these rows)
Next: co asana tasks 1

$ co asana tasks 1 --assignee me --due-to 2026-11-09
2 open tasks in Atlas Website
1.  open  due 2026-11-07  Alex Chen  Launch checklist
2.  open  due 2026-11-09  Alex Chen  Renew domain
Listing: 4bfe020dd5fa4e1b8460806551f537b1 (15 min; optional --listing ID pins these rows)
Next: co asana task 1
```

Die Zeilen sind ausgerichtete Spalten, der Name steht am Ende. Projekte zeigen den Tag der letzten Änderung, dann Team, `archived` und die GID, soweit vorhanden. Aufgaben zeigen Status, Fälligkeitstag, zugewiesene Person und mit `--ids` die GID. Ist der Name einer Person oder eines Teams länger als 16 Terminalzeichen, endet er mit `…`, damit die Aufgabennamen auf eine Zeile mit 80 Spalten passen. Jede Zeile beginnt weiterhin mit ihrer Nummer (`1.`, `10.`), und genau die nehmen `task 1` und `tasks 1`. Das Textlayout ist für Menschen gedacht. Skripte sollten `--json` lesen, dessen Aufbau sich nicht geändert hat.

In einem Farbterminal zeigt `tasks` den Fälligkeitstag rot, wenn eine offene Aufgabe überfällig ist, gelb, wenn sie heute fällig ist, und blass, wenn sie erledigt ist oder keinen Fälligkeitstag hat. Dein eigener Name (die Person hinter dem Token) ist fett, ein `-` für „nicht zugewiesen“ blass. Auch ohne Farbe (`NO_COLOR`) sagen die Wörter dasselbe.

`tasks` listet offene Aufgaben auf, außer du gibst `--status done` oder `all` an, und zwar höchstens 20 (mit `-n` bis zu 250), die zuletzt geänderten zuerst. Eine Aufgabe ohne Fälligkeitstag fehlt immer, wenn `--due-from` oder `--due-to` angegeben ist. Eine Aufgabe, die zu einer bestimmten Uhrzeit fällig ist, erscheint unter dem lokalen Tag dieser Uhrzeit.

`co asana task <ref>` zeigt Status, zugewiesene Person, Fälligkeitstag, Follower, Projekte, benutzerdefinierte Felder, Link, Beschreibung und Kommentare. `co asana stories <ref>` zeigt alles, was Asana aufgezeichnet hat, das Älteste zuerst und jeweils mit der Person, die es getan hat: Kommentare und Asanas eigene Aktivitäten wie Zuweisungen.

```text
$ co asana stories 1
3 stories on Launch checklist
  2026-11-02 09:00 Priya Nair  assigned: Priya Nair assigned to Alex Chen
  2026-11-02 09:01 Priya Nair  comment_added: Alex, can you own this? The site goes live on the 10th.
  2026-11-02 20:00 Alex Chen  comment_added: Yes, I'll finish it by 7 Nov.
Next: co asana task 1
```

`--json` gibt Asanas eigene Datensätze auf stdout aus und die Zeile `Next:` auf stderr.

## Für co rem: `changes` und `show`

Eine REM-Quelle ist ihr `co`-Befehl (Designentscheidung 081, #3249): REM fragt `co asana changes`, was sich geändert hat, und `co asana show` nach einer einzelnen Aufgabe, und behält von beidem keine Kopie. Beide Befehle sind rein lesend, und du kannst sie selbst ausführen.

`co asana changes --since <time>` listet die Aufgaben auf, die nach diesem Zeitpunkt geändert wurden, die älteste Änderung zuerst. Der Zeitpunkt braucht eine Zeitzone (`2026-11-01T09:00+11:00` oder `...Z`). Fehlt sie, endet der Befehl mit Exit-Code 2, bevor etwas gesendet wird. Standardmäßig liest er die Aufgaben, die dir zugewiesen sind, in jedem Workspace des Kontos (eine Anfrage pro Workspace, mit `--workspace` nur einen). `--project <row, ID or exact name>` lässt sich wiederholen und liest stattdessen jede Aufgabe in diesen Projekten. Bei mehreren Workspaces braucht ein Projektname zusätzlich `--workspace`. Erledigte Aufgaben sind enthalten, denn das Erledigen ist eine Änderung. Das gilt auch für Aufgaben mit einem neuen Kommentar. Gelöschte Aufgaben werden nicht aufgelistet, ebenso wenig Aufgaben, die von dir auf jemand anderen übertragen wurden, außer `--project` nennt ihr Projekt. Liegt `--since` in der Zukunft, endet der Befehl mit Exit-Code 2.

```text
$ co asana changes --since 2026-11-01T00:00+11:00
2 tasks assigned to you changed since 2026-11-01 00:00
  2026-11-02 20:30  1209000000000300  Launch checklist
  2026-11-03 20:55  1209000000000330  Book venue
Next: co asana show 1209000000000300
```

Mit `--json`:

```json
{
  "since": "2026-11-01T00:00:00+11:00",
  "until": "2026-11-21T07:15:56+00:00",
  "items": [
    {"id": "1209000000000300", "time": "2026-11-02T09:30:00.000Z", "title": "Launch checklist",
     "project": "Atlas Website", "link": "https://app.asana.com/0/1209000000000200/1209000000000300"}
  ]
}
```

`until` ist der Zeitpunkt, zu dem das Lesen begann. Gib ihn beim nächsten Mal als `--since` an, dann entgeht dir keine Änderung dazwischen. Eine Aufgabe, die während des Lesens geändert wurde, kann in beiden Listen auftauchen. Behalte deshalb pro `id` und `time` nur einen Eintrag. `time` ist Asanas `modified_at`. Der Wert ist `null`, wenn Asana keinen geschickt hat, und diese Einträge stehen am Ende.

`co asana show <ref>` gibt dasselbe aus wie `co asana task`. Mit `--json` ist es ein einzelner Eintrag in der Form, die REM von jeder Quelle liest:

```json
{
  "id": "1209000000000300",
  "title": "Launch checklist",
  "text": "Final checks before the Atlas site goes live.\n\nComments (oldest first):\n- 2026-11-02T09:01:00.000Z Priya Nair: Alex, can you own this? ...\n- 2026-11-02T09:30:00.000Z Alex Chen (you): Yes, I'll finish it by 7 Nov.\n\n(1 activity record(s) by Asana, such as assignment or completion, not quoted)",
  "author": "Priya Nair", "author_id": "1209000000000101",
  "time": "2026-11-02T09:30:00.000Z",
  "link": "https://app.asana.com/0/1209000000000200/1209000000000300",
  "status": "open", "completed_at": null,
  "assignee": "Alex Chen", "assignee_id": "1209000000000100", "assigned_to_you": true,
  "due": "2026-11-07",
  "projects": ["Atlas Website"],
  "comments": [
    {"author": "Priya Nair", "author_id": "1209000000000101", "you": false,
     "time": "2026-11-02T09:01:00.000Z", "text": "Alex, can you own this? ..."},
    {"author": "Alex Chen", "author_id": "1209000000000100", "you": true,
     "time": "2026-11-02T09:30:00.000Z", "text": "Yes, I'll finish it by 7 Nov."}
  ]
}
```

`text` ist die Beschreibung, danach jeder Kommentar, der älteste zuerst. Hinter deinen eigenen, also denen der Person hinter dem Token, steht `(you)`. Asanas eigene Aktivitäten werden gezählt, nicht zitiert. `you` und `assigned_to_you` vergleichen Asana-Benutzer-IDs, nie Namen, damit niemand mit gleichem Namen für dich gehalten wird (`--json` liest dafür nach, für wen das Token handelt). `author` ist, wer die Aufgabe angelegt hat. `completed_at` ist der Zeitpunkt, zu dem sie erledigt wurde (`null`, solange sie offen ist). Ein späterer Kommentar verschiebt `time` nach hinten, nicht `completed_at`. Ein Beleg `asana:<id>` wird über `show` geöffnet und zeigt die Aufgabe daher so, wie sie jetzt ist. Vergleich `time` mit dem Zeitpunkt, zu dem sie zitiert wurde, um zu sehen, ob sie sich geändert hat. Ist eine Aufgabe gelöscht oder nicht mehr sichtbar, endet der Befehl mit Exit-Code 1.

## Schreiben: erst Vorschau, dann `--yes`

```text
$ co asana update 1209000000001001 --due-on 2026-11-14
Preview — would change Launch checklist. Nothing changed in Asana.
  task:        Launch checklist  1209000000001001
  due:         2026-11-07 → 2026-11-14
Next: co asana update 1209000000001001 --due-on 2026-11-14 --yes

$ co asana update 1209000000001001 --due-on 2026-11-14 --yes
✓ Updated Launch checklist  1209000000001001: due 2026-11-14
Next: co asana task 1209000000001001

$ co asana comment 1209000000001003 "Thanks Bob, Wednesday works"
Preview — would comment on Send logo files. Nothing changed in Asana.
  task:        Send logo files  1209000000001003
  comment:     Thanks Bob, Wednesday works
Next: co asana comment 1209000000001003 'Thanks Bob, Wednesday works' --yes
```

- `update` ändert nur, was du angibst: `--due-on YYYY-MM-DD`, `--done` oder `--open`. Eine Aufgabe, die zu einer bestimmten Uhrzeit fällig ist, lehnt es ab (Exit-Code 2), weil `--due-on` die Uhrzeit löschen würde. Ändere sie in Asana.
- `comment <gid> -` liest den Text von der Standardeingabe. Der Text wird genau so gesendet, wie du ihn angibst, auch mit einem Zeilenumbruch am Ende.
- Ist das Ergebnis eines Schreibvorgangs unbekannt (Asana hat nach dem Senden der Anfrage nicht rechtzeitig oder mit 5xx geantwortet), endet der Befehl mit Exit-Code 1, der Meldung "the change may have been saved. Check before running it again." und einem `Next:`, das die Aufgabe liest. Er sendet die Änderung nie automatisch noch einmal.

## Fehler

Jeder Fehler gibt `✗ <cause>` und einen Befehl mit `Next:` auf stderr aus.

| Exit-Code | Ursache | Ausgabe (Beispiele) | Next |
| --- | --- | --- | --- |
| 1 | kein Token | `ASANA_ACCESS_TOKEN is not set in ~/.co/keys.env. Create a personal access token at https://app.asana.com/0/my-apps; co auth asana saves it (or co env set ASANA_ACCESS_TOKEN <pat> --secret)` | `co auth asana` |
| 1 | Token abgelehnt | `Asana rejected ASANA_ACCESS_TOKEN: Not Authorized. Make a new token at https://app.asana.com/0/my-apps and save it with co auth asana` | `co auth asana` |
| 1 | gespeichertes Token lässt sich nicht öffnen | `ASANA_ACCESS_TOKEN is saved encrypted but cannot be opened: no agent key at ~/.co/keys/agent.key. …` | `co init` (kein Agentenschlüssel), sonst das Token neu speichern |
| 1 | unbekannte oder verborgene Aufgabe | `No Asana task 1209000000009999, or this token cannot see it (… HTTP 404)` | `co asana tasks "<project>"` |
| 1 | Anfragelimit auch nach Wiederholungen | `Read 0 tasks, incomplete; nothing was listed: Asana asked to wait 30 s before the next request (HTTP 429). Try again later` | `co asana check` |
| 1 | Liste mittendrin abgebrochen | `Read 1 task, incomplete; nothing was listed: Asana: Server Error (HTTP 500)` | `co asana check`, erneutes Auflisten ist gefahrlos |
| 1 | Ergebnis des Schreibens unbekannt | `Asana: Server Error (HTTP 500); the change may have been saved. Check before running it again.` | `co asana task <gid>` / `co asana stories <gid>` |
| 2 | Liste veraltet oder fehlt | `No recent Asana projects list to take row 1 from` | `co asana projects` |
| 2 | Zeile beim Schreiben ohne `--listing` | `Row 1 needs the --listing it came from before anything is changed; or give the task gid` | `co asana tasks "<project>"` |
| 2 | unbekannter Projekt- oder Workspace-Name | `No project named 'Website' in Atlas Studio` | `co asana projects` |
| 2 | ungültiges Datum, `--done` zusammen mit `--open` | `--due-on takes a date like 2026-10-16, not '14/11/2026'` | `co asana update --help` |
| 2 | Aufgabe mit Uhrzeit fällig | `Task … is due at a time (…); --due-on would drop the time. Change it in Asana` | `co asana task <gid>` |

## Grenzen

- Kein Anlegen, Löschen, Zuweisen oder Umbenennen, kein Entfernen einer Fälligkeit und kein Verschieben einer Aufgabe, die zu einer bestimmten Uhrzeit fällig ist.
- `tasks` liest jede Seite und filtert lokal. Ein sehr großes Projekt braucht so viele Anfragen, wie es Seiten zu je 100 Aufgaben hat.
- `changes` ohne `--project` sieht nur Aufgaben, die dir jetzt zugewiesen sind. Wird eine Aufgabe auf jemand anderen übertragen, fällt sie weg, ohne dass eine Änderung erscheint.
- `changes` nutzt `modified_at`. Laut Asana-Dokumentation aktualisiert ein neuer oder gelöschter Kommentar diesen Wert, ein bearbeiteter womöglich nicht. Eine solche Aufgabe fehlt dann vielleicht in der Liste.
- Nur persönliche Zugriffstokens, kein OAuth.

## Testen

```bash
pytest tests/unit/test_asana.py tests/unit/test_asana_commands.py   # fake Asana, no network
cd examples/co-asana-evals
co benchmark check co-asana
co eval run co-asana --agent agent.py --skill co-asana --invoke explicit --runs 1 --max-iterations 15
```

Der Eval führt die echten Befehle gegen den synthetischen Workspace aus und erreicht Asana nie. Siehe [examples/co-asana-evals/README.md](https://github.com/openonion/connectonion/blob/main/examples/co-asana-evals/README.md).
