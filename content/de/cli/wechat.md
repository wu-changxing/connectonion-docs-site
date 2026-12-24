---
title: "WeChat-CLI für Mac: Chats lesen und suchen (co wechat) | ConnectOnion"
description: "Eine rein lesende WeChat-CLI für den Mac. Liste im Terminal letzte Chats auf, lies einen, durchsuch deine Nachrichten und finde Kontakte. Senden kann sie nicht."
heading: "WeChat-CLI (`co wechat`)"
source: "c4084c054d56"
anchors: ["quick-start","commands","before-you-capture-keys","privacy","missing-messages"]
---

Lies deine eigenen Chats aus WeChat für Mac im Terminal: letzte Chats auflisten, einen lesen, alle durchsuchen und Kontakte nachschlagen. Der Befehl ist rein lesend. Er kann nicht senden, antworten oder löschen und funktioniert nur unter macOS.

Eine Anleitung für den ersten Einsatz mit Claude Code oder Codex findest du unter [WeChat-Chatverlauf mit Claude Code oder Codex lesen und zusammenfassen](/guides/claude-code-wechat) ([中文](/zh/guides/claude-code-wechat)).

## Schnellstart

```bash
co wechat doctor           # what is missing: macOS, folder access, saved keys
co wechat key capture      # once, and again when WeChat adds databases
co wechat                  # recent chats, numbered
co wechat read 1 --limit 50
co wechat search invoice
```

Eine Nummer aus der Liste gilt 15 Minuten. Du kannst auch den Namen des Chats nehmen.

## Befehle

| Befehl | Was er macht |
| --- | --- |
| `co wechat [--limit N]` | Listet die letzten Chats auf, standardmäßig 20 |
| `co wechat read WHO [--limit N]` | Zeigt die letzten Nachrichten eines Chats, die älteste zuerst |
| `co wechat search WORDS [--limit N]` | Findet Textnachrichten in allen Chats, die neueste zuerst |
| `co wechat contacts [--friends] [--search TEXT] [--json]` | Zählt und findet Kontakte |
| `co wechat doctor` | Prüft, ob sich Chats lesen lassen, und nennt den fehlenden Schritt |
| `co wechat key` | Sagt, wie viele Datenbankschlüssel gespeichert sind |
| `co wechat key capture` | Speichert den Schlüssel jeder Datenbank. Beendet WeChat und öffnet es neu |
| `co wechat tables [--json]` | Listet jede Datenbank mit ihren Tabellen und Zeilenzahlen auf |
| `co wechat export --db FILE --table NAME [--format json\|md] [--out FILE]` | Schreibt eine Tabelle als JSON oder Markdown |
| `co wechat decrypt [--out DIR]` | Schreibt unverschlüsselte Kopien aller Datenbanken |

## Bevor du Schlüssel auslesen lässt

WeChat verschlüsselt jede Datenbank mit einem eigenen Schlüssel. `co wechat key capture` fragt zuerst nach, beendet dann WeChat und öffnet eine vorübergehende, neu signierte Kopie unter dem Debugger von Apple. In dieser Kopie meldest du dich mit deinem Handy an. Die Schlüssel landen in `~/.co/wechat/keys.json`, die nur du lesen kannst, und die Kopie wird gelöscht.

Tencent unterstützt das nicht, und die Nutzungsbedingungen erlauben es womöglich nicht. Entscheide, ob du dieses Risiko für dein Konto eingehen willst.

## Datenschutz

- Die Dateien von WeChat selbst werden nie geändert.
- `decrypt` schreibt deinen gesamten Verlauf unverschlüsselt. Lösch die Kopien, wenn du fertig bist.
- Führt ein KI-Agent diese Befehle aus, geht der gelesene Text an das Modell, das dieser Agent nutzt.

## Fehlende Nachrichten

Am Ende der Chatliste steht, wie viele Datenbanken es gibt und wie viele sich mit einem Schlüssel öffnen lassen. Eine Datenbank ohne Schlüssel wird dort genannt. Überträgst du den Verlauf von deinem Handy, entstehen neue Datenbanken. Führ danach `co wechat key capture` noch einmal aus.
