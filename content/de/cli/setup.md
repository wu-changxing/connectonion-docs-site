---
title: "co setup: Profil anpassen und Skills importieren | ConnectOnion"
description: "Passe das von co init erstellte Profil an, importiere deine Skill-Bibliothek und repariere die lokale Anbindung deiner Coding-Agenten, ohne deine eigenen Skills zu ersetzen."
heading: "co setup: Profil anpassen und Skills importieren"
source: "6da5260f966e"
anchors: ["what-setup-prepares","preserve-edits-or-recreate-the-profile","import-a-skill-library","authentication-and-recovery","options"]
---

`co init` richtet die lokale Identität, ein Standardprofil, die Links zu den mitgelieferten Skills und die Befehlsübersicht für Coding-Agenten ein. Mit `co setup` passt du dieses Profil an und importierst Skills, die du in anderen Coding-Tools liegen hast.

```bash
co setup --name my-alias --bio "What I work on"
```

`--no-skills` überspringt das Suchen und Kopieren der Bibliothek und das Erzeugen des Manifests. Identität, Standardprofil, Links zu den mitgelieferten Skills und Befehlsübersicht repariert der Befehl trotzdem.

Nur diese lokale Anbindung einrichten, ohne deine Bibliothek zu importieren:

```bash
co setup --no-skills
```

## Was setup vorbereitet

| Element | Verhalten |
| --- | --- |
| `~/.co/keys/` | Verwendet die Identität des Computers weiter; erstellt eine, wenn sie fehlt |
| `~/.co/keys.env` | Repariert eine fehlende Datei, ohne die Identität zu wechseln; versucht bei einer neuen Identität die Anmeldung für verwaltete Schlüssel |
| `~/.co/agent.json` | Erstellt ein fehlendes Profil; ausdrückliches `--name` und `--bio` ändern nur diese Felder |
| Links zu mitgelieferten Skills | Verlinkt sie in installiertes Codex und Claude Code; deine eigenen Skill-Verzeichnisse bleiben |
| Erzeugte Befehlsübersicht | Aktualisiert den markierten Block in den Anweisungsdateien der Coding-Agenten; dein eigener Text bleibt |
| `~/.co/skills/` | Findet und importiert deine Bibliothek, außer mit `--no-skills` |
| `agent.json.skills` | Erzeugt Metadaten aus dieser Bibliothek und behält, was du zum Veröffentlichen gewählt hast |

setup erledigt diese Vorbereitung im laufenden CLI-Prozess. Es braucht kein weiteres installiertes `co` im PATH. Jeder Aufruf prüft, ob etwas fehlt, auch wenn die Identität schon existiert.

Das globale Standardverzeichnis ist `~/.co/`. Ein ausdrücklich im Prozess gesetzter `AGENT_CONFIG_PATH` wählt Identität, Profil und Skill-Bibliothek gemeinsam. `co skills` und das Skills-Plugin zur Laufzeit lesen dieselbe Bibliothek. Das globale `co setup` akzeptiert keine Projektauswahl mit `--env-file`. Es lehnt sie ab, bevor es Dateien anlegt oder repariert.

## Änderungen behalten oder das Profil neu erstellen

```bash
# Update only the named fields; keep other profile metadata
co setup --name writing-tools --bio "Tools for writing" --no-skills

# Recreate the complete profile, backing up the old file to agent.json.bak
co setup --name writing-tools --bio "Tools for writing" --force --no-skills
```

Ohne Profiloptionen bleibt ein vorhandenes Profil erhalten. Änderst du Profilfelder, wird eine frühere Signatur entfernt, damit das geänderte Profil neu signiert werden kann. `--force` erstellt das Profil neu. Es ersetzt weder deine eigenen Skill-Verzeichnisse noch kopiert es die importierte Bibliothek zwangsweise neu. Um einen importierten Skill ausdrücklich zu aktualisieren, nimmst du `co skills copy <name> --force`.

## Eine Skill-Bibliothek importieren

Standardmäßig führt setup aus:

```bash
co skills discover
co skills copy --all
co skills manifest
```

Schon importierte Skills bleiben erhalten. Neue Einträge im Manifest bekommen `publish: false`. Deine bisherige Wahl zum Veröffentlichen, von Hand gepflegte Einträge und zusätzliche Skill-Metadaten bleiben bestehen. Sieh dir Profil und Bibliothek an, bevor du sie bekannt machst:

```bash
co skills list
co announce --dry-run
```

`--dry-run` zeigt die geplante Bekanntmachung, ohne sie zu senden. setup selbst veröffentlicht kein Profil. Welche Quelle Vorrang hat und was mit einem Projekt mitreist, steht unter [co skills](/cli/skills).

## Anmeldung und Fehler beheben

setup meldet, ob ein OpenOnion-Token vorhanden ist. Es gibt das Token nicht aus und behauptet auch nicht, der Server habe es geprüft. Fehlt es, bleibt die lokale Einrichtung nutzbar, und als Lösung wird `co auth` ausgegeben. Ein schreibgeschütztes Verzeichnis eines Coding-Agenten wird übersprungen. Dazu bekommst du einen Reparaturbefehl für eine Shell mit Schreibrechten.

```bash
co auth
co skills link
co skills index
```

## Optionen

| Option | Bedeutung |
| --- | --- |
| `--name`, `-n` | Setzt Alias und Namen; bei einem neuen Profil ist `$USER` der Standard |
| `--bio`, `-b` | Setzt die Bio; weggelassene Felder eines vorhandenen Profils bleiben unverändert |
| `--force`, `-f` | Erstellt `agent.json` neu und sichert das alte Profil |
| `--no-skills` | Überspringt den Import der eigenen Bibliothek; die Reparatur der Grundanbindung bleibt |

Für die lokale Einrichtung nimmst du [co init](/cli/init), für ein vorhandenes Projekt `co init ./` und für ein neues Projektverzeichnis [co create](/cli/create). Alle vervollständigen dieselbe lokale Anbindung. Egal, womit du anfängst, es bleiben keine Skills unverlinkt.

In der Vorabversion 1.9.3rc26 aktualisiert eine erneute Einrichtung auch Symlinks auf mitgelieferte Skills, die noch in ein älteres installiertes ConnectOnion-Paket zeigen. Eigene Skill-Verzeichnisse und Links außerhalb von Paketinstallationen bleiben erhalten. Fehlende Felder im lokalen Profil bekommen Standardwerte. Ungültige Skill-Metadaten bleiben stehen, und du erfährst, wie du sie reparierst. Alle vier Einstiegsbefehle nutzen diese Vorbereitung.
