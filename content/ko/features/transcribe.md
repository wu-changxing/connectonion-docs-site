---
title: "Python 음성 텍스트 변환(오디오 받아쓰기) | ConnectOnion"
description: "Gemini의 멀티모달 기능으로 오디오 파일을 텍스트로 변환하세요. 함수 하나로 끝나는 간단한 받아쓰기 인터페이스입니다."
heading: "오디오 받아쓰기"
lead: "Gemini의 멀티모달 기능으로 오디오 파일을 텍스트로 변환하세요. 함수 하나로 끝나는 간단한 받아쓰기 인터페이스입니다."
source: "6f9fbe41e6f6"
anchors: ["quick-start","with-context-hints","with-timestamps","real-examples","meeting-minutes","voice-notes-processing","use-as-agent-tool","parameters","supported-formats","models","what-you-get","comparison-with-agent","error-handling","next-steps","learn-about-llmdo","explore-agents","see-tools"]
---

## 빠른 시작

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

이게 전부입니다! 함수 하나로 오디오를 텍스트로 바꿉니다.

## 컨텍스트 힌트 사용하기

전문 용어의 정확도를 높일 수 있습니다.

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

## 타임스탬프 넣기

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

## 실제 예제

### 회의록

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

### 음성 메모 처리하기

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

### 에이전트 도구로 쓰기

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

## 매개변수

| 매개변수 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `audio` | str | 필수 | 오디오 파일 경로 |
| `prompt` | str | None | 정확도를 높이는 컨텍스트 힌트 |
| `model` | str | "co/gemini-3.7-flash" | 사용할 모델 |
| `timestamps` | bool | False | 출력에 타임스탬프 포함 |

## 지원 형식

- WAV
- MP3
- AIFF
- AAC
- OGG
- FLAC
- M4A
- WebM

**토큰 비용:** 오디오 1초당 32토큰(1분 = 1,920토큰)

## 모델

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

## 제공되는 것

- 간단한 API - 모든 받아쓰기를 함수 하나로
- 컨텍스트 힌트 - 전문 용어로 정확도 향상
- 다양한 형식 - WAV, MP3, FLAC 등
- 타임스탬프 - 출력에 시간 표시를 선택적으로 추가
- 관리형 키 - co/ 모델로 바로 동작

## Agent와 비교

| 기능 | transcribe() | Agent() |
| --- | --- | --- |
| 목적 | 오디오를 텍스트로 | 여러 단계로 된 워크플로 |
| 입력 | 오디오 파일 | 텍스트 프롬프트 |
| 출력 | 일반 텍스트 | 에이전트 응답 |
| 적합한 용도 | 받아쓰기 | 복잡한 작업 |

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

## 오류 처리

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

## 다음 단계

### llm_do() 알아보기

LLM을 한 번만 호출할 때

### 에이전트 살펴보기

여러 단계로 된 워크플로가 필요할 때

### 도구 보기

에이전트를 확장할 때
