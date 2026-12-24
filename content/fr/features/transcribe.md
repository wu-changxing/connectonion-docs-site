---
title: "Transcription audio en Python avec Gemini | ConnectOnion"
description: "Convertissez des fichiers audio en texte grâce aux capacités multimodales de Gemini. Une interface simple : une seule fonction pour transcrire."
heading: "Transcription audio"
lead: "Convertissez des fichiers audio en texte grâce aux capacités multimodales de Gemini. Une interface simple : une seule fonction pour transcrire."
source: "6f9fbe41e6f6"
anchors: ["quick-start","with-context-hints","with-timestamps","real-examples","meeting-minutes","voice-notes-processing","use-as-agent-tool","parameters","supported-formats","models","what-you-get","comparison-with-agent","error-handling","next-steps","learn-about-llmdo","explore-agents","see-tools"]
---

## Démarrage rapide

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

C’est tout ! Une seule fonction pour passer de l’audio au texte.

## Avec des indications de contexte

Améliorez la précision sur les termes propres à un domaine :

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

## Avec horodatage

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

## Exemples concrets

### Compte rendu de réunion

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

### Traitement de notes vocales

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

### Comme outil d’un agent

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

## Paramètres

| Paramètre | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `audio` | str | obligatoire | Chemin du fichier audio |
| `prompt` | str | None | Indications de contexte pour plus de précision |
| `model` | str | "co/gemini-3.7-flash" | Modèle à utiliser |
| `timestamps` | bool | False | Inclure l’horodatage dans le résultat |

## Formats pris en charge

- WAV
- MP3
- AIFF
- AAC
- OGG
- FLAC
- M4A
- WebM

**Coût en tokens :** 32 tokens par seconde d’audio (1 minute = 1 920 tokens)

## Modèles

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

## Ce que vous obtenez

- Une API simple : une seule fonction pour tous vos besoins de transcription
- Des indications de contexte : plus de précision avec les termes de votre domaine
- Plusieurs formats : WAV, MP3, FLAC et d’autres
- L’horodatage : des repères de temps facultatifs dans le résultat
- Des clés gérées : fonctionne d’emblée avec les modèles co/

## Comparaison avec Agent

| Fonctionnalité | transcribe() | Agent() |
| --- | --- | --- |
| But | De l’audio au texte | Workflows en plusieurs étapes |
| Entrée | Fichiers audio | Prompts texte |
| Sortie | Texte brut | Réponses de l’agent |
| Idéal pour | La transcription | Les tâches complexes |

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

## Gestion des erreurs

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

## Prochaines étapes

### Découvrir llm_do()

Pour les appels LLM uniques

### Explorer les agents

Pour les workflows en plusieurs étapes

### Voir les outils

Pour étendre les agents
