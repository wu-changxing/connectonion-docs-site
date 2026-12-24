---
title: "auto_compact 플러그인: 컨텍스트 자동 압축 | ConnectOnion"
description: "대화가 너무 길어지면 컨텍스트를 자동으로 압축해, 에이전트를 멈추지 않고 토큰 초과를 막습니다."
heading: "auto_compact"
lead: "대화가 너무 길어지면 컨텍스트를 자동으로 압축해, 에이전트를 멈추지 않고 토큰 초과를 막습니다."
source: "9ee14e716701"
anchors: ["quick-start","how-it-works","when-to-use","events-used"]
---

컨텍스트가 90%에 이르면 오래된 메시지를 요약본으로 바꿉니다. 에이전트는 토큰 한도에 걸리지 않고 계속 일합니다.

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_plugins import auto_compact

agent = Agent("researcher", plugins=[auto_compact], model="co/gemini-3.7-flash")

# Works even on sessions that would normally hit token limits
agent.input("Analyze all 50 files in src/ and write a report")
```

## 동작 방식

- **LLM을 호출할 때마다 확인**: 응답이 올 때마다 `context_percent`를 확인합니다. 메시지가 8개 이상일 때만 작동합니다.
- **오래된 메시지 요약**: `co/gemini-3.7-flash`를 호출해 이전 턴의 간결한 요약을 만듭니다(최대 800단어).
- **요약으로 교체**: 시스템 프롬프트 + 요약 메시지 + 최근 메시지 5개를 남기고 나머지는 버립니다. 세션은 평소처럼 계속됩니다.

| 기준값 | 최소 메시지 수 | 남기는 메시지 | 요약 모델 |
| --- | --- | --- | --- |
| 90% | 8 | 시스템 + 요약 + 최근 5개 | co/gemini-3.7-flash |

## 언제 쓰면 좋을까요?

- **긴 파일 분석**: 큰 파일을 많이 읽는 에이전트는 컨텍스트가 금방 찹니다
- **일괄 작업**: 루프에서 항목 수십 개를 처리할 때
- **co ai 세션**: `co ai`에는 이미 기본으로 포함되어 있습니다
- **리서치 에이전트**: 콘텐츠를 오래 탐색하고 요약하는 세션

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `after_llm` | check_and_compact | 사용량을 확인하고 90% 이상이면 압축 |
