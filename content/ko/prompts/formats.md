---
title: "프롬프트 파일 형식 | ConnectOnion"
description: "어떤 텍스트 파일 형식이든 쓰세요. ConnectOnion은 내용을 읽기만 합니다. ConnectOnion에서 프롬프트 파일 형식을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "프롬프트 파일 형식"
source: "63fcd6c96202"
anchors: ["why-this-matters","format-details"]
---

어떤 텍스트 파일 형식이든 쓰세요. ConnectOnion은 내용을 읽기만 합니다.

핵심

ConnectOnion은 형식을 해석하지 않습니다. 텍스트를 읽어 LLM에 그대로 넘길 뿐입니다. 팀이 선호하는 형식을 자유롭게 쓰세요.

지원 형식

```python
# All of these work - ConnectOnion just reads the text content:

agent = Agent("bot", system_prompt="""You are helpful...""")     # Direct string
agent = Agent("bot", system_prompt="prompts/assistant.md")       # Markdown
agent = Agent("bot", system_prompt="prompts/assistant.txt")      # Plain text
agent = Agent("bot", system_prompt="prompts/assistant.yaml")     # YAML
agent = Agent("bot", system_prompt="prompts/assistant.json")     # JSON
agent = Agent("bot", system_prompt="prompts/assistant")          # No extension
```

## 왜 중요한가요?

- ✓**종속 없음**: 팀이 이미 선호하는 형식을 그대로 쓰세요
- ✓**미래에도 문제없음**: 새로운 형식도 코드를 바꾸지 않고 자동으로 동작합니다
- ✓**간단함**: 복잡한 파싱, 스키마, 변환기가 필요 없습니다

## 형식별 설명

- .md 마크다운: 가장 읽기 쉽고 제목과 목록을 지원합니다
- .txt 일반 텍스트: 간단하고 어디서나 통합니다
- .yaml YAML: 프롬프트 텍스트와 함께 구조화된 메타데이터를 두기 좋습니다
- .json JSON: 기계가 읽을 수 있고 프로그램으로 생성하기 쉽습니다
- (없음) 확장자 없음: 어떤 텍스트 파일이든 됩니다
