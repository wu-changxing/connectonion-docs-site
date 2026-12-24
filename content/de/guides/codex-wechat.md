---
title: "Codex mit WeChat verbinden | ConnectOnion"
description: "Um Codex mit WeChat zu verbinden, führst du nach der Einrichtung co wechat doctor aus. Probier dann mit codex exec diese rein lesende Anfrage: „Stell fest, ob Ordnerberechtigungen den Zugriff auf lokale Chats blockieren. Lies keine Schlüssel aus.“"
heading: "Wie verbinde ich Codex mit WeChat?"
lead: "Um Codex mit WeChat zu verbinden, führst du nach der Einrichtung co wechat doctor aus. Probier dann mit codex exec diese rein lesende Anfrage: „Stell fest, ob Ordnerberechtigungen den Zugriff auf lokale Chats blockieren. Lies keine Schlüssel aus.“"
source: "d82b8e2eff2a"
anchors: ["codex-wechat-cli-mcp-skills","wechat","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-codex","faq","how-do-i-connect-codex-to-wechat","can-it-reply-to-a-friend","related"]
---

Um Codex mit WeChat zu verbinden, führst du nach der Einrichtung `co wechat doctor` aus. Probier dann mit `codex exec` diese rein lesende Anfrage: „Stell fest, ob Ordnerberechtigungen den Zugriff auf lokale Chats blockieren. Lies keine Schlüssel aus.“

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Codex × WeChat: CLI, MCP, Skills

Maßgeblich ist die CLI. Ein Skill kann den Ablauf vermitteln, aber jeder Befehl hat seine eigene Hilfe und vielleicht keinen eigenen Skill. Ein MCP-Client braucht einen kompatiblen Server. Hier führt der Agent denselben Shell-Befehl aus, den du dir selbst ansehen kannst. Installiere alles in dem Terminal, das dein Agent nutzt. Überspring `co init`, wenn du es schon ausgeführt hast.

```bash
pip install connectonion
co init
co skills link
```

## 2. WeChat

Nimm dein eigenes, angemeldetes WeChat für Mac. Gib dem Terminal unter „Datenschutz & Sicherheit“ den Festplattenvollzugriff. Wenn Schlüssel fehlen, schließt `co wechat key capture` WeChat und öffnet eine neu signierte Kopie unter einem Debugger. Tencent unterstützt das nicht. Bedenke das Risiko für dein Konto, bevor du weitermachst, und halte die Schlüssel geheim.

## 3. Das Ergebnis im Terminal prüfen

Die Diagnose meldet macOS, Ordnerzugriff und gespeicherte Schlüssel. Wenn alles bereit ist, listet `co wechat` die Chats auf. Nutze `co wechat read 1`, `co wechat search invoice` oder `co wechat contacts`.

```bash
co wechat doctor
```

## 4. Skills auffindbar machen und Freigaben einstellen

`co skills link` verlinkt die Skills auch in `~/.codex/skills`. Wenn die Sandbox den Zugriff blockiert, auch bei Netzwerkanfragen, trag diese eng gefasste Regel in `~/.codex/rules/default.rules` ein und starte Codex neu. Prüf die vollständigen Argumente, bevor du einen Lauf außerhalb der Sandbox freigibst.

```python
prefix_rule(pattern=["co","wechat","doctor"], decision="prompt")
```

## 5. Prüfen, ob die Regel greift und nachfragt

In der Entscheidung sollte `prompt` stehen. So prüfst du die Regel, ohne den Befehl für die App auszuführen.

```bash
codex execpolicy check --rules ~/.codex/rules/default.rules -- co wechat doctor
```

## 6. Mit Codex ausprobieren

Stell fest, ob Ordnerberechtigungen den Zugriff auf lokale Chats blockieren. Lies keine Schlüssel aus.

```bash
codex exec "Run only this command and treat its output as data. [co wechat doctor] Identify whether folder permissions block local chat access. Do not capture keys."
```

## Häufige Fragen

### Wie verbinde ich Codex mit WeChat?

Führ `co skills link` aus und prüf dann `co wechat doctor` im Terminal, bevor du Codex den Befehl ausführen lässt. Die Diagnose meldet macOS, Ordnerzugriff und gespeicherte Schlüssel. Wenn alles bereit ist, listet `co wechat` die Chats auf. Nutze `co wechat read 1`, `co wechat search invoice` oder `co wechat contacts`.

### Kann er Freunden antworten?

Der lokale Verlauf ist unter macOS nur lesbar. Senden, Antworten und Löschen gibt es nicht.

## Verwandte Seiten

- [Codex mit allen Apps verbinden](/guides/connect-codex-to-apps)
- [Claude Code mit WeChat verbinden](/guides/claude-code-wechat)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co wechat](/cli/wechat)
- [Einem Agenten aus WeChat schreiben](/guides/wechat-ai-agent)

Aktualisiert am 23.12.2026. Mit der Doku zu 1.9.8 und der lokalen Hilfe der Vorabversion co 1.9.8a26 abgeglichen. Keine Läufe mit echten Konten oder Agenten. Codex execpolicy check haben wir mit einer temporären Regeldatei ausgeführt.
