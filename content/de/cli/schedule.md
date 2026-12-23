---
title: "co schedule: wiederkehrende Aufgaben für Agenten | ConnectOnion"
description: "Trag wiederkehrende Aufgaben in .co/schedule.yaml ein. Mit co schedule siehst du sie, prüfst sie, führst sie sofort aus, pausierst sie und setzt sie fort."
heading: "Geplante Aufgaben: `.co/schedule.yaml` und `co schedule`"
source: "ac0cc05dafaf"
anchors: ["quick-start","entry-fields","how-it-runs","seeing-and-controlling-it-co-schedule","where-results-go"]
---

Ein Agent kann nach seiner eigenen Uhr arbeiten: jeden Montag um 9 ein Bericht, alle 15 Minuten ein Abgleich. Den Zeitplan schreibst du in `.co/schedule.yaml`. Der gehostete Agent (das Skript, das `host(...)` aufruft, lokal oder nach `co deploy`) führt ihn aus. `co schedule` zeigt ihn an und lässt dich einen Eintrag ausführen, pausieren oder fortsetzen.

Die Uhr läuft im Prozess des Agenten selbst. Deshalb funktioniert das unter macOS, Windows und Linux gleich, ohne dass du cron oder systemd einrichtest (#521).

## Schnellstart

```yaml
# .co/schedule.yaml
- name: morning report
  at: "Mon 09:00"
  tz: Australia/Sydney
  run: "Summarise last week's orders and email the team"

- name: sync
  every: 15m
  exec: "python scripts/sync.py"
```

```bash
co schedule check        # does the scheduler read it the way you meant?
co schedule              # what runs next, what ran last, how it went
```

Starte den gehosteten Agenten (`python agent.py`, wenn die Datei `host(...)` aufruft, oder `co deploy`), und die Einträge laufen ab dann.

## Felder eines Eintrags

| Feld | Bedeutung |
| --- | --- |
| `name` | So wird der Eintrag angezeigt und angesprochen (`co schedule run <name>`). Standard ist der Text von `run` oder `exec`. Muss eindeutig sein. |
| `run` | Ein Prompt. Er läuft als Runde des Agenten auf demselben Weg wie eine Nachricht an den Agenten und landet wie jede andere Sitzung in `.co/session_results.jsonl`. |
| `exec` | Ein Shell-Befehl, der im Projektverzeichnis läuft. Festgehalten wird der Exit-Code, bei einem Fehler auch das Ende von stderr. Nimm das für deterministische Arbeit: Wenn ein Modell sagt „ich habe das Skript ausgeführt“, ist das kein Beleg, dass es lief (#709). Das Limit sind 10 Minuten. Danach werden der Befehl und alles, was er gestartet hat, beendet, und der Lauf wird als `failed` festgehalten. |
| `every` | Ein Abstand: `30s`, `15m`, `2h`, `1d`. Muss größer als null sein. |
| `at` | Eine Uhrzeit: `"09:00"` (täglich) oder `"Mon 09:00"` (wöchentlich). |
| `tz` | IANA-Zeitzone für `at`, z. B. `Australia/Sydney`. Standard ist UTC. |

Jeder Eintrag braucht genau eines von `run` und `exec` und eines von `every` und `at`.

## So läuft es ab

- **Ein Takt pro Minute.** Jede Minute sucht der Agent die fälligen Einträge, markiert jeden in `.co/schedule-state.json` als `running` und führt jeden als eigene Aufgabe aus. Ein langsamer Eintrag hält nie einen anderen auf, und ein übernommener Eintrag startet auch dann, wenn die eigene Verwaltungsarbeit des Takts fehlschlägt.
- **Immer nur eine Ausführung.** Läuft ein Eintrag noch, wenn er wieder fällig wird, wird er übersprungen, und das Log sagt es. Bei einem Eintrag, der jedes Mal überzieht, ist der Abstand falsch gewählt.
- **Nachholen, einmal.** Ein Lauf, den der Agent verpasst hat, weil er nicht lief, startet beim nächsten Takt, und zwar einmal, egal wie viele es waren. Ein neuer `at`-Eintrag holt keine Termine nach, die vor seiner Anlage lagen.
- **Ein Zeitplaner pro Cluster.** Mit `--workers N` übernimmt ein Worker jeden Takt. Ein Eintrag wird also nicht N-mal gestartet.
- **Änderungen gelten sofort.** Die Datei wird bei jedem Takt neu gelesen. Schreibt der Agent im laufenden Betrieb einen Eintrag in `schedule.yaml`, startet dieser ohne Neustart.
- **Ein fehlerhafter Eintrag fällt weg und stoppt nichts.** Er wird beim Start und von `co schedule check` gemeldet. Die anderen Einträge laufen weiter.

## Ansehen und steuern: `co schedule`

| Befehl | Was er macht | Schreibt |
| --- | --- | --- |
| `co schedule` / `co schedule list` | jeder Eintrag: Rhythmus, nächster Lauf, letzter Lauf, Status, Fehlergrund, Sitzungs-ID, pausiert. `--json` für Skripte. | nichts |
| `co schedule check` | prüft `schedule.yaml` genau so, wie der Zeitplaner sie liest. Exit-Code 1 mit den Namen aller ignorierten Einträge | nichts |
| `co schedule run <name>` | führt den Eintrag beim nächsten Takt aus, auch wenn er pausiert oder nicht fällig ist. Läuft er gerade, dann beim ersten Takt nach dem Ende dieses Laufs | Zustand des Zeitplans |
| `co schedule pause <name>` | der Eintrag startet nicht mehr | Zustand des Zeitplans |
| `co schedule resume <name>` | der Eintrag läuft wieder nach Plan | Zustand des Zeitplans |

`run`, `pause` und `resume` schreiben `.co/schedule-state.json`, nie `schedule.yaml`. Die Zustandsdatei gehört zu dem Rechner, auf dem der Agent läuft, und wird beim Deployen nicht überschrieben. Eine Pause übersteht also Neustarts und Deployments. Der laufende Agent setzt sie beim nächsten Takt um, also innerhalb einer Minute. Führ die Befehle im Projektverzeichnis des Agenten aus, auf dem Rechner, auf dem er läuft.

Die Home-Seite des Agenten zeigt denselben Zustand im Abschnitt **Scheduled**: läuft, pausiert, wann er zuletzt lief und warum ein Lauf fehlgeschlagen ist.

## Wo die Ergebnisse landen

| Datei | Enthält |
| --- | --- |
| `.co/schedule-state.json` | pro Eintrag: letzter Lauf, Status (`running`, `done`, `failed`), Fehlergrund, Sitzungs-ID, `paused` |
| `.co/session_results.jsonl` | die vollständige Sitzung jedes `run`-Eintrags: Prompt, Verlauf, Ergebnis, Dauer. Über HTTP zeigt `GET /sessions` sie nur den Admins des Agenten: Niemand hat dafür signiert, also gehören sie dem Agenten. |

`done` heißt, dass die Runde beendet wurde, nicht, dass die Arbeit gelungen ist. Auch ein Modell, das "I could not reach the drive" geantwortet hat, ist fertig geworden. Sieh in der Sitzung nach oder nimm `exec`, wenn ein Befehl den Erfolg als Tatsache melden kann.

Stoppt der Agent, während ein Eintrag läuft, hält der nächste Start diesen Lauf als `failed` fest, mit dem Grund "the agent stopped during this run".
