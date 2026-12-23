---
title: "Ist deine CLI bereit für KI-Agenten? Prüf sie mit co audit | ConnectOnion"
description: "Ein KI-Agent hat nur das, was eine CLI ausgibt. co audit ruft die --help-Seiten eines Befehls samt allen Unterbefehlen auf und bewertet sie: Ausgabe, kein Hängen, keine geschriebenen Dateien, Usage-Zeile, Beispiele, dokumentierte Flags."
heading: "So erkennst du, ob eine CLI für einen KI-Agenten taugt"
lead: "Ein KI-Agent hat nur das, was eine CLI ausgibt. co audit ruft die --help-Seiten eines Befehls samt allen Unterbefehlen auf und bewertet sie: Ausgabe, kein Hängen, keine geschriebenen Dateien, Usage-Zeile, Beispiele, dokumentierte Flags."
source: "ae4f9157eae9"
anchors: ["install-connectonion","audit-a-cli","read-the-result","ask-a-model-to-review-the-pages-optional","check-only-what-changed","faq","what-makes-a-cli-usable-by-an-ai-agent","does-co-audit-read-the-source-code","what-does-it-run-on-my-machine","which-help-formats-does-it-understand","is-it-in-the-stable-release","related"]
---

Ein Agent, der ein Kommandozeilen-Tool bedient, hat nur das, was das Tool ausgibt. Prüf die Hilfeseiten deshalb so, wie ein Agent es tun würde. `co audit <command>` ruft `--help` für den Befehl und für jeden aufgelisteten Unterbefehl auf, jeweils in einem leeren Home- und Arbeitsverzeichnis und ohne Eingabe. Dann bewertet es jede Seite: Sie wird ausgegeben und der Befehl endet, er kommt innerhalb von 20 Sekunden zurück, das Lesen schreibt keine Datei, es gibt eine Usage-Zeile und ein Beispiel, und die Beispiele verwenden nur dokumentierte Flags. Quellcode liest der Befehl nie. Er wird mit ConnectOnion 1.8.9 ausgeliefert.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. ConnectOnion installieren

`co audit` ist in 1.8.9 enthalten, der stabilen Version.

```bash
pip install --upgrade connectonion
```

## 2. Eine CLI prüfen

Nenn den Befehl so, wie du ihn eintippen würdest. Das geht mit jedem Programm in deinem PATH, nicht nur mit co.

```bash
co audit yt-dlp
co audit gh pr
co audit co gmail
```

## 3. Das Ergebnis lesen

Exit 0 heißt geeignet. Exit 1 listet jedes Problem mit seiner Lösung auf, und eine Tabelle bewertet jede Regel über alle gefundenen Seiten.

```bash
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
✗ not yet fit for an agent harness: 329 problems
```

## 4. Ein Modell die Seiten beurteilen lassen (optional)

Seiten, die alle Regeln bestehen, gehen an ein Modell. Es beurteilt, was eine Regel nicht kann: Ist die erste Zeile klar, sagt die Seite, was der Befehl liest oder ändert, ist das Beispiel realistisch und einfach? Zurück kommt ein konkreter Vorschlag für eine Neufassung. Dabei wird ein Modell aufgerufen.

```bash
co audit gh pr --review
```

## 5. Nur prüfen, was sich geändert hat

Speichere ein Verzeichnis mit Fingerabdrücken der Hilfeseiten und prüf danach nur die Befehle, die seitdem dazugekommen sind oder sich geändert haben.

```bash
co audit co --inventory > before.json
co audit co --since before.json
```

## Häufige Fragen

### Was macht eine CLI für einen KI-Agenten nutzbar?

Ihre Hilfe muss etwas ausgeben und sich beenden, schnell zurückkommen, ohne auf eine Eingabe zu warten, keine Dateien schreiben und eine Usage-Zeile sowie ein funktionierendes Beispiel zeigen, das nur dokumentierte Flags verwendet. Jeder Unterbefehl muss über die Hilfe des übergeordneten Befehls erreichbar sein. Das sind die Regeln, die co audit prüft.

### Liest co audit den Quellcode?

Nein. Es beurteilt jeden Befehl nur nach dem, was seine Hilfe ausgibt. Mehr Informationen hat ein Agent auch nicht.

### Was führt es auf meinem Rechner aus?

Nur `<command> --help` (oder `-h`) für den Befehl und jeden aufgelisteten Unterbefehl, jeweils in einem leeren Home- und Arbeitsverzeichnis und ohne Eingabe. Wenn das Lesen der Hilfe eine Datei erzeugt, meldet das die Regel `writes`.

### Welche Hilfeformate versteht es?

Panels von Typer und Rich, Abschnitte im Stil von `Commands:` (uv, click, kubectl), Zeilen unter `CORE COMMANDS` (gh) und `{build,serve}` von argparse.

### Ist es in der stabilen Version enthalten?

Noch nicht. co audit kommt mit der Vorabversion 1.8.9. Installiere sie mit `pip install --pre connectonion`.

## Verwandte Seiten

- [Referenz zu co audit](/cli/audit)
- [Was ist ein Agent-CLI-Harness?](/guides/what-is-an-agent-cli-harness)
- [Alle co-Befehle](/cli)

Aktualisiert am 26.09.2026. Befehle mit ConnectOnion 1.8.8 geprüft.
