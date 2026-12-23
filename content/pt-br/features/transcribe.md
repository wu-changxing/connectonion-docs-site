---
title: "Transcrição de áudio em texto com Python | ConnectOnion"
description: "Converta arquivos de áudio em texto com os recursos multimodais do Gemini. Uma interface simples, de uma só função, para transcrição."
heading: "Transcrição de áudio"
lead: "Converta arquivos de áudio em texto com os recursos multimodais do Gemini. Uma interface simples, de uma só função, para transcrição."
source: "6f9fbe41e6f6"
anchors: ["quick-start","with-context-hints","with-timestamps","real-examples","meeting-minutes","voice-notes-processing","use-as-agent-tool","parameters","supported-formats","models","what-you-get","comparison-with-agent","error-handling","next-steps","learn-about-llmdo","explore-agents","see-tools"]
---

## Início rápido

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

É só isso! Uma função para passar áudio para texto.

## Com dicas de contexto

Melhore a precisão em termos específicos de uma área:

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

## Com marcações de tempo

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

## Exemplos reais

### Ata de reunião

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

### Processamento de notas de voz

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

### Uso como ferramenta do agente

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

## Parâmetros

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `audio` | str | obrigatório | Caminho do arquivo de áudio |
| `prompt` | str | None | Dicas de contexto para mais precisão |
| `model` | str | "co/gemini-3.7-flash" | Modelo a usar |
| `timestamps` | bool | False | Inclui marcações de tempo na saída |

## Formatos aceitos

- WAV
- MP3
- AIFF
- AAC
- OGG
- FLAC
- M4A
- WebM

**Custo em tokens:** 32 tokens por segundo de áudio (1 minuto = 1.920 tokens)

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

## O que você recebe

- API simples: uma função para toda necessidade de transcrição
- Dicas de contexto: mais precisão com termos da área
- Vários formatos: WAV, MP3, FLAC e mais
- Marcações de tempo: opcionais na saída
- Chaves gerenciadas: funciona de imediato com os modelos co/

## Comparação com o Agent

| Recurso | transcribe() | Agent() |
| --- | --- | --- |
| Finalidade | Áudio para texto | Fluxos de várias etapas |
| Entrada | Arquivos de áudio | Prompts de texto |
| Saída | Texto simples | Respostas do agente |
| Melhor para | Transcrição | Tarefas complexas |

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

## Tratamento de erros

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

## Próximos passos

### Conheça llm_do()

Para chamadas avulsas de LLM

### Explore os agentes

Para fluxos de várias etapas

### Veja as ferramentas

Para ampliar os agentes
