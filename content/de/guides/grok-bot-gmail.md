---
title: "Grok Bot mit Gmail verbinden | ConnectOnion"
description: "Grok Bot hat eine eigene Gmail-App. co gmail ist ein separater Weg über die CLI: Melde dich mit co auth google an, dann kannst du auflisten, lesen, suchen und Entwürfe anlegen. Nimm am besten einen Entwurf, bevor etwas gesendet wird."
heading: "So verbindest du Grok Bot mit Gmail"
lead: "Grok Bot hat eine eigene Gmail-App. co gmail ist ein separater Weg über die CLI: Melde dich mit co auth google an, dann kannst du auflisten, lesen, suchen und Entwürfe anlegen. Nimm am besten einen Entwurf, bevor etwas gesendet wird."
source: "5a22cc3b09d1"
anchors: ["choose-the-gmail-path","install-co-and-connect-google","list-and-read","draft-review-then-send","ask-the-bot-for-a-read-not-a-send","faq","does-grok-bot-already-have-a-gmail-integration","can-co-gmail-send-mail","do-i-need-a-google-cloud-project","can-the-bot-use-gmail-from-its-cloud-computer","related"]
---

Laut der Doku von Grok Bot kann seine Gmail-App Mails suchen und lesen, Entwürfe anlegen, senden und Labels vergeben, jeweils für ein Postfach. Verbinde Grok Bot auf diesem Weg mit Gmail, wenn du den eigenen Konnektor des Bots nutzen willst. `co gmail` ist ein anderer Weg: Nach `co auth google` kann jeder Agent, der einen Befehl ausführen kann, das Postfach auflisten, lesen und durchsuchen und einen Entwurf anlegen. `co gmail send` sendet sofort. Nimm `co gmail draft`, wenn ein Mensch die Nachricht vorher prüfen soll. Grok Bot führt einen Befehl auf deinem Computer nur aus, wenn du es erlaubst.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Den Weg zu Gmail wählen

Die Seite [Computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) von Grok Bot beschreibt die Gmail-App: suchen, lesen, entwerfen, senden, Labels und jeweils ein verbundenes Postfach. Dieser Konnektor gehört zu Grok Bot. Auf dieser Seite geht es um die CLI. Nimm sie, wenn der Bot oder du `co` auf einem Computer ausführen kann, auf dem Google angemeldet ist. In den [FAQ](https://docs.grok.com/grok-bot/faq) steht, dass ein Bot nur dann einen Befehl auf deinem Desktop ausführt, wenn du „Execution on this computer“ erlaubst.

## 2. co installieren und Google verbinden

Die Zustimmung läuft über die Google-App von OpenOnion. Ein Google-Cloud-Projekt legst du nicht an. Die Zugangsdaten bleiben auf dem Computer, auf dem der Befehl lief.

```bash
pip install connectonion
co init
co auth google
```

## 3. Auflisten und lesen

Eine Zeilennummer funktioniert nur zusammen mit der Listing-ID, die über den Zeilen steht. Beim Lesen bleibt die Nachricht ungelesen, außer du hängst `--mark-read` an.

```bash
co gmail inbox --unread
co gmail read 1 --listing <listing-id>
co gmail search "from:billing@example.com newer_than:7d"
```

## 4. Entwerfen, prüfen, dann senden

`co gmail send` sendet sofort. Beim Weg über den Entwurf wird nichts gesendet, bis `draft send` ein Prüf-Token oder eine Bestätigung im Terminal bekommt.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## 5. Den Bot ums Lesen bitten, nicht ums Senden

Zum Beispiel: „Führ co gmail inbox --unread aus und fass zusammen, was eine Antwort braucht. Sende nichts.“ Lass die Freigabe von Befehlen eingeschaltet.

## Häufige Fragen

### Hat Grok Bot schon eine Gmail-Anbindung?

Ja. Die Doku von Grok Bot beschreibt eine Gmail-App, die in einem Postfach suchen, lesen, entwerfen, senden und Labels vergeben kann. `co gmail` ist die CLI von ConnectOnion, nicht diese App.

### Kann co gmail Mails senden?

Ja. `co gmail send` sendet sofort. Nimm besser `co gmail draft create`, prüf den Entwurf und führ dann `co gmail draft send` aus.

### Brauche ich ein Google-Cloud-Projekt?

Nein. `co auth google` nutzt die Google-App von OpenOnion.

### Kann der Bot Gmail von seinem Cloud-Computer aus nutzen?

Nur wenn auf dem Computer, der den Befehl ausführt, `co` installiert und Google angemeldet ist. Eine Anmeldung auf deinem Laptop gilt nicht automatisch auf dem Cloud-Computer.

## Verwandte Seiten

- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)
- [Jedem KI-Agenten Gmail und Outlook geben](/guides/ai-agent-gmail)
- [Referenz zu co gmail](/cli/gmail)
- [中文版：Grok Bot 接入 Gmail](/zh/guides/grok-bot-gmail)

Aktualisiert am 23.12.2026. Die Gmail-Befehle haben wir mit public/cli/gmail.md abgeglichen. Die Gmail-App von Grok Bot beschreiben wir anhand der öffentlichen Seite Computer and apps. Für diese Seite haben wir Grok Bot nicht mit co gmail ausgeführt.
