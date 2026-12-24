---
title: "Grok Bot mit Feishu und Lark verbinden | ConnectOnion"
description: "In der öffentlichen Doku von Grok Bot haben wir keine App für Feishu oder Lark gefunden. co feishu und co lark legen einen Bot an, empfangen Nachrichten und antworten. Der Listener läuft auf dem Computer, der die Verbindung hält."
heading: "Wie sich Grok Bot mit Feishu oder Lark verbinden lässt"
lead: "In der öffentlichen Doku von Grok Bot haben wir keine App für Feishu oder Lark gefunden. co feishu und co lark legen einen Bot an, empfangen Nachrichten und antworten. Der Listener läuft auf dem Computer, der die Verbindung hält."
source: "caa9cf6097ad"
anchors: ["check-what-grok-bot-documents","create-the-bot","listen-receive-reply","let-a-command-answer-one-message","use-co-lark-for-lark","faq","does-grok-bot-have-a-native-feishu-connector","do-i-need-a-public-url","can-it-edit-feishu-docs","can-the-bot-run-this-on-its-cloud-computer","related"]
---

In der App-Doku von Grok Bot, die wir geprüft haben, haben wir Feishu und Lark nicht gefunden. Sie nennt Apps wie Gmail, Slack, Notion, Google Drive und Teams. `co feishu` ist die CLI von ConnectOnion für einen Feishu-Bot: `co auth feishu` gibt einen QR-Code aus, `co feishu listen` hält die Verbindung, `receive` gibt die nächste Nachricht aus, und `reply` beantwortet sie. `co lark` ist dasselbe Tool für Lark, mit eigenen Zugangsdaten. Ein Agent kann diese Befehle nur nutzen, wenn er sie auf dem Computer ausführen kann, auf dem der Bot angemeldet ist und der Listener dauerhaft laufen kann. Feishu-Dokumente, Kalender oder Genehmigungen liest das nicht.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Nachsehen, was Grok Bot dokumentiert

Die Seiten [Overview](https://docs.grok.com/grok-bot/overview) und [Computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) von Grok Bot beschreiben verbundene Apps und einen Cloud-Computer. Feishu und Lark werden dort nicht genannt. Diese Seite fügt keinen eigenen Konnektor hinzu. Sie zeigt die CLI, und die braucht eine Shell auf dem Computer, auf dem `co` läuft.

## 2. Den Bot anlegen

Scanne den QR-Code mit Feishu oder Lark. Die App wird in deinem Tenant angelegt. Um einen vorhandenen Bot weiterzuverwenden, hängst du `--app-id cli_…` an. Für Lark außerhalb Chinas kann dieselbe Autorisierung zu Lark wechseln, und spätere Befehle nutzen `co lark`.

```bash
pip install connectonion
co init
co auth feishu
co feishu check
```

## 3. Auf Nachrichten warten, empfangen, antworten

Füg den Bot zu einer Gruppe hinzu und erwähne ihn, oder schick ihm eine Direktnachricht. `listen` hält die Verbindung. Der Computer muss wach bleiben. `receive` gibt eine JSON-Zeile aus. Antworte mit der `id` der Nachricht.

```bash
co feishu listen
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. Einen Befehl eine Nachricht beantworten lassen

`consume --once` empfängt eine Nachricht, führt den Befehl aus und schickt zurück, was er ausgibt. Wer dem Bot schreiben kann, kann diesen Befehl auslösen. Gib ihm also nur den Zugriff, den diese Leute haben sollen.

```bash
co feishu consume --once -- ./answer.sh
```

## 5. Für Lark co lark nehmen

`co lark` nutzt dieselben Verben und eine eigene `LARK_APP_ID` und ein eigenes `LARK_APP_SECRET`. Bearbeiten, Löschen und Reagieren sind für Feishu und Lark nicht umgesetzt.

```bash
co lark check
co lark receive
```

## Häufige Fragen

### Hat Grok Bot einen nativen Feishu-Konnektor?

In der öffentlichen Doku von Grok Bot, die wir für diese Seite geprüft haben, haben wir keinen gefunden. `co feishu` ist eine separate CLI.

### Brauche ich eine öffentliche URL?

Nein. Der Listener baut die Verbindung nach außen auf. Er stoppt, wenn der Computer aus ist oder schläft.

### Kann er Feishu-Dokumente bearbeiten?

Nein. `co feishu` ist für Bot-Nachrichten da. Für Dokumente, Tabellen und Kalender nimmst du die eigenen Tools von Lark.

### Kann der Bot das auf seinem Cloud-Computer ausführen?

Nur wenn ConnectOnion dort installiert ist, der Bot dort autorisiert ist und der Listener dort weiterlaufen kann. Eine Anmeldung auf deinem Laptop zieht nicht mit dem Bot um.

## Verwandte Seiten

- [Claude Code oder Codex mit Feishu oder Lark verbinden](/guides/claude-code-feishu)
- [Referenz zu co feishu und co lark](/cli/feishu)
- [Grok Bot mit Gmail verbinden](/guides/grok-bot-gmail)
- [中文版：Grok Bot 接入飞书和 Lark](/zh/guides/grok-bot-feishu)

Aktualisiert am 23.12.2026. Die Befehle für Feishu und Lark haben wir mit public/cli/feishu.md abgeglichen. Für diese Seite haben wir Grok Bot nicht mit co feishu ausgeführt.
