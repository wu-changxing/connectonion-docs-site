---
title: "watch_events 플러그인: 실행 중 이벤트 받기 | ConnectOnion"
description: "복사해서 쓰는 Agent 플러그인으로, 에이전트가 실행되는 동안 모델이 다음 결정을 내리기 전에 가져온 외부 이벤트를 넣어 주세요."
heading: "watch_events"
lead: "실행 중인 에이전트에 다음 반복 경계에서 새 이벤트 데이터를 전달합니다."
source: "dade09360b42"
anchors: ["use-it-in-an-agent","lifecycle"]
---

## 에이전트에서 사용하기

```python
from connectonion import Agent
from connectonion.useful_plugins import watch_events

# claim_events() atomically returns [{"id": "stable-id", "content": "What changed"}]
agent = Agent("worker", plugins=[watch_events(claim_events)])
```

`co copy watch_events`로 구현 코드를 복사하면, 실행 중에 들어온 관찰 내용을 에이전트가 받아 형식을 갖추는 방식을 직접 고칠 수 있습니다.

## 라이프사이클

플러그인은 `before_iteration`에서 이벤트를 확인합니다. 마지막 모델 호출 도중에 이벤트가 도착하면 `after_iteration`이 반복을 한 번 더 요청합니다. `Agent.input()`이 실행 중일 때만 동작합니다.

소스를 관찰하고 쉬고 있는 에이전트를 깨우는 일은 세션이 소유한 러너가 맡아야 합니다. 이 런타임은 [이슈 #1788](https://github.com/openonion/connectonion/issues/1788)에서 추적하고 있습니다. 이 플러그인은 턴이 진행 중일 때의 이벤트만 처리합니다.
