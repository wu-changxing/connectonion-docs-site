---
title: "Claude Code oder Codex mit OneNote verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex im Terminal deine OneNote-Notizbücher auflisten, Seiten als reinen Text lesen und neue anlegen. Vorhandene Seiten werden nie geändert."
heading: "So verbindest du Claude Code oder Codex mit OneNote"
lead: "Lass Claude Code oder Codex im Terminal deine OneNote-Notizbücher auflisten, Seiten als reinen Text lesen und neue anlegen. Vorhandene Seiten werden nie geändert."
source: "d6a669739d73"
anchors: ["install-co-and-sign-in","find-a-section","read-a-page","create-a-page","ask-your-agent","faq","can-it-edit-a-page","onenote-refuses-my-sign-in-what-should-i-do","how-does-an-agent-confirm-a-new-page","creating-a-page-timed-out-is-it-lost","do-i-need-a-onenote-mcp-server","is-there-a-skill-for-onenote","related"]
---

Führ einmal `co auth microsoft` aus. Danach können Claude Code oder Codex mit `co onenote` Notizbücher und Abschnitte auflisten, eine Seite als reinen Text lesen und eine neue Seite anlegen. Eine vorhandene Seite wird nie geändert. Persönliche Konten und Geschäftskonten funktionieren beide. In Seiten suchen kann der Befehl nicht, also nenn dem Agenten einen Abschnitt.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und anmelden

Nimm die vollständige Anmeldung. Bei `--core` fehlt OneNote.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. Einen Abschnitt finden

Die Abschnitte sind über alle deine Notizbücher hinweg durchnummeriert. Die Nummern gelten 15 Minuten.

```bash
co onenote ls
co onenote pages 2
```

![co onenote --help listet ls, pages, read und create auf und sagt, dass create nie eine vorhandene Seite ändert](/guides-img/onenote.png)

## 3. Eine Seite lesen

Du bekommst den Text. Bilder und Anhänge werden genannt, aber nicht heruntergeladen.

```bash
co onenote read 1
```

## 4. Eine Seite anlegen

Mit einer Abschnittsnummer zeigt der Befehl Notizbuch und Abschnitt und bittet dich um Bestätigung.

```bash
co onenote create 2 "Week 5" "Results went here."
```

## 5. Deinen Agenten fragen

Zum Beispiel: „Lies die Seiten dieses Monats in meinem Abschnitt Labornotizen und schreib eine Seite, die alle offenen Fragen auflistet.“

## Häufige Fragen

### Kann der Agent eine Seite bearbeiten?

Nein. Er legt nur neue Seiten an.

### OneNote lehnt meine Anmeldung ab. Was soll ich tun?

Führ `co auth microsoft` noch einmal aus. Bei alten Anmeldungen ist OneNote eventuell nicht dabei.

### Wie bestätigt ein Agent eine neue Seite?

Er kann die Rückfrage nicht beantworten. Lass ihn die ID des Abschnitts aus `co onenote ls --ids` nehmen, dann entfällt die Frage.

### Beim Anlegen einer Seite kam ein Timeout. Ist sie verloren?

Sieh im Abschnitt nach, bevor du es noch einmal versuchst. Microsoft kann langsam sein, und die Seite ist vielleicht schon da.

### Brauche ich einen MCP-Server für OneNote?

Nein. `co onenote` ist ein gewöhnlicher Befehl. `co onenote --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für OneNote?

Noch nicht. Bitte deinen Agenten, `co onenote --help` zu lesen. Dort ist jede Option erklärt.

## Verwandte Seiten

- [Referenz zu co onenote](/cli/onenote)
- [Claude Code oder Codex mit Outlook verbinden](/guides/claude-code-outlook)
- [Claude Code oder Codex mit Obsidian verbinden](/guides/claude-code-obsidian)

Aktualisiert am 23.12.2026. Die Liste der Notizbücher haben wir mit einem persönlichen Konto in ConnectOnion 1.9.9a5 ausgeführt. Die anderen Befehle haben wir mit dem Hilfetext abgeglichen.
