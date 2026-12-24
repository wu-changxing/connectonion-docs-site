---
title: "Codex oder Claude Code per QR-Code mit WhatsApp verbinden | ConnectOnion"
description: "co whatsapp koppelt eine Nummer per QR-Code als verknüpftes Gerät, schreibt jede Nachricht nach ~/.co/inbox/whatsapp/ und lässt einen Agenten über die Kommandozeile empfangen, antworten und senden."
heading: "So verbindest du Codex, Claude Code oder einen anderen KI-Agenten mit WhatsApp"
lead: "co whatsapp koppelt eine Nummer per QR-Code als verknüpftes Gerät, schreibt jede Nachricht nach ~/.co/inbox/whatsapp/ und lässt einen Agenten über die Kommandozeile empfangen, antworten und senden."
source: "5444002be1e5"
anchors: ["install-the-whatsapp-extra","link-the-number","check-the-setup","receive-and-reply","let-an-agent-answer-every-message","faq","does-the-agent-answer-in-groups","is-this-the-official-whatsapp-business-api","can-it-edit-or-delete-what-it-sent","can-it-create-groups","do-i-need-a-whatsapp-mcp-server","is-there-a-skill-for-whatsapp","related"]
---

Installiere das WhatsApp-Extra mit `pip install 'connectonion[whatsapp]'`, starte dann `co whatsapp listen` und scanne den QR-Code in WhatsApp (Einstellungen → Verknüpfte Geräte → Gerät hinzufügen). Jede Nachricht wird nach `~/.co/inbox/whatsapp/` geschrieben. Der Agent holt sich die nächste Nachricht mit `co whatsapp receive` und antwortet mit `co whatsapp reply`. Das verknüpfte Gerät sieht jeden Chat dieser Nummer. Nimm deshalb eine Nummer, die für den Agenten gedacht ist.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Das WhatsApp-Extra installieren

Es braucht die Systembibliothek libmagic. Fehlt sie, bricht das erste `co whatsapp listen` ab und nennt dir den passenden Befehl für deine Plattform.

```bash
pip install 'connectonion[whatsapp]'
```

## 2. Die Nummer verknüpfen

Im Terminal erscheint ein QR-Code. Auf dem Telefon: Einstellungen → Verknüpfte Geräte → Gerät hinzufügen. Die Kopplung wird in `~/.co/inbox/whatsapp/session.db` gespeichert.

```bash
co whatsapp listen
```

## 3. Die Einrichtung prüfen

`check` nennt alles, was fehlt: das Extra, die Verknüpfung des Geräts oder den Listener.

```bash
co whatsapp check
```

## 4. Empfangen und antworten

`receive` gibt die nächste Nachricht als eine JSON-Zeile aus und nimmt sie aus der Warteschlange.

```bash
co whatsapp receive
co whatsapp reply <message-id> "On it."
co whatsapp send <chat> "Deploy finished."
```

## 5. Einen Agenten jede Nachricht beantworten lassen

`consume` führt pro Nachricht einen Befehl aus, übergibt ihm die Nachricht über stdin und antwortet mit seinem stdout.

```bash
co whatsapp consume -- claude -p
# or with Codex
co whatsapp consume -- codex exec -
```

## Häufige Fragen

### Antwortet der Agent in Gruppen?

Eine Gruppennachricht gilt als an ihn gerichtet, wenn sie die verknüpfte Nummer mit @ erwähnt, auf etwas von ihm antwortet oder seine Nummer enthält. Setz im Kanal `mention_only`, dann antwortet der Agent nur auf diese Nachrichten. Ohne diese Einstellung antwortet er auf alles in der Gruppe.

### Ist das die offizielle WhatsApp Business API?

Nein. Es wird ein Gerät verknüpft, genau wie bei WhatsApp Web. Es sieht deshalb jeden Chat, in dem diese Nummer ist. Nimm eine Nummer, die für den Agenten gedacht ist.

### Kann er gesendete Nachrichten bearbeiten oder löschen?

Ja. `co whatsapp edit` ersetzt den Text einer Nachricht, die dieses Konto gesendet hat, `co whatsapp delete` löscht eine für alle, und `co whatsapp react` reagiert auf jede beliebige Nachricht.

### Kann er Gruppen erstellen?

Ja. `co whatsapp group create` startet eine Gruppe mit den Leuten, die du nennst. `co whatsapp group add` fügt Leute zu einer Gruppe hinzu, in der das Konto Admin ist.

### Brauche ich einen MCP-Server für WhatsApp?

Nein. `co whatsapp` ist ein gewöhnlicher Befehl. `co whatsapp --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für WhatsApp?

Noch nicht. Bitte deinen Agenten, `co whatsapp --help` zu lesen. Dort ist jede Option erklärt.

## Verwandte Seiten

- [WhatsApp-CLI](/cli/whatsapp)
- [Einen KI-Agenten mit Telegram, Discord, Feishu oder SMS verbinden](/guides/ai-agent-chat-apps)

Aktualisiert am 23.12.2026. Befehle mit ConnectOnion 1.8.8 geprüft.
