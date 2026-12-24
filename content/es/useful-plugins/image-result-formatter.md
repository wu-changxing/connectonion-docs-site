---
title: "Plugin image_result_formatter: imágenes para el LLM | ConnectOnion"
description: "Permite que los modelos con visión vean las imágenes que devuelven las herramientas. Aprende a usar image_result_formatter en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "image_result_formatter"
lead: "Permite que los modelos con visión vean las imágenes que devuelven las herramientas"
source: "0796460ca1db"
anchors: ["what-it-does","detects-base64-images","uploads-to-oo-api-keeps-a-short-url","converts-to-vision-format","quick-start","without-vs-with-plugin","without-plugin","with-plugin","how-it-works","supported-formats","use-cases","events-used","source"]
---

## Qué hace

Cuando una herramienta devuelve una imagen codificada en base64 (una captura, una imagen generada, etc.), este plugin:

### Detecta las imágenes en base64

Reconoce las data URL (`data:image/png;base64,...`) y las cadenas base64 sin más.

### Las sube a oo-api y conserva una URL corta

Los bytes de la imagen van a oo-api (almacenamiento direccionado por contenido); el historial de mensajes solo conserva una URL `/img` de ~70 bytes, así que las capturas nunca inflan el contexto que se vuelve a enviar. Requiere `OPENONION_API_KEY` (la configura `co init`).

### Las convierte al formato de visión

Transforma el resultado de la herramienta al formato de la API de visión de OpenAI para que el LLM pueda ver la imagen.

## Inicio rápido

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

¿Quieres personalizarlo? Ejecuta [`co copy image_result_formatter`](/cli) para obtener una copia editable.

## Sin el plugin y con él

### Sin el plugin

El LLM recibe texto base64 en bruto:

`Tool result: "iVBORw0KGgoAAAANSUhEUgAAA..."`

¡El LLM no puede interpretarlo como una imagen!

### Con el plugin

El LLM recibe un mensaje de imagen correcto con una URL corta:

`{type: "image_url", url: "https://oo.openonion.ai/img/a3f9..."}`

¡El LLM ve la imagen y el historial se queda en ~70 bytes por captura!

## Cómo funciona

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

## Formatos admitidos

| Formato | Ejemplo |
| --- | --- |
| PNG | `data:image/png;base64,...` |
| JPEG | `data:image/jpeg;base64,...` |
| WebP | `data:image/webp;base64,...` |
| GIF | `data:image/gif;base64,...` |
| Base64 sin más | Cadenas base64 largas (se tratan como PNG de forma predeterminada) |

## Casos de uso

- **Capturas de pantalla:** herramientas de automatización del navegador que capturan páginas
- **Generación de imágenes:** herramientas que crean imágenes (gráficos, diagramas)
- **Análisis visual:** cualquier herramienta que devuelva datos visuales para que los interprete el LLM

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `after_tools` | _format_image_result | Convierte base64 al formato de visión |

Usa `after_tools` (y no `after_each_tool`) porque los mensajes solo se pueden modificar cuando han terminado todas las herramientas.

## Código fuente

`connectonion/useful_plugins/image_result_formatter.py`

```python
# The plugin is just a list with one event handler
image_result_formatter = [after_tools(_format_image_result)]
```
