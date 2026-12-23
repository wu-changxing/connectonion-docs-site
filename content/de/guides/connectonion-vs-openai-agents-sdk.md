---
title: "ConnectOnion vs OpenAI Agents SDK | ConnectOnion"
description: "Das OpenAI Agents SDK ist eine Python-Laufzeit mit Handoffs, Guardrails und Tracing. ConnectOnion ist das CLI-Harness co und ein Python-Agent mit normalen Funktionen als Tools. Wann du was nimmst."
heading: "ConnectOnion vs OpenAI Agents SDK"
lead: "Das OpenAI Agents SDK ist eine Python-Laufzeit mit Handoffs, Guardrails und Tracing. ConnectOnion ist das CLI-Harness co und ein Python-Agent mit normalen Funktionen als Tools. Wann du was nimmst."
source: "6974239935d4"
anchors: ["what-the-openai-agents-sdk-documents","what-you-do-first-with-connectonion","the-python-agent-when-you-write-it","handoffs-are-not-connect","they-compose","faq","does-connectonion-replace-the-openai-agents-sdk","does-connectonion-only-talk-to-openai-models","where-do-i-look-when-a-connectonion-tool-misbehaves","why-is-there-no-benchmark-table","related"]
---

Mit dem OpenAI Agents SDK und mit ConnectOnion kannst du einen Python-Agenten schreiben, aber sie nehmen nicht denselben Platz ein. In der Doku des Agents SDK geht es um `Agent`, Handoffs an andere Agenten, Guardrails für Ein- und Ausgabe und das Tracing von Generierungen, Tool-Aufrufen, Handoffs und Guardrails. Im Mittelpunkt von ConnectOnion, stabile Version 1.9.8, steht der Befehl `co`, den ein vorhandener Agent für Gmail, einen angemeldeten Browser, Chat und Dateien ausführt. Dazu kommt ein `Agent` in Python, dessen Tools normale Funktionen sind und dessen Standardmodell `co/gemini-3.7-flash` ist (oder eines über deinen eigenen Schlüssel). Nimm das Agents SDK, wenn du diese Handoffs, Guardrails und Traces als Laufzeit einer App willst, die du auslieferst. Nimm ConnectOnion, wenn dir der Zugriff auf diese Dienste aus der Shell fehlt.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Was das OpenAI Agents SDK dokumentiert

Die [Handoffs](https://openai.github.io/openai-agents-python/handoffs/) des SDK sind Tools, mit denen das Modell an einen anderen Agenten übergibt. [Guardrails](https://openai.github.io/openai-agents-python/guardrails/) prüfen die Eingabe und die endgültige Ausgabe und können einen Lauf stoppen. [Tracing](https://openai.github.io/openai-agents-python/tracing/) ist standardmäßig eingeschaltet und zeichnet Generierungen, Tool-Aufrufe, Handoffs und Guardrails für das Traces-Dashboard von OpenAI auf. Den Agenten startest du mit `Runner.run`.

## 2. Was du mit ConnectOnion zuerst machst

Python 3.11+, dann die CLI. `co init` legt die Adresse, das Postfach und das Guthaben für verwaltete Modelle an. Ab da führt ein Coding-Agent `co` selbst aus. `co skills link` ist der Schritt, der Claude Code und Codex auf diese Befehle hinweist.

```bash
pip install connectonion
co init
co skills link
```

## 3. Der Python-Agent, wenn du ihn selbst schreibst

Der [Agent](/agent) von ConnectOnion ist `Agent(name, tools=[...])`. Zum Debuggen beschreibt diese Website `@xray`, `auto_debug()`, Logs unter `.co/logs/` und `trace()`. Das sind nicht die Traces des OpenAI Agents SDK. Modelle sind unter [Modelle](/models) dokumentiert: verwaltete `co/`-Modelle oder dein eigener Schlüssel von OpenAI, Anthropic oder Gemini.

## 4. Handoffs sind nicht connect()

Ein Handoff im Agents SDK übergibt den Lauf an einen anderen Agenten innerhalb dieses SDK. [connect()](/connect) von ConnectOnion ist ein Proxy zu einem entfernten ConnectOnion-Agenten, und `co call` führt einen Befehl auf einem entfernten Agenten aus. [Trust](/features/trust) an `host()` entscheidet, ob ein Aufrufer als Fremder gilt, verifiziert sein muss oder auf einer Whitelist stehen muss. Behandle das nicht als denselben Grundbaustein.

## 5. Beides lässt sich kombinieren

Ein Funktions-Tool im Agents SDK kann über die Shell `co gmail` oder `co browser` aufrufen. Dann bleiben Handoffs und Guardrails im SDK, und Postfach, Gmail und der angemeldete Browser bleiben ConnectOnion-Befehle. Dafür musst du keine der beiden Seiten nachbauen.

## Häufige Fragen

### Ersetzt ConnectOnion das OpenAI Agents SDK?

Nein. Es implementiert weder den `Runner` dieses SDK noch dessen Handoff-Objekte oder Guardrail-Tripwires. Wenn das der Kontrollfluss deiner App ist, nimm das SDK. Wenn die App auch die Dienste aus dem [Schnellstart](/quickstart) braucht, ruf `co` aus einem Tool auf.

### Spricht ConnectOnion nur mit OpenAI-Modellen?

Nein. Die Seiten zu Agent und zu Modellen dokumentieren `co/gemini-3.7-flash` als Standard sowie deine eigenen Schlüssel von OpenAI, Anthropic und Gemini. Diese Seite behauptet nicht, dass das Agents SDK auf einen Anbieter beschränkt ist. Welche Modelle es unterstützt, steht in seiner aktuellen Doku.

### Wo sehe ich nach, wenn sich ein ConnectOnion-Tool falsch verhält?

Beim Decorator [xray](/xray), bei [auto_debug](/auto-debug) und in den Logdateien unter `.co/logs/`. Das ist der Weg zum Debuggen in dieser Doku. Mit dem Traces-Dashboard von OpenAI, in das das Agents SDK schreibt, hat er nichts zu tun.

### Warum gibt es keine Benchmark-Tabelle?

Diese Website hat die beiden nicht gegeneinander gemessen. Verglichen wird die Form der Arbeit: Shell-Harness und kleiner Python-Agent auf der einen Seite, Handoffs, Guardrails und SDK-Tracing auf der anderen.

## Verwandte Seiten

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Schnellstart](/quickstart)
- [Modelle](/models)
- [connect()](/connect)

Aktualisiert am 18.12.2026. Aussagen zu ConnectOnion haben wir mit der Doku zu 1.9.8 auf dieser Website abgeglichen. Das andere Framework ist nach seiner öffentlichen Dokumentation beschrieben, die auf dieser Seite verlinkt ist. Genauigkeit, Latenz und Kosten vergleicht diese Seite nicht.
