---
title: "Mistral-Modelle in ConnectOnion nutzen | ConnectOnion"
description: "Mistral ist ein Modellanbieter, keine App-CLI. Setz MISTRAL_API_KEY und übergib model=\"mistral/mistral-large-latest\" an Agent. Verwaltete co/-Schlüssel gibt es für Mistral nicht."
heading: "So nutzt du Mistral-Modelle mit ConnectOnion"
lead: "Mistral ist ein Modellanbieter, keine App-CLI. Setz MISTRAL_API_KEY und übergib model=\"mistral/mistral-large-latest\" an Agent. Verwaltete co/-Schlüssel gibt es für Mistral nicht."
source: "4bc339c13d39"
anchors: ["install-the-package","set-your-mistral-key","name-the-model-with-the-mistral-prefix","keep-app-access-separate","faq","is-there-a-co-mistral-command","can-i-use-a-managed-co-mistral-model","does-this-connect-mistral-to-wechat-or-gmail","where-is-the-full-model-list","related"]
---

Mistral ist ein Modellanbieter. ConnectOnion hat keinen App-Befehl `co mistral`. Laut der Doku zu den Modellen setzt du deinen eigenen `MISTRAL_API_KEY` und übergibst einen Modellnamen mit dem Präfix `mistral/`, zum Beispiel `Agent("assistant", model="mistral/mistral-large-latest")`. Dort steht auch, dass es verwaltete Schlüssel mit dem Präfix `co/` für Mistral nicht gibt. Auf dieser Seite geht es darum, welches Modell ein Agent aufruft. Es ist keine Anbindung an WeChat, Drive oder Gmail.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Das Paket installieren

Das Modell wählst du in Python, bei `Agent` oder einem anderen Aufruf, der `model=` annimmt.

```bash
pip install connectonion
```

## 2. Deinen Mistral-Schlüssel setzen

Die Doku zu den Modellen nennt `MISTRAL_API_KEY`. Nimm einen Schlüssel aus deinem Mistral-Konto. Committe ihn nicht.

```bash
export MISTRAL_API_KEY="..."
```

## 3. Das Modell mit dem Präfix mistral/ angeben

Dokumentiert sind die Namen `mistral/mistral-large-latest`, `mistral/mistral-small-latest` und `mistral/mistral-medium-latest`. Die Doku behandelt Mistral als OpenAI-kompatiblen Anbieter.

```python
from connectonion import Agent

agent = Agent("assistant", model="mistral/mistral-large-latest")
print(agent.input("Hello!"))
```

## 4. Den Zugriff auf Apps getrennt halten

Gmail oder Drive liest du weiterhin mit einem `co`-Befehl wie `co gmail` oder `co gdrive`. Ein anderes Modell verbindet diese Apps nicht. Siehe die [Referenz zu den Modellen](/models).

## Häufige Fragen

### Gibt es einen Befehl co mistral?

Nein. Mistral wählst du mit `model="mistral/..."` und `MISTRAL_API_KEY`.

### Kann ich ein verwaltetes co/-Modell von Mistral nutzen?

Laut der Doku zu den Modellen gibt es verwaltete Schlüssel für Mistral noch nicht. Nimm deinen eigenen Schlüssel.

### Verbindet das Mistral mit WeChat oder Gmail?

Nein. Das sind App-Befehle. Das Modell entscheidet nur, welcher Anbieter dem Agenten antwortet.

### Wo steht die vollständige Modellliste?

Auf der [Seite zu den Modellen](/models) und in der Modell-Doku des Frameworks.

## Verwandte Seiten

- [Modelle](/models)
- [OpenRouter-Modelle nutzen](/guides/openrouter-models)
- [Schnellstart](/quickstart)
- [中文版：用 Mistral 模型](/zh/guides/mistral-models)

Aktualisiert am 23.12.2026. Die Modellnamen und dass MISTRAL_API_KEY nötig ist, haben wir mit public/concepts/models.md auf dieser Website und docs/concepts/models.md in openonion/connectonion abgeglichen. Die Mistral-API haben wir für diese Seite nicht aufgerufen.
