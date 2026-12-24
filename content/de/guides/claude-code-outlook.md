---
title: "Claude Code oder Codex mit Outlook verbinden | ConnectOnion"
description: "Melde dich mit co auth microsoft an. Danach können Claude Code oder Codex über die Kommandozeile Outlook-Mails lesen, suchen, entwerfen und senden und deinen Kalender prüfen."
heading: "So verbindest du Claude Code oder Codex mit Outlook"
lead: "Melde dich mit co auth microsoft an. Danach können Claude Code oder Codex über die Kommandozeile Outlook-Mails lesen, suchen, entwerfen und senden und deinen Kalender prüfen."
source: "9becb00c3a7b"
anchors: ["install-connectonion-and-sign-in","connect-your-microsoft-account","read-one-message-yourself","link-the-skills-then-ask-your-agent","let-it-draft-and-send-it-yourself","schedule-a-message-or-cancel-it","use-the-calendar","faq","does-it-work-with-a-personal-outlookcom-account","my-company-blocks-new-apps-what-happens","can-i-stop-the-agent-from-sending-mail","where-is-the-sign-in-stored","how-is-this-different-from-outlook39s-mcp-server","is-there-a-skill-for-outlook","related"]
---

Führ einmal `co auth microsoft` aus und melde dich im Browser bei deinem Microsoft-Konto an. Danach können Claude Code oder Codex mit `co outlook` Mails lesen und durchsuchen, Entwürfe speichern, die du fertigstellst, Nachrichten senden oder planen und mit deinem Kalender arbeiten. Du registrierst keine App in Azure. Fang mit Entwürfen an: `co outlook send --draft` speichert die Nachricht in Outlook und sendet nichts.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. ConnectOnion installieren und anmelden

Überspring `co init`, wenn du es auf diesem Computer schon einmal ausgeführt hast.

```bash
pip install connectonion
co init
```

## 2. Dein Microsoft-Konto verbinden

Die Standardanmeldung fragt auch nach OneNote, OneDrive, Teams und To Do. Häng `--core` an, wenn du nur Mail, Kalender, Kontakte und Personen willst.

```bash
co auth microsoft --core
```

## 3. Selbst eine Nachricht lesen

Der Posteingang gibt nummerierte Zeilen und eine Listing-ID aus. Gib beides an `read` weiter. Beim Lesen bleibt die Nachricht ungelesen, außer du hängst `--mark-read` an.

```bash
co outlook inbox
co outlook read 1 --listing <listing-id>
```

## 4. Die Skills verlinken, dann deinen Agenten fragen

`co skills link` fügt die mitgelieferten Skills von ConnectOnion zu Claude Code und Codex hinzu. Frag dann nach etwas, das du nachprüfen kannst, zum Beispiel: „Finde in Outlook die letzte Rechnungsmail von Example Pty Ltd und fass sie zusammen.“

```bash
co skills link
```

## 5. Den Agenten entwerfen lassen und selbst senden

Mit `--draft` landet die Nachricht in deinen Outlook-Entwürfen, und der Befehl gibt einen Link aus, der sie öffnet. Ohne `--draft` wird sie in deinem Namen gesendet.

```bash
co outlook send sam@example.com "Quote for June" "Hi Sam, here is the quote." --draft
co outlook drafts
```

## 6. Eine Nachricht planen oder abbrechen

`--at` nimmt eine Verzögerung oder eine Uhrzeit in UTC. Eine geplante Nachricht lässt sich abbrechen, bis sie rausgeht.

```bash
co outlook send sam@example.com "Reminder" "See you tomorrow." --at +2h
co outlook scheduled
co outlook cancel <number>
```

## 7. Den Kalender nutzen

Eine Teams-Besprechung erstellen zeigt eine Vorschau, bis du `--yes` anhängst. Für Teams-Besprechungen brauchst du ein Geschäfts-, Schul- oder Unikonto.

```bash
co outlook calendar
co outlook calendar teams "Design review" 2027-01-12T00:00:00Z 2027-01-12T01:00:00Z --attendees sam@example.com
```

## Häufige Fragen

### Funktioniert das mit einem persönlichen Outlook.com-Konto?

Ja, für Mail und Kalender. Die Ausnahme sind Teams-Besprechungen: Microsoft erlaubt sie nur mit Geschäfts-, Schul- oder Unikonten, und der Befehl bricht ab, bevor er etwas erstellt.

### Meine Firma blockiert neue Apps. Was passiert dann?

In manchen Microsoft-365-Tenants muss ein Administrator eine App genehmigen, bevor sich jemand anmelden kann. Wenn du einen Genehmigungsbildschirm siehst, muss dein Administrator sie zuerst erlauben.

### Kann ich verhindern, dass der Agent Mails sendet?

Bitte ihn, `--draft` zu verwenden, und lass die Freigabe von Befehlen in Claude Code oder Codex eingeschaltet. Dann siehst du jedes `co outlook send`, bevor es läuft.

### Wo wird die Anmeldung gespeichert?

In deiner env-Datei auf deinem eigenen Computer. Das ist `~/.co/keys.env`, außer du wählst mit `--env-file` eine andere.

### Was ist der Unterschied zum MCP-Server von Outlook?

Ein MCP-Server wird in jedem Client einzeln eingerichtet. `co outlook` ist ein Befehl, den jeder Agent mit einer Shell ausführen kann. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Outlook?

Ja, `co-mail-and-drive`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co outlook` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Outlook-CLI](/cli/outlook)
- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)
- [Referenz zu co auth](/cli/auth)

Aktualisiert am 22.12.2026. Befehle mit dem Hilfetext von ConnectOnion 1.9.8 abgeglichen.
