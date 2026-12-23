---
title: "Python AI 에이전트 예제 | ConnectOnion"
description: "바로 동작하는 브라우저 자동화 에이전트를 클론하거나, 입력 검증·도구 실행·오류 처리를 갖춘 계산기를 만들어 보세요."
heading: "예제"
source: "f4543e6379a9"
anchors: ["browser-agent","email-agent","co-ai","build-your-own-agent"]
---

ConnectOnion으로 만든 실제 에이전트입니다. 오픈소스이며 바로 클론할 수 있습니다.

## 브라우저 에이전트

`openonion/browser-agent`

[GitHub에서 보기](https://github.com/openonion/browser-agent)

완전 자율 브라우저 자동화 에이전트입니다. 자연어로 Chromium을 조작해 페이지 이동, 클릭, 데이터 수집, 스크린샷, 양식 작성을 합니다.

- Playwright
- 웹 스크래핑
- 스크린샷
- 자동화

```
from connectonion import Agent
from connectonion.useful_tools import BrowserAutomation

agent = Agent("browser", tools=[BrowserAutomation()])
agent.input("Go to github.com and screenshot the trending page")
```

## 이메일 에이전트

`openonion/email-agent`

[GitHub에서 보기](https://github.com/openonion/email-agent)

지능형 이메일 관리 에이전트입니다. Gmail이나 IMAP으로 이메일을 읽고, 답장하고, 분류하고, 초안을 작성하며 받은편지함을 완전히 자율적으로 처리합니다.

- Gmail
- IMAP
- 받은편지함
- 초안

```
from connectonion import Agent
from connectonion.useful_tools import GmailPlugin

agent = Agent("email", tools=[GmailPlugin()])
agent.input("Summarise my unread emails from today")
```

## co ai

`openonion/co_ai`

[GitHub에서 보기](https://github.com/openonion/co_ai)

ConnectOnion CLI에 포함된 AI 코딩 도우미입니다. 터미널에서 한 번에 코드를 생성하고, 대화형으로 디버깅하고, 웹 서버의 뼈대를 만듭니다.

- CLI
- 코드 생성
- 디버깅
- 대화형

```
# From your terminal
co ai "write a FastAPI server with auth"
co ai --interactive   # start a conversation
co ai --server        # spin up a dev server
```

### 나만의 에이전트 만들기

빠른 시작 가이드부터 따라 하거나 전체 API 레퍼런스를 살펴보세요.

[빠른 시작](/quickstart) [Agent API 레퍼런스](/agent)
