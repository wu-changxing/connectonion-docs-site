---
title: "Claude Code oder Codex ohne MCP-Server mit Slack verbinden | ConnectOnion"
description: "Erstelle mit co auth slack eine eigene Slack-App. Danach können Claude Code oder Codex Kanalverläufe lesen, Nachrichten durchsuchen und in Threads antworten. Ohne öffentliche URL."
heading: "Claude Code oder Codex ohne MCP-Server mit Slack verbinden"
lead: "Erstelle mit co auth slack eine eigene Slack-App. Danach können Claude Code oder Codex Kanalverläufe lesen, Nachrichten durchsuchen und in Threads antworten. Ohne öffentliche URL."
source: "a8d8d02fc648"
anchors: ["install-connectonion","create-the-slack-app-and-paste-its-tokens","invite-the-bot-and-check-it","read-and-search","ask-your-agent","reply-to-a-message","faq","how-is-this-different-from-the-slack-mcp-server","can-the-bot-read-every-channel","can-it-edit-or-delete-messages-or-send-files","can-claude-answer-slack-messages-on-its-own","is-there-a-skill-for-slack","related"]
---

Führ `co auth slack` aus. Der Befehl gibt einen Link aus, der in deinem Workspace eine Slack-App mit fertig ausgefüllten Einstellungen erstellt, und bittet dich dann, ihre Tokens einzufügen. Lade den Bot in einen Kanal ein, und Claude Code oder Codex können mit `co slack` den Verlauf lesen, suchen und antworten. Die Verbindung geht von deinem Computer nach außen, du brauchst also weder eine öffentliche URL noch einen Server. `co slack` ist experimentell. Teste es zuerst in einem ruhigen Kanal.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. ConnectOnion installieren

Die Slack-Tokens bleiben auf deinem Computer und werden nie an OpenOnion gesendet.

```bash
pip install connectonion
```

## 2. Die Slack-App erstellen und ihre Tokens einfügen

Öffne den ausgegebenen Link, wähl deinen Workspace und erstelle die App. Kopiere dann das Bot-Token (`xoxb-`) unter „Install App“ und erzeug unter „Basic Information“ ein Token auf App-Ebene (`xapp-`) mit `connections:write`. Für die Suche brauchst du auch das User-Token (`xoxp-`). Slack zeigt zwei Warnungen, zu einem Manifest von Dritten und zum Socket Mode. Beide sind zu erwarten.

```bash
co auth slack
```

## 3. Den Bot einladen und prüfen

Tippe in Slack `/invite @YourBot` in jedem Kanal, den der Bot lesen soll. `check` testet die Tokens und nennt fehlende Berechtigungen.

```bash
co slack check
co slack channels
```

## 4. Lesen und suchen

Diese Befehle lesen nur. Der Verlauf funktioniert in Kanälen, in denen der Bot ist.

```bash
co slack history ops -n 20
co slack search "deploy failed" --in ops
```

## 5. Deinen Agenten fragen

Verlinke die Skills und frag dann Claude Code oder Codex zum Beispiel: „Lies die letzten 50 Nachrichten in #ops und liste die offenen Fragen auf.“

```bash
co skills link
```

## 6. Auf eine Nachricht antworten

`receive` gibt die nächste Nachricht an den Bot als eine JSON-Zeile aus. `reply` antwortet im Thread dieser Nachricht.

```bash
co slack receive
co slack reply <message-id> "On it."
```

## Häufige Fragen

### Was ist der Unterschied zum MCP-Server von Slack?

Der MCP-Server von Slack verbindet sich über deinen MCP-Client, und der Admin deines Workspace muss ihn genehmigen. `co slack` nutzt eine Slack-App, die du erstellst, und der Agent ruft es als Shell-Befehl auf. Auch hier kann dein Workspace verlangen, dass die Installation einer App genehmigt wird.

### Kann der Bot jeden Kanal lesen?

Nein. Er liest die Kanäle, in die er eingeladen wurde. Bei der Suche ist es anders: Sie nutzt dein User-Token und findet deshalb, was du in Slack sehen kannst.

### Kann er Nachrichten bearbeiten oder löschen oder Dateien senden?

Noch nicht. Bearbeiten, Löschen und Reaktionen werden verweigert, und es wird nichts gesendet. Mit einer Datei oder einem Bild zu antworten wird bei Slack ebenfalls nicht unterstützt.

### Kann Claude selbstständig auf Slack-Nachrichten antworten?

Ja. `co slack consume -- claude -p` startet Claude für jede Nachricht, die an den Bot gerichtet ist, und postet die Ausgabe. Jeder, der dem Bot schreiben kann, kann ihm dann Prompts geben. Gib diesem Prozess deshalb nur die Zugriffe, die er braucht.

### Gibt es einen Skill für Slack?

Ja, `co-slack`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co slack` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Slack-CLI](/cli/slack)
- [Einen KI-Agenten mit Telegram, Discord, Feishu oder SMS verbinden](/guides/ai-agent-chat-apps)
- [CLI vs MCP](/guides/cli-vs-mcp)

Aktualisiert am 22.12.2026. Befehle mit dem Hilfetext von ConnectOnion 1.9.8 abgeglichen.
