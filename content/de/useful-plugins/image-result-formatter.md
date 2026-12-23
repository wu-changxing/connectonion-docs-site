---
title: "image_result_formatter: Bilder für Vision-Modelle | ConnectOnion"
description: "Damit sehen Vision-Modelle Bilder aus Tool-Ergebnissen. So nutzt du image_result_formatter in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "image_result_formatter"
lead: "Damit sehen Vision-Modelle Bilder aus Tool-Ergebnissen"
source: "0796460ca1db"
anchors: ["what-it-does","detects-base64-images","uploads-to-oo-api-keeps-a-short-url","converts-to-vision-format","quick-start","without-vs-with-plugin","without-plugin","with-plugin","how-it-works","supported-formats","use-cases","events-used","source"]
---

## Was es macht

Wenn ein Tool ein base64-kodiertes Bild zurückgibt (Screenshot, erzeugtes Bild usw.), macht dieses Plugin Folgendes:

### Erkennt base64-Bilder

Erkennt Data-URLs (`data:image/png;base64,...`) und einfache base64-Strings.

### Lädt zu oo-api hoch und behält eine kurze URL

Die Bilddaten gehen an oo-api (inhaltsadressierter Speicher). Im Nachrichtenverlauf bleibt nur eine `/img`-URL von etwa 70 Byte. Screenshots blähen den erneut gesendeten Kontext also nie auf. Braucht `OPENONION_API_KEY` (richtet `co init` ein).

### Wandelt in das Vision-Format um

Bringt das Tool-Ergebnis in das Format der Vision-API von OpenAI, damit das LLM das Bild wirklich sehen kann.

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_plugins import image_result_formatter

def take_screenshot(url: str) -> str:
    """Take a screenshot of a webpage."""
    # Returns base64-encoded PNG
    return capture_screenshot(url)

agent = Agent(
    "vision_assistant",
    tools=[take_screenshot],
    plugins=[image_result_formatter],
    model="gpt-4o"  # Use a vision model
)

agent.input("Take a screenshot of example.com and describe what you see")
```

```text
[Tool: take_screenshot("example.com")]
🖼️  Formatted 'take_screenshot' result as image
The screenshot shows a simple webpage with the heading "Example Domain"...
```

Du willst es anpassen? Mit [`co copy image_result_formatter`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## Ohne und mit Plugin

### Ohne Plugin

Das LLM bekommt rohen base64-Text:

`Tool result: "iVBORw0KGgoAAAANSUhEUgAAA..."`

Das LLM kann das nicht als Bild deuten!

### Mit Plugin

Das LLM bekommt eine richtige Bildnachricht mit kurzer URL:

`{type: "image_url", url: "https://oo.openonion.ai/img/a3f9..."}`

Das LLM kann das Bild sehen, und der Verlauf wächst pro Screenshot nur um etwa 70 Byte!

## So funktioniert es

```python
def _format_image_result(agent):
    """Runs on after_tools: replace base64 tool results with an image message."""
    for trace_entry in agent.current_session['trace']:
        is_image, mime_type, base64_data = _is_base64_image(trace_entry.get('result'))
        if not is_image:
            continue

        # Upload bytes to oo-api; only a short URL enters the history
        image_url = _upload_to_oo_api(base64_data, mime_type)

        # Shorten the tool message (save tokens)
        tool_msg['content'] = "Tool returned an image (provided below)"

        # Insert a user message the vision model can see
        messages.insert(tool_index + 1, {
            "role": "user",
            "content": [
                {"type": "text", "text": f"Here is the image from '{tool_name}':"},
                {"type": "image_url", "image_url": {"url": image_url}}
            ]
        })

        if agent.io:
            agent.io.send_image(image_url)  # real-time display in oo-chat


def _upload_to_oo_api(base64_data, mime_type):
    """POST bytes to oo-api, get back a stable /img URL."""
    base = os.getenv("OPENONION_API_URL", "https://oo.openonion.ai")
    resp = requests.post(
        f"{base}/api/v1/images",
        headers={"Authorization": f"Bearer {os.environ['OPENONION_API_KEY']}"},
        files={"file": ("screenshot", base64.b64decode(base64_data), mime_type)},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()["url"]
```

## Unterstützte Formate

| Format | Beispiel |
| --- | --- |
| PNG | `data:image/png;base64,...` |
| JPEG | `data:image/jpeg;base64,...` |
| WebP | `data:image/webp;base64,...` |
| GIF | `data:image/gif;base64,...` |
| Einfaches base64 | Lange base64-Strings (gelten standardmäßig als PNG) |

## Anwendungsfälle

- **Screenshots:** Tools zur Browser-Automatisierung, die Seiten aufnehmen
- **Bilder erzeugen:** Tools, die Bilder erstellen (Charts, Diagramme)
- **Visuelle Analyse:** Jedes Tool, das Bilddaten zur Auswertung durch das LLM zurückgibt

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `after_tools` | _format_image_result | base64 in das Vision-Format umwandeln |

Nutzt `after_tools` (nicht `after_each_tool`), weil Nachrichten erst geändert werden dürfen, wenn alle Tools fertig sind.

## Quellcode

`connectonion/useful_plugins/image_result_formatter.py`

```python
# The plugin is just a list with one event handler
image_result_formatter = [after_tools(_format_image_result)]
```
