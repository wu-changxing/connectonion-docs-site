---
title: "WorkBuddy und WeChat-Verlauf auf dem Mac | ConnectOnion"
description: "Mit Claw erteilst du Aufgaben aus WeChat. Hier steht, was du brauchst, um deine eigenen Chats auf dem Mac zu lesen, welche Risiken es für dein Konto gibt und wie REM mit freigegebenen Chats umgeht."
heading: "WorkBuddy und WeChat: Aufgaben erteilen oder Chatverlauf lesen"
lead: "Mit Claw erteilst du Aufgaben aus WeChat. Hier steht, was du brauchst, um deine eigenen Chats auf dem Mac zu lesen, welche Risiken es für dein Konto gibt und wie REM mit freigegebenen Chats umgeht."
source: "da2f235146a7"
anchors: ["scan-the-qr-code-to-assign-tasks","install-connectonion","check-access-in-your-local-terminal","consider-the-account-risk-before-capturing-missing-keys","check-the-group-and-message-range-yourself","ask-workbuddy-for-a-group-summary","rem-and-wechat","update-notes-on-demand","faq","why-is-wechat-missing-when-i-try-to-add-a-source","why-are-messages-from-my-phone-missing","related"]
---

**Um Aufgaben aus WeChat zu erteilen**, scannst du den QR-Code in Claw (微信助理) in der Desktop-App von WorkBuddy. Wir haben diese Einrichtung nicht selbst ausprobiert. Der Kanal sieht nur Nachrichten, die du an den Assistenten schickst.

**Um vorhandene Chats zu lesen**, brauchst du ein separates Tool. WorkBuddy hat keine eingebaute Möglichkeit, den privaten WeChat-Verlauf zu lesen. Die meisten Lösungen von Dritten sind MCP-Tools oder Skills für Windows. Unter macOS könnte WorkBuddy die rein lesende CLI `co wechat` nutzen, wenn es auf diesem Mac Terminalbefehle ausführen kann. Ob es das kann, haben wir nicht getestet.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Den QR-Code scannen, um Aufgaben zu erteilen

Klick in der Desktop-App von WorkBuddy unten links auf deinen Avatar, öffne die Claw-Einstellungen und wähl den WeChat-Kanal. Scanne den Code mit WeChat. [Tencents Anleitung zum Start](https://ithome.com/0/931/431.htm) nannte WeChat 8.0.70 oder neuer unter iOS und sagte, dass das ClawBot-Plugin schrittweise ausgerollt wird. Wenn du nur Aufgaben erteilen willst, bist du hier fertig.

## 2. ConnectOnion installieren

Für den Chatverlauf meldest du dich auf deinem eigenen Mac bei WeChat an. `co wechat` liest deine eigenen Chats aus WeChat für Mac im Terminal: auflisten, lesen, suchen und Kontakte. Der Befehl ist rein lesend. Er kann nicht senden, antworten oder löschen und funktioniert nur unter macOS. Verfügbar sind nur Nachrichten, die auf diesem Mac gespeichert sind. Jeder Text, den ein Agent liest, geht an das Modell, das er nutzt. Wähl nur Inhalte, die du weitergeben darfst.

```bash
pip install connectonion
```

## 3. Den Zugriff in deinem lokalen Terminal prüfen

Sieh dir zuerst an, [was co init einrichtet](/cli/init), auch REM. Schalte in den Systemeinstellungen → Datenschutz & Sicherheit → Festplattenvollzugriff dein Terminal ein. Mit `doctor` prüfst du den Zugriff und die gespeicherten Schlüssel.

```bash
co init
co skills link
co wechat doctor
```

## 4. Das Risiko für dein Konto bedenken, bevor du fehlende Schlüssel ausliest

Beim Auslesen der Schlüssel wird WeChat beendet, und eine vorübergehende, neu signierte Kopie läuft. Tencent unterstützt das nicht, und die Nutzungsbedingungen verbieten es möglicherweise. Lies zuerst die [Einzelheiten zum Risiko für dein Konto](/guides/claude-code-wechat). Wenn du das Risiko akzeptierst, melde dich mit deinem Telefon in der Kopie an, sobald du dazu aufgefordert wirst. Wenn du den Verlauf von deinem Telefon überträgst, musst du die Schlüssel danach vielleicht noch einmal auslesen.

```bash
co wechat key capture
```

## 5. Gruppe und Nachrichtenbereich selbst prüfen

Führ immer nur einen Befehl auf einmal aus. Liste die letzten Chats auf und ersetz dann 1 durch die Nummer der Gruppe, um die letzten 50 Nachrichten zu lesen. Die Nummern gelten 15 Minuten. Der letzte Befehl sucht in allen Chats nach 合同 (Vertrag). Lass ihn weg, wenn du in einer Gruppe bleiben willst.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search 合同
```

## 6. WorkBuddy um eine Zusammenfassung der Gruppe bitten

Wenn WorkBuddy auf diesem Mac Befehle ausführen kann, bitte es zum Beispiel: „Lies nur die letzten 50 Nachrichten in Contract Review. Liste vereinbarte Änderungen, Zuständige und Fristen auf. Nenn die Uhrzeiten der Nachrichten und markiere fehlende Angaben als unbestätigt.“ Sonst sieh dir die Ausgabe selbst an und gib nur erlaubte, geschwärzte Auszüge weiter.

## 7. REM und WeChat

Das experimentelle [REM](https://rem.openonion.ai/zh/) (`co rem`) nutzt WeChat als Quelle, um für jeden Kontakt eine Seite anzulegen. Nachts oder auf Abruf liest es autorisierte Chats und speichert lokale Notizen mit Verweisen auf die Nachrichten. Es berücksichtigt nur Gruppen, die du ausdrücklich auswählst und freigibst, und nur Nachrichten, die mit diesem Mac synchronisiert sind.

Prüf zuerst die Quellen. Wenn WeChat schon freigegeben ist, zeigt dir der zweite Befehl eine Vorschau der Metadaten ausstehender Nachrichten. Die Vorschau liest keine Nachrichtentexte, ruft kein Modell auf und schreibt keine Notizen.

```bash
co rem sources
co rem collect --source wechat --dry-run
```

## 8. Notizen auf Abruf aktualisieren

Wenn du die Berechtigungen geprüft hast, führ die Arbeit einer Nacht aus. Dabei werden auch freigegebene Quellen außer WeChat verarbeitet, das eingerichtete Modell wird aufgerufen, und Notizen werden gespeichert.

```bash
co rem catchup --nights 1
```

## Häufige Fragen

### Warum fehlt WeChat, wenn ich eine Quelle hinzufügen will?

Die REM-Befehle unterscheiden sich je nach Version. Die Ausgabe von `co rem sources --help`, die wir geprüft haben, führt WeChat auf, die von `co rem sources add --help` aber nicht. Sieh in deiner installierten Version nach, welche Quellen und Freigabeoptionen es gibt.

### Warum fehlen Nachrichten von meinem Telefon?

Prüf, ob die Nachrichten mit WeChat für Mac synchronisiert sind. Nach einer Übertragung siehst du mit der [Referenz zur WeChat-CLI](/cli/wechat) nach, ob es neue Datenbanken ohne Schlüssel gibt.

## Verwandte Seiten

- [Wege, WeChat mit KI-Agenten zu verbinden](/guides/wechat-ai-agent)
- [WeChat mit Claude Code oder Codex lesen](/guides/claude-code-wechat)
- [Referenz zu co rem](/cli/rem)

Aktualisiert am 23.12.2026. Befehle mit der Doku von ConnectOnion und der Hilfe von REM abgeglichen. Die Kopplung per QR-Code und das lokale Ausführen von Befehlen haben wir mit WorkBuddy nicht getestet.
