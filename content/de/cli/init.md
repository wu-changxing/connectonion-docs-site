---
title: "co init: lokal einrichten oder Projekt initialisieren | ConnectOnion"
description: "Richtet Identität, lokales Profil, Links zu den mitgelieferten Skills und Befehlsindexe ein. Ein erneuter Lauf repariert, was fehlt, und behält deine Änderungen."
heading: "Der Befehl co init"
source: "0deb21e94754"
anchors: ["quick-start","global-setup-no-path","codex-cli-and-browser-sign-in","rem-setup","telling-codex-and-claude-code-that-co-exists","rerun-to-repair-missing-setup","project-setup-explicit-path","options","migrating-scripts"]
---

`co init` richtet die lokale Identität, das Profil, die Anbindung an Coding-Agenten und REM ein. Um ein Projekt zu initialisieren, musst du ausdrücklich ein Verzeichnis angeben, etwa `co init ./`.

## Schnellstart

```bash
co init                           # identity, profile, skills, command index and first REM notebook
co init --yes                     # same prompt-free global setup
co init --no-rem                  # skip REM setup
co init ./ --yes                  # configuration in this existing project
co init /path/to/project --yes    # configuration in another existing project
co init ./ --template co-ai       # also add the hosted agent template
```

Der Pfad muss ein vorhandenes Verzeichnis nennen. Ein neues Verzeichnis mit der Standardvorlage `co-ai` legst du mit `co create my-agent` an.

## Globale Einrichtung: ohne Pfad

`co init` ohne Zusatz legt die Signaturidentität in `~/.co/keys/` an oder nutzt eine vorhandene. Danach versucht es, sich mit einem verwalteten Schlüssel anzumelden, und speichert die Zugangsdaten in `~/.co/keys.env`. Fehlt das lokale Profil `~/.co/agent.json`, wird es ebenfalls angelegt. Ein vorhandenes Profil bleibt erhalten. Mit `co setup --name my-agent --bio "My work" --no-skills` passt du nur diese Felder an.

### Codex CLI und Anmeldung im Browser

Das globale `co init` (auch mit `--no-rem`) sucht Codex in dieser Reihenfolge:

1. `codex` im PATH
2. `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`
3. `/Applications/Codex.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex`

Hast du `CODEX_CMD` ausdrücklich gesetzt, bleibt das so. Eine frühere eigenständige Installation in `~/.local/bin/codex` wird auch dann wieder genutzt, wenn dieses Verzeichnis nicht im PATH steht. Auf dieselbe Weise suchen auch die `codex exec`-Läufe von REM und `co rem doctor`.

Ist keines davon da, nutzt init unter macOS und Linux das [offizielle eigenständige Installationsprogramm von OpenAI](https://github.com/openai/codex#installing-and-running-codex-cli). Es lädt das Skript per HTTPS von `https://chatgpt.com/codex/install.sh` herunter, speichert es vorübergehend und führt `sh` mit `CODEX_NON_INTERACTIVE=true` und `CODEX_INSTALL_DIR="$HOME/.local/bin"` aus. Das [Installationsprogramm](https://github.com/openai/codex/blob/main/scripts/install/install.sh) prüft vor der Installation die SHA-256-Prüfsummen des Releases. npm, Homebrew, sudo oder Rückfragen bei der Installation sind nicht nötig. Von Hand ginge es mit diesem Befehl:

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_NON_INTERACTIVE=true sh
```

Nur wenn dieser Versuch fehlschlägt, probiert init `npm install -g @openai/codex`, sofern npm vorhanden ist, und danach unter macOS `brew install --cask codex`, sofern Homebrew vorhanden ist. Die Zusammenfassung nennt den wiederverwendeten Pfad, die installierte Version samt Pfad oder den Grund des Fehlers mit dem genauen Befehl für einen neuen Versuch. Sie gibt außerdem eine Zeile zum Rückgängigmachen aus. Das eigenständige Installationsprogramm kann deinem Shell-Profil einen PATH-Block namens `Codex installer` hinzufügen. Öffne ein neues Terminal, um `codex` ohne Pfad aufzurufen. ConnectOnion kann den vollen Installationspfad sofort nutzen, auch in geplanten Läufen.

Init prüft `<resolved CLI> login status`. Falls nötig, führt es `<resolved CLI> login` aus, das den Browser für deine ChatGPT-Anmeldung öffnet. Darauf wartet es höchstens 45 Sekunden und prüft den Status dann noch einmal. Brichst du ab, schlägt die Anmeldung fehl oder bleibt sie im Browser unvollendet, läuft der Rest von init trotzdem weiter. REM weicht dann auf Claude Code aus, wenn es nach einer Prüfung mit `claude auth status --json` bereit ist. Andernfalls hält init fest, dass die Zeitplanung auf die Codex-Anmeldung wartet, schließt die Einrichtung des lokalen Notizbuchs ab und gibt den genauen Anmeldebefehl gefolgt von `co rem start` aus. Ein vorhandenes Notizbuch und sein Zeitplan bleiben bei weiteren Läufen von init erhalten.

Um eine eigenständige Installation rückgängig zu machen, löschst du `~/.local/bin/codex`, `~/.local/bin/codex-code-mode-host` und `~/.codex/packages/standalone/` (oder den ausgegebenen Paketpfad, wenn `CODEX_HOME` gesetzt ist). Danach entfernst du in deinem Shell-Profil den Block zwischen `# >>> Codex installer >>>` und `# <<< Codex installer <<<`. Behalte `auth.json`, die Sitzungen und deine übrigen Codex-Einstellungen. Geplante Aufgaben behalten `CODEX_HOME` und `CODEX_CMD` bei, wenn sie gesetzt sind. Installationen über einen Paketmanager entfernst du mit `npm uninstall -g @openai/codex` oder `brew uninstall --cask codex`.

### REM einrichten

Das globale `co init` stellt keine Fragen zur Einrichtung. Fehlt die Codex-Anmeldung, öffnet sich der Browser. Der Befehl bereitet `~/.co/rem` vor und hält eine durch init erteilte Zustimmung fest: für lokale Sitzungen von Codex und Claude Code und für jedes angemeldete Google- und Microsoft-Postfach. Er richtet die laufende Pflege über den üblichen Zeitplaner ein (Codex exec über launchd unter macOS, einen systemd-User-Timer unter Linux) und baut das erste Notizbuch im Vordergrund. Die Kostenschätzung dient nur zur Information, es gibt keine Pause zum Bestätigen. Mit `--yes` und in Läufen ohne Terminal passiert dasselbe. Ohne Postfach macht der Befehl mit den Sitzungen weiter und gibt `co auth google` / `co auth microsoft` aus. Ein später verbundenes Postfach ist ab der nächsten geplanten Runde automatisch dabei. Eine Quelle, die du ausdrücklich entfernt hast, bleibt entfernt.

Die Ausgabe am Ende nennt den Zeitplaner und erklärt, wie du die Einrichtung rückgängig machst: `co rem stop` schaltet den Zeitplan ab. `co rem sources` listet die Quellen auf, und `co rem sources remove SOURCE` entfernt eine. `co auth logout` entfernt die Zugangsdaten von OpenOnion. Einen Befehl, um ein Postfach zu trennen, gibt es in `co auth` nicht. Widerruf den Zugriff in deinem Google- oder Microsoft-Konto. Wenn du die laufende Pflege gestoppt hast, löschst du `~/.co/rem`, um das Notizbuch zu entfernen.

`--no-rem` überspringt REM, ein erneuter globaler Lauf lässt ein vorhandenes REM unverändert, und `--background` nutzt denselben REM-Schritt. Mit `co rem init` baust du das Notizbuch neu. Ohne unterstützten Zeitplaner baut init es trotzdem und erklärt, wie du die manuelle Synchronisierung planst. Siehe [REM: Hier starten](rem.md#start-here).

Die `.env`, `.co/`, `agent.py` und andere Projektdateien im aktuellen Verzeichnis legt der Befehl **nicht** an und ändert sie auch nicht, selbst wenn du ihn in einem vorhandenen Projekt ausführst.

Vorhandene globale Zugangsdaten von Anbietern bleiben erhalten. Ein ausdrückliches `--key` speichert diesen Anbieterschlüssel global. Schlüssel, die nur in der Prozessumgebung stehen oder aus einem Projekt geladen wurden, werden nicht in den globalen Speicher kopiert. Schreib möglichst keine geheimen Werte in deinen Shell-Verlauf. Du kannst die private Schlüsseldatei auch direkt bearbeiten.

Kann die Anmeldung nicht abgeschlossen werden, bleibt die lokale Identität eingerichtet, und der Befehl sagt dir, dass du später `co auth` ausführen sollst. Eine erfolgreiche lokale Initialisierung bedeutet nicht, dass verwaltete Modelle oder E-Mail angemeldet sind.

### Codex und Claude Code sagen, dass es `co` gibt

`co init`, `co init ./`, `co create` und `co setup` tun alle zwei Dinge für die Coding-Agenten auf diesem Rechner, aber nur für die installierten (ihr Verzeichnis `~/.codex` oder `~/.claude` existiert):

- Sie führen `co skills link` aus, damit die mitgelieferten Skills von ConnectOnion in `~/.codex/skills/` und `~/.claude/skills/` erscheinen.
- Sie schreiben den Befehlsindex von ConnectOnion in `~/.codex/AGENTS.md` und `~/.claude/CLAUDE.md`, zwischen `<!-- co:begin <version> -->` und `<!-- co:end -->`. Er wird aus der CLI erzeugt: ein paar Regeln (nimm `co commands` und `co <cmd> --help`, bevor du zu einem Browser oder Skript greifst, und such nicht nach Zugangsdaten) und eine Zeile pro Hauptbefehl.

Jeder geänderte Pfad wird ausgegeben. Ein Verzeichnis, in das init nicht schreiben kann, etwa `~/.codex` in der Sandbox von Codex, wird mit einem Hinweis übersprungen, und init läuft trotzdem zu Ende. Führ `co skills link` und `co skills index` dann später außerhalb der Sandbox aus. Deine eigenen Skill-Verzeichnisse bleiben erhalten, auch wenn du ein Projekt mit `--force` initialisierst. Dein eigener Text außerhalb der Markierungen wird nie angefasst. Den Block entfernst du mit `co skills index --remove`, und mit `co skills index` aktualisierst du ihn, ohne init noch einmal auszuführen. Agenten, die mit `host()` oder `co ai` gestartet wurden, aktualisieren einen veralteten Block selbst, und `co doctor` meldet, wenn er fehlt oder veraltet ist. Siehe [co skills index](/cli/skills#co-skills-index).

### Noch einmal ausführen, um Fehlendes zu reparieren

Bei jedem Lauf prüft die Initialisierung diese Dateien, auch wenn schon ein Signaturschlüssel existiert. Sie stellt eine fehlende `keys.env` aus dieser Identität wieder her, legt ein fehlendes lokales Profil an, repariert ins Leere zeigende Symlinks der mitgelieferten Skills und bindet einen Coding-Agenten an, der seit dem letzten Lauf installiert wurde. Vorhandene Identität, Profil, eigene Skill-Verzeichnisse und der Anweisungstext außerhalb des erzeugten Blocks bleiben erhalten. Nach der Initialisierung eines Projekts ist kein separates `co skills link` nötig.

Das globale Verzeichnis ist standardmäßig `~/.co/`. Ein ausdrücklich im Prozess gesetztes `AGENT_CONFIG_PATH` wählt Identität, Profil und deine Skill-Bibliothek gemeinsam aus. Die Browser-Installation und das Veröffentlichen bleiben eigene Befehle. REM nutzt `~/.co/rem`, denselben Standard wie `co rem`, unabhängig von `AGENT_CONFIG_PATH`.

## Projekt einrichten: mit Pfad

`co init ./` nutzt die globale Identität und initialisiert das ausgewählte Verzeichnis. Lokales Profil, Skills und Befehlsindex richtet es genauso ein wie init ohne Pfad. Es erzeugt kein eigenes Schlüsselpaar für das Projekt und initialisiert REM nicht.

| Datei | Verhalten |
| --- | --- |
| `.env` | Anlegen oder fehlende Zugangsdaten anhängen, vorhandene Werte von Anbietern und Anwendung bleiben erhalten |
| Identitätseinträge in `.env` | Aus der globalen Identität aktualisieren, auch nach `co reset` |
| `CO_INVITE_CODE` | Einmal pro Projekt anlegen, bei weiteren Läufen behalten |
| `.co/host.yaml` | Projektkonfiguration anlegen, falls sie fehlt |
| `.co/docs/` | Mitgelieferte Dokumentation des Frameworks aktualisieren |
| `.co/admins.txt` | Die anlegende Identität als Admin eintragen |
| Vorlagendateien wie `agent.py` | Nur mit `--template`, vorhandene Dateien bleiben ohne `--force` erhalten |
| `.gitignore` | Ausschlüsse für geheime Dateien und Laufzeitdateien ergänzen, wenn das Projekt in einem Git-Repository liegt |

Persönliche OAuth-Zugangsdaten von Google und Microsoft und Konfigurationspfade, die nur für diesen Rechner gelten, werden nicht aus den globalen Schlüsseln in ein Projekt kopiert. Halte sowohl `.env` als auch `keys.env` aus der Versionsverwaltung heraus.

```bash
# Add configuration without generating agent.py
co init ./ --yes

# Add the hosted template
co init ./ --template co-ai --yes

# Generate a custom agent
co init ./ --template custom --description "Monitor a site and alert me"

# Refresh configuration and bundled docs without selecting a code template
co init ./ --yes
```

Bei nicht leeren und besonderen Verzeichnissen fragt der Befehl nach, außer du gibst `--yes` an. `--yes` erlaubt nicht, vorhandenen Vorlagencode zu überschreiben, `--force` schon. Behandle das aktualisierte `.co/docs/` als erzeugte Referenz zum Framework, nicht als Ort für eigene Notizen.

## Optionen

| Option | Bedeutung |
| --- | --- |
| `PATH` | Optionales vorhandenes Projektverzeichnis. Ohne Angabe wird global eingerichtet |
| `--key` | Ausdrücklicher Anbieterschlüssel: ohne PATH global gespeichert, mit PATH in der Projektkonfiguration |
| `--yes`, `-y` | Rückfragen zum Projekt überspringen |
| `--template`, `-t` | Nur für Projekte: `co-ai` oder `custom`. Ohne Angabe nur die Konfiguration |
| `--description` | Nur für Projekte: Beschreibung für eine eigene Vorlage |
| `--force` | Nur für Projekte: Ersetzen vorhandener Vorlagendateien erlauben |

Optionen, die nur für Projekte gelten, brechen ohne PATH ab, bevor Dateien geschrieben werden, und zeigen ein Beispiel mit `co init ./`.

## Skripte umstellen

Befehle, die sich bisher auf die stillschweigende Initialisierung des Projekts verlassen haben, brauchen jetzt einen Pfad:

```bash
# Before: co init --yes --template co-ai
co init ./ --yes --template co-ai
```

Skripte für die globale Einrichtung können `co init --yes` behalten. `co create` richtet die lokalen Coding-Agenten jetzt genauso ein, wenn es ein Projekt anlegt. Zur Laufzeit haben ausdrückliche Prozessvariablen Vorrang vor der ausgewählten env-Datei. Das ist die globale `~/.co/keys.env`, außer `co --env-file PATH` nennt eine Projektdatei. Einzelne fehlende Schlüssel werden nicht aus der anderen Datei ergänzt. `co env` zeigt, was die ausgewählte Datei enthält, und `co env set` bearbeitet sie. Zu Anmeldung und Prüfung der Zugangsdaten siehe [CLI-Referenz](/cli).

In der Vorabversion 1.9.3rc26 aktualisiert ein erneuter Lauf auch den Symlink eines mitgelieferten Skills, der in ein älteres installiertes ConnectOnion-Paket zeigt. Persönliche Skill-Verzeichnisse und Links außerhalb installierter Paketstrukturen bleiben erhalten. Fehlende Felder im lokalen Profil bekommen Standardwerte. Ungültige Skill-Metadaten bleiben bestehen, und der Befehl sagt, wie du sie reparierst. Alle vier Einstiegsbefehle teilen sich diese Vorbereitung.
