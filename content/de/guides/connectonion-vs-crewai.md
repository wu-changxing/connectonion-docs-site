---
title: "ConnectOnion vs CrewAI | ConnectOnion"
description: "CrewAI modelliert Arbeit als Crew aus rollenbasierten Agenten und Aufgaben. ConnectOnion ist das CLI-Harness co plus ein Python-Agent, dessen Tools normale Funktionen sind. Wann du was nimmst."
heading: "ConnectOnion vs CrewAI"
lead: "CrewAI modelliert Arbeit als Crew aus rollenbasierten Agenten und Aufgaben. ConnectOnion ist das CLI-Harness co plus ein Python-Agent, dessen Tools normale Funktionen sind. Wann du was nimmst."
source: "e9412d42299d"
anchors: ["what-crewai-asks-you-to-write","what-connectonion-asks-you-to-run","a-connectonion-agent-is-not-a-crew","when-connectonion-does-use-more-than-one-agent","choose-by-the-thing-you-want-to-maintain","faq","is-a-connectonion-sub-agent-the-same-as-a-crewai-agent","does-connectonion-assign-tasks-sequentially-or-hierarchically","which-one-should-a-coding-agent-use-to-reach-gmail","are-there-benchmark-numbers-on-this-page","related"]
---

CrewAI und ConnectOnion gehen von verschiedenen Formen aus. Die Doku von CrewAI definiert einen Agenten über eine Rolle, ein Ziel und eine Hintergrundgeschichte und fasst Agenten dann zu einer Crew mit Aufgaben zusammen, die nacheinander oder hierarchisch laufen. ConnectOnion ist in der stabilen Version 1.9.8 die CLI `co`: Ein Befehl erreicht Gmail, Outlook, einen angemeldeten Browser, Chat-Apps oder Dateien, und jeder Agent mit einer Shell kann ihn ausführen. Das Python SDK besteht aus einem `Agent` mit normalen Funktionen als Tools, nicht aus einer Crew-Datei mit Rollen. Nimm CrewAI, wenn genau diese Crew dein Programm sein soll. Nimm ConnectOnion, wenn ein Agent, den du schon betreibst, diese Dienste braucht oder wenn du einen kleinen Python-Agenten ohne das Modell aus Rollen und Aufgaben willst.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Was du bei CrewAI schreibst

Die Doku von CrewAI zu [Agenten](https://docs.crewai.com/en/concepts/agents) beschreibt eine autonome Einheit mit Rolle, Ziel und Hintergrundgeschichte. Eine [Crew](https://docs.crewai.com/en/concepts/crews) enthält die Agenten und die Aufgaben, und ein Prozess läuft sequenziell oder hierarchisch. Neue Projekte aus `crewai create crew` werden als Crew- und Agent-Dateien konfiguriert. Das ist eine Anwendungsstruktur: Die Crew ist das Programm.

## 2. Was du bei ConnectOnion ausführst

Installiere das Paket (Python 3.11+), führ `co init` aus und benutze einen Befehl. `co commands` listet alle auf. `co skills link` bringt Claude Code und Codex bei, welchen Befehl sie ausführen sollen. Du kannst die Shell auch ignorieren und den Agenten selbst schreiben.

```bash
pip install connectonion
co init
co gmail inbox
```

## 3. Ein ConnectOnion-Agent ist keine Crew

Der [Agent](/agent) in Python nimmt einen Namen und eine Liste von Funktionen. In diesem Konstruktor gibt es kein Feld für Rolle, Ziel oder Hintergrundgeschichte. Ein Plugin ist eine Liste von Event-Handlern, die du als `plugins` übergibst. Das ist der Erweiterungspunkt, der unter [Plugins](/plugin) dokumentiert ist, kein Crew-Prozess.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. Wann ConnectOnion mehr als einen Agenten nutzt

Diese Doku beschreibt drei Mechanismen, und keiner davon ist eine CrewAI-Crew. Mit dem Plugin [subagents](/useful-plugins/subagents) ruft ein übergeordneter Agent `task(prompt, agent_type)` auf und bekommt ein Ergebnis von einem Agenten mit eigenen Tools, eigenem Modell und eigenem System-Prompt zurück. [connect()](/connect) erzeugt einen Proxy zu einem entfernten Agenten. [host()](/host) entscheidet mit [Trust](/features/trust) (`open`, `careful` oder `strict`), wer den Agenten aufrufen darf, den du veröffentlicht hast. `co call` führt einen Befehl auf einem entfernten Agenten aus.

## 5. Entscheide danach, was du pflegen willst

Nimm CrewAI, wenn du Rollen, Aufgaben und einen Prozess willst und diese Crew gern als dein Produkt pflegst. Nimm ConnectOnion, wenn du eine Reihe von Shell-Befehlen pflegen willst (und auf Wunsch eine Python-Datei mit Funktionen), die Claude Code, Codex, Cursor oder dein eigenes Skript ausführen können. Ein CrewAI-Tool kann `co` aufrufen, wenn die Crew Gmail oder den Browser braucht.

## Häufige Fragen

### Ist ein Subagent in ConnectOnion dasselbe wie ein CrewAI-Agent?

Nein. Ein Subagent ist hier ein delegierter Aufruf mit eigenen Tools und eigenem Prompt, den der übergeordnete Agent über das Plugin subagents startet. Der Agent von CrewAI ist eine Rolle in einer Crew, mit Ziel und Hintergrundgeschichte, und Aufgaben tragen die Arbeit von Agent zu Agent. Die beiden Dokus beschreiben verschiedene Dinge.

### Verteilt ConnectOnion Aufgaben sequenziell oder hierarchisch?

Nicht als Crew-Prozess. Diese Begriffe gehören zu CrewAI. In der Agent-Schleife von ConnectOnion ruft das Modell Tools auf, bis es aufhört oder `max_iterations` erreicht (die Seite zu Agent dokumentiert den Standardwert 100). Die Reihenfolge der Arbeit über mehrere entfernte Agenten schreibst du selbst, mit `connect()` oder `co call`.

### Womit sollte ein Coding-Agent auf Gmail zugreifen?

Mit den Befehlen auf dieser Website: `co auth google`, dann `co gmail`. `co skills link` gibt Claude Code und Codex dieses Wissen. Eine Crew brauchst du dafür nicht.

### Gibt es auf dieser Seite Benchmark-Zahlen?

Nein. Einen veröffentlichten Vergleich von Qualität, Geschwindigkeit oder Kosten mit CrewAI gibt es hier nicht.

## Verwandte Seiten

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [ConnectOnion vs LangChain](/guides/connectonion-vs-langchain)
- [Plugin subagents](/useful-plugins/subagents)
- [ConnectOnion vs PydanticAI](/guides/connectonion-vs-pydantic-ai)

Aktualisiert am 18.12.2026. Aussagen zu ConnectOnion haben wir mit der Doku zu 1.9.8 auf dieser Website abgeglichen. Das andere Framework ist nach seiner öffentlichen Dokumentation beschrieben, die auf dieser Seite verlinkt ist. Genauigkeit, Latenz und Kosten vergleicht diese Seite nicht.
