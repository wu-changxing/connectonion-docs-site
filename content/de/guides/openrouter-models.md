---
title: "OpenRouter-Modelle in ConnectOnion nutzen | ConnectOnion"
description: "OpenRouter ist ein Modellanbieter, keine App-CLI. Setz OPENROUTER_API_KEY und übergib model=\"openrouter/openai/gpt-4o-mini\". Optionale Header für Referer und Titel sind dokumentiert."
heading: "So nutzt du OpenRouter-Modelle mit ConnectOnion"
lead: "OpenRouter ist ein Modellanbieter, keine App-CLI. Setz OPENROUTER_API_KEY und übergib model=\"openrouter/openai/gpt-4o-mini\". Optionale Header für Referer und Titel sind dokumentiert."
source: "47bb90de356d"
anchors: ["install-the-package","set-the-openrouter-key","prefix-the-model-with-openrouter","keep-app-access-separate","faq","is-there-a-co-openrouter-command","what-does-the-openrouter-prefix-look-like","are-the-referer-and-title-required","does-this-connect-openrouter-to-an-app","related"]
---

OpenRouter ist ein Modellanbieter. ConnectOnion hat keinen App-Befehl `co openrouter`. Laut der Doku zu den Modellen setzt du `OPENROUTER_API_KEY` und stellst dem Modell `openrouter/` voran, zum Beispiel `Agent("assistant", model="openrouter/openai/gpt-4o-mini")`. Die optionalen Header `OPENROUTER_HTTP_REFERER` und `OPENROUTER_X_TITLE` werden für die Zuordnung empfohlen. Auf dieser Seite geht es darum, welches Modell ein Agent aufruft. Es ist keine Anbindung an eine App.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Das Paket installieren

Das Modell wählst du in Python. Eine eigene OpenRouter-Anmeldung in `co gmail` oder den anderen App-Befehlen gibt es nicht.

```bash
pip install connectonion
```

## 2. Den OpenRouter-Schlüssel setzen

Die Doku nennt außerdem zwei optionale Variablen für die Zuordnung.

```bash
export OPENROUTER_API_KEY="sk-or-..."
export OPENROUTER_HTTP_REFERER="https://your-app.example"
export OPENROUTER_X_TITLE="Your App Name"
```

## 3. Dem Modell openrouter/ voranstellen

Das dokumentierte Beispiel ist `openrouter/openai/gpt-4o-mini`. Die Doku behandelt OpenRouter als OpenAI-kompatiblen Anbieter. Nimm eine Modell-ID, die OpenRouter selbst aufführt. Diese Seite erfindet keine weiteren IDs.

```python
from connectonion import Agent

agent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")
print(agent.input("Hello!"))
```

## 4. Den Zugriff auf Apps getrennt halten

Ein Modell-Präfix meldet dich nicht bei Gmail, Drive oder WeChat an. Dafür bleiben die `co`-Befehle zuständig. Siehe die [Referenz zu den Modellen](/models).

## Häufige Fragen

### Gibt es einen Befehl co openrouter?

Nein. OpenRouter wählst du mit `model="openrouter/..."` und `OPENROUTER_API_KEY`.

### Wie sieht das Präfix openrouter/ aus?

Die Doku zu den Modellen nutzt `openrouter/openai/gpt-4o-mini`: erst das Präfix, dann Anbieter und Modell-ID, wie OpenRouter sie erwartet.

### Sind Referer und Titel Pflicht?

Die Doku bezeichnet sie als optional und empfiehlt sie für die Zuordnung.

### Verbindet das OpenRouter mit einer App?

Nein. Es legt nur den Modellanbieter für den Agenten fest.

## Verwandte Seiten

- [Modelle](/models)
- [Mistral-Modelle nutzen](/guides/mistral-models)
- [Schnellstart](/quickstart)
- [中文版：用 OpenRouter 模型](/zh/guides/openrouter-models)

Aktualisiert am 23.12.2026. Das Präfix openrouter/, OPENROUTER_API_KEY und die optionalen Variablen für die Zuordnung haben wir mit public/concepts/models.md auf dieser Website und docs/concepts/models.md in openonion/connectonion abgeglichen. OpenRouter haben wir für diese Seite nicht aufgerufen.
