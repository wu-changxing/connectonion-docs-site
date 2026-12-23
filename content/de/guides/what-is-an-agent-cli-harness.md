---
title: "Was ist ein Agent-CLI-Harness? | ConnectOnion"
description: "Ein Agent-CLI-Harness ist eine Sammlung von Kommandozeilen-Tools, mit denen ein KI-Agent E-Mail, Chat-Apps, einen Browser, Dateien und Server erreicht. Wie das funktioniert und was ConnectOnion mitbringt."
heading: "Was ist ein Agent-CLI-Harness?"
lead: "Ein Agent-CLI-Harness ist eine Sammlung von Kommandozeilen-Tools, mit denen ein KI-Agent E-Mail, Chat-Apps, einen Browser, Dateien und Server erreicht. Wie das funktioniert und was ConnectOnion mitbringt."
source: "61e2eb76c50e"
anchors: ["install-the-harness","give-the-agent-an-identity","connect-the-services-it-needs","hand-it-to-your-coding-agent","see-everything-it-can-do","faq","why-commands-instead-of-an-sdk","which-agents-can-use-an-agent-cli-harness","what-does-the-connectonion-harness-connect-to","is-connectonion-open-source","related"]
---

Ein Agent-CLI-Harness ist eine Sammlung von Kommandozeilen-Tools, die ein KI-Agent ausführt, um echte Dienste zu erreichen: E-Mail, Chat-Apps, einen Browser, Dateien und Server. Jede Fähigkeit ist ein gewöhnlicher Shell-Befehl. Deshalb kann sie jeder Agent nutzen, der eine Shell bedienen kann, auch Claude Code, Codex und selbst gebaute Agenten. Ein Mensch kann denselben Befehl ausführen und sieht dann genau, was der Agent sieht. ConnectOnion ist ein Open-Source-Agent-CLI-Harness, und alle seine Befehle beginnen mit `co`.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Das Harness installieren

ConnectOnion ist in der stabilen Version 1.9.8 ein Python-Paket (3.11 oder neuer), das den Befehl `co` installiert.

```bash
pip install connectonion
```

## 2. Dem Agenten eine Identität geben

`co init` erzeugt ein Schlüsselpaar und eine 0x-Adresse, meldet dich mit $5 Guthaben für Modelle bei OpenOnion an und gibt dem Agenten ein Postfach.

```bash
co init
```

## 3. Die nötigen Dienste verbinden

Jeder Dienst ist ein Befehl: `co auth google` für Gmail, Calendar und Drive, `co auth microsoft` für Outlook, `co whatsapp listen` für WhatsApp, `co browser` für einen echten Browser.

```bash
co auth google
co gmail inbox
co browser go_to https://example.com
```

## 4. Deinem Coding-Agenten übergeben

`co skills link` verlinkt die mitgelieferten Skills von ConnectOnion in Claude Code und Codex. So wissen beide, welchen `co`-Befehl sie ausführen müssen.

```bash
co skills link
```

## 5. Alles ansehen, was es kann

`co commands` gibt jeden Befehl und Unterbefehl mit einer Zeile Beschreibung aus. Es gibt 42 Hauptbefehle.

```bash
co commands
```

## Häufige Fragen

### Warum Befehle statt eines SDK?

Ein Befehl funktioniert mit jedem Agenten, der eine Shell hat, nicht nur mit Agenten in einer bestimmten Programmiersprache. Die Ausgabe ist Text, den du lesen, per Pipe weitergeben und protokollieren kannst, und du kannst den Befehl selbst ausführen, um zu prüfen, was der Agent getan hat. ConnectOnion liefert auch ein Python SDK, mit dem du eigene Agenten baust. Dort stehen dieselben Fähigkeiten als Tools bereit.

### Welche Agenten können ein Agent-CLI-Harness nutzen?

Jeder Agent, der Shell-Befehle ausführen kann: Claude Code, Codex, Cursor und ähnliche Coding-Agenten, `co ai` von ConnectOnion selbst oder ein Skript. `co skills link` fügt die Skills von ConnectOnion zu Claude Code und Codex hinzu.

### Womit verbindet sich das Harness von ConnectOnion?

Mit Gmail, Google Calendar, Meet, Drive und YouTube, mit Mail, Kontakten, Kalender und Teams-Besprechungen in Outlook, mit WhatsApp, Telegram, Discord, Feishu, Lark und SMS, mit einem echten, angemeldeten Browser, mit einem Synology NAS, mit entfernten Agenten und mit deinen eigenen Servern. Außerdem gibt es dem Agenten eine eigene Adresse, ein Postfach und ein Gedächtnis.

### Ist ConnectOnion Open Source?

Ja. Es steht unter der Lizenz Apache-2.0. Der Quellcode liegt auf github.com/openonion/connectonion, und das Paket heißt auf PyPI connectonion.

## Verwandte Seiten

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Alle co-Befehle](/cli)
- [Schnellstart](/quickstart)
- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)
- [Claude Code oder Codex mit Outlook verbinden](/guides/claude-code-outlook)

Aktualisiert am 26.09.2026. Befehle mit ConnectOnion 1.8.8 geprüft.
