---
title: "Python 音频转文字：transcribe() | ConnectOnion"
description: "利用 Gemini 的多模态能力把音频文件转成文字。转写只需要一个简单的函数。"
heading: "音频转写"
lead: "利用 Gemini 的多模态能力把音频文件转成文字。转写只需要一个简单的函数。"
source: "6f9fbe41e6f6"
anchors: ["quick-start","with-context-hints","with-timestamps","real-examples","meeting-minutes","voice-notes-processing","use-as-agent-tool","parameters","supported-formats","models","what-you-get","comparison-with-agent","error-handling","next-steps","learn-about-llmdo","explore-agents","see-tools"]
---

## 快速开始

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

就这样！一个函数搞定音频转文字。

## 加上上下文提示

提高专业术语的准确率：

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

## 带时间戳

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

## 实际示例

### 会议纪要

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

### 处理语音备忘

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

### 作为智能体的工具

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

## 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `audio` | str | 必填 | 音频文件的路径 |
| `prompt` | str | None | 上下文提示，提高准确率 |
| `model` | str | "co/gemini-3.7-flash" | 使用的模型 |
| `timestamps` | bool | False | 在输出里加上时间戳 |

## 支持的格式

- WAV
- MP3
- AIFF
- AAC
- OGG
- FLAC
- M4A
- WebM

**token 消耗**：每秒音频 32 个 token（1 分钟 = 1,920 个 token）

## 模型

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

## 你会得到

- 简单的 API：所有转写需求都用一个函数
- 上下文提示：用专业术语提高准确率
- 多种格式：WAV、MP3、FLAC 等
- 时间戳：可以在输出里加上时间标记
- 托管的 key：用 co/ 模型开箱即用

## 与 Agent 对比

| 特性 | transcribe() | Agent() |
| --- | --- | --- |
| 用途 | 音频转文字 | 多步流程 |
| 输入 | 音频文件 | 文本提示词 |
| 输出 | 纯文本 | 智能体的回复 |
| 最适合 | 转写 | 复杂任务 |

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

## 错误处理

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

## 接下来

### 了解 llm_do()

用于单次 LLM 调用

### 了解智能体

用于多步流程

### 查看工具

用于扩展智能体
