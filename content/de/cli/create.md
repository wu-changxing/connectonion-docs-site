---
title: "co create: Agent-Projekt mit fertiger Einrichtung starten | ConnectOnion"
description: "Leg ein gehostetes Agent-Projekt an und richte im selben Befehl lokale Identität, Profil, mitgelieferte Skills und die Befehlsübersicht für Coding-Agenten ein."
heading: "co create: ein neues Agent-Projekt starten"
source: "1337c1a1c6ea"
anchors: ["what-it-prepares","templates","options"]
---

`co create` legt mit der gehosteten Vorlage `co-ai` ein neues Projektverzeichnis an und vervollständigt lokale Identität, Profil, die Links zu den mitgelieferten Skills und die Befehlsübersicht für Coding-Agenten. Du kannst mit diesem Befehl anfangen, ohne vorher `co init` auszuführen.

```bash
co create my-agent --yes
cd my-agent
co host --agent agent.py
```

Der Name muss für ein neues Verzeichnis stehen. Ein vorhandenes Verzeichnis richtest du mit `co init ./ --yes` ein. Für den Code der Vorlage hängst du `--template co-ai` an.

## Was der Befehl vorbereitet

| Bereich | Dateien und Verhalten |
| --- | --- |
| Computer | Erstellt die Identität in `~/.co/keys/` oder verwendet sie weiter; repariert `keys.env`, wenn die Datei fehlt |
| Lokales Profil | Erstellt `~/.co/agent.json`, wenn es fehlt; deine Änderungen am vorhandenen Profil bleiben |
| Coding-Agenten | Verlinkt die mitgelieferten Skills in installiertes Codex und Claude Code und aktualisiert deren erzeugte Befehlsübersicht |
| Neues Projekt | `agent.py`, Abhängigkeiten und Container-Dateien der Vorlage, `.env`, `.co/host.yaml`, Doku zum Framework und das Control Center |
| Projektzugriff | Erstellt einen Einladungscode für das Projekt und trägt die Identität, die es anlegt, als Admin ein |
| Git-Repository | Ergänzt `.gitignore` um Ausschlüsse für Secrets und Laufzeitdateien |

Projekte nutzen die Identität des Computers und bekommen kein neues Signaturschlüsselpaar. Auch wenn die globale Einrichtung schon existiert, werden die Coding-Agenten geprüft. Fehlt ein Link oder hast du einen Coding-Agenten erst später installiert, wird er beim nächsten neuen Projekt verbunden. Deine eigenen Skill-Verzeichnisse und eigener Anweisungstext außerhalb der erzeugten Übersicht bleiben erhalten.

Ist kein verwaltetes Token gespeichert, versucht der Befehl, sich für verwaltete Schlüssel anzumelden. Ist das Backend nicht erreichbar, geht es mit der lokalen Einrichtung und deinen eigenen Provider-Schlüsseln weiter. Dass die lokale Einrichtung fertig ist, beweist nicht, dass ein verwaltetes Token gültig ist. Was alle Einstiegsbefehle lokal einrichten und wo die Grenzen bei Zugangsdaten liegen, steht unter [co init](/cli/init).

## Vorlagen

| Vorlage | Zweck |
| --- | --- |
| `co-ai` | Gehosteter Standard-Agent; Rolle und Projekt-Skills passt du an |
| `custom` | Erzeugt `agent.py` aus einer Beschreibung, mit einem verfügbaren Modellschlüssel |

```bash
co create my-agent --template co-ai --yes
co create site-monitor --template custom --description "Monitor a site and alert me"
```

Einen eigenen Agenten zu erzeugen ruft ein Modell auf. Die Standardvorlage kopiert den mitgelieferten Quellcode. Alte Vorlagennamen wie `minimal` und `browser` gibt es nicht mehr. Bei einer unbekannten Vorlage listet die CLI die unterstützten auf.

## Optionen

| Option | Bedeutung |
| --- | --- |
| `NAME` | Neues Projektverzeichnis; lass es weg, um einen vorgeschlagenen Namen zu wählen |
| `--template`, `-t` | `co-ai` (Standard) oder `custom` |
| `--description` | Was ein eigener Agent tun soll |
| `--key` | Ausdrücklicher Provider-Schlüssel für dieses Projekt |
| `--yes`, `-y` | Überspringt interaktive Rückfragen |

Ein vorhandenes Verzeichnis wird abgelehnt, bevor eine Identität entsteht oder eine Anmeldung läuft. Dazu bekommst du einen freien Namen vorgeschlagen. Vorhandene Projekte aktualisierst du mit `co init ./`. Wie du das Profil anpasst und eigene Skills importierst, steht unter [co setup](/cli/setup).

In der Vorabversion 1.9.3rc26 aktualisiert eine erneute Einrichtung auch Symlinks auf mitgelieferte Skills, die noch in ein älteres installiertes ConnectOnion-Paket zeigen. Eigene Skill-Verzeichnisse und Links außerhalb von Paketinstallationen bleiben erhalten. Fehlende Felder im lokalen Profil bekommen Standardwerte. Ungültige Skill-Metadaten bleiben stehen, und du erfährst, wie du sie reparierst. Alle vier Einstiegsbefehle nutzen diese Vorbereitung.
