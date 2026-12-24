---
title: "Taugt deine CLI für einen KI-Agenten? (co audit) | ConnectOnion"
description: "co audit bewertet die --help-Seiten jeder CLI samt Unterbefehlen für Agenten: Ausgabe ohne Hängen und ohne Dateien, Usage-Zeile, Beispiele, dokumentierte Flags. Vorabversion 1.8.9."
heading: "`co audit`: Taugt eine CLI für ein Agent-Harness?"
source: "a3f638cfd3d4"
anchors: ["rules-the-same-for-every-program","look-the-standard-co-holds-itself-to-1997","model-review-review","in-ci"]
---

Ein Agent, der ein Kommandozeilen-Tool bedient, hat nur das, was das Tool ausgibt. `co audit` stellt jeder CLI, ob `co` oder einer fremden, eine einzige Frage: Kann ein Agent allein mit der Hilfe dieses Programms den Befehl für eine Aufgabe finden, ihn sicher ausführen und wissen, was er ändern wird?

Nenn den Befehl so, wie du ihn eintippen würdest:

```bash
co audit co                  # all of co (about a minute)
co audit co gmail            # one co group
co audit co onenote          # OneNote help, including numbered pages and read
co audit yt-dlp              # any program on PATH
co audit gh pr --review      # then a model judges each page that passed
co audit co --json
```

Quellcode liest das Audit nie. Es führt `<command> --help` (oder `-h`) aus, öffnet jeden Unterbefehl, den die Seite auflistet, und geht so immer weiter nach unten, viele Seiten gleichzeitig. Jeder Aufruf läuft in einem leeren HOME und einem leeren Arbeitsverzeichnis, ohne Eingabe und ohne API-Schlüssel oder Tokens aus der Umgebung. Danach bewertet es jede Seite nach ihrer Ausgabe. Exit-Code 0 heißt geeignet. Bei Exit-Code 1 wird jedes Problem samt Lösung aufgelistet, und eine Tabelle bewertet jede Regel:

Bei einer Python-CLI, die mit `pip --user` installiert ist, bleibt der ursprüngliche Pfad zu den Python-Benutzerpaketen erhalten, während HOME isoliert wird. Sonst könnte der Einstiegspunkt sein Paket nicht importieren, bevor er die Hilfe ausgibt, und das Audit hielte den Befehl fälschlich für nicht erreichbar.

```
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
  ...
✗ not yet fit for an agent harness: 329 problems
```

## Regeln (für jedes Programm gleich)

| Regel | Nicht bestanden, wenn |
| --- | --- |
| `prints` | `--help` (oder `-h`) nichts ausgibt oder nicht mit Exit-Code 0 endet |
| `hangs` | der Befehl nicht innerhalb von 20 Sekunden zurückkehrt, z. B. weil er auf eine Eingabe wartet |
| `writes` | das Lesen der Hilfe eine Datei angelegt hat (der Befund nennt sie) |
| `usage` | die Usage-Zeile fehlt |
| `example` | kein Beispiel da ist |
| `self_example` | kein Beispiel diesen Befehl selbst ausführt |
| `flags` | ein Beispiel ein Flag nutzt, das die Seite des ausgeführten Befehls nicht dokumentiert |
| `private` | ein Beispiel einen echten Home-Pfad oder eine vollständige 0x-Adresse enthält |
| `params` | eine Option oder ein Argument keine Beschreibung hat |
| `look` | die Seite bei einem zweiten Lauf wie im Terminal eines Menschen andere Wörter enthält oder in einer Pipe farbig ist, bei `co` außerdem, wenn eine Seite im Terminal keine Farbe hat |

`look` ruft jede geprüfte Seite ein zweites Mal auf, mit `FORCE_COLOR=1`, `TERM=xterm-256color` und 100 Spalten. stdout und stderr sind dabei jeweils ein Pseudo-Terminal, sofern die Plattform eines hat (der erste Lauf nutzt `NO_COLOR=1`, `TERM=dumb`, 200 Spalten und Pipes). Ein Audit dauert dadurch etwa doppelt so lange. Beide Ausgabeströme sind Terminals, weil sie es bei einem Menschen auch sind: Solange stderr eine Pipe war, kam das `[env] …/keys.env`, das in einem echten Terminal jeden `co`-Befehl zwei- oder dreimal einleitete, nie beim Audit an (#2008). Wörter werden ohne Farbe, Leerraum und Rahmenzeichen verglichen und in beliebiger Reihenfolge, denn eine auf 100 Spalten verengte Tabelle bricht einen langen Wert neben seiner Beschreibung um. Ein auf `connec…` gekürzter Wert ist ein anderes Wort. Eine schmucklose Seite im Terminal fällt nur bei `co` durch: Viele gute CLIs geben ihre Hilfe absichtlich ohne Farbe aus, und das hindert keinen Agenten.

## Darstellung (der Maßstab, den `co` an sich selbst anlegt, #1997)

Jeder `co`-Befehl gibt über `connectonion/cli/style.py` aus:

- **Palette**: Befehle (Beispiele, Next-Zeilen) fett in Cyan, Zahlen fett, Pfade blass, Warnungen gelb, Fehler fett rot, Abschnittstitel fett unterstrichen. Eine Seite, die als ein einziger String geschrieben ist, läuft durch `style.markup()`.
- **Next-Zeile**: Ein Ergebnis endet mit `Next: <command>`, gezeichnet von `style.next_line`. Farbig ist nur der Befehl, nicht eine Klammer dahinter.
- **Farbe nur nach Rolle**: Jede Konsole wird mit `highlight=False` erstellt (`style.console()` macht das). Der Standard-Highlighter von Rich färbt alles, was nach Zahl, Datum oder Pfad aussieht. So erschien `co 1.9.0a5` nur mit `1.9` in Cyan und ein Datum in drei Teilen. Ein Wort hat eine Farbe oder keine.
- **Titel sind Wörter**: kein Emoji in einem Panel-Titel oder einer Abschnittsüberschrift (`📊 Account Status` wurde zum Abschnitt `Account`).
- **Die erste Zeile gehört dem Befehl**: Beim Start wird nichts ausgegeben, und oben steht keine Zeile doppelt.
- **Statuslayout**: eine Kopfzeile, dann Abschnitte mit einer Zeile pro Eintrag, Details mit `--verbose`.
- **Fortschritt**: `style.progress()`, ein Balken mit i/N, wenn die Gesamtzahl bekannt ist, sonst ein Spinner mit verstrichener Zeit. Außerhalb eines Terminals wird nichts gezeichnet.
- **Schlicht, wo es schlicht sein soll**: keine Escape-Codes bei `NO_COLOR`, in einer Pipe, einem Log oder unter launchd und keine mit `--json`. Die Wörter sind in jedem Fall dieselben.

Zusätzlich zu den Hilfeseiten führt `co audit co` die rein lesenden Statusbefehle aus `audit.STATUS` (`co status`, `co doctor`, `co commands`, `co rem status`, `co auth status`, `co whatsapp check`) auf beide Arten aus. Eine `Next:`-Zeile, die nicht so gezeichnet ist, wie `style.next_line` sie zeichnet, fällt dort durch, ebenso ein Statusbefehl ganz ohne `Next:`-Zeile.

Im Terminal-Lauf einer `co`-Seite oder eines Statusbefehls lässt `look` außerdem durchfallen:

- dieselbe Zeile zweimal unter den ersten fünf (Startgeräusche wie `[env]`)
- in der Ausgabe eines Statusbefehls ein stückweise gefärbtes Wort: zwei Folgen von Buchstaben oder Ziffern in einem durch Leerraum begrenzten Wort mit verschiedenen Stilen, das Kennzeichen automatischer Hervorhebung (Hilfeseiten sind ausgenommen: Typer färbt `--options` und `<metavars>` absichtlich, auch innerhalb eines Pfads)
- ein Emoji in einem Panel-Titel

Unterbefehle liest das Audit aus den Layouts, die echte CLIs ausgeben: Panels von Typer/Rich (jeder Titel außer Options und Arguments), Abschnitte nach Art von `Commands:` (uv, click, kubectl), `CORE COMMANDS` mit `name:`-Zeilen (gh) und `{build,serve}` von argparse. Ein aufgelistetes Wort, dessen Seite Wort für Wort die Seite des übergeordneten Befehls ist, zählt nicht als Befehl.

## Prüfung durch ein Modell (`--review`)

Geprüft werden nur Seiten, die alle Regeln bestehen. Ein reines Textmodell beurteilt fünf Dinge, die eine Regel nicht beurteilen kann: Ist die erste Zeile für Neulinge verständlich? Sagt die Seite, was der Befehl liest oder ändert? Ist das Beispiel realistisch? Ist es einfach? Und wenn der Befehl mit einem aufgelisteten Eintrag arbeitet: Kann man diesen Eintrag kurz benennen, statt eine lange ID des Anbieters oder den ganzen Titel zu kopieren? Befehle, die keine aufgelisteten Einträge auswählen, bestehen die letzte Frage. Zurück kommt eine konkrete Neufassung. Leg `--model` fest, wenn du Läufe vergleichst.

## In der CI

`tests/unit/test_cli_help_contract.py` lässt dieselbe Prüfung bei jedem PR auf `co` laufen und blockiert bei jedem Problem, `look` eingeschlossen. Dazu kommen drei eigene Konventionen: ein festes Wort dafür, was der Befehl ändert, eine `Back:`-Zeile, und jeder Befehl aus `co commands` muss von `co --help` aus erreichbar sein. Der Workflow `help-gate` führt `co audit co --since base.json --review` für die Seiten aus, die ein PR geändert hat, und berichtet, ohne zu blockieren, weil das Urteil eines Modells von Lauf zu Lauf schwankt. Kann das Modell nicht laufen (kein Guthaben, Fehler beim Anbieter), steht in der Job-Zusammenfassung "review unavailable", und der Check trägt eine Warnung. Ein fehlendes Urteil liest sich so nie wie ein Bestanden.

`co rem` behält seine eigenen geprüften Seiten (#1656), die gerade neu geschrieben werden (#1667). `co audit co` meldet deren fehlende Beispiele. Für `look` gilt auch bei ihnen derselbe Maßstab wie bei jeder Seite, außer bei denen in `LOOK_PENDING` im Test. Diese Menge kann nur kleiner werden und ist leer, sobald die Neufassung (#1996) da ist.

Für OneNote gibt es außerdem einen Verhaltenstest im Terminal in `tests/unit/test_onenote.py`: `co onenote ls` → `co onenote pages 2` → `co onenote read 1`. Der Test prüft, dass beide Nummern zu den angezeigten IDs führen, auch wenn zwei Seiten denselben Titel haben. Die Prüfung der Hilfe kann eine fehlende Kurzreferenz melden, aber nicht feststellen, ob eine angezeigte Nummer zum richtigen Eintrag führt.
