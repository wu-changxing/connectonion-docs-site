---
title: "Muse und WeChat: Chats auf dem Mac lesen | ConnectOnion"
description: "Metas Seiten zu Muse nennen WhatsApp, nicht WeChat. Auf dem Mac kann co wechat deine eigenen Chats auflisten, lesen und durchsuchen. Nur lesend: kein Senden, Antworten oder Löschen."
heading: "Lässt sich Muse mit WeChat verbinden?"
lead: "Metas Seiten zu Muse nennen WhatsApp, nicht WeChat. Auf dem Mac kann co wechat deine eigenen Chats auflisten, lesen und durchsuchen. Nur lesend: kein Senden, Antworten oder Löschen."
source: "87372d48ecd8"
anchors: ["check-what-muse-documents","know-the-limit-of-co-wechat","install-co-on-that-mac","capture-keys-only-after-you-accept-the-risk","use-a-terminal-agent-if-muse-cannot-run-the-command","faq","can-muse-connect-to-wechat","what-is-a-muse-wechat-link-skill","can-muse-reply-on-wechat-with-co-wechat","does-this-work-without-a-mac","related"]
---

Auf Metas öffentlichen Seiten zu Muse steht, dass du mit Muse in der Muse-App oder in WhatsApp chatten kannst. Einen nativen WeChat-Konnektor haben wir auf diesen Seiten nicht gefunden. Skills aus der Community namens „Muse WeChat link“ sind nicht Metas dokumentierter Konnektor, und diese Seite installiert keinen. `co wechat` liest deine eigenen Chats aus WeChat für Mac im Terminal: auflisten, lesen, suchen und Kontakte. Der Befehl ist rein lesend. Er kann nicht senden, antworten oder löschen und funktioniert nur unter macOS. Die Mac-Hilfe von Muse beschreibt Dateien, lokale Apps sowie Klicken und Tippen. Ein Terminal ist dort nicht dokumentiert. Wir haben nicht geprüft, ob Muse `co wechat` ausführen kann. Wenn ein Agent diesen Befehl auf dem Mac ausführen kann, auf dem WeChat für Mac angemeldet ist, gilt dieselbe rein lesende CLI.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Nachsehen, was Muse dokumentiert

Auf der [Produktseite](https://ai.meta.com/muse/) von Muse steht, dass du in der Muse-App auf dem Telefon oder Desktop oder in WhatsApp chattest. [How Muse works with your Mac](https://www.meta.com/help/superintelligence/1126304576638594/) nennt Dateien, Apple Nachrichten, Notizen, Erinnerungen, Mail und Kalender sowie Klicken und Tippen. Keine der beiden Seiten nennt WeChat. Eine Suche nach „muse wechat link skill“ führt zu Community-Projekten. Das ist kein Muse-Konnektor, den wir geprüft haben.

## 2. Die Grenze von co wechat kennen

`co wechat` liest deine eigenen Chats aus WeChat für Mac im Terminal: auflisten, lesen, suchen und Kontakte. Der Befehl ist rein lesend. Er kann nicht senden, antworten oder löschen und funktioniert nur unter macOS. Er macht Muse nicht zu einem WeChat-Kontakt und liest keine Chats von einem iPhone.

## 3. co auf diesem Mac installieren

WeChat für Mac muss installiert und angemeldet sein.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. Schlüssel erst auslesen, wenn du das Risiko akzeptierst

Zum ersten Lesen brauchst du den Festplattenvollzugriff und `co wechat key capture`. Dabei läuft eine neu signierte Kopie von WeChat. Tencent unterstützt das nicht. Alle Schritte: [WeChat-Chats auf dem Mac lesen](/guides/claude-code-wechat).

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Einen Terminal-Agenten nehmen, wenn Muse den Befehl nicht ausführen kann

Claude Code, Codex oder ein anderer Agent mit einer Shell auf diesem Mac kann dieselben Befehle ausführen. Für andere Arbeit kannst du weiter mit Muse sprechen. Geh nicht davon aus, dass die Mac-App von Muse `co wechat` ins Terminal tippt, solange du das auf deinem Computer nicht gesehen hast.

## Häufige Fragen

### Lässt sich Muse mit WeChat verbinden?

Metas öffentliche Seiten zu Muse, die wir geprüft haben, nennen WhatsApp, nicht WeChat. `co wechat` kann deinen Verlauf aus WeChat für Mac lesen, wenn auf diesem Mac ein Befehl laufen kann. Senden kann es nicht.

### Was ist ein Muse WeChat link skill?

Skills und Bridges aus der Community werben mit einer WeChat-Verbindung für Muse. Auf Metas Produktseiten stehen sie nicht als nativer Muse-Konnektor, und wir haben sie nicht getestet.

### Kann Muse mit co wechat in WeChat antworten?

Nein. `co wechat` kann nicht senden, antworten oder löschen.

### Funktioniert das ohne Mac?

Nein. `co wechat` funktioniert nur unter macOS.

## Verwandte Seiten

- [Muse mit deinen Apps](/guides/muse-integrations)
- [Muse und WhatsApp](/guides/muse-whatsapp)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Grok Bot und WeChat](/guides/grok-bot-wechat)
- [WeChat mit Claude Code oder Codex lesen](/guides/claude-code-wechat)
- [中文版：Muse 如何接入微信](/zh/guides/muse-wechat)

Aktualisiert am 23.12.2026. Die ConnectOnion-Befehle haben wir mit public/cli auf dieser Website (WeChat, Drive, Outlook) und der Hilfe der stabilen Version 1.9.8 abgeglichen. Grok Bot, Muse und Claude Duet beschreiben wir anhand ihrer öffentlichen Seiten, die unten verlinkt sind. Für diese Seite haben wir diese Agenten nicht mit co ausgeführt. Diese Seite vergleicht weder Preis noch Geschwindigkeit noch Antwortqualität.
