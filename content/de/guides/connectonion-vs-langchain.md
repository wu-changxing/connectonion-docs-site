---
title: "ConnectOnion vs LangChain | ConnectOnion"
description: "ConnectOnion ist das CLI-Harness co, das ein Agent ausführt. LangChain ist ein Python-Framework, mit dem du den Agenten baust, mit LangGraph, wenn der Ablauf ein zustandsbehafteter Graph ist. Wann du was nimmst."
heading: "ConnectOnion vs LangChain"
lead: "ConnectOnion ist das CLI-Harness co, das ein Agent ausführt. LangChain ist ein Python-Framework, mit dem du den Agenten baust, mit LangGraph, wenn der Ablauf ein zustandsbehafteter Graph ist. Wann du was nimmst."
source: "efeab896dc0c"
anchors: ["start-with-the-job-not-the-logo","how-a-tool-is-declared","where-the-capability-lives","connectonion39s-own-agent-loop","use-both-when-you-need-both","faq","does-this-page-rank-one-framework-faster-or-cheaper","is-langchain-a-cli-i-install-for-claude-code","which-python-version-does-connectonion-stable-use","can-i-keep-langgraph-and-still-use-connectonion","related"]
---

ConnectOnion und LangChain sind verschiedene Schichten. ConnectOnion gibt dir in der stabilen Version 1.9.8 (Apache-2.0, Python 3.11+) den Befehl `co`: Claude Code, Codex, Cursor oder ein selbst geschriebener Python-Agent führt gewöhnliche Shell-Befehle für Gmail, Outlook, einen angemeldeten Browser, Chat-Apps und Dateien aus und liest `--help` nur für den Befehl, den er gleich ausführt. Die Doku von LangChain beschreibt ein Framework, mit dem du diesen Agenten in Code baust: `create_agent` setzt ein Modell, Tools, einen Prompt und Middleware zusammen. LangGraph ist die Laufzeit darunter, wenn du einen ausdrücklichen Zustandsgraphen, dauerhafte Ausführung und Eingriffe durch Menschen willst. Nimm ConnectOnion, wenn ein Agent, den du schon hast, diese Dienste aus der Shell braucht. Nimm LangChain, wenn das Programm, das du schreibst, der Agent ist und du die Modellintegrationen dieses Frameworks oder einen LangGraph-Ablauf willst. Ein LangChain-Tool kann trotzdem `co` ausführen.

## 1. Geh von der Aufgabe aus, nicht vom Logo

Lautet die Aufgabe „Claude Code soll mein Gmail lesen“ oder „dieser Agent soll einen Browser bekommen, der angemeldet bleibt“, ist die Schnittstelle in dieser Doku ein Shell-Befehl: `pip install connectonion`, `co init`, dann `co gmail` oder `co browser`. Lautet sie „dieser Python-Dienst ist der Agent, und ich will seine Schleife selbst in der Hand haben“, beginnt die [Übersicht](https://docs.langchain.com/oss/python/langchain/overview) von LangChain mit `create_agent`.

## 2. Wie ein Tool deklariert wird

Im Python SDK von ConnectOnion ist ein Tool eine normale Funktion. Type Hints sind die Argumente, der Docstring ist die Beschreibung. Du übergibst die Funktion in `tools` und verpackst sie nicht. Die Doku von LangChain zu [Tools](https://docs.langchain.com/oss/python/langchain/tools) nutzt den Decorator `@tool`: Der Docstring wird zur Beschreibung, und Type Hints sind Pflicht, damit das Modell ein Schema bekommt.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 3. Wo die Fähigkeit liegt

Ein `co`-Befehl ist ein Programm im PATH. Im Prompt steht nichts über Gmail, bis der Agent `co gmail --help` oder `co gmail inbox` ausführt. LangChain-Tools laufen in dem Python-Prozess, den du deployst. LangGraph, dokumentiert als [Laufzeit für zustandsbehaftete Graphen](https://docs.langchain.com/oss/python/langgraph/overview), ergänzt Checkpoints, Streaming und Pausen für einen Menschen. Eine solche Graph-Laufzeit liefert ConnectOnion nicht mit.

## 4. Die eigene Agent-Schleife von ConnectOnion

Du kannst die Shell auslassen und den Agenten in Python bauen. `Agent` nimmt einen Namen, Tools, einen System-Prompt und ein Modell (dokumentierter Standard ist `co/gemini-3.7-flash`, oder du nimmst deinen eigenen Schlüssel von OpenAI, Anthropic oder Gemini). `llm_do` ist der einmalige Aufruf, auch mit einem Pydantic-Modell als `output`. Plugins sind Listen von Event-Handlern. `host()` veröffentlicht den Agenten, und Trust (`open`, `careful`, `strict`) wird am Host konfiguriert, nicht am Agenten. Siehe [Agent](/agent), [Tools](/tools), [llm_do](/llm_do), [Plugins](/plugin) und [Trust](/features/trust).

## 5. Nimm beides, wenn du beides brauchst

Die beiden schließen sich nicht aus. Ein mit LangChain geschriebener Agent kann `co gmail inbox` über ein Shell-Tool aufrufen. ConnectOnion hat außerdem `co mcp` für MCP-Server, die du schon konfiguriert hast, und `co skills link` legt die Skills von ConnectOnion in Claude Code und Codex ab. Der wichtigste Vergleich ist [ConnectOnion vs MCP](/guides/cli-vs-mcp). Auf dieser Seite geht es nur darum, welche Bibliotheksschicht du wählst.

## Häufige Fragen

### Bewertet diese Seite, welches Framework schneller oder billiger ist?

Nein. Sie vergleicht die Architektur und den Arbeitsalltag. Genauigkeit, Latenz und Token-Kosten hängen vom Modell, von der Aufgabe und vom Host ab, und diese Website veröffentlicht keine direkte Vergleichsmessung mit LangChain.

### Ist LangChain eine CLI, die ich für Claude Code installiere?

LangChain nennt sich in seiner eigenen [Produktübersicht](https://docs.langchain.com/oss/python/concepts/products) ein Framework (Modelle, Tools, Agent-Schleife) und LangGraph eine Laufzeit (dauerhafte Ausführung, Streaming, Eingriffe durch Menschen). Der Befehl `co` von ConnectOnion ist das Harness, das diese Coding-Agenten ausführen.

### Welche Python-Version braucht die stabile Version von ConnectOnion?

1.9.8 verlangt Python 3.11 oder neuer. `pip install connectonion` installiert diese stabile Version. Für Vorabversionen brauchst du `--pre` oder eine genaue Versionsangabe.

### Kann ich LangGraph behalten und trotzdem ConnectOnion nutzen?

Ja. LangGraph kann den Graphen und die Checkpoints verwalten. Wo ein Knoten Gmail, einen Browser oder das Postfach des Agenten braucht, kann er den Befehl `co` ausführen. Du musst diese Integrationen nicht als LangChain-Tools nachbauen.

## Verwandte Seiten

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Was ist ein Agent-CLI-Harness?](/guides/what-is-an-agent-cli-harness)
- [Agent-Klasse](/agent)
- [ConnectOnion vs CrewAI](/guides/connectonion-vs-crewai)

Aktualisiert am 18.12.2026. Aussagen zu ConnectOnion haben wir mit der Doku zu 1.9.8 auf dieser Website abgeglichen. Das andere Framework ist nach seiner öffentlichen Dokumentation beschrieben, die auf dieser Seite verlinkt ist. Genauigkeit, Latenz und Kosten vergleicht diese Seite nicht.
