---
title: "KI-Agent mit Telegram, Discord, Feishu oder SMS verbinden | ConnectOnion"
description: "Jede Chat-App wird zum Posteingang aus Dateien, den ein Agent mit receive liest und mit reply beantwortet: co telegram, co discord, co feishu, co lark und co sms. Die Verbindung geht nach außen, also ohne öffentlichen Webhook."
heading: "So verbindest du einen KI-Agenten mit Telegram, Discord, Feishu oder SMS"
lead: "Jede Chat-App wird zum Posteingang aus Dateien, den ein Agent mit receive liest und mit reply beantwortet: co telegram, co discord, co feishu, co lark und co sms. Die Verbindung geht nach außen, also ohne öffentlichen Webhook."
source: "ff0999b8a61a"
anchors: ["telegram","discord-experimental","feishu-or-lark","sms","answer-every-message-with-an-agent","faq","do-i-need-a-server-or-public-url","does-it-use-openonion-credits","which-verbs-are-the-same-across-apps","which-parts-are-experimental","related"]
---

Jede Chat-App ist ein `co`-Befehl, der einen Bot in einen Posteingang aus Dateien verwandelt: `co telegram`, `co discord`, `co feishu` (und `co lark`) sowie `co sms`. `listen` hält die Verbindung und schreibt jede Nachricht nach `~/.co/inbox/`, `receive` gibt dem Agenten die nächste als JSON-Zeile, und `reply` beantwortet sie. Die Listener bauen die Verbindung nach außen auf. Du brauchst also weder einen Webhook-Server noch einen öffentlichen Endpunkt.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Telegram

Erstelle mit @BotFather einen Bot und trag sein Token als `TELEGRAM_BOT_TOKEN` in `~/.co/keys.env` ein. Senden ist stabil. Zuhören, Empfangen und Antworten sind experimentell.

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram listen
co telegram receive
```

## 2. Discord (experimentell)

Leg auf discord.com/developers eine Anwendung an, füge einen Bot hinzu und trag sein Token als `DISCORD_BOT_TOKEN` in `~/.co/keys.env` ein. Der Listener nutzt das Gateway von Discord, ein öffentlicher Endpunkt ist also nicht nötig.

```bash
co discord check
co discord listen
co discord receive
```

## 3. Feishu oder Lark

`co auth feishu` gibt einen QR-Code aus. Du scannst ihn, und die Bot-Anwendung wird in deinem eigenen Tenant angelegt. Sie nutzt die dauerhafte Verbindung des offiziellen SDK und läuft deshalb auch hinter NAT.

```bash
pip install lark-oapi
co auth feishu
co feishu listen
```

## 4. SMS

Koppel ein Android-Telefon, auf dem OpenOnion Messages läuft. Das Telefon bekommt Zugangsdaten, mit denen es nur hochladen kann. Die SMS werden lokal entschlüsselt.

```bash
co sms pair
co sms inbox --pending
```

## 5. Jede Nachricht von einem Agenten beantworten lassen

Alle Posteingänge kennen dieselben Verben. `consume` führt pro Nachricht einen Befehl aus und antwortet mit dessen stdout.

```bash
co telegram consume -- claude -p
co feishu consume -- claude -p
```

## Häufige Fragen

### Brauche ich einen Server oder eine öffentliche URL?

Nein. Die Listener für Telegram, Discord und Feishu verbinden sich von deinem Rechner aus mit der Plattform und laufen deshalb auch auf einem Laptop hinter NAT.

### Verbraucht das OpenOnion-Guthaben?

Telegram, Discord und Feishu sprechen über deinen eigenen Bot direkt mit der Plattform. OpenOnion-Guthaben oder -Zugangsdaten sind nicht im Spiel.

### Welche Verben sind in allen Apps gleich?

`listen`, `receive`, `send`, `reply`, `done`, `check`, `ls`, `chats`, `log` und `consume`, bei Telegram, Discord, Feishu und Lark (und WhatsApp).

### Was ist experimentell?

`co discord` insgesamt sowie Zuhören, Empfangen und Antworten bei Telegram. Beides wurde mit simulierten Gegenstellen getestet, noch nicht mit einem echten Bot. Das steht auch in der Hilfe der Befehle.

## Verwandte Seiten

- [Claude Code oder Codex mit Telegram verbinden](/guides/claude-code-telegram)
- [Claude Code oder Codex mit Discord verbinden](/guides/claude-code-discord)
- [Claude Code oder Codex mit Slack verbinden](/guides/claude-code-slack)
- [co feishu · co lark](/cli/feishu)
- [co sms](/cli/sms)
- [Einen KI-Agenten mit WhatsApp verbinden](/guides/ai-agent-whatsapp)

Aktualisiert am 26.09.2026. Befehle mit ConnectOnion 1.8.8 geprüft.
