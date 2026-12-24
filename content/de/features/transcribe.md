---
title: "Audio transkribieren mit Python und Gemini | ConnectOnion"
description: "Wandle Audiodateien mit den multimodalen Fähigkeiten von Gemini in Text um. Für die Transkription reicht eine einzige Funktion."
heading: "Audio transkribieren"
lead: "Wandle Audiodateien mit den multimodalen Fähigkeiten von Gemini in Text um. Für die Transkription reicht eine einzige Funktion."
source: "6f9fbe41e6f6"
anchors: ["quick-start","with-context-hints","with-timestamps","real-examples","meeting-minutes","voice-notes-processing","use-as-agent-tool","parameters","supported-formats","models","what-you-get","comparison-with-agent","error-handling","next-steps","learn-about-llmdo","explore-agents","see-tools"]
---

## Schnellstart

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

Das war's! Eine Funktion macht aus Audio Text.

## Mit Hinweisen zum Kontext

So werden Fachbegriffe genauer erkannt:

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

## Mit Zeitstempeln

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

## Praktische Beispiele

### Besprechungsprotokoll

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

### Sprachnotizen verarbeiten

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

### Als Tool für einen Agenten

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

## Parameter

| Parameter | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `audio` | str | erforderlich | Pfad zur Audiodatei |
| `prompt` | str | None | Hinweise zum Kontext für mehr Genauigkeit |
| `model` | str | "co/gemini-3.7-flash" | Modell, das verwendet wird |
| `timestamps` | bool | False | Zeitstempel in die Ausgabe aufnehmen |

## Unterstützte Formate

- WAV
- MP3
- AIFF
- AAC
- OGG
- FLAC
- M4A
- WebM

**Token-Kosten:** 32 Tokens pro Sekunde Audio (1 Minute = 1.920 Tokens)

## Modelle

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

## Das bekommst du

- Einfache API: eine Funktion für alle Transkriptionen
- Hinweise zum Kontext: Fachbegriffe werden genauer erkannt
- Viele Formate: WAV, MP3, FLAC und mehr
- Zeitstempel: auf Wunsch Zeitmarken in der Ausgabe
- Verwaltete Schlüssel: funktioniert mit co/-Modellen sofort

## Vergleich mit Agent

| Merkmal | transcribe() | Agent() |
| --- | --- | --- |
| Zweck | Audio zu Text | Abläufe mit mehreren Schritten |
| Eingabe | Audiodateien | Text-Prompts |
| Ausgabe | Reiner Text | Antworten des Agenten |
| Ideal für | Transkription | Komplexe Aufgaben |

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

## Fehler behandeln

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

## Nächste Schritte

### Mehr über llm_do()

Für einzelne LLM-Aufrufe

### Agenten kennenlernen

Für Abläufe mit mehreren Schritten

### Tools ansehen

Um Agenten zu erweitern
