---
title: "Codex per CLI mit deinen Apps verbinden | ConnectOnion"
description: "Codex kann mit dem Befehl co Gmail, Slack, Notion und YouTube nutzen, aber seine Sandbox blockiert das Netzwerk. Eine eng gefasste Regel behebt das. Getestete Schritte."
heading: "So verbindest du Codex mit Gmail, Slack, Notion und anderen Apps"
lead: "Codex kann mit dem Befehl co Gmail, Slack, Notion und YouTube nutzen, aber seine Sandbox blockiert das Netzwerk. Eine eng gefasste Regel behebt das. Getestete Schritte."
source: "fa75bff5cd27"
anchors: ["install-co-and-link-its-skills","recognise-the-sandbox-error","allow-the-commands-you-trust","check-a-rule-before-you-rely-on-it","ask-codex","faq","why-does-co-work-in-my-terminal-but-fail-in-codex","should-i-turn-the-sandbox-off-instead","can-chatgpt-in-a-browser-use-this","can-co-use-the-connectors-i-added-in-codex","related"]
---

Installiere ConnectOnion und führ `co skills link` aus. Das verlinkt die Skills auch in `~/.codex/skills`. Der Schritt, den viele übersehen, ist die Sandbox: In unserem Test mit einer frischen Codex-Einrichtung scheiterte `co` mit einem Netzwerkfehler, bis wir eine Regel hinzugefügt haben. Leg eine `prefix_rule` für die `co`-Befehle an, denen du vertraust. Codex führt diese dann außerhalb der Sandbox aus, alles andere bleibt darin.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und die Skills verlinken

Verbinde auch die App, die du nutzen möchtest, zum Beispiel mit `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Den Sandbox-Fehler erkennen

Ohne Regel scheitert ein Befehl, der das Internet braucht, in Codex, obwohl er in deinem eigenen Terminal funktioniert. Wir sahen "YouTube request failed" von `co youtube` und "could not connect" von `co search`. Noch einmal anmelden hilft nicht.

## 3. Die Befehle erlauben, denen du vertraust

Leg `~/.codex/rules/default.rules` an. Jede Regel vergleicht mit dem Anfang eines Befehls, die erste gilt also nur für `co youtube`. Starte Codex danach neu. Regeln sind eine [experimentelle Funktion von Codex](https://developers.openai.com/codex/rules).

```python
prefix_rule(pattern=["co", "youtube"], decision="allow")
prefix_rule(pattern=["co", "gmail", "inbox"], decision="allow")
prefix_rule(pattern=["co", "gmail", "read"], decision="allow")
prefix_rule(pattern=["co", "gmail", "send"], decision="prompt")
```

## 4. Eine Regel prüfen, bevor du dich darauf verlässt

Das gibt die Entscheidung und die passende Regel aus, ohne den Befehl auszuführen.

```bash
codex execpolicy check --rules ~/.codex/rules/default.rules -- co youtube channel @YouTube
```

## 5. Codex fragen

`codex exec` bearbeitet eine Anfrage und beendet sich. Das passt gut zu Skripten und geplanten Jobs.

```bash
codex exec "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![codex exec führt co aus und antwortet, dass der YouTube-Kanal 46,9 Millionen Abonnenten hat](/guides-img/codex.png)

## Häufige Fragen

### Warum funktioniert co in meinem Terminal, aber nicht in Codex?

Codex führt Befehle in einer Sandbox aus, die den Netzwerkzugriff blockieren kann. Eine `prefix_rule` mit `decision="allow"` führt den passenden Befehl außerhalb davon aus.

### Soll ich stattdessen die Sandbox abschalten?

Nein. Damit fällt der Schutz für jeden Befehl weg. Eine eng gefasste Regel ändert nur etwas für den Befehl, den du nennst.

### Kann ChatGPT im Browser das nutzen?

Nein. Es kann kein Programm auf deinem Computer ausführen. Codex kann das.

### Kann co die Konnektoren nutzen, die ich in Codex hinzugefügt habe?

Ja. [`co mcp`](/guides/codex-mcp-from-terminal) ruft sie aus jedem Terminal auf.

## Verwandte Seiten

- [Codex mit WeChat verbinden](/guides/codex-wechat)
- [Codex mit Feishu verbinden](/guides/codex-feishu)
- [Codex mit Gmail verbinden](/guides/codex-gmail)
- [Deine Codex-MCP-Server im Terminal nutzen](/guides/codex-mcp-from-terminal)
- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)
- [Claude Code mit deinen Apps verbinden](/guides/connect-claude-code-to-apps)

Aktualisiert am 22.12.2026. Die Screenshots stammen aus ConnectOnion 1.9.9a5 auf einem Mac. Die Befehle haben wir mit der Hilfe der stabilen Version 1.9.8 abgeglichen. Der Sandbox-Test lief mit codex-cli 0.179.0.
