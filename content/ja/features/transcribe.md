---
title: "Python で音声の文字起こし（Gemini） | ConnectOnion"
description: "Gemini のマルチモーダル機能を使って、音声ファイルをテキストに変換します。文字起こしは関数 1 つで済むシンプルなインターフェースです。"
heading: "音声の文字起こし"
lead: "Gemini のマルチモーダル機能を使って、音声ファイルをテキストに変換します。文字起こしは関数 1 つで済むシンプルなインターフェースです。"
source: "6f9fbe41e6f6"
anchors: ["quick-start","with-context-hints","with-timestamps","real-examples","meeting-minutes","voice-notes-processing","use-as-agent-tool","parameters","supported-formats","models","what-you-get","comparison-with-agent","error-handling","next-steps","learn-about-llmdo","explore-agents","see-tools"]
---

## クイックスタート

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

これだけです。関数 1 つで音声がテキストになります。

## 文脈のヒントを付ける

専門用語の精度を上げられます。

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

## タイムスタンプを付ける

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

## 実際の例

### 議事録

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

### ボイスメモの処理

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

### エージェントのツールとして使う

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

## パラメーター

| パラメーター | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `audio` | str | 必須 | 音声ファイルのパス |
| `prompt` | str | None | 精度を上げるための文脈のヒント |
| `model` | str | "co/gemini-3.7-flash" | 使うモデル |
| `timestamps` | bool | False | 出力にタイムスタンプを含める |

## 対応する形式

- WAV
- MP3
- AIFF
- AAC
- OGG
- FLAC
- M4A
- WebM

**トークンの消費量：** 音声 1 秒あたり 32 トークン（1 分 = 1,920 トークン）

## モデル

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

## 特長

- シンプルな API：文字起こしに必要なのは関数 1 つだけ
- 文脈のヒント：専門用語を伝えて精度を上げられる
- 複数の形式：WAV、MP3、FLAC など
- タイムスタンプ：必要に応じて出力に時刻を付けられる
- マネージドキー：co/ モデルならすぐに使える

## Agent との比較

| 項目 | transcribe() | Agent() |
| --- | --- | --- |
| 目的 | 音声をテキストに変換 | 手順の多いワークフロー |
| 入力 | 音声ファイル | テキストのプロンプト |
| 出力 | プレーンテキスト | エージェントの応答 |
| 向いている用途 | 文字起こし | 複雑なタスク |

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

## エラー処理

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

## 次のステップ

### llm_do() について学ぶ

LLM を 1 回だけ呼び出すとき

### エージェントを試す

手順の多いワークフローに

### ツールを見る

エージェントを拡張するとき
