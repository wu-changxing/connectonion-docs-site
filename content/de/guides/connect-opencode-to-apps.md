---
title: "OpenCode per CLI mit deinen Apps verbinden | ConnectOnion"
description: "OpenCode findet die co-Skills von selbst und kann so Gmail, Slack, Notion und YouTube nutzen, ohne Plugin oder MCP-Server. Getestet mit einem kostenlosen Modell."
heading: "So verbindest du OpenCode mit Gmail, Slack, Notion und anderen Apps"
lead: "OpenCode findet die co-Skills von selbst und kann so Gmail, Slack, Notion und YouTube nutzen, ohne Plugin oder MCP-Server. Getestet mit einem kostenlosen Modell."
source: "08d30a0280c9"
anchors: ["install-co-and-link-its-skills","connect-an-app","check-that-opencode-sees-the-skills","ask-for-something","decide-what-it-may-run","faq","do-i-need-claude-code-installed","opencode-does-not-find-the-skills-what-should-i-check","can-a-free-model-do-this","which-apps-work","related"]
---

Installiere ConnectOnion und führ `co skills link` aus. OpenCode liest auch `~/.claude/skills`, den Ordner, den dieser Befehl füllt. Es findet die Skills also ohne eine Einstellung in OpenCode. In unserem Test listete OpenCode die `co`-Skills auf und führte `co youtube` mit einem seiner kostenlosen Modelle aus. Du brauchst weder ein Plugin noch einen MCP-Server.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und die Skills verlinken

Verlinkt wird in die Ordner von Claude Code und Codex. OpenCode liest den von Claude Code, egal ob du Claude Code nutzt.

```bash
pip install connectonion
co init
co skills link
```

## 2. Eine App verbinden

Zum Beispiel eine Google-Anmeldung für Gmail, Calendar, Drive und YouTube.

```bash
co auth google
```

## 3. Prüfen, ob OpenCode die Skills sieht

Du solltest Namen wie co-google, co-slack und co-notion bekommen.

```bash
opencode run "List the names of the available skills that start with co-. Names only."
```

## 4. Um etwas bitten

`opencode run` beantwortet eine Anfrage und beendet sich. Mit `-m` wählst du ein Modell. `opencode models` listet deine auf.

```bash
opencode run -m opencode/deepseek-v4.1-flash-free "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![opencode run nutzt co youtube und antwortet, dass der Kanal 46.900.000 Abonnenten hat](/guides-img/opencode.png)

## 5. Festlegen, was ausgeführt werden darf

Setz in `opencode.json` Shell-Berechtigungen, damit beim Senden und Löschen immer gefragt wird. Die Namen der Einstellungen haben sich zwischen den OpenCode-Versionen 1 und 2 geändert. Kopiere deshalb die Form für deine Version aus der [OpenCode-Doku zu Berechtigungen](https://opencode.ai/docs/permissions).

## Häufige Fragen

### Muss Claude Code installiert sein?

Nein. Es kommt nur auf den Ordner `~/.claude/skills` an, und den füllt `co skills link`.

### OpenCode findet die Skills nicht. Was soll ich prüfen?

Führ `co skills link` noch einmal aus und such in `~/.claude/skills` nach Ordnern, die mit `co-` beginnen. Starte dann eine neue OpenCode-Sitzung.

### Schafft das ein kostenloses Modell?

Unseren Test mit einem Schritt hat es geschafft. Probier es an deiner eigenen Aufgabe aus, bevor du es etwas senden lässt.

### Welche Apps funktionieren?

Alle Apps aus den [Anleitungen](/guides), denn OpenCode führt dieselben `co`-Befehle aus.

## Verwandte Seiten

- [OpenCode mit WeChat verbinden](/guides/opencode-wechat)
- [OpenCode mit Feishu verbinden](/guides/opencode-feishu)
- [OpenCode mit Gmail verbinden](/guides/opencode-gmail)
- [Codex mit deinen Apps verbinden](/guides/connect-codex-to-apps)
- [DeepSeek Harness mit Telegram und GitHub](/guides/deepseek-harness-integrations)
- [Hermes Agent mit deinen Apps verbinden](/guides/connect-hermes-agent-to-apps)
- [Alle App-Anleitungen](/guides)

Aktualisiert am 22.12.2026. Die Screenshots stammen aus ConnectOnion 1.9.9a5 auf einem Mac. Die Befehle haben wir mit der Hilfe der stabilen Version 1.9.8 abgeglichen. Getestet mit OpenCode 1.19.6.
