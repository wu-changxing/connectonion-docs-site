---
title: "Befehl auf entferntem KI-Agenten ausführen (co call) | ConnectOnion"
description: "Führ aus der Shell einen einzelnen Befehl auf einem entfernten Agenten aus und gib das Ergebnis aus. Ohne LLM, ohne Sitzung, wie eine Kommandozeile auf einem anderen Rechner."
heading: "co call"
lead: "Führ aus der Shell einen einzelnen Befehl auf einem entfernten Agenten aus und gib das Ergebnis aus. Ohne LLM, ohne Sitzung, wie eine Kommandozeile auf einem anderen Rechner."
source: "ef21f3611bd6"
anchors: ["quick-start","how-it-works","gated-by-the-remotes-whitelist","driving-a-remote-browser","options","scripting","identity","when-to-use","see-also"]
---

## Schnellstart

```bash
co call 0x3d40... co status
co call 0x3d40... co browser go_to https://example.com
co call --out shot.png 0x3d40... co browser take_screenshot
co call 0x3d40... uptime
```

`co call` ist das **entfernte Gegenstück zu `co browser`**: Was `co browser take_screenshot` auf diesem Rechner macht, macht `co call <address> co browser take_screenshot` auf einem entfernten Agenten. Die Verben sind dieselben, nur steht vorn eine Adresse.

## So funktioniert es

```text
co call <address> <command...>
        │           │
        │           └── runs on the REMOTE agent, verbatim
        └────────────── the agent's 0x address (or an announced alias)
```

Der Befehl läuft über denselben authentifizierten WebSocket wie der Python-Client `connect()` (direkt oder über das Relay). Der entfernte Agent führt ihn auf seinem Weg für direkte Ausführung aus, und die rohe Ausgabe kommt unverändert zurück. Dahinter steckt:

```python
connect(address).call("bash", command="<command...>")
```

## Die Whitelist des entfernten Agenten entscheidet

Was laufen darf, bestimmt die Gegenseite: Jeder `co call` wird mit der Whitelist unter **`permissions` in der `.co/host.yaml` dieses Agenten** abgeglichen. Nach derselben Liste führt auch sein eigenes LLM Befehle ohne Rückfrage aus. `co ...`-Befehle (auch `co browser <verb>`) stehen standardmäßig auf der Whitelist, ebenso rein lesende Shell-Befehle. Alles, was nicht auf der Liste steht, kommt als Fehler zurück:

```bash
$ co call 0x3d40... rm -rf /
blocked: command not in the permission whitelist. Allow it by adding a rule to .co/host.yaml permissions.
$ echo $?
1
```

Um mehr freizugeben, bearbeitest du die Whitelist **auf der Gegenseite** (`.co/host.yaml`) und ergänzt zum Beispiel `"Bash(git status)"`.

## Einen entfernten Browser steuern

Die Browsersteuerung läuft über `co browser`. Auf der Gegenseite spricht dieser Befehl mit deren dauerhaft laufendem Browser-**Daemon**, einem eigenen Prozess, der Tabs und Lebenszyklus selbst verwaltet:

```bash
co call 0x3d40... co browser go_to https://news.ycombinator.com
co call 0x3d40... co browser click "text=login"
co call --out home.png 0x3d40... co browser take_screenshot
```

Ein Screenshot kommt als base64 zurück. `co call` erkennt ein Bild als Ergebnis und speichert es, mit `--out PATH` dort, sonst unter `./screenshot.png`. Danach gibt es den Pfad aus.

## Optionen

Optionen stehen **vor** der Adresse. Alles nach der Adresse ist wörtlich der entfernte Befehl und behält seine eigenen Flags, `co call 0x.. ls -la` funktioniert also.

| Option | Standard | Beschreibung |
| --- | --- | --- |
| --out PATH | ./screenshot.png | Speichert ein Bild (Screenshot) unter PATH |
| --timeout SEC | 60 | Wie viele Sekunden auf das Ergebnis gewartet wird |
| --relay URL | wss://oo.openonion.ai | Relay-Server |

## In Skripten

Sauberes stdout und normale Exit-Codes, du kannst also gefahrlos pipen und verzweigen:

```bash
status=$(co call 0x3d40... co status)
co call 0x3d40... co browser get_links_from_page | grep github
co call --out /tmp/s.png 0x3d40... co browser take_screenshot && open /tmp/s.png
```

Exit-Codes: `0` ok · `1` Fehler (Tool-Fehler / nicht auf der Whitelist / Verbindung) · `2` falsche Verwendung.

## Identität

`co call` signiert die Anfrage mit deiner lokalen Identität (`.co` im Projekt, sonst `~/.co`). Die braucht die Gegenseite, wenn sie mit einer strengen Vertrauensstufe läuft. Für Agenten mit open oder careful sind keine Schlüssel nötig, dort geht es ohne weitere Einrichtung.

## Wann du was nimmst

- **co call**: Du kennst den genauen Befehl und willst das Ergebnis sofort (Skripte, ein Agent steuert einen anderen, Schritte einer Fernsteuerung).
- **Python `connect().input(prompt)`**: Du gibst dem entfernten Agenten eine offene Aufgabe und überlässt die Schritte seinem LLM. Siehe [Mit Agenten verbinden](/connect).

### Siehe auch

- [connect() und remote.call()](/connect): die Python-API hinter diesem Befehl
- [co browser](/tools/browser): die lokale Browser-CLI, der dieser Befehl nachgebildet ist
- [host()](/host): die Whitelist konfigurieren, an der jeder Aufruf geprüft wird
