---
title: "Plugin image_result_formatter: imagens para LLMs | ConnectOnion"
description: "Permita que modelos de visão vejam imagens nos resultados de ferramentas. Aprenda a usar o image_result_formatter no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "image_result_formatter"
lead: "Permita que modelos de visão vejam imagens nos resultados de ferramentas"
source: "0796460ca1db"
anchors: ["what-it-does","detects-base64-images","uploads-to-oo-api-keeps-a-short-url","converts-to-vision-format","quick-start","without-vs-with-plugin","without-plugin","with-plugin","how-it-works","supported-formats","use-cases","events-used","source"]
---

## O que ele faz

Quando uma ferramenta retorna uma imagem codificada em base64 (captura de tela, imagem gerada etc.), este plugin:

### Detecta imagens em base64

Reconhece data URLs (`data:image/png;base64,...`) e strings base64 puras.

### Envia ao oo-api e guarda uma URL curta

Os bytes da imagem vão para o oo-api (armazenamento endereçado por conteúdo); o histórico de mensagens guarda só uma URL `/img` de ~70 bytes, então as capturas de tela nunca incham o contexto reenviado. Exige `OPENONION_API_KEY` (configurada por `co init`).

### Converte para o formato de visão

Transforma o resultado da ferramenta no formato da API de visão da OpenAI para que o LLM possa ver a imagem.

## Início rápido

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

Quer personalizar? Execute [`co copy image_result_formatter`](/cli) para ter uma cópia editável.

## Sem e com o plugin

### Sem o plugin

O LLM recebe texto base64 bruto:

`Tool result: "iVBORw0KGgoAAAANSUhEUgAAA..."`

O LLM não consegue interpretar isso como imagem!

### Com o plugin

O LLM recebe uma mensagem de imagem correta, com uma URL curta:

`{type: "image_url", url: "https://oo.openonion.ai/img/a3f9..."}`

O LLM vê a imagem, e o histórico fica com ~70 bytes por captura!

## Como funciona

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

## Formatos aceitos

| Formato | Exemplo |
| --- | --- |
| PNG | `data:image/png;base64,...` |
| JPEG | `data:image/jpeg;base64,...` |
| WebP | `data:image/webp;base64,...` |
| GIF | `data:image/gif;base64,...` |
| Base64 puro | Strings base64 longas (PNG por padrão) |

## Casos de uso

- **Capturas de tela:** ferramentas de automação de navegador que capturam páginas
- **Geração de imagens:** ferramentas que criam imagens (gráficos, diagramas)
- **Análise visual:** qualquer ferramenta que retorne dados visuais para o LLM interpretar

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `after_tools` | _format_image_result | Converter base64 para o formato de visão |

Usa `after_tools` (e não `after_each_tool`) porque as mensagens só podem ser modificadas depois que todas as ferramentas terminam.

## Código-fonte

`connectonion/useful_plugins/image_result_formatter.py`

```python
# The plugin is just a list with one event handler
image_result_formatter = [after_tools(_format_image_result)]
```
