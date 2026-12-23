---
title: "Beispiele für KI-Agenten in Python | ConnectOnion"
description: "Klone fertige Agenten zur Browser-Automatisierung oder bau einen Taschenrechner mit Eingabeprüfung, Tool-Ausführung und Fehlerbehandlung."
heading: "Beispiele"
source: "f4543e6379a9"
anchors: ["browser-agent","email-agent","co-ai","build-your-own-agent"]
---

Echte Agenten, gebaut mit ConnectOnion. Open Source und bereit zum Klonen.

## Browser Agent

`openonion/browser-agent`

[Auf GitHub ansehen](https://github.com/openonion/browser-agent)

Ein völlig selbstständiger Agent zur Browser-Automatisierung. Er steuert Chromium in natürlicher Sprache: navigieren, klicken, Daten auslesen, Screenshots machen und Formulare ausfüllen.

- Playwright
- Web Scraping
- Screenshots
- Automatisierung

```
from connectonion import Agent
from connectonion.useful_tools import BrowserAutomation

agent = Agent("browser", tools=[BrowserAutomation()])
agent.input("Go to github.com and screenshot the trending page")
```

## Email Agent

`openonion/email-agent`

[Auf GitHub ansehen](https://github.com/openonion/email-agent)

Ein intelligenter Agent für deine E-Mails. Er liest, beantwortet, sortiert und entwirft E-Mails über Gmail oder IMAP und betreut den Posteingang völlig selbstständig.

- Gmail
- IMAP
- Posteingang
- Entwürfe

```
from connectonion import Agent
from connectonion.useful_tools import GmailPlugin

agent = Agent("email", tools=[GmailPlugin()])
agent.input("Summarise my unread emails from today")
```

## co ai

`openonion/co_ai`

[Auf GitHub ansehen](https://github.com/openonion/co_ai)

Der KI-Coding-Assistent, der in der ConnectOnion-CLI steckt. Code mit einem einzigen Prompt erzeugen, interaktiv debuggen und das Grundgerüst für Webserver anlegen, alles im Terminal.

- CLI
- Code-Erzeugung
- Debugging
- Interaktiv

```
# From your terminal
co ai "write a FastAPI server with auth"
co ai --interactive   # start a conversation
co ai --server        # spin up a dev server
```

### Bau deinen eigenen Agenten

Fang mit dem Schnellstart an oder sieh dir die vollständige API-Referenz an.

[Schnellstart](/quickstart) [API-Referenz zu Agent](/agent)
