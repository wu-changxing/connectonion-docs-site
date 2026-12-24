---
title: "Muse und WhatsApp: Chat und Posteingang | ConnectOnion"
description: "Mit Muse in WhatsApp chatten und einen Posteingang lesen sind zwei verschiedene Aufgaben. Hier steht, wie co whatsapp eine separate Nummer verknüpft und welche Risiken du vorher prüfen solltest."
heading: "Wie verbinde ich Muse mit WhatsApp?"
lead: "Mit Muse in WhatsApp chatten und einen Posteingang lesen sind zwei verschiedene Aufgaben. Hier steht, wie co whatsapp eine separate Nummer verknüpft und welche Risiken du vorher prüfen solltest."
source: "bbe2e69fa479"
anchors: ["decide-whether-to-link-a-number","link-the-dedicated-phone","check-one-incoming-message","do-i-need-a-muse-mcp-server-or-skill","faq","will-muse-answer-my-whatsapp-messages-automatically","can-i-link-only-one-group","related"]
---

Um mit Muse zu chatten, fängst du auf [Metas Seite zu Muse](https://ai.meta.com/muse/) an. Dafür brauchst du ConnectOnion nicht. Um eingehende WhatsApp-Nachrichten im Terminal zu lesen, fügt `co whatsapp` ein verknüpftes Gerät hinzu. An Muse leitet der Befehl keine Nachrichten weiter. Wir haben nicht geprüft, ob Muse die CLI ausführen kann.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Entscheiden, ob du eine Nummer verknüpfst

Nimm eine separate Nummer, nie eine private oder die Hauptnummer von jemandem aus deiner Firma. Das verknüpfte Gerät kann jeden Chat des Kontos sehen. Den normalen WhatsApp-Client zu automatisieren verstößt gegen die Business Messaging Policy von WhatsApp, und Meta kann die Nummer sperren. Lies die [Warnung zur WhatsApp-CLI](/cli/whatsapp), bevor du etwas verknüpfst. Für Nachrichten an Kunden nimmst du besser die offizielle WhatsApp Cloud API.

## 2. Das separate Telefon verknüpfen

Installiere zuerst libmagic (`brew install libmagic` unter macOS, `apt install libmagic1` unter Debian oder Ubuntu). Installiere das WhatsApp-Extra und starte den Listener. Öffne auf dem separaten Telefon „Verknüpfte Geräte“, wähl „Gerät hinzufügen“ und scanne den QR-Code im Terminal. Lass den Listener laufen.

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen
```

## 3. Eine eingehende Nachricht prüfen

Schick eine Testnachricht an die separate Nummer. Prüf in einem anderen Terminal auf demselben Computer die Verbindung und hol die nächste Nachricht aus der Warteschlange als JSON. Prüf Absender und Text, bevor du etwas an einen Agenten gibst. Keiner der beiden Befehle sendet eine Antwort.

```bash
co whatsapp check
co whatsapp receive
```

## 4. Brauche ich einen MCP-Server oder Skill für Muse?

Fang mit der CLI für die App an, die du brauchst. Ein Agent mit Shell-Zugriff kann sie direkt ausführen. `co skills link` verlinkt die mitgelieferten Skills von ConnectOnion in Claude Code und Codex. Muse richtet der Befehl nicht ein. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

## Häufige Fragen

### Beantwortet Muse meine WhatsApp-Nachrichten automatisch?

Nein. Der Listener legt Nachrichten in eine lokale Warteschlange. Ein eigenes Programm müsste sie lesen und entscheiden, wie es antwortet.

### Kann ich nur eine Gruppe verknüpfen?

Durch die Verknüpfung bekommt das Gerät Zugriff auf die Chats des Kontos. Ein Gruppenfilter für die Warteschlange kann diesen Zugriff nicht einschränken.

## Verwandte Seiten

- [WhatsApp-CLI](/cli/whatsapp)
- [Muse mit deinen Apps](/guides/muse-integrations)
- [Muse und WeChat](/guides/muse-wechat)

Aktualisiert am 23.12.2026. Befehle mit der Hilfe der ConnectOnion-CLI und den App-Anleitungen abgeglichen. Ob sich co aus Muse ausführen lässt, haben wir nicht getestet.
