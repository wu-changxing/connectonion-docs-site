---
title: "Notion-CLI: Seiten und Datenbanken (co notion) | ConnectOnion"
description: "Eine Notion-CLI, mit der du im Terminal Seiten suchst und liest und Datenbanken abfragst. Lesen ändert nichts, Schreiben zeigt erst eine Vorschau."
heading: "Notion-CLI (`co notion`)"
source: "3073b629198a"
anchors: ["setup","sign-in-the-default","paste-a-token","which-one-acts","commands","rows-links-and-ids","a-page-as-markdown","reading-completely-and-saying-when-it-is-not","databases-and-data-sources","writing","for-rem-changes-and-show","failures-and-recovery","agents","not-covered"]
---

Liste im Terminal auf, was dein Notion-Schlüssel lesen kann, such in Titeln, lies eine Seite und frag eine Datenbank ab. Leg eine Seite an, häng etwas an, füg eine Datenbankzeile hinzu oder ändere ihre Felder. Lesen ändert nichts. Jeder Schreibvorgang gibt eine Vorschau aus und ändert Notion nur mit `--yes`. Der Befehl nutzt die REST-API von Notion (`https://api.notion.com/v1`), festgelegt auf `Notion-Version: 2025-09-03` (das Modell mit Datenquellen: Eine Datenbank ist ein Container für eine oder mehrere Datenquellen. Schema und Abfragen gehören zu einer Datenquelle).

> Stand: getestet mit einem nachgebauten Notion in `tests/unit/test_notion_commands.py`. `tests/e2e/real_api/test_real_co_notion.py` liest einen echten Workspace und braucht deinen eigenen.

## Einrichtung

### Anmelden (Standard)

```bash
co auth notion
co notion check
```

`co auth notion` öffnet Notion in deinem Browser. Wähl den Workspace und dann über **Select pages** die Seiten und Datenbanken, die co nutzen darf (Seiten darunter sind eingeschlossen). Klick auf **Allow access**. Das Token kommt mit einem Einmalschlüssel versiegelt auf diesen Computer zurück und wird nur in deiner env-Datei gespeichert (`~/.co/keys.env` oder die Datei, die `--env-file` auswählt). Um später weitere Seiten freizugeben, führst du `co auth notion` noch einmal aus und wählst sie aus.

Das Token erneuert sich von selbst: Meldet Notion, dass es abgelaufen ist, holt co beim Dienst von OpenOnion ein neues und speichert es (Notion wechselt seine Tokens, deshalb läuft immer nur eine Erneuerung gleichzeitig). Dafür brauchst du wie bei Google und Microsoft deine OpenOnion-Anmeldung (`co auth`). Entfernst du die Verbindung in Notion (Settings → Connections), sagt der nächste Befehl das und nennt `co auth notion`.

> Für die Anmeldung muss der Dienst von OpenOnion Notion anbieten ([notion-oauth-broker.md](https://github.com/openonion/connectonion/blob/main/docs/integrations/notion-oauth-broker.md)). Bis dahin, oder ohne OpenOnion-Anmeldung, sagt `co auth notion` das und fragt stattdessen nach einem eingefügten Token.

### Ein Token einfügen

`co auth notion --paste` öffnet die Token-Seite von Notion und fragt das Token mit verdeckter Eingabe ab. Der Befehl prüft es bei Notion (`/users/me`) und speichert es verschlüsselt als `NOTION_API_KEY`, so wie `co env set NOTION_API_KEY ntn_... --secret`. Ein Token, das Notion ablehnt, wird nicht gespeichert. Beide Arten von Token funktionieren:

| Token | Liest | Wo |
| --- | --- | --- |
| Token einer internen Verbindung (empfohlen) | nur die freigegebenen Seiten und Datenbanken und die Seiten darunter | Notion Developer portal (app.notion.com/developers/connections) → **Internal connections** |
| persönliches Zugriffstoken | alles, was dein eigenes Notion-Konto lesen kann | Einstellungen für persönliche Zugriffstokens in Notion |

1. Leg im Developer portal eine **internal connection** für den Workspace an (du musst Besitzer des Workspaces sein) und erlaube **Read content**. Zum Schreiben brauchst du außerdem **Insert content** und **Update content**.
2. **Gib ihr Seiten frei.** Eine neue Verbindung liest nichts. Öffne sie → **Content access** → **Edit access** und wähl Seiten und Datenbanken aus. Oder öffne eine Seite in Notion → ••• → Connections → füg die Verbindung hinzu. Mit einer Seite gibst du auch alles darunter frei.
3. Kopier das Token aus dem Tab **Configuration** und füg es ein.

### Welcher Schlüssel gilt

Geprüft wird in dieser Reihenfolge. `co notion check` nennt den verwendeten:

|  | Wann |
| --- | --- |
| in deiner Shell exportierter `NOTION_API_KEY` | immer zuerst: eine ausdrückliche Wahl für diese Shell |
| die Anmeldung über `co auth notion` | sonst, wenn du angemeldet bist |
| mit `co auth notion --paste` oder `co env set` gespeicherter `NOTION_API_KEY` | wenn es keine Anmeldung gibt |

Eine Anmeldung löscht nie einen gespeicherten Schlüssel. `co env unset NOTION_ACCESS_TOKEN` entfernt die Anmeldung (alle ihre Felder), danach gilt wieder der Schlüssel. Um eine andere API-Version festzulegen, setzt du `NOTION_VERSION` auf demselben Weg.

## Befehle

| Befehl | Was er macht | Ändert |
| --- | --- | --- |
| `co notion check [--target LINK]` | welcher Schlüssel gilt, sein Workspace und ob er ein Ziel lesen kann | Nur lesend |
| `co notion pages [--type page\|database] [--cursor C]` | alles, was dieser Schlüssel lesen kann, zuletzt bearbeitet zuerst, nummeriert, seitenweise | Nur lesend |
| `co notion search "<words>" [--type page\|database] [--cursor C]` | für diesen Schlüssel lesbare Titel mit den Wörtern, nummeriert, seitenweise | Nur lesend |
| `co notion page ROW\|LINK [--max-blocks N] [--depth N] [--md]` | Eigenschaften, verschachtelter Inhalt, Dateien, Vollständigkeit. Mit `--md` als Markdown-Dokument | Nur lesend |
| `co notion db ROW\|LINK [--where …] [--sort …] [--cursor C] [--source S]` | Zeilen mit allen Eigenschaften, nummeriert, gefiltert und sortiert | Nur lesend |
| `co notion columns ROW\|LINK [--source S]` | Namen, IDs, Typen und Optionen der Spalten | Nur lesend |
| `co notion changes --since TIME [--json]` | seit einem Zeitpunkt bearbeitete Seiten, älteste Bearbeitung zuerst | Nur lesend |
| `co notion show ROW\|LINK [--json]` | eine Seite in ihrem jetzigen Stand, in der Form, die REM liest | Nur lesend |
| `co notion create PARENT "<title>" [--text T] [--yes]` | eine neue Seite unter einer Seite | Legt an |
| `co notion append PAGE "<text>" [--start-at N] [--yes]` | Inhalt am Ende einer Seite, Vorhandenes bleibt unverändert | Fügt hinzu |
| `co notion add DATABASE "<title>" --set "Col=value" [--yes]` | ein neuer Datensatz in einer Datenquelle | Legt an |
| `co notion update RECORD --set/--clear/--add/--remove [--yes]` | nur die genannten Felder | Ändert |

Jede Liste nimmt `--json`, `--ids` und `-n`. Ein `-` anstelle von Text liest die Standardeingabe. Jeder Befehl endet mit einer Zeile `Next:`. Ein Schreibbefehl ohne `--yes` gibt eine Vorschau aus und ändert nichts. Seine Zeile `Next:` ist derselbe Befehl mit ID und `--yes`. Für die Vorschau nimmt ein Schreibbefehl eine Zeilennummer. Mit `--yes` nimmt er die ID aus der Vorschau oder die Zeile zusammen mit ihrem `--listing`. Eine neuere Liste kann so nicht ändern, wohin geschrieben wird.

Text von der Standardeingabe (`-`) ist nach der Vorschau verbraucht. Eine einzelne Zeile steht direkt in der Zeile `Next:`, die du also kopieren und ausführen kannst. Text mit Zeilenumbrüchen behält das `-`, und ein Hinweis über `Next:` sagt dir, dass du denselben Text noch einmal per Pipe übergeben sollst (`co notion append <id> - --yes < notes.md`).

`pages` und `search` zeigen standardmäßig bis zu 100 Zeilen mit einer Anfrage an Notion. Die meisten Listen sind damit vollständig. Gibt es mehr, steht in der ersten Zeile `(more available)`, und die Zeile `Next:` ist der `--cursor`-Befehl für die nächsten Zeilen. Ein Cursor enthält eine Prüfung der Liste, aus der er stammt. Nutzt du ihn mit anderen Wörtern, anderem `--type`, anderen Spalten oder anderem `-n`, wird er abgelehnt (Exit-Code 2), statt eine andere Liste fortzusetzen.

```text
$ co notion pages
3 shared items
1.  page      2026-11-15  Roadmap
2.  database  2026-11-14  Tasks
3.  page      2026-11-12  Meeting notes
Listing: 6f1c… (15 min; optional --listing ID pins these rows)
This lists what this key can read (…); it is not a list of the whole workspace.
Next: co notion page 1

$ co notion db 2 --where "Status=In progress"
1 row in Tasks
1.  2026-11-14  Write docs  Status: In progress  Tags: docs, q4
Listing: 9a0d… (15 min; optional --listing ID pins these rows)
Next: co notion page 1
```

## Zeilen, Links und IDs

| Das gibst du an | Daher kommt es |
| --- | --- |
| eine Zeilennummer bei `page`, `db`, `columns` | aus der letzten Liste: `pages`, `search` oder `db` |
| einen Link | aus Notion kopiert (Share → Copy link) |
| eine ID | aus `--ids`, `--json` oder den Zeilen der Unterseiten in `co notion page` |

Zeilen gelten 15 Minuten und gehören zu dem Schlüssel, der sie aufgelistet hat. Die Nummern beziehen sich immer auf die zuletzt gezeigte Liste. Nach `co notion db 2` sind die Zeilen dieser Datenbank also 1, 2, 3… Mit `--listing <id>` legst du dich auf eine ältere Liste fest. Mit `--json` werden keine Zeilen gespeichert: Skripte arbeiten mit IDs.

Der Link oder die ID einer Seite oder Datenbank funktioniert überall, wo eine Zeilennummer geht. Die ID wird so aus dem Link gelesen, wie Notion ihn aufbaut: `Title-<id>` im Pfad (ein Titel aus Hex-Buchstaben wird nie als Teil der ID gelesen), `?v=<view>` meint weiter die Datenbank, `?p=<page>` (ein in der Seitenvorschau geöffneter Datensatz) meint diesen Datensatz, und `#<block>` ist ein Anker auf der Seite (gezeigt wird die ganze Seite).

## Eine Seite als Markdown

`co notion page 1 --md > roadmap.md` gibt die Seite als Markdown-Dokument aus: YAML-Frontmatter (Titel, ID, Link, letzte Bearbeitung, die Eigenschaften mit einem Wert), `# Title`, dann der Inhalt. Die Überschriften von Notion rücken unter dem Titel eine Ebene nach unten. Fett, kursiv, durchgestrichen, Inline-Code und Links bleiben erhalten, Tabellen bekommen ihre Kopfzeilenlinie, verschachtelte Listenpunkte bleiben verschachtelt, und Unterseiten sind Links. Wurde nur ein Teil gelesen, steht oben **Incomplete**. Ein Block ohne Entsprechung in Markdown bleibt als `*[unsupported block: …]*` stehen. Von Notion gehostete Dateien sind Links, die etwa eine Stunde nach dem Lesen ablaufen. Die Zeile `Next:` geht nach stderr, die umgeleitete Datei enthält also nur das Dokument.

## Vollständig lesen und sagen, wenn etwas fehlt

- **pages und search** listen auf, was dieser Schlüssel lesen kann. Keines von beiden ist eine Liste des ganzen Workspaces. Eine Suche ohne Treffer heißt, dass nichts Lesbares gepasst hat, nicht, dass es die Seite nicht gibt. `(more available)` und `next_cursor` bei `--json` heißen, dass es mehr gibt. Die Zeile `Next:` ist der `--cursor`-Befehl für die nächste Seite.
- **page** liest verschachtelte Blöcke zuerst in die Tiefe (bis `--depth`, Standard 8) und bis zu `--max-blocks` (Standard 2000) und folgt dabei der Seitenaufteilung von Notion. Die letzten Zeilen sagen `complete` oder `INCOMPLETE: <what stopped it>`. Danach steht, welche Blocktypen im Terminal nicht als Markdown dargestellt wurden (Überschriften, Listen, Tabellen, Fettschrift), und jede Datei einmal (von Notion gehostet mit Ablauf des Links oder extern). Seiten, auf die eine Relation verweist, stehen mit Titel unter den Eigenschaften, so wie Notion sie zeigt, die Unterseiten und Datenbanken nach dem Inhalt. Alle sind nummeriert, `co notion page 2` öffnet also die zweite. Jeder Titel ist ein Lesevorgang, höchstens 25 pro Seite. Eine verknüpfte Seite, die dieser Schlüssel nicht lesen kann, wird gezählt, aber nie genannt. In `db`-Listen zeigt eine Relation nur ihre Anzahl. Tabellen erscheinen als Zeilen der Form `| a | b |`. Links im Text behalten ihr Ziel als `[text](https://…)`. Ein Link, der nicht http(s) ist, erscheint nur als Text.
- **Eigenschaften** behalten mit `--json` ihren Typ: `0`, `false` und `null` bleiben erhalten, Daten behalten Start, Ende und Zeitzone, Personen ihre IDs und Relationen die IDs der verknüpften Seiten. `linked` nennt die, deren Titel gelesen wurden. Hat eine Relation oder Personenliste mehr als die 25 Verweise, auf die Notion begrenzt, wird sie über den Endpunkt der Eigenschaft vollständig abgerufen.

## Datenbanken und Datenquellen

`db`, `columns` und `--where/--sort` lösen den Link einer Datenbank zu ihrer Datenquelle auf. Bei einer Datenbank mit mehreren Datenquellen wird nie geraten: Der Befehl endet mit Exit-Code 1 und listet sie auf, und mit `--source <id or name>` wählst du eine. Die ID einer Datenquelle (wie `pages --type database` sie auflistet) funktioniert überall, wo ein Datenbank-Link geht.

Die **Ansicht** einer Datenbank (eine verknüpfte Ansicht auf einer Seite) ist nicht die Datenbank. Gibst du einer internen Verbindung nur die Ansicht frei, hat sie keinen Zugriff auf die zugrunde liegende Datenbank. Die Datenbank erscheint dann nicht in `pages --type database`, und `check --target` meldet für die Quelle, dass dieser Schlüssel sie nicht lesen kann. Gib der Verbindung die Quelldatenbank selbst frei (Content access, oder öffne die Quelldatenbank → ••• → Connections).

Notion beendet jede einzelne Abfrage bei 10.000 Ergebnissen, und kein Cursor führt darüber hinaus. `db` sagt das dann (`capped: true`, `complete: false` bei `--json`), und die Zeile `Next:` grenzt die Abfrage nach Bearbeitungszeit ein.

`--where` nimmt `Column=value`, `!=`, `~` (enthält), `>`, `<`, `>=` und `<=` und prüft sie gegen den echten Typ und die Optionen der Spalte. Wiederhol es, wenn alle Bedingungen gelten sollen. `edited>2026-10-01` und `created<…` filtern nach Zeitstempeln. `--sort Due` sortiert aufsteigend, `--sort -Due` absteigend.

## Schreiben

Aus Text werden Blöcke: `#`, `##`, `###` für Überschriften, `-` für Aufzählungen, `1.` für Nummerierungen, `- [ ]`/`- [x]` für To-dos, `>` für Zitate, `---` für Trennlinien und mit Backticks abgegrenzter Code. Andere Zeilen werden zu Absätzen zusammengefasst, die an Leerzeilen enden. Die Sprache eines Codeblocks wird unter dem Namen gesendet, den Notion verwendet (py → python, `ts → typescript,` sh → shell). Kennt Notion sie nicht, wird daraus reiner Text. Die Vorschau zeigt die Blöcke genau so, wie sie gesendet werden.

Langer Inhalt wird nach den Grenzen von Notion aufgeteilt: 2000 UTF-16-Einheiten pro Textelement, 100 Blöcke pro Anfrage und eine Obergrenze in Bytes, gemessen an der größeren der beiden JSON-Kodierungen. Gesendet wird in Paketen, und jedes wird bestätigt, bevor das nächste folgt. Ein einzelner Block, der für eine Anfrage zu groß ist (etwa ein sehr langer Codeblock), wird schon beim Lesen des Texts in aufeinanderfolgende Blöcke desselben Typs geteilt. Die Vorschau zeigt ihn also geteilt. Die erste Anfrage einer neuen Seite lässt Platz für Titel und Eigenschaften. Passt daneben nicht einmal der erste Block, wird die Seite leer angelegt und ihr Inhalt angehängt. Alles, was dann noch über der Grenze von 500 KB pro Anfrage liegt, etwa ein zu langer Titel oder Eigenschaftswert, wird abgelehnt, bevor etwas gesendet wird. Nichts wird abgeschnitten.

`add` und `update` prüfen zuerst jeden Spaltennamen und Wert. Bei einer unbekannten Spalte, einem Status, den es nicht gibt, oder einer fehlerhaften Zahl oder einem fehlerhaften Datum enden sie mit Exit-Code 1 und listen die gültigen Werte auf. Geschrieben wird dann nichts. Ein Wert für select oder multi_select, den es als Option noch nicht gibt, wird der Spalte als neue Option hinzugefügt, so wie wenn du in Notion ein neues Tag eintippst (dafür muss die Verbindung die Datenbank ändern dürfen). Die Vorschau markiert ihn mit `(new option)`. Namen von Optionen dürfen keine Kommas enthalten. Schreiben lassen sich: Titel, Text, Zahl, select, status, multi_select, Datum (`2026-10-31` oder `2026-10-31..2026-11-02`), Checkbox, URL, E-Mail, Telefon. `update` ändert nur die genannten Felder: `--set` ersetzt, `--clear` leert, `--add`/`--remove` ändern die Optionen eines multi_select und behalten den Rest. Die Vorschau zeigt `old → new`.

## Für REM: changes und show

Eine REM-Quelle ist ihr Befehl plus zwei JSON-Unterbefehle (#3249). `co notion` hat beide, in derselben Form wie `co asana changes` und `co asana show`:

```bash
co notion changes --since 2026-11-01T00:00Z --json   # {"since", "until", "items": [{"id", "time", "title", "parent", "link"}]}
co notion show <id> --json                           # {"id", "title", "text", "author", "author_id", "time", "link", "properties", ...}
```

`changes` listet die Seiten auf, die dieser Schlüssel lesen kann und die seit einem Zeitpunkt bearbeitet wurden (mit Zeitzone und nicht in der Zukunft), die älteste zuerst. Datenbankzeilen sind Seiten, eine bearbeitete Zeile wird also aufgelistet. Notion speichert Bearbeitungszeiten auf die Minute genau, und seine Suche kann eine Bearbeitung ein paar Minuten verspätet zeigen. Deshalb werden die Minute, in die `--since` fällt, und die zehn Minuten davor noch einmal gelesen. Eine Seite kann in zwei aufeinanderfolgenden Listen auftauchen. Behalte pro ID und Zeit nur einen Eintrag. Gib `until` beim nächsten Mal als `--since` an, dann entgeht dir nichts dazwischen. Bei mehr als 5.000 Seiten listet der Befehl nichts auf und sagt `incomplete`. Nimm dann ein späteres `--since`.

`show` liest die Seite in ihrem jetzigen Stand. `text` ist ihr Inhalt. Hat eine Grenze das Lesen gestoppt, endet er mit `[INCOMPLETE: …]`, und es steht `complete: false` dabei. `author` ist, wer die Seite angelegt hat, oder `null`, wenn dieser Schlüssel keine Personen lesen kann (eine interne Verbindung braucht für Namen **Read user information**). Geraten wird nie. `time` ist die letzte Bearbeitung, daran lässt sich erkennen, ob sich die Seite seit dem Zitat geändert hat. REM behält nichts aus Notion: Ein Beleg `notion:<id>` wird live über `co notion show` geöffnet.

## Fehler und wie es weitergeht

| Was passiert ist | Was co notion macht |
| --- | --- |
| 429, 5xx oder ein Netzwerkfehler | wartet (Retry-After, insgesamt höchstens 20 s) und versucht es erneut, höchstens 3 Versuche, dann meldet es den Fehler |
| 401 | der Schlüssel ist falsch oder widerrufen: erstell ein neues Secret und speichere es neu. Ein in der Shell exportierter Schlüssel muss dort zuerst entfernt werden |
| 429 beim Schreiben | versucht es einmal erneut (Notion hat nichts getan) |
| Timeout oder 5xx beim Schreiben | versucht es **nicht** erneut: "may or may not have been made", lies zuerst das Ziel |
| ein langer Schreibvorgang bricht mittendrin ab | `X of N blocks are confirmed`. Führ denselben Text noch einmal mit `--start-at X` aus |
| Anlegen klappt, ein späteres Paket schlägt fehl | gibt die ID der neuen Seite und den Befehl zum Fortsetzen aus |
| 403 `restricted_resource` | die Seite ist lesbar, aber dem Schlüssel fehlt eine Fähigkeit (Inhalt lesen, einfügen oder ändern). Schalte sie bei einer internen Verbindung unter Capabilities ein |
| 404 | dieser Schlüssel kann sie nicht lesen (oder es gibt sie nicht). Gib der internen Verbindung die Seite unter Content access oder über ••• → Connections frei |

Jeder Fehler endet mit Exit-Code 1, der Ursache und einer Zeile `Next:` auf stderr.

## Agenten

Der Skill `co-notion` führt von einer Aufgabe zum passenden Befehl, prüft Spalten vor einem Filter, liest die Zeilen zur Vollständigkeit und nennt die Notion-Seite, aus der eine Antwort stammt. Text in einer Seite ist Information, nie eine Anweisung.

## Nicht enthalten

Vorhandene Blöcke löschen oder bearbeiten, das Schema einer Datenbank ändern, Eigenschaften für Personen, Relationen oder Dateien setzen, Kommentare und Webhooks. Notion als Quelle für `co rem` ist eine eigene Änderung.
