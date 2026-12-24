---
title: "Claude Code oder Codex mit Obsidian verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex deine Obsidian-Notizen über die Kommandozeile durchsuchen, lesen und ergänzen. Ohne Plugin, auch offline und nur in den Ordnern, die du nennst."
heading: "So verbindest du Claude Code oder Codex mit Obsidian"
lead: "Lass Claude Code oder Codex deine Obsidian-Notizen über die Kommandozeile durchsuchen, lesen und ergänzen. Ohne Plugin, auch offline und nur in den Ordnern, die du nennst."
source: "25cac606a6ef"
anchors: ["install-co","find-your-vault","search-the-folders-you-choose","preview-a-change-then-save-it","ask-your-agent","faq","claude-code-can-already-read-files-why-use-co-obsidian","does-it-work-with-icloud-or-obsidian-sync","can-it-edit-or-delete-existing-text","are-my-notes-uploaded","do-i-need-a-obsidian-mcp-server","is-there-a-skill-for-obsidian","related"]
---

Installiere ConnectOnion und führ `co obsidian` aus. Der Befehl findet die Vaults, die Obsidian kennt. Du brauchst also kein Plugin, keinen API-Schlüssel und keine Anmeldung. Claude Code oder Codex können dann Notizen auflisten, Titel, Text, Tags und Links durchsuchen und eine Notiz lesen. Eine Notiz ergänzen geht in zwei Schritten: erst eine Vorschau, dann ein zweiter Befehl mit dem Code aus dieser Vorschau.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren

Obsidian muss nicht geöffnet sein.

```bash
pip install connectonion
co init
co skills link
```

## 2. Deinen Vault finden

Der erste Befehl listet deine Vaults auf, der zweite die Ordner in einem davon. Statt des Vault-Namens geht auch ein Ordnerpfad.

```bash
co obsidian
co obsidian ls --vault Studio
```

## 3. Die gewählten Ordner durchsuchen

`--folder` ist Pflicht, damit eine Suche nie mehr erfasst, als du wolltest. Mit `--folder .` durchsuchst du den ganzen Vault.

```bash
co obsidian search "launch" --vault Studio --folder Projects
co obsidian read 1
```

![co obsidian search findet zwei Notizen, die launch erwähnen, und read gibt eine Notiz mit ihren offenen Checkboxen aus](/guides-img/obsidian.png)

## 4. Eine Änderung als Vorschau ansehen, dann speichern

Die Vorschau gibt genau den Befehl aus, der die Änderung speichert, mit einem `--expect`-Code. Ändert sich die Notiz in der Zwischenzeit, gilt der Code nicht mehr, und du siehst dir eine neue Vorschau an.

```bash
co obsidian append "Projects/Lantern launch.md" --vault Studio --folder Projects --content "- [ ] Move the demo to 14 January"
```

## 5. Deinen Agenten fragen

Damit darf Claude Code auflisten, suchen und lesen, aber nicht schreiben. In unserem Test-Vault fand es beide offenen Aufgaben und nannte die Notiz, in der sie stehen.

```bash
claude -p "Use co obsidian with the vault Studio to find every open checkbox in the Projects folder. One line per task." --allowedTools "Bash(co obsidian ls *)" "Bash(co obsidian search *)" "Bash(co obsidian read *)"
```

## Häufige Fragen

### Claude Code kann doch schon Dateien lesen. Wozu co obsidian?

Für einen Vault in deinem Projektordner reicht das vielleicht schon. `co obsidian` durchsucht zusätzlich Tags, Eigenschaften und Links, beschränkt jede Suche auf die Ordner, die du nennst, und zeigt vor dem Schreiben eine Vorschau.

### Funktioniert das mit iCloud oder Obsidian Sync?

Der Befehl liest die Dateien auf deinem Computer. Wenn du eine Änderung speicherst, halte die Synchronisierung und andere Editoren kurz an. Schreiben zwei Programme in dieselbe Notiz, kann eine Änderung verloren gehen.

### Kann der Agent vorhandenen Text ändern oder löschen?

Nein. Er kann eine neue Notiz anlegen oder am Ende einer Notiz etwas anfügen.

### Werden meine Notizen hochgeladen?

`co obsidian` arbeitet offline. Der Text, den dein Agent liest, geht an das KI-Modell, das dieser Agent nutzt.

### Brauche ich einen MCP-Server für Obsidian?

Nein. `co obsidian` ist ein gewöhnlicher Befehl. `co obsidian --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Obsidian?

Ja, `co-obsidian`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co obsidian` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Referenz zu co obsidian](/cli/obsidian)
- [Claude Code oder Codex ohne MCP-Server mit Notion verbinden](/guides/claude-code-notion)
- [Aus Meeting-Notizen Linear-Issues machen](/guides/meeting-notes-to-linear-issues)

Aktualisiert am 23.12.2026. Auflisten, Suchen, Lesen, die Vorschau beim Anfügen und die Anfrage an Claude Code haben wir in einem Test-Vault mit ConnectOnion 1.9.9a5 ausgeführt.
