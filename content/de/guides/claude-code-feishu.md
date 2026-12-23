---
title: "Claude Code oder Codex mit Feishu oder Lark verbinden | ConnectOnion"
description: "Scanne einen QR-Code, um einen Feishu- oder Lark-Bot zu erstellen. Danach empfangen und beantworten Claude Code oder Codex seine Nachrichten auf deinem Computer. Ohne öffentliche URL."
heading: "So verbindest du Claude Code oder Codex mit Feishu oder Lark"
lead: "Scanne einen QR-Code, um einen Feishu- oder Lark-Bot zu erstellen. Danach empfangen und beantworten Claude Code oder Codex seine Nachrichten auf deinem Computer. Ohne öffentliche URL."
source: "4c85f85cbe00"
anchors: ["install-co-and-create-the-bot","add-the-bot-to-a-group-and-check-it","receive-and-reply","let-an-agent-answer","faq","do-i-need-a-server-or-a-public-address","should-i-use-co-feishu-or-lark-cli","can-it-edit-or-delete-messages","who-can-make-the-agent-do-things","do-i-need-a-feishu-mcp-server","is-there-a-skill-for-feishu","related"]
---

Führ `co auth feishu` aus und scanne den QR-Code. Damit entsteht ein Bot in deinem eigenen Feishu- oder Lark-Workspace, und seine Zugangsdaten werden auf deinem Computer gespeichert. Füg den Bot zu einer Gruppe hinzu, und Claude Code oder Codex können seine Nachrichten empfangen und mit `co feishu` antworten. Der Befehl ist für Unterhaltungen mit einem Bot gedacht. Für Dokumente, Kalender und Genehmigungen kann [lark-cli](https://github.com/larksuite/cli) von Lark selbst mehr.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und den Bot erstellen

Scanne den Code mit Feishu oder Lark und stimm zu. Wenn du schon einen Bot hast, häng `--app-id cli_…` an.

```bash
pip install connectonion
co init
co skills link
co auth feishu
```

![co feishu --help listet listen, receive, send, reply und consume auf und sagt, dass edit, delete und react nicht implementiert sind](/guides-img/feishu.png)

## 2. Den Bot zu einer Gruppe hinzufügen und prüfen

Erwähne den Bot in der Gruppe oder schick ihm eine Direktnachricht. Wenn etwas fehlt, sagt dir `check`, was es ist.

```bash
co feishu check
```

## 3. Empfangen und antworten

`receive` gibt die nächste Nachricht als eine JSON-Zeile aus. Mit ihrer `id` antwortest du im selben Chat.

```bash
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. Einen Agenten antworten lassen

`consume` führt für jede Nachricht einen Befehl aus und schickt zurück, was er ausgibt. Fang mit `--once` an, damit wird nur eine einzige Nachricht verarbeitet.

```bash
co feishu consume --once claude -p
co feishu consume -- codex exec -
```

## Häufige Fragen

### Brauche ich einen Server oder eine öffentliche Adresse?

Nein. Der Bot verbindet sich von deinem Computer aus nach außen. Er antwortet deshalb nicht mehr, wenn der Computer ausgeschaltet ist oder schläft.

### Soll ich co feishu oder lark-cli nehmen?

Nimm `co feishu`, wenn ein Agent ein Gespräch führen soll, mit denselben Befehlen wie für WhatsApp, Slack und Telegram. Nimm lark-cli, wenn du mit Dokumenten, Tabellen, Kalendern und Aufgaben arbeitest.

### Kann der Bot Nachrichten bearbeiten oder löschen?

Bei Feishu und Lark noch nicht. Diese Befehle verweigern die Ausführung und senden nichts.

### Wer kann den Agenten etwas tun lassen?

Jeder, der dem Bot schreiben kann. Führ `consume` mit einem Agenten aus, der nur die Zugriffe hat, die diese Leute haben sollen.

### Brauche ich einen MCP-Server für Feishu?

Nein. `co feishu` ist ein gewöhnlicher Befehl. `co feishu --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Feishu?

Ja, `co-inbox`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co feishu` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [中文版：Codex、Claude Code 怎么接入飞书](/zh/guides/claude-code-feishu)
- [Referenz zu co feishu und co lark](/cli/feishu)
- [Claude Code oder Codex ohne MCP-Server mit Slack verbinden](/guides/claude-code-slack)

Aktualisiert am 22.12.2026. Die Screenshots stammen aus ConnectOnion 1.9.9a5 auf einem Mac. Die Befehle haben wir mit der Hilfe der stabilen Version 1.9.8 abgeglichen.
