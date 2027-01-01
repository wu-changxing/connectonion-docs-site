---
title: "co skills: Agent-Skills finden, importieren und verlinken | ConnectOnion"
description: "Finde und importiere deine Skill-Bibliothek, verlinke mitgelieferte Skills in deine Coding-Agenten und sieh dir die Befehlsübersicht an, die bei der Einrichtung gepflegt wird."
heading: "co skills: Skills finden und importieren"
source: "5e5d0cbfe69b"
anchors: ["quick-start","why","which-tier-travels","commands","co-skills-discover","co-skills-copy-ltnamegt","co-skills-link","co-skills-index","co-skills-manifest","co-skills-list","sources","index-format","how-it-composes","see-also"]
---

Durchsuche die Skill-Dateien deiner KI-Coding-Agenten (Claude Code, Codex, Cursor, Kiro) und importiere die gewünschten nach `~/.co/skills/`, damit ConnectOnion sie nutzen kann.

Ein Skill, der einem Agenten die Websuche aufträgt, kann die [Websuche-CLI für KI-Agenten](/cli/search) ausführen.

## Schnellstart

```bash
# Scan every known agent skill directory
co skills discover

# Pull a discovered skill into ~/.co/skills/
co skills copy ship-feature

# Or into this project, which is the tier a deploy carries
co skills copy ship-feature --to-project

# See what's already imported
co skills list

# Link ConnectOnion's own skills into Claude Code and Codex
co skills link

# Tell Claude Code and Codex that co exists (co init does this for you)
co skills index
```

Die vier Einstiegsbefehle (`co init`, `co init ./`, `co create`, `co setup`) verlinken die mitgelieferten Skills schon und aktualisieren die Befehlsübersicht. Mit den einzelnen Befehlen reparierst du nur einen Teil. Deine Bibliothek liegt standardmäßig in `~/.co/skills/`. Ein ausdrücklich im Prozess gesetzter `AGENT_CONFIG_PATH` wählt ein anderes globales Verzeichnis für Suche, Importe, Manifeste und das Laden zur Laufzeit.

## Warum

Skills, die du für ein Tool geschrieben hast (etwa Claude Code), liegen meist in dessen eigenem Verzeichnis, zum Beispiel `~/.claude/skills/`. `co skills` gibt ConnectOnion einen normalen Weg, sie zu importieren:

- `co ai` lädt ConnectOnion-Skills des Projekts und des Benutzers aus `.co/skills/` und `~/.co/skills/`.
- Das Plugin `skills` kann Claude-Skills zur Laufzeit auch direkt laden. Nach dem Import in `~/.co/skills/` laufen Veröffentlichen und Manifest aber einheitlich.
- `co setup` führt discover, copy und manifest nacheinander für dich aus.

```
~/.claude/skills/<name>/SKILL.md   ─┐
~/.codex/skills/<name>/SKILL.md    ─┤
~/.cursor/rules/<name>.mdc         ─┼─→  co skills discover  →  ~/.co/skills/index.json
~/.kiro/steering/<name>.md         ─┤                              │
~/.co/skills/<name>/SKILL.md       ─┘                              ▼
                                                          co skills copy <name>
                                                                   │
                                                                   ▼
                                                      ~/.co/skills/<name>/SKILL.md
                                                      (now visible to co ai, skills plugin, publishing)
```

Veröffentlichen ist ein eigener, ausdrücklicher Schritt: `co announce` listet die Skill-Metadaten des Profils. Mit `publish: true` gehen auch der Inhalt des Skills und seine Begleitdateien mit.

## Welche Ebene mitreist

`~/.co/skills/` ist deine Bibliothek. Jedes Projekt auf diesem Computer kann nutzen, was darin liegt, und sie gehört nicht zum Deployment eines Projekts. Ein Deployment nimmt nur das `.co/skills/` des **Projekts** mit und sonst nichts. Das bedeutet die Spalte `Deploys`:

```
Name           Where     Deploys
ship-feature   user         ✗      in your library, stays here
greet-visitor  project      ✓      in .co/skills/, goes with the deploy
```

`--to-project` kopiert in das Verzeichnis, das mitreist:

```bash
co skills copy ship-feature --to-project    # → ./.co/skills/ship-feature/
```

Die eigenen Dateien des Skills kommen mit, denn ein Skill ist ein Verzeichnis und keine einzelne Markdown-Datei. `.env*` und private Schlüssel reisen aber nie mit, egal was im `.gitignore` des Skills steht.

Die erzeugte `index.json` hält fest, woher Skills kommen. `agent.json.skills` enthält die Skill-Metadaten, die zum Veröffentlichen nötig sind.

## Befehle

### `co skills discover`

Geht jedes bekannte Skill-Verzeichnis durch, liest das YAML-Frontmatter (`name`, `description`), filtert Einträge mit Plugin-Namensraum heraus (Namen mit `:`) und schreibt einen Index nach `~/.co/skills/index.json`.

```bash
co skills discover
```

**Ausgabe:**

```
                Discovered skills (57)
┏━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳────────────────────────────┓
┃ Name                  ┃ Source ┃ Description                ┃
┡━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇────────────────────────────┩
│ ship-feature          │ claude │ Ship a feature end-to-end… │
│ frontend-test         │ claude │ Use browser agent to test… │
│ tweet                 │ claude │ Post a tweet or thread to… │
│ ship-feature          │ codex  │ Ship a feature end-to-end… │
│ ...                   │        │                            │
└───────────────────────┴────────┴────────────────────────────┘
Index written to /Users/you/.co/skills/index.json
```

**Optionen:**

| Option | Beschreibung |
| --- | --- |
| `--no-save` | Gibt die Tabelle aus, ohne `index.json` zu aktualisieren |
| `--json` | Gibt das rohe Index-JSON statt einer Tabelle aus |
| `--include-namespaced` | Schließt Skills mit Plugin-Namensraum ein (Namen mit `:`), die sonst herausgefiltert werden |

### `co skills copy <name>`

Kopiert einen gefundenen Skill aus seinem Quellverzeichnis nach `~/.co/skills/<name>/`. Ist die Quelle ein Verzeichnis (bei Claude und Codex der Normalfall), werden auch alle Dateien neben `SKILL.md` kopiert (READMEs, Hilfsskripte und so weiter).

```bash
co skills copy ship-feature
co skills copy ship-feature x-reply tweet
co skills copy --all                # Copy every discovered skill
co skills copy --all --source claude  # Copy every Claude skill only
co skills copy --all --force        # Refresh all, overwriting existing
```

Gibt es denselben Skill-Namen in mehreren Quellen (etwa `ship-feature` sowohl in `~/.claude/skills/` *als auch* in `~/.codex/skills/`), lehnt der Befehl ab und bittet dich, eine Quelle zu wählen:

```bash
co skills copy ship-feature --source claude
```

Mit `--all` werden Überschneidungen automatisch nach der **Rangfolge `SOURCES`** gelöst: `co-project` > `co-user` > `claude` > `codex` > `cursor` > `kiro`. Jeder Skill-Name wird einmal kopiert, aus der ranghöchsten Quelle, in der er vorkommt.

**Optionen:**

| Option | Kurzform | Beschreibung |
| --- | --- | --- |
| `--all` | `-a` | Kopiert jeden gefundenen Skill (Duplikate nach Rang der Quelle aufgelöst) |
| `--source` | `-s` | Wählt eine bestimmte Quelle: `claude`, `codex`, `cursor`, `kiro`, `co-user`, `co-project` |
| `--force` | `-f` | Überschreibt vorhandene Skills am Ziel |

### `co skills link`

Die andere Richtung. `discover` und `copy` holen Skills aus deinen Agent-Tools **herein**. `link` gibt die **mitgelieferten** Skills von ConnectOnion an sie **hinaus**, damit Claude Code und Codex `co browser`, `co gmail`, `co gdrive` und die übrigen nutzen können, ohne dass du etwas schreibst.

```bash
co skills link
co skills link --only co-discord
co skills discover --no-save
```

Der Discord-Skill wird auch mit `co ai` ausgeliefert. Für eine Kopie im Projekt nimmst du `co copy co-discord`. Ein Ausschnitt der Liste kann zum Beispiel so aussehen.

```
                     Linking bundled skills
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┓
┃ Skill                          ┃ claude         ┃ codex          ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━┩
│ browser-workflow-skill-builder │ linked         │ linked         │
│ co-browser                     │ linked         │ already linked │
│ co-discord                     │ linked         │ linked         │
│ co-mail-and-drive              │ linked         │ linked         │
│ install-connectonion           │ linked         │ linked         │
│ ship-feature                   │ already linked │ already linked │
└────────────────────────────────┴────────────────┴────────────────┘
```

Ziele sind `~/.claude/skills/` und `~/.codex/skills/`, aber nur für installierte Tools: Gibt es `~/.codex` nicht, wird Codex als `no .codex, skipped` gemeldet, und nichts wird angelegt. Du kannst den Befehl gefahrlos wiederholen. So bekommst du auch Skills, die ein ConnectOnion-Upgrade mitgebracht hat.

**Eigene Verzeichnisse und funktionierende Links auf eine andere Quelle bleiben erhalten.** Ist `~/.claude/skills/co-browser/` ein echtes Verzeichnis statt eines Links, dann ist das dein eigener Skill mit demselben Namen und bleibt unberührt (gemeldet als `exists, not ours — skipped`). Links ins Leere aus einer entfernten Installation werden automatisch repariert. Mit `--force` ersetzt du ein vorhandenes Verzeichnis oder einen funktionierenden Link ausdrücklich.

Unter macOS und Linux sind das Symlinks. Ein ConnectOnion-Upgrade aktualisiert die Skills also direkt mit. Unter Windows brauchen Symlinks den Entwicklermodus oder erhöhte Rechte, deshalb werden die Dateien dort kopiert. Vorhandene Kopien bleiben bei einem erneuten Lauf stehen. Sieh sie dir an, bevor du `co skills link --force` nimmst, denn das ersetzt auch deine eigenen Verzeichnisse mit demselben Namen.

| Option | Beschreibung |
| --- | --- |
| `--only NAME` | Verlinkt einen einzelnen mitgelieferten Skill mit genau diesem Namen. Andere Links bleiben unverändert. |
| `--force` | Ersetzt auch Verzeichnisse, die dir gehören (zerstörend) |

### `co skills index`

Ein Skill wird nur geladen, wenn der Agent schon vermutet, dass er ihn braucht. Codex und Claude Code erfuhren bisher gar nicht, dass es `co` gibt. Auf die Frage „Was ist auf meinem Linear-Board offen?“ öffneten sie deshalb einen Browser. `co skills index` schreibt eine kurze, erzeugte Liste aller `co`-Hauptbefehle in die Datei, die jedes Tool in jeder Sitzung liest:

| Tool | Datei | Wird geschrieben, wenn |
| --- | --- | --- |
| Codex | `~/.codex/AGENTS.md` | `~/.codex` existiert |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude` existiert |

```bash
co skills index            # write or refresh the block
co skills index --remove   # take it out again
```

Der Block steht zwischen Markierungen mit der installierten Version, und außerhalb davon wird nie etwas geändert:

```markdown
<!-- co:begin 1.9.2 -->
## ConnectOnion (`co`) — generated by `co init`; refresh: `co skills index`; remove: `co skills index --remove`
- You have `co`, the ConnectOnion CLI. Below is every top-level command.
- For outside services (...), handing work to someone or another machine, or memory: run `co commands` and read `co <cmd> --help` before using a browser or writing a script.
- Don't look for credentials yourself: run the command; if a key is missing, it says how to add it.

co linear — Linear issues from the terminal, with your personal API key: list, read, search, create, update, comment.
...
<!-- co:end -->
```

Er wird aus der CLI selbst erzeugt, mit einer Zeile pro sichtbarem Hauptbefehl. Versteckte und veraltete Befehle fehlen, experimentelle sind gekennzeichnet. So kann er nie von dem abweichen, was `co` wirklich hat. Unterbefehle stehen weiter in `co <cmd> --help`. Das sind etwa 56 Zeilen und etwa 1.100 Token.

Drei Dinge halten ihn aktuell, alle über dieselbe Funktion:

- `co init`, `co init ./`, `co create` und `co setup` schreiben ihn und führen `co skills link` aus. Ein erneuter Lauf ergänzt Fehlendes, ohne deine eigenen Skill-Verzeichnisse zu ersetzen.
- Jeder Start eines Agenten (`host()`, also auch `co ai`) aktualisiert ihn, wenn die vermerkte Version von der installierten abweicht, und gibt pro geänderter Datei eine Zeile aus. Ist der Block aktuell, wird nur der Vermerk gelesen. Ein Server ohne `~/.codex` und `~/.claude`, also Hosts von `co deploy --to`, Docker und CI, wird nie angefasst.
- `co doctor` meldet einen fehlenden oder veralteten Block unter **Skills → Command index**, mit `Next: co skills index`.

Eine Datei, die der Befehl angelegt hat und die sonst nichts enthält, löscht `--remove`. Sonst verschwindet nur der Block.

### `co skills manifest`

Erzeugt Skill-Metadaten aus einem Skill-Verzeichnis und fügt sie in `agent.json["skills"]` ein. Abläufe zum Veröffentlichen nutzen das, statt das Frontmatter der Skills selbst zu lesen.

```bash
# Default: scan ~/.co/skills/ → merge into ~/.co/agent.json
co skills manifest

# Scan a different directory
co skills manifest --path ./skills

# Optional standalone JSON export for debugging
co skills manifest -o ./skills-metadata.json

# Merge into a specific agent.json (replaces skills[], strips signature)
co skills manifest --path ./skills -o agent.json

# Print to stdout instead of writing
co skills manifest --stdout
```

**Standardwerte**:

- `--path` → `~/.co/skills/`
- `--out` → `~/.co/agent.json`

`index.json` und `agent.json` haben verschiedene Aufgaben:

- `index.json`: woher Skills *kommen* (Quellpfade aus allen Agent-Verzeichnissen), geschrieben von `discover`
- `agent.json.skills`: was *in deiner Bibliothek* liegt, in der Form, die das Veröffentlichen braucht

Beim Einfügen in `agent.json` werden vorhandene Felder `signature` / `signer` entfernt, weil sich der Inhalt geändert hat und neu signiert werden muss. Neue Einträge bekommen `publish: false`. Beim Aktualisieren bleiben deine Wahl zum Veröffentlichen, zusätzliche Metadaten pro Skill und von Hand gepflegte Einträge erhalten, deren Inhalt außerhalb dieser Bibliothek liegt.

**Form der Ausgabe:**

```json
[
  {"name": "ship-feature", "description": "Ship a feature end-to-end...", "publish": false},
  {"name": "tweet", "description": "Post a tweet or thread to X...", "publish": false}
]
```

**Optionen:**

| Option | Kurzform | Beschreibung |
| --- | --- | --- |
| `--path` | `-p` | Skill-Verzeichnis, das durchsucht wird (Standard `~/.co/skills/`) |
| `--out` | `-o` | Ausgabedatei (fügt standardmäßig in `~/.co/agent.json` ein); ist es keine `agent.json`, entsteht eigenständiges JSON |
| `--stdout` |  | Gibt das JSON auf stdout aus, statt es zu schreiben |

### `co skills list`

Listet die Skills auf, die gerade in `~/.co/skills/` installiert sind. Läuft auch, wenn du `co skills` ohne Unterbefehl eingibst.

```bash
co skills list
```

## Quellen

| Quell-ID | Verzeichnis | Aufbau |
| --- | --- | --- |
| `co-project` | `./.co/skills/` | `<name>/SKILL.md` |
| `co-user` | `~/.co/skills/` | `<name>/SKILL.md` |
| `claude` | `~/.claude/skills/` | `<name>/SKILL.md` |
| `codex` | `~/.codex/skills/` | `<name>/SKILL.md` |
| `cursor` | `~/.cursor/rules/` | `<name>.mdc` |
| `kiro` | `~/.kiro/steering/` | `<name>.md` |

Fehlende Verzeichnisse werden ohne Meldung übersprungen. Für einen neuen Agenten muss nur die Tabelle `SOURCES` in `connectonion/cli/commands/skills_commands.py` erweitert werden.

## Format des Index

`~/.co/skills/index.json`:

```json
{
  "generated_at": "2026-05-13T20:45:00+00:00",
  "sources": ["co-project", "co-user", "claude", "codex", "cursor", "kiro"],
  "skills": [
    {
      "name": "ship-feature",
      "description": "Ship a feature end-to-end — update tests, docs, docs-site, then release to PyPI…",
      "source": "claude",
      "path": "/Users/you/.claude/skills/ship-feature/SKILL.md"
    }
  ]
}
```

Der Index ist ein **Zwischenspeicher, keine Datenbank**. Er wird bei jedem Lauf von `discover` neu erzeugt, veraltete Einträge verschwinden also von selbst.

## Wie alles zusammenspielt

```
co skills discover                              ← scan agent dirs → index.json
co skills copy --all                            ← materialize ~/.co/skills/
co skills manifest                              ← merge skill metadata into ~/.co/agent.json
co ai                                           ← auto-loads .co/skills/ and ~/.co/skills/
co setup                                        ← run the full setup sequence
publish workflow                               ← sign + announce ~/.co/agent.json
```

Nach `co skills copy` übernimmt der Skill-Lader von `co_ai` (`cli/co_ai/skills/loader.py::discover_skills()`) den Skill automatisch als Skill auf Benutzerebene. Das Plugin `skills` prüft zur Laufzeit außerdem `.co/skills/`, `.claude/skills/`, `~/.co/skills/` und `~/.claude/skills/` in dieser Rangfolge.

## Siehe auch

- [co copy](/cli/copy): eingebaute Tools, Plugins, Skills und Prompts kopieren (anderer Befehl, ähnliche Idee)
- [Überblick über Skills](/features/skills): wie Skills einen Agenten erweitern
- [Skills-Plugin](/useful-plugins/skills): automatisches Finden zur Laufzeit

In der Vorabversion 1.9.3rc26 aktualisiert eine erneute Einrichtung auch Symlinks auf mitgelieferte Skills, die noch in ein älteres installiertes ConnectOnion-Paket zeigen. Eigene Skill-Verzeichnisse und Links außerhalb von Paketinstallationen bleiben erhalten. Fehlende Felder im lokalen Profil bekommen Standardwerte. Ungültige Skill-Metadaten bleiben stehen, und du erfährst, wie du sie reparierst. Alle vier Einstiegsbefehle nutzen diese Vorbereitung.
