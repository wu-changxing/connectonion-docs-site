---
title: "read_file: leer PDF, Word, audio e imágenes con IA | ConnectOnion"
description: "Una sola herramienta que puedes copiar y que lee cualquier archivo (texto, imágenes, PDF, PowerPoint, Word, audio, video) y entrega al agente el contenido extraído."
heading: "read_file"
lead: "Una sola herramienta que puedes copiar y que lee cualquier archivo (texto, imágenes, PDF, PowerPoint, Word, audio, video) y entrega al agente el contenido extraído."
source: "8f3512a99a68"
anchors: ["quick-start","supported-formats","supersedes-the-built-in-readfile","how-images-reach-the-vision-model","dependencies","see-also"]
---

Indícale la ruta de un archivo y te devuelve su contenido: el agente decide qué hacer con él. Las imágenes incluso llegan a la visión del modelo, así que puede *verlas* y describirlas.

## Inicio rápido

`read_file` es una herramienta para copiar: no se importa del paquete. Cópiala en tu proyecto:

```bash
co copy read_file        # → ./tools/read_file.py
```

Pásasela a tu agente. Añade el plugin [image_result_formatter](/useful-plugins/image-result-formatter) para que las imágenes lleguen al modelo con visión:

```python
from connectonion import Agent
from connectonion.useful_plugins import image_result_formatter
from tools.read_file import read_file

agent = Agent(
    "assistant",
    tools=[read_file],
    plugins=[image_result_formatter],   # required so images reach the vision model
)

agent.input("What's in report.pdf?")
agent.input("Describe diagram.png")     # the model actually sees the image
```

## Formatos admitidos

Una sola herramienta, que actúa según la extensión del archivo:

| Extensión | Devuelve |
| --- | --- |
| .txt .md .csv .json .tex + código | el texto del archivo, tal cual (UTF-8, o GB18030 para chino) |
| .png .jpg .jpeg .gif .webp | una URL `data:image/…;base64,…` que ve el modelo con visión |
| .pdf | el texto extraído, una sección por página |
| .pptx | el texto de cada diapositiva |
| .docx | el texto del documento |
| .mp3 .wav .m4a … (audio) | una transcripción (mediante `transcribe()`) |
| .mp4 .mov .mkv … (video) | una transcripción de la pista de **audio** (ffmpeg → `transcribe()`) |

Los formatos binarios antiguos `.ppt` / `.doc`, los PDF escaneados (sin texto) y la falta de `ffmpeg` devuelven una cadena `Error: …` que indica qué hacer. Del video solo se lee el audio: una grabación de pantalla sin sonido no tiene nada que transcribir.

### Sustituye al read_file integrado

Esta herramienta comparte el nombre `read_file` con el lector de texto ligero integrado en [FileTools](/useful-tools/file-tools) (texto + números de línea). Copia esta cuando necesites los formatos más pesados y pasa una u otra, no las dos.

## Cómo llegan las imágenes al modelo con visión

Leer una imagen **no** significa que la herramienta haga OCR ni que la describa. `read_file` solo produce los *datos* de la imagen; un plugin aparte los convierte en algo que el modelo puede ver de verdad:

```text
read_file("diagram.png")
      │  returns  "data:image/png;base64,iVBORw0KGgo…"   (raw image bytes, base64)
      ▼
tool result  →  a normal text tool-message in the conversation
      ▼
image_result_formatter plugin        (runs on the after_tools event)
      │  1. detects the  data:image/…;base64,…  URL in the result
      │  2. uploads the bytes to oo-api → gets back a short /img URL
      │  3. replaces the tool message with a short placeholder
      │  4. inserts a user message: { "type": "image_url", "image_url": {"url": "…/img/…"} }
      ▼
next LLM call  →  the model SEES the image (vision), not base64 text
```

En el historial de mensajes solo entra la URL `/img` de ~70 bytes, nunca el base64, así que las capturas no inflan el contexto que se vuelve a enviar ni los logs de la sesión. La subida necesita `OPENONION_API_KEY` (la configura `co init`); oo-api guarda los bytes y los prepara para cada proveedor en el momento de la llamada (por ejemplo, los incluye en línea para Gemini, que no puede descargar URL).

**¿Por qué un plugin y no el propio read_file?** El valor que devuelve una herramienta solo puede convertirse en un mensaje de herramienta de *texto*. Poner una imagen en la conversación implica modificar la lista de mensajes, algo que solo es seguro en el evento `after_tools`; por eso lo hace un plugin. Las capturas del navegador siguen el mismo camino.

**Consecuencia:** las imágenes solo llegan al modelo si el agente tiene el plugin [image_result_formatter](/useful-plugins/image-result-formatter). La plantilla `minimal` lo activa de forma predeterminada; un `Agent(...)` sin más, no: añade `plugins=[image_result_formatter]`.

## Dependencias

Los paquetes de Python vienen con connectonion (sin importaciones diferidas ni alternativas del tipo "falta el paquete": son dependencias reales):

- `pypdf`: texto de los PDF
- `python-pptx`: texto de las diapositivas de PowerPoint
- `python-docx`: texto de los documentos de Word
- `charset-normalizer`: detección de la codificación del texto

Herramienta del sistema: **ffmpeg** en el `PATH`, solo para video (no es un paquete de pip: `brew install ffmpeg` / `apt install ffmpeg`). La transcripción de audio y video usa `transcribe()`, basada en Gemini, que necesita `co auth` (una clave gestionada); el audio no necesita ffmpeg.

## Consulta también

- [image_result_formatter](/useful-plugins/image-result-formatter): convierte la data URL en una imagen real que ve el modelo con visión
- [FileTools](/useful-tools/file-tools): el read_file de texto, ligero e integrado (números de línea, lectura antes de editar)
