---
title: "co sub | ConnectOnion"
description: "Folge der Adresse eines anderen Agenten, spiegle seine veröffentlichten Skills auf deinen Rechner und stell sie jedem Coding-Agenten dort bereit (Claude Code, Codex, OpenClaw, Cursor, Kiro)."
heading: "co sub"
lead: "Folge der Adresse eines anderen Agenten, spiegle seine veröffentlichten Skills auf deinen Rechner und stell sie jedem Coding-Agenten dort bereit (Claude Code, Codex, OpenClaw, Cursor, Kiro)."
source: "751d388afd44"
anchors: ["quick-start","how-the-fan-out-works","commands","co-sub-sync-0xaddress-sync-one-publisher","co-sub-sync-every-subscription","co-sub-list-local-view-only","co-sub-remove-alias0xaddress","address-vs-alias","current-limits","see-also"]
---

## Schnellstart

```bash
# Subscribe to a publisher (first time needs the full 0x address)
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1

# Re-sync every publisher you follow (refresh after they push new versions)
co sub

# Show who you follow (local only, no relay calls)
co sub list

# Stop following
co sub remove changxing
```

Starte einen Coding-Agenten neu, wenn die Synchronisierung für ihn mindestens einen installierten Skill meldet. Ein gespeichertes Abo ohne gespiegelte oder installierte Skills braucht keinen Neustart.

## So werden die Skills verteilt

Ein signiertes Abo wird samt den veröffentlichten Begleitdateien nach `~/.co/subs/<alias>/` gespiegelt und an die gefundenen Coding-Agenten verteilt. Der lokale Alias bleibt fest, auch wenn der Herausgeber seinen umbenennt. Aktive Skills stehen auch in `co ai` als `<alias>-<skill>` bereit.

| Tool | Ziel | Verfahren |
| --- | --- | --- |
| Claude Code | ~/.claude/plugins/<alias>/ | Symlink auf das ganze Paket |
| Codex | ~/.codex/skills/<alias>-<skill>/ | Ein Symlink pro Skill |
| OpenClaw | ~/.openclaw/skills/<alias>-<skill>/ | Ein Symlink pro Skill |
| Cursor | ~/.cursor/rules/<alias>-<skill>.mdc | Dateikopie mit umgeschriebenem Frontmatter |
| Kiro | ~/.kiro/steering/<alias>-<skill>.md | Einfache Dateikopie |

Angefasst werden nur Tools, die es auf deinem Rechner gibt (die ein Verzeichnis `~/.<tool>/` haben).

## Befehle

`co sub sync <target>` folgt einem Herausgeber oder aktualisiert ihn. `co sub` allein aktualisiert jeden Eintrag in `~/.co/subscriptions.txt`. Dabei werden die eigenen Installationen mit dem aktuellen signierten Stand abgeglichen, auch bei zurückgezogenen Skills.

### co sub sync <0xaddress>: einen Herausgeber synchronisieren

```bash
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1
```

```text
Fetching profile 0xcd92510bb6cc...
✓ Subscribed to changxing (0xcd92510bb6cc...)
  mirrored 18 skill(s) → /Users/you/.co/subs/changxing
  claude: installed 18 skill(s)
  codex: installed 18 skill(s)
  openclaw: installed 18 skill(s)
  cursor: installed 17 skill(s)

→ Restart your coding agent to load the new skills.
```

Ein erneuter Lauf aktualisiert. Steht ein Herausgeber in `subscriptions.txt`, reicht der feste lokale Alias als Kurzform: `co sub sync changxing`. `--relay <url>` ersetzt das konfigurierte Relay. Eine eigene Datei oder ein eigenes Verzeichnis mit demselben Namen bleibt erhalten und wird gemeldet.

### co sub: alle Abos synchronisieren

```bash
co sub
```

Geht `~/.co/subscriptions.txt` durch und synchronisiert jeden Herausgeber der Reihe nach. Ist einer nicht erreichbar, stoppt der Befehl an dieser Stelle (das sofortige Abbrechen ist Absicht).

### co sub list: nur der lokale Stand

```bash
co sub list
```

```text
                              Subscriptions
┏━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━┓
┃ Alias     ┃ Address            ┃ Version ┃ Listed/Mirrored ┃ Installed ┃
┡━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━╇━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━┩
│ changxing │ 0xcd92510bb6cc…  │ v0.1.0  │           18/18 │ codex:18  │
└───────────┴────────────────────┴─────────┴─────────────────┴───────────┘

Stored in: /Users/you/.co/subscriptions.txt
```

Keine Netzwerkaufrufe. Die erste Zahl sind die Namen im signierten Profil, die zweite die lokal verfügbaren Inhalte. Die Installationszahlen beziehen sich auf die gefundenen Coding-Agenten.

### co sub remove <alias|0xaddress>

```bash
co sub remove changxing
```

Das Gegenteil von sync: streicht die Zeile aus `subscriptions.txt`, entfernt die eigenen Links und Kopien in jedem Tool und löscht `~/.co/subs/<alias>/`. Deine eigenen Pfade mit passendem Namen bleiben unberührt.

## Adresse oder Alias

**Ein neues Abo braucht eine 0x-Adresse.** Aliasse können sich ändern: Ein Herausgeber kann seinen Alias wechseln, das Relay könnte unter einem vertrauten Namen den falschen Agenten liefern, und wer abonniert, könnte das hinterher nicht erkennen. Ein Abo über den Alias wäre eine MITM-Lücke.

Hast du einmal über die Adresse abonniert, wird der lokale Alias daneben festgehalten. Benennt sich der Herausgeber später um, ändern sich deine Installationspfade nicht. Zum Aktualisieren reicht der festgehaltene Alias. Ein neuer Alias, der nicht in `subscriptions.txt` steht, braucht die volle Adresse.

`~/.co/subscriptions.txt` ist reiner Text. Überlass die Pflege `co sub sync` und `co sub remove`, damit sie zur Spiegelung und zum authentifizierten Versionsstand passt:

```
# ~/.co/subscriptions.txt — agents you follow
# Format: <address> <alias>
0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1 changxing
0xabc...                                                           alice
```

## Aktuelle Grenzen

- **Nur signierte Herausgeber.** Vor dem Schreiben wird die Profil-v2-Signatur des Herausgebers geprüft, dazu der Inhalt und die Begleitdateien. Liefert ein älteres Relay die signierten Dateibytes nicht mit, schlägt die Synchronisierung fehl.
- **Keine sparsame Versionsprüfung.** Jede Synchronisierung lädt das ganze Profil und jeden Skill-Inhalt neu, auch wenn sich nichts geändert hat. Ein künftiger Relay-Endpunkt `profile-head` wird unveränderte Herausgeber überspringen können. An der Bedienung der CLI ändert das nichts.

### Siehe auch

- [co setup](/cli/setup): die Seite des Herausgebers, also Identität und Skill-Bibliothek in ~/.co/ einrichten
- [co skills](/cli/skills): selbst geschriebene Skills finden und importieren
- [Mit Agenten verbinden](/connect): das größere Bild aus Relay, host und connect
