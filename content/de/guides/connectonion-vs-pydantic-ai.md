---
title: "ConnectOnion vs PydanticAI | ConnectOnion"
description: "PydanticAI ist eine typisierte Agent-Schleife in Python mit strukturierter Ausgabe und Dependency Injection. ConnectOnion ist das CLI-Harness co, und sein SDK macht normale Funktionen zu Tools. Wann du was nimmst."
heading: "ConnectOnion vs PydanticAI"
lead: "PydanticAI ist eine typisierte Agent-Schleife in Python mit strukturierter Ausgabe und Dependency Injection. ConnectOnion ist das CLI-Harness co, und sein SDK macht normale Funktionen zu Tools. Wann du was nimmst."
source: "fb58923695a5"
anchors: ["what-pydanticai-centers","what-connectonion-centers","tools-on-the-connectonion-side","structured-output","when-to-pick-which","faq","does-connectonion-replace-pydantic","do-both-turn-functions-into-tools-without-a-wrapper-class","which-has-dependency-injection","is-there-a-scoreboard","related"]
---

Bei PydanticAI wie bei ConnectOnion kann eine Python-Funktion ein Tool sein, und trotzdem sind es verschiedene Produkte. Die Doku von PydanticAI beschreibt eine typisierte Agent-Schleife: Anweisungen, Funktions-Tools, einen Typ für die strukturierte Ausgabe und Dependency Injection. Das Modell wählst du als String. ConnectOnion ist in der stabilen Version 1.9.8 erstens das CLI-Harness `co` für Gmail, einen angemeldeten Browser, Chat-Apps und Dateien und zweitens ein Python SDK, in dem `Agent(..., tools=[fn])` normale Funktionen nimmt und `llm_do(..., output=Model)` ein Pydantic-Modell zurückgibt. Nimm PydanticAI, wenn das Programm, das du schreibst, dieser typisierte Agent ist und der Ergebnistyp im Zentrum des Entwurfs steht. Nimm ConnectOnion, wenn ein vorhandener Agent `co` ausführen soll oder wenn du dieses SDK zusammen mit den Befehlen für die Dienste willst.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Was bei PydanticAI im Mittelpunkt steht

Die [Übersicht zu PydanticAI](https://pydantic.dev/docs/ai/overview/) nennt es eine typisierte Agent-Schleife in Python: strukturierte Ausgaben, typisierte Tools und Dependency Injection, mit einem Modell, das du über seinen Namen austauschst. Ein [Agent](https://pydantic.dev/docs/ai/core-concepts/agent/) enthält Anweisungen, Tools, einen Ausgabetyp, einen Typ für Abhängigkeiten und ein Modell. Tools können normale Funktionen sein, die du an `Agent` übergibst, oder du registrierst sie mit `@agent.tool` und `@agent.tool_plain`.

## 2. Was bei ConnectOnion im Mittelpunkt steht

Der Schnellstart auf dieser Website besteht aus drei Shell-Befehlen: installieren, `co init`, dann ein Befehl für einen Dienst. Über die CLI erreichen Claude Code, Codex und Cursor Gmail (`co gmail`), ein echtes Chrome-Profil (`co browser`) und Chat-Apps. Das Python SDK ist da, wenn du den Agenten selbst baust.

```bash
pip install connectonion
co init
co browser go_to https://example.com
```

## 3. Tools auf der Seite von ConnectOnion

Ein Tool ist eine Funktion mit Type Hints und einem Docstring. Unter [Tools](/tools) steht, dass die Signatur zum Schema wird und der Docstring zur Beschreibung, die das Modell sieht. Du übergibst die Funktion selbst. In diesem einfachen Weg gibt es keinen Decorator.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. Strukturierte Ausgabe

[llm_do](/llm_do) von ConnectOnion nimmt ein Pydantic-Modell als `output` an und gibt eine Instanz zurück. Das ist ein einmaliger Aufruf, nicht die Agent-Schleife. Der Agent von PydanticAI ist generisch über den Typ der Abhängigkeiten und den Ausgabetyp. Bei der Typisierung ist das die stärkere Lösung, wenn die ganze Schleife genau ein Modell zurückgeben muss. Einen solchen generischen Agent-Typ dokumentiert ConnectOnion nicht.

## 5. Wann du was wählst

Wähl PydanticAI, wenn du einen Python-Dienst baust, dessen Vertrag aus einem typisierten Ergebnis, injizierten Abhängigkeiten und Tools besteht, die validiert werden, bevor deine Funktion läuft. Wähl ConnectOnion, wenn die Arbeit außerhalb des Prozesses liegt: ein Postfach, Gmail, Outlook, WhatsApp oder ein Browser, der zwischen den Befehlen angemeldet bleibt. Beide können nebeneinander stehen. Ein PydanticAI-Tool kann `co` ausführen.

## Häufige Fragen

### Ersetzt ConnectOnion Pydantic?

Nein. `llm_do` nutzt Pydantic-Modelle für die einmalige strukturierte Ausgabe. PydanticAI ist ein eigenes Agenten-Framework aus dem Pydantic-Projekt. Wer ConnectOnion installiert, installiert dieses Framework nicht mit, und diese Seite behauptet keine API-Kompatibilität damit.

### Machen beide Funktionen ohne Wrapper-Klasse zu Tools?

Der dokumentierte Weg von ConnectOnion ist `tools=[function]`. Auch die Doku von PydanticAI erlaubt normale Funktionen über das Argument `tools` und dokumentiert zusätzlich `@agent.tool` für den Fall, dass die Funktion den Laufkontext braucht. Für deinen Entwurf zählt der Rest des Produkts: CLI-Harness gegenüber einer typisierten Agent-Schleife.

### Welches von beiden hat Dependency Injection?

PydanticAI dokumentiert einen Typ für Abhängigkeiten am Agenten, auf den Tools und Anweisungen zugreifen können. Die Seite zu Agent von ConnectOnion dokumentiert dieses Muster nicht. Übergib, was die Funktion braucht, als gewöhnliche Python-Argumente oder schließ es in einer Closure ein.

### Gibt es eine Rangliste?

Nein. Diese Seite nennt keine Werte für Genauigkeit, Latenz oder Kosten im Vergleich mit PydanticAI.

## Verwandte Seiten

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [llm_do](/llm_do)
- [Tools](/tools)
- [ConnectOnion vs OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)

Aktualisiert am 18.12.2026. Aussagen zu ConnectOnion haben wir mit der Doku zu 1.9.8 auf dieser Website abgeglichen. Das andere Framework ist nach seiner öffentlichen Dokumentation beschrieben, die auf dieser Seite verlinkt ist. Genauigkeit, Latenz und Kosten vergleicht diese Seite nicht.
