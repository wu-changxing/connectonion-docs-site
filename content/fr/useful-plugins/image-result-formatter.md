---
title: "image_result_formatter : montrer des images au LLM | ConnectOnion"
description: "Permettez aux modèles de vision de voir les images des résultats d’outils. Apprenez à utiliser image_result_formatter dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "image_result_formatter"
lead: "Permet aux modèles de vision de voir les images des résultats d’outils"
source: "0796460ca1db"
anchors: ["what-it-does","detects-base64-images","uploads-to-oo-api-keeps-a-short-url","converts-to-vision-format","quick-start","without-vs-with-plugin","without-plugin","with-plugin","how-it-works","supported-formats","use-cases","events-used","source"]
---

## Ce que fait ce plugin

Quand un outil renvoie une image encodée en base64 (capture d’écran, image générée, etc.), ce plugin :

### Détecte les images base64

Reconnaît les data URL (`data:image/png;base64,...`) et les chaînes base64 simples.

### Les envoie à oo-api et garde une URL courte

Les octets de l’image partent vers oo-api (stockage adressé par contenu) ; l’historique des messages ne garde qu’une URL `/img` d’environ 70 octets, si bien que les captures d’écran n’alourdissent jamais le contexte rejoué. Nécessite `OPENONION_API_KEY` (configurée par `co init`).

### Convertit au format vision

Transforme le résultat de l’outil au format de l’API vision d’OpenAI, pour que le LLM puisse voir l’image.

## Démarrage rapide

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

Vous voulez le personnaliser ? Lancez [`co copy image_result_formatter`](/cli) pour obtenir une copie modifiable.

## Sans et avec le plugin

### Sans le plugin

Le LLM reçoit du texte base64 brut :

`Tool result: "iVBORw0KGgoAAAANSUhEUgAAA..."`

Le LLM ne peut pas l’interpréter comme une image !

### Avec le plugin

Le LLM reçoit un vrai message image avec une URL courte :

`{type: "image_url", url: "https://oo.openonion.ai/img/a3f9..."}`

Le LLM voit l’image, et l’historique reste à environ 70 octets par capture !

## Fonctionnement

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

## Formats pris en charge

| Format | Exemple |
| --- | --- |
| PNG | `data:image/png;base64,...` |
| JPEG | `data:image/jpeg;base64,...` |
| WebP | `data:image/webp;base64,...` |
| GIF | `data:image/gif;base64,...` |
| Base64 simple | Longues chaînes base64 (PNG par défaut) |

## Cas d’usage

- **Captures d’écran :** les outils d’automatisation du navigateur qui capturent des pages
- **Génération d’images :** les outils qui créent des images (graphiques, diagrammes)
- **Analyse visuelle :** tout outil qui renvoie des données visuelles à interpréter par un LLM

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `after_tools` | _format_image_result | Convertir le base64 au format vision |

Utilise `after_tools` (et non `after_each_tool`), car les messages ne doivent être modifiés qu’une fois tous les outils terminés.

## Code source

`connectonion/useful_plugins/image_result_formatter.py`

```python
# The plugin is just a list with one event handler
image_result_formatter = [after_tools(_format_image_result)]
```
