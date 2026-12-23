---
title: "Transcribir audio a texto en Python | ConnectOnion"
description: "Convierte archivos de audio en texto con las capacidades multimodales de Gemini. Una interfaz sencilla, de una sola función, para transcribir."
heading: "Transcripción de audio"
lead: "Convierte archivos de audio en texto con las capacidades multimodales de Gemini. Una interfaz sencilla, de una sola función, para transcribir."
source: "6f9fbe41e6f6"
anchors: ["quick-start","with-context-hints","with-timestamps","real-examples","meeting-minutes","voice-notes-processing","use-as-agent-tool","parameters","supported-formats","models","what-you-get","comparison-with-agent","error-handling","next-steps","learn-about-llmdo","explore-agents","see-tools"]
---

## Inicio rápido

```python
from connectonion import transcribe

# Simple transcription (uses OpenOnion managed keys)
text = transcribe("meeting.mp3")
print(text)

# With your own Gemini API key
text = transcribe("meeting.mp3", model="gemini-3.7-flash")
```

```text
>>> text = transcribe("meeting.mp3")
>>> print(text)
All right, so here we are in front of the elephants...
```

¡Eso es todo! Una función para pasar de audio a texto.

## Con pistas de contexto

Mejora la precisión con términos específicos de un ámbito:

```python
# Technical meeting with specific names
text = transcribe(
    "standup.mp3",
    prompt="Technical AI discussion. Names: Aaron, Lisa. Terms: ConnectOnion, OpenOnion"
)

# Medical transcription
text = transcribe(
    "consultation.mp3",
    prompt="Medical consultation. Terms: hypertension, metformin, CBC"
)
```

```text
>>> text = transcribe("standup.mp3", prompt="Technical AI discussion...")
>>> print(text)
Aaron mentioned that ConnectOnion's new feature is ready for review...
```

## Con marcas de tiempo

```python
text = transcribe("podcast.mp3", timestamps=True)
print(text)
```

```text
>>> text = transcribe("podcast.mp3", timestamps=True)
>>> print(text)
[00:00] Welcome to the show...
[00:15] Today we're discussing AI agents...
[01:30] Let's dive into the first topic...
```

## Ejemplos reales

### Actas de reuniones

```python
def get_meeting_minutes(audio_path: str) -> str:
    """Transcribe and summarize a meeting."""
    from connectonion import transcribe, llm_do

    # Step 1: Transcribe
    transcript = transcribe(audio_path, prompt="Business meeting")

    # Step 2: Summarize
    summary = llm_do(
        transcript,
        system_prompt="Extract action items and key decisions as bullet points."
    )
    return summary
```

```text
>>> summary = get_meeting_minutes("standup.mp3")
>>> print(summary)
**Action Items:**
- Aaron to review PR #123
- Lisa to update documentation

**Key Decisions:**
- Launch date set for Friday
```

### Procesar notas de voz

```python
from pathlib import Path

def process_voice_notes(folder: str) -> list[str]:
    """Transcribe all voice notes in a folder."""
    from connectonion import transcribe

    results = []
    for audio in Path(folder).glob("*.mp3"):
        text = transcribe(str(audio))
        results.append(f"# {audio.stem}\n{text}")
    return results
```

```text
>>> notes = process_voice_notes("voice_notes/")
>>> print(notes[0])
# idea_2024_01
Remember to add the new transcribe feature to the docs...
```

### Usarla como herramienta de un agente

```python
from connectonion import Agent, transcribe

def transcribe_audio(file_path: str) -> str:
    """Transcribe an audio file to text."""
    return transcribe(file_path)

agent = Agent("assistant", tools=[transcribe_audio])
result = agent.input("Transcribe the file meeting.mp3 and summarize it")
```

```text
>>> result = agent.input("Transcribe meeting.mp3 and summarize it")
>>> print(result)
I've transcribed the meeting. Here's a summary:
The team discussed the Q4 roadmap and agreed to...
```

## Parámetros

| Parámetro | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `audio` | str | obligatorio | Ruta del archivo de audio |
| `prompt` | str | None | Pistas de contexto para mejorar la precisión |
| `model` | str | "co/gemini-3.7-flash" | Modelo que se usa |
| `timestamps` | bool | False | Incluye marcas de tiempo en la salida |

## Formatos admitidos

- WAV
- MP3
- AIFF
- AAC
- OGG
- FLAC
- M4A
- WebM

**Coste en tokens:** 32 tokens por segundo de audio (1 minuto = 1920 tokens)

## Modelos

```python
# OpenOnion managed keys (default - no API key needed)
transcribe("audio.mp3", model="co/gemini-3.7-flash")

# Your own Gemini API key (set GEMINI_API_KEY)
transcribe("audio.mp3", model="gemini-3.7-flash")
```

```text
>>> transcribe("audio.mp3", model="co/gemini-3.7-flash")
'This is the transcribed text from your audio file...'

>>> transcribe("audio.mp3", model="gemini-3.7-flash")
'This is the transcribed text using your own API key...'
```

## Qué obtienes

- API sencilla: una función para todo lo que necesites transcribir
- Pistas de contexto: más precisión con términos del ámbito
- Varios formatos: WAV, MP3, FLAC y más
- Marcas de tiempo: opcionales en la salida
- Claves gestionadas: funciona de serie con los modelos co/

## Comparación con Agent

| Característica | transcribe() | Agent() |
| --- | --- | --- |
| Propósito | De audio a texto | Flujos de trabajo de varios pasos |
| Entrada | Archivos de audio | Prompts de texto |
| Salida | Texto sin formato | Respuestas del agente |
| Ideal para | Transcripción | Tareas complejas |

```python
# Use transcribe() for audio-to-text
text = transcribe("meeting.mp3")

# Use Agent for complex workflows with multiple tools
agent = Agent("assistant", tools=[search, calculate])
result = agent.input("Research and analyze...")
```

```text
>>> text = transcribe("meeting.mp3")
>>> print(text[:50])
'All right, so here we are in front of the elepha...'

>>> result = agent.input("Research and analyze...")
>>> print(result)
I'll help you research and analyze...
```

## Gestión de errores

```python
from connectonion import transcribe

try:
    text = transcribe("nonexistent.mp3")
except FileNotFoundError:
    print("Audio file not found")
except ValueError as e:
    print(f"API error: {e}")
```

```text
>>> try:
...     text = transcribe("nonexistent.mp3")
... except FileNotFoundError:
...     print("Audio file not found")
Audio file not found
```

## Siguientes pasos

### Conoce llm_do()

Para llamadas únicas a un LLM

### Explora los agentes

Para flujos de trabajo de varios pasos

### Consulta las herramientas

Para ampliar los agentes
