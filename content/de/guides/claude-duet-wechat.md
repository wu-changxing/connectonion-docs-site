---
title: "Claude Duet und WeChat: Chats auf dem Mac lesen | ConnectOnion"
description: "Die öffentlichen Seiten von Claude Duet nennen verbundene Apps wie E-Mail, Kalender und Dateien, aber nicht WeChat. Auf dem Mac kann co wechat deine Chats lesen. Nur lesend."
heading: "Lässt sich Claude Duet mit WeChat verbinden?"
lead: "Die öffentlichen Seiten von Claude Duet nennen verbundene Apps wie E-Mail, Kalender und Dateien, aber nicht WeChat. Auf dem Mac kann co wechat deine Chats lesen. Nur lesend."
source: "4853af29aa29"
anchors: ["read-duets-own-description","do-not-treat-duet-as-claude-code","install-co-on-the-mac-with-wechat","read-only-after-key-capture","if-duet-cannot-run-the-command","faq","can-claude-duet-connect-to-wechat","can-duet-send-a-wechat-message-with-this","is-this-the-same-as-claude-code-and-wechat","does-it-work-on-windows","related"]
---

Die öffentlichen Seiten von Claude Duet beschreiben einen proaktiven Arbeitsagenten mit verbundenen Apps, einem Cloud-Computer und einer Mac-App, die Apps und Ordner nutzen kann, die du freigibst. Einen nativen WeChat-Konnektor haben wir auf diesen Seiten nicht gefunden. `co wechat` liest deine eigenen Chats aus WeChat für Mac im Terminal: auflisten, lesen, suchen und Kontakte. Der Befehl ist rein lesend. Er kann nicht senden, antworten oder löschen und funktioniert nur unter macOS. In der Hilfe von Claude Duet steht, dass die Mac-App Apps nutzen und Ordner lesen kann, die du freigibst. Ein Terminal für `co wechat` ist dort nicht dokumentiert. Wir haben nicht geprüft, ob Duet diesen Befehl ausführen kann. Claude Code ist eine andere App: Es kann Befehle auf deinem Computer ausführen. Diesen Weg beschreibt die [Anleitung zu Claude Code und WeChat](/guides/claude-code-wechat).

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Lies, wie Duet sich selbst beschreibt

Auf der [Produktseite von Claude Duet](https://claude.com/product/claude-duet) steht, dass Duet in Apps arbeitet, die du verbindest, etwa E-Mail, Kalender, Chat und Dateien, und im Web surfen kann. [Get started with Claude Duet](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) nennt Gmail, Google Calendar, Google Drive, Slack und weitere Konnektoren und sagt, dass Duet auf einem eigenen Computer in der Cloud läuft. WeChat steht nicht in diesen Listen.

## 2. Verwechsle Duet nicht mit Claude Code

Claude Code läuft in einem Terminal und kann auf einem Mac `co wechat` ausführen. Duet ist eine eigene App. In ihrer Hilfe steht, dass sie eine Claude-Code-Sitzung starten kann. Das heißt nicht, dass Duet selbst einen WeChat-Konnektor mitbringt.

## 3. co auf dem Mac mit WeChat installieren

`co wechat` liest deine eigenen Chats aus WeChat für Mac im Terminal: auflisten, lesen, suchen und Kontakte. Der Befehl ist rein lesend. Er kann nicht senden, antworten oder löschen und funktioniert nur unter macOS.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. Erst die Schlüssel auslesen, dann lesen

Beachte die Risikohinweise in der [Anleitung zur WeChat-CLI](/guides/claude-code-wechat), bevor du `co wechat key capture` ausführst. Danach kannst du auflisten, lesen und suchen.

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts
```

## 5. Wenn Duet den Befehl nicht ausführen kann

Führ die Befehle selbst aus oder bitte einen Agenten darum, der auf diesem Mac schon eine Shell hat. Erwarte nicht, dass der Cloud-Computer von Duet die Dateien von WeChat für Mac sieht.

## Häufige Fragen

### Lässt sich Claude Duet mit WeChat verbinden?

Nicht über einen nativen WeChat-Konnektor, soweit die von uns geprüften Seiten von Claude Duet das zeigen. Deine eigenen Chats zu lesen ist eine andere Aufgabe, und dafür brauchst du `co wechat` auf einem Mac.

### Kann Duet damit eine WeChat-Nachricht senden?

Nein. `co wechat` kann nicht senden, antworten oder löschen.

### Ist das dasselbe wie Claude Code und WeChat?

Die CLI ist dieselbe. Der Agent ist ein anderer. Claude Code kann Terminalbefehle ausführen. Ob Claude Duet das kann, haben wir nicht geprüft.

### Funktioniert das unter Windows?

Nein. `co wechat` funktioniert nur unter macOS.

## Verwandte Seiten

- [WeChat mit Claude Code oder Codex lesen](/guides/claude-code-wechat)
- [Grok Bot und WeChat](/guides/grok-bot-wechat)
- [Muse und WeChat](/guides/muse-wechat)
- [中文版：Claude Duet 如何接入微信](/zh/guides/claude-duet-wechat)

Aktualisiert am 23.12.2026. Die ConnectOnion-Befehle haben wir mit public/cli auf dieser Website (WeChat, Drive, Outlook) und der Hilfe der stabilen Version 1.9.8 abgeglichen. Grok Bot, Muse und Claude Duet beschreiben wir anhand ihrer öffentlichen Seiten, die unten verlinkt sind. Für diese Seite haben wir diese Agenten nicht mit co ausgeführt. Diese Seite vergleicht weder Preis noch Geschwindigkeit noch Antwortqualität.
