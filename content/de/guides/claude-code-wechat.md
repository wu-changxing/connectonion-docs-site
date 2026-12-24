---
title: "WeChat-CLI für Codex und Claude Code: Chats auf dem Mac lesen"
description: "Lies deinen eigenen Chatverlauf aus WeChat für Mac mit Claude Code, Codex, OpenCode oder Hermes und fass ihn zusammen. Nur lesend und nur auf dem Mac: kein Senden, kein Antworten, kein WeChat-Bot."
heading: "So lässt du Claude Code oder Codex deine WeChat-Chats auf dem Mac lesen"
lead: "Lies deinen eigenen Chatverlauf aus WeChat für Mac mit Claude Code, Codex, OpenCode oder Hermes und fass ihn zusammen. Nur lesend und nur auf dem Mac: kein Senden, kein Antworten, kein WeChat-Bot."
source: "a181b58f3e34"
anchors: ["install-co","give-your-terminal-access","capture-the-database-keys","read-and-search-yourself-first","ask-your-agent","summarise-a-group-chat","faq","can-i-control-codex-or-claude-code-from-wechat-with-this","can-my-account-be-banned-for-this","does-it-work-on-windows-iphone-or-android","why-are-some-messages-missing","do-my-chats-go-to-openonion","do-i-need-a-wechat-mcp-server","is-there-a-skill-for-wechat","related"]
---

Auf dem Mac liest `co wechat` deinen eigenen WeChat-Chatverlauf aus den Dateien, die WeChat auf deinem Computer ablegt. Claude Code, Codex und andere Agenten können ihn dann durchsuchen, einen Chat lesen und zusammenfassen. Der Befehl ist rein lesend: Er kann keine Nachricht senden und nicht automatisch antworten, und du kannst Claude Code damit nicht aus WeChat steuern. Für die Einrichtung brauchst du den Festplattenvollzugriff und musst einmal die Schlüssel auslesen. Dabei läuft eine neu signierte Kopie von WeChat. Lies diesen Schritt also, bevor du anfängst.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren

WeChat für Mac muss installiert und angemeldet sein.

```bash
pip install connectonion
co init
co skills link
```

![co wechat --help listet read, search und contacts auf und stellt klar, dass nichts gesendet wird](/guides-img/wechat.png)

## 2. Deinem Terminal Zugriff geben

macOS schützt den Ordner von WeChat. Öffne in den Systemeinstellungen „Datenschutz & Sicherheit“ und dann „Festplattenvollzugriff“ und schalte deine Terminal-App ein. `doctor` sagt dir, was noch fehlt.

```bash
co wechat doctor
```

## 3. Die Datenbankschlüssel auslesen

WeChat verschlüsselt jede Chat-Datenbank. Dieser Befehl fragt zuerst nach, beendet dann WeChat und öffnet eine vorübergehende, neu signierte Kopie unter dem Debugger von Apple. Du meldest dich mit deinem Telefon in dieser Kopie an, die Schlüssel werden in `~/.co/wechat/keys.json` gespeichert, und die Kopie wird gelöscht. **Tencent unterstützt das nicht, und die Nutzungsbedingungen erlauben es möglicherweise nicht.** Entscheide, ob du dieses Risiko für dein Konto eingehst.

```bash
co wechat key capture
```

## 4. Zuerst selbst lesen und suchen

Der erste Befehl listet die letzten Chats mit Nummern auf. Die Nummer gilt 15 Minuten. Ein Chatname geht auch.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Deinen Agenten fragen

Zum Beispiel: „Lies mit co wechat die letzten 100 Nachrichten in der Gruppe Project Lantern und liste die offenen Aufgaben auf.“ Was der Agent liest, geht an das KI-Modell, das du nutzt. Wähl also Chats, die du weitergeben darfst.

## 6. Einen Gruppenchat zusammenfassen

Bitte um die Zusammenfassung eines bestimmten Chats, zum Beispiel: „Fass die heutigen Nachrichten in Project Lantern zusammen und liste die offenen Fragen auf.“ Der Agent liest diesen Verlauf mit `co wechat` und schreibt die Zusammenfassung. In WeChat posten kann er sie weiterhin nicht.

## Häufige Fragen

### Kann ich damit Codex oder Claude Code aus WeChat steuern?

Nein. `co wechat` liest nur und antwortet nie. Wie du einem Agenten aus WeChat schreibst, steht in [So verbindest du WeChat mit Codex, Claude Code, Hermes oder OpenClaw](/guides/wechat-ai-agent).

### Kann mein Konto dafür gesperrt werden?

Wir können nicht versprechen, dass es nicht passiert. `co wechat` liest Dateien auf deinem Mac und sendet nichts. Das Risiko liegt im Auslesen der Schlüssel, weil dabei eine neu signierte Kopie von WeChat läuft, die Tencent nicht unterstützt.

### Funktioniert das unter Windows, auf dem iPhone oder auf Android?

Nein. Der Befehl liest die Dateien von WeChat für Mac.

### Warum fehlen manche Nachrichten?

`co wechat` liest nur die Datenbanken, für die es einen Schlüssel hat. Eine Suche kann deshalb unvollständig sein. WeChat legt neue Datenbanken an, zum Beispiel wenn du den Verlauf von deinem Telefon übertragen hast. Die letzte Zeile der Liste sagt, wie viele geöffnet werden konnten. Führ `co wechat key capture` noch einmal aus, wenn eine keinen Schlüssel hat.

### Gehen meine Chats an OpenOnion?

Die Dateien werden auf deinem Mac gelesen. Der Text, den dein Agent liest, geht an das KI-Modell dieses Agenten. Das ist nur dann der Dienst von OpenOnion, wenn du ein `co/`-Modell nutzt.

### Brauche ich einen MCP-Server für WeChat?

Nein. `co wechat` ist ein gewöhnlicher Befehl. `co wechat --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für WeChat?

Noch nicht. Bitte deinen Agenten, `co wechat --help` zu lesen. Dort ist jede Option erklärt.

## Verwandte Seiten

- [中文版：让 Codex、Claude Code 读取微信聊天记录](/zh/guides/claude-code-wechat)
- [Sitzungsübergabe zwischen Claude Code und Codex](/guides/claude-code-codex-handoff)
- [WorkBuddy und der WeChat-Verlauf](/guides/workbuddy-wechat)
- [WeChat mit Codex, Claude Code, Hermes oder OpenClaw verbinden](/guides/wechat-ai-agent)
- [Einen KI-Agenten mit WhatsApp verbinden](/guides/ai-agent-whatsapp)
- [WeChat-CLI](/cli/wechat)

Aktualisiert am 22.12.2026. Befehle und Auswirkungen haben wir mit dem Hilfetext von ConnectOnion 1.9.8 und 1.9.9a5 abgeglichen. Das Auslesen der Schlüssel haben wir für diese Seite nicht wiederholt.
