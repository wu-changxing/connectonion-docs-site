---
title: "co env: env-Einstellungen ansehen und bearbeiten | ConnectOnion"
description: "Sieh mit co env, woher deine Konfiguration kommt (Werte geschwärzt), setz oder entferne Einstellungen und finde Fehler in einer kaputten keys.env."
heading: "`co env`: die ausgewählte env-Datei ansehen, bearbeiten und reparieren"
source: "23389e762d5d"
anchors: ["what-co-env-shows","set-and-unset-rules","a-broken-file","exit-codes","where-else-the-selected-file-shows-up"]
---

Seit 1.8.4. `co env` arbeitet mit der env-Datei, die für diesen Aufruf ausgewählt ist: standardmäßig die globale `~/.co/keys.env` oder die Datei, die du mit `co --env-file PATH` nennst (siehe [Umgebung auswählen](environment.md)). Der Befehl wählt nie selbst eine Datei aus und fasst die Variablen deiner Shell nie an.

```bash
co env                              # every setting, all values hidden, with its source
co env --json                       # redacted sources as JSON
co env show --reveal                # the same with full values (keep out of shared logs)
co env path                         # the selected file's path, bare, for $(co env path)
co env get OPENAI_API_KEY           # one value, bare, as a command would see it
co env set OPENAI_API_KEY sk-...    # save one setting; creates the file if needed
co env unset OPENAI_API_KEY         # remove one setting
co --env-file ./project.env env     # the same commands on a project file
```

## Was `co env` zeigt

```
Env file: ~/.co/keys.env (global)
SETTING             VALUE               SOURCE
OPENONION_API_KEY    [redacted]          file
MODEL               [redacted]          process (overrides file)
GOOGLE_EMAIL        [redacted]          ignored: process provider record
All values are hidden; use show --reveal for full values.
Next: co env set <KEY> <value>
```

- **SOURCE** sagt, ob eine Einstellung gewinnt. `process overrides file` heißt: Deine Shell exportiert denselben Namen mit einem anderen Wert, und Werte aus dem Prozess gewinnen. `ignored` markiert den Datensatz eines Anbieters, der in der Datei steht, während die Shell einen anderen liefert. Datensätze werden ganz verwendet und nie zusammengeführt (siehe #1444).
- Jeder Wert ist standardmäßig `[redacted]`, auch bei eigenen Namen, Passwörtern und URLs mit Zugangsdaten. `show --reveal` zeigt ausdrücklich die vollen Werte.
- `co env --json` und `co env show --json` geben die Herkunft geschwärzt aus, auch für Anbieter- und ConnectOnion-Einstellungen, die nur im Prozess stehen. JSON lässt sich nicht mit `--reveal` kombinieren.
- `get` gibt ausdrücklich einen einzelnen wirksamen Wert aus. Google- und Microsoft-Felder stammen aus demselben vollständigen Datensatz, den auch die Befehle der Anbieter nutzen. Fehlt ein Feld im Datensatz des Prozesses, wird nicht auf ein anderes Konto in der Datei ausgewichen, sondern der Befehl endet mit Exit-Code 1.
- Die Datei wird so gelesen, wie sie ist. Nichts wird in den Prozess geladen.

## Regeln für `set` und `unset`

`co env set` schreibt die Datei atomar neu, unter derselben Sperre wie das Erneuern der Anbieter-Tokens. Alle Kommentare und unbeteiligten Zeilen bleiben erhalten, Werte mit Leerzeichen kommen in Anführungszeichen, und unter Unix kann nur der Besitzer die Datei lesen (`0600`). Vorhandene Schlüssel werden an ihrer Stelle ersetzt, neue angehängt.

Drei Arten von Namen werden abgelehnt, jeweils mit dem Befehl, den du stattdessen nimmst:

| Name | Warum | Stattdessen |
| --- | --- | --- |
| `AGENT_CONFIG_PATH` | Bestimmt, welches globale Verzeichnis gelesen wird. Eine Datei in diesem Verzeichnis kann das also nicht festlegen | `export AGENT_CONFIG_PATH=/path/to/.co` in deiner Shell |
| `GOOGLE_ACCESS_TOKEN`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_TOKEN_EXPIRES_AT`, `GOOGLE_SCOPES`, `GOOGLE_EMAIL` | Ein Kontodatensatz wird als Ganzes geschrieben. Ein einzeln bearbeitetes Feld könnte zu einem anderen Konto gehören als der Rest | `co auth google` |
| Dieselben fünf Felder `MICROSOFT_*` | Dieselbe Regel | `co auth microsoft` |

`co env unset` auf eines dieser Datensatzfelder entfernt den **ganzen** Datensatz und sagt das auch. Das ist der vorgesehene Weg, ein Konto aus einer Datei zu trennen.

Exportiert deine Shell den Namen, den du gerade gesetzt hast, speichert `set` den Wert trotzdem. Es sagt dir dann, dass der Wert der Shell weiter gewinnt, bis du ihn dort mit `unset` entfernst.

## Eine kaputte Datei

Eine einzige fehlerhafte Zeile in `~/.co/keys.env`, etwa ein eingefügter Schlüssel mit einem überzähligen Anführungszeichen oder eine Zeile ohne `=`, stoppt jeden `co`-Befehl mit Exit-Code 2:

```
~/.co/keys.env: invalid syntax on line 7. Next: co env
```

`co env` ist der eine Befehl, der mit dieser Datei noch läuft. Er wiederholt die Zeilennummer (nie den Inhalt der Zeile, der geheim sein könnte) und endet mit Exit-Code 2, bis du die Zeile in einem Editor reparierst. `co env set` weigert sich, eine Datei neu zu schreiben, die es nicht parsen kann. Die kaputte Zeile geht also nie stillschweigend verloren.

## Exit-Codes

| Exit-Code | Bedeutung | Nächster Befehl (wird ausgegeben) |
| --- | --- | --- |
| 0 | Fertig | `co env set <KEY> <value>`, `co env get <KEY>` oder `co init`, wenn es die globale Datei noch nicht gibt |
| 1 | `get` oder `unset` nannte eine Einstellung, die es nicht gibt | `co env set <KEY> <value>` / `co env` |
| 2 | Ungültiger oder geschützter Name, eine ausdrücklich gewählte Datei fehlt oder eine Datei lässt sich nicht parsen | Der Befehl aus der Meldung: `co env`, `co env set …`, `co auth google` oder ein `export` in der Shell |

`co env path` und `co env get` geben nur den Wert aus, damit sie sich mit `$(...)` kombinieren lassen. Sie sind die beiden Befehle ohne Zeile `Next:`.

## Wo die ausgewählte Datei sonst noch auftaucht

`co status`, `co doctor` und `co keys` sehen in denselben ausgewählten Quellen nach und nennen `co env set …` als Lösung für einen fehlenden Anbieterschlüssel. `co gmail`, `co gdrive`, `co gcalendar`, `co youtube`, `co outlook` und ihre SDK-Clients sagen, welche Datei (oder dass der Prozess) einen unvollständigen Kontodatensatz geliefert hat. Sie verweisen erst auf `co env`, bevor sie dich um eine neue Autorisierung bitten.
