---
title: "Grok Bot und WeChat: Chats auf dem Mac lesen | ConnectOnion"
description: "In der öffentlichen Doku von Grok Bot gibt es keinen WeChat-Konnektor. Auf dem Mac kann co wechat deine eigenen WeChat-Chats auflisten, lesen und durchsuchen. Nur lesend: kein Senden, Antworten oder Löschen."
heading: "Lässt sich Grok Bot mit WeChat verbinden?"
lead: "In der öffentlichen Doku von Grok Bot gibt es keinen WeChat-Konnektor. Auf dem Mac kann co wechat deine eigenen WeChat-Chats auflisten, lesen und durchsuchen. Nur lesend: kein Senden, Antworten oder Löschen."
source: "20550e31c1f5"
anchors: ["separate-the-two-wechat-jobs","install-co-on-the-mac-that-has-wechat","allow-the-bot-to-run-a-command-on-this-mac","prepare-wechat-for-reading","list-read-and-search","faq","can-grok-bot-connect-to-wechat","can-grok-bot-reply-on-wechat-with-this","does-it-work-on-windows-or-a-phone","can-the-cloud-computer-read-my-wechat","related"]
---

Die öffentliche Doku von Grok Bot nennt keinen WeChat-Konnektor. Was heute geht, ist weniger. `co wechat` liest deine eigenen Chats aus WeChat für Mac im Terminal: auflisten, lesen, suchen und Kontakte. Der Befehl ist rein lesend. Er kann nicht senden, antworten oder löschen und funktioniert nur unter macOS. In den FAQ von Grok Bot steht, dass ein Bot nur dann einen Befehl auf deinem Desktop ausführt, wenn du „Execution on this computer“ erlaubst. Der Cloud-Computer des Bots ist ein anderer Computer und sieht die Dateien von WeChat für Mac deshalb nicht. Du kannst Grok Bot damit nicht aus WeChat schreiben, und es ist auch kein WeChat-Bot.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Die beiden WeChat-Aufgaben trennen

„Grok Bot 接入微信“ („Grok Bot mit WeChat verbinden“) kann heißen, dem Bot aus WeChat zu schreiben, oder den Bot Chats lesen zu lassen, die du schon hast. Die [Übersicht](https://docs.grok.com/grok-bot/overview) von Grok Bot nennt Slack, Notion, Google Drive, Teams und eigene Tools. WeChat haben wir dort nicht gefunden. WeChat-Bridges von Dritten sind nicht der dokumentierte Konnektor von Grok Bot, und diese Seite richtet keine ein. Um deinen eigenen Verlauf auf einem Mac zu lesen, nimmst du `co wechat`.

## 2. co auf dem Mac installieren, auf dem WeChat läuft

WeChat für Mac muss installiert und angemeldet sein. Python 3.11 oder neuer.

```bash
pip install connectonion
co init
```

## 3. Dem Bot erlauben, auf diesem Mac einen Befehl auszuführen

In den [FAQ](https://docs.grok.com/grok-bot/faq) von Grok Bot steht, dass Bots auf ihrem Cloud-Computer arbeiten und ein Bot nur dann einen Befehl auf deinem Desktop ausführt, wenn du es unter Settings → Computer → Your computer erlaubst. Standardmäßig wird jedes Mal gefragt. Lass diese Freigabe eingeschaltet. Füg keinen Chat-Text in einen Cloud-Computer ein in der Erwartung, dass `co wechat` dort deinen Mac sieht.

## 4. WeChat zum Lesen vorbereiten

macOS schützt den Ordner von WeChat. Gib dem Terminal den Festplattenvollzugriff und lies dann die Datenbankschlüssel aus. Dabei wird WeChat beendet und eine vorübergehende, neu signierte Kopie geöffnet. Tencent unterstützt diesen Schritt nicht. Lies [die Risiken der WeChat-CLI](/guides/claude-code-wechat), bevor du ihn ausführst.

```bash
co wechat doctor
co wechat key capture
```

## 5. Auflisten, lesen und suchen

Eine Zeilennummer gilt 15 Minuten. Ein Chatname geht auch. Bitte den Bot, diese Befehle auszuführen und den ausgegebenen Text zusammenzufassen. Der Text geht an das Modell, das dieser Bot nutzt.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts --search Ada
```

## Häufige Fragen

### Lässt sich Grok Bot mit WeChat verbinden?

Nicht über einen nativen WeChat-Konnektor, soweit die von uns geprüfte öffentliche Doku von Grok Bot das zeigt. Wenn du dem Bot erlaubst, Befehle auf deinem Mac auszuführen, kann er `co wechat` ausführen und Chats lesen. Senden, antworten oder löschen kann er trotzdem nicht.

### Kann Grok Bot damit in WeChat antworten?

Nein. `co wechat` kann nicht senden, antworten oder löschen.

### Funktioniert das unter Windows oder auf dem Telefon?

Nein. `co wechat` funktioniert nur unter macOS, mit WeChat für Mac.

### Kann der Cloud-Computer mein WeChat lesen?

Nein. Diese Chats liegen in WeChat für Mac auf deinem Mac. Der Cloud-Computer hat diesen Ordner nicht.

## Verwandte Seiten

- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [WeChat mit Claude Code oder Codex lesen](/guides/claude-code-wechat)
- [Referenz zu co wechat](/cli/wechat)
- [中文版：Grok Bot 如何接入微信](/zh/guides/grok-bot-wechat)

Aktualisiert am 23.12.2026. Die ConnectOnion-Befehle haben wir mit public/cli auf dieser Website (WeChat, Drive, Outlook) und der Hilfe der stabilen Version 1.9.8 abgeglichen. Grok Bot, Muse und Claude Duet beschreiben wir anhand ihrer öffentlichen Seiten, die unten verlinkt sind. Für diese Seite haben wir diese Agenten nicht mit co ausgeführt. Diese Seite vergleicht weder Preis noch Geschwindigkeit noch Antwortqualität.
