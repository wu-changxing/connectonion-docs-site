---
title: "ConnectOnion에서 OpenRouter 모델 쓰는 방법 | ConnectOnion"
description: "오픈라우터(OpenRouter)는 앱 CLI가 아니라 모델 제공자입니다. OPENROUTER_API_KEY를 설정하고 model=\"openrouter/openai/gpt-4o-mini\"를 넘기세요. 선택 사항인 referer와 title 헤더도 문서에 나와 있습니다."
heading: "ConnectOnion에서 OpenRouter 모델을 쓰는 방법"
lead: "OpenRouter는 앱 CLI가 아니라 모델 제공자입니다. OPENROUTER_API_KEY를 설정하고 model=\"openrouter/openai/gpt-4o-mini\"를 넘기세요. 선택 사항인 referer와 title 헤더도 문서에 나와 있습니다."
source: "47bb90de356d"
anchors: ["install-the-package","set-the-openrouter-key","prefix-the-model-with-openrouter","keep-app-access-separate","faq","is-there-a-co-openrouter-command","what-does-the-openrouter-prefix-look-like","are-the-referer-and-title-required","does-this-connect-openrouter-to-an-app","related"]
---

OpenRouter는 모델 제공자입니다. ConnectOnion에는 `co openrouter`라는 앱 명령이 없습니다. 모델 문서에 따르면 `OPENROUTER_API_KEY`를 설정하고 모델 이름 앞에 `openrouter/`를 붙이면 됩니다. 예를 들면 `Agent("assistant", model="openrouter/openai/gpt-4o-mini")`입니다. 출처 표시를 위해 선택 헤더 `OPENROUTER_HTTP_REFERER`와 `OPENROUTER_X_TITLE`을 권장합니다. 이 페이지는 에이전트가 어떤 모델을 호출하는지를 다룹니다. 앱 연동이 아닙니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 패키지 설치하기

모델은 Python에서 고르세요. `co gmail`이나 다른 앱 명령 안에 별도의 OpenRouter 로그인은 없습니다.

```bash
pip install connectonion
```

## 2. OpenRouter 키 설정하기

문서에는 출처 표시용 선택 변수 두 개도 나와 있습니다.

```bash
export OPENROUTER_API_KEY="sk-or-..."
export OPENROUTER_HTTP_REFERER="https://your-app.example"
export OPENROUTER_X_TITLE="Your App Name"
```

## 3. 모델 앞에 openrouter/ 붙이기

문서에 나온 예시는 `openrouter/openai/gpt-4o-mini`입니다. 문서는 OpenRouter를 OpenAI 호환 제공자로 다룹니다. OpenRouter가 직접 나열하는 모델 ID를 쓰세요. 이 페이지는 다른 ID를 지어내지 않습니다.

```python
from connectonion import Agent

agent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")
print(agent.input("Hello!"))
```

## 4. 앱 접근은 따로 관리하기

모델 접두사를 붙인다고 Gmail, Drive, WeChat에 로그인되지는 않습니다. 이 앱들은 계속 `co` 명령으로 씁니다. [모델 레퍼런스](/models)를 참고하세요.

## 자주 묻는 질문

### co openrouter 명령어가 있나요?

아니요. OpenRouter는 `model="openrouter/..."`와 `OPENROUTER_API_KEY`로 선택합니다.

### openrouter/ 접두사는 어떤 형태인가요?

모델 문서는 `openrouter/openai/gpt-4o-mini`를 씁니다. 접두사 다음에 OpenRouter가 요구하는 제공자와 모델 ID가 옵니다.

### referer와 title이 꼭 필요한가요?

문서에 따르면 선택 사항이며, 출처 표시를 위해 권장합니다.

### 이렇게 하면 OpenRouter가 앱에 연결되나요?

아니요. 에이전트가 쓸 모델 제공자만 고릅니다.

## 관련 문서

- [모델](/models)
- [Mistral 모델 쓰기](/guides/mistral-models)
- [빠른 시작](/quickstart)
- [中文版：用 OpenRouter 模型](/zh/guides/openrouter-models)

2026-12-23 업데이트. openrouter/ 접두사, OPENROUTER_API_KEY, 출처 표시용 선택 변수는 이 사이트의 public/concepts/models.md와 openonion/connectonion의 docs/concepts/models.md를 기준으로 확인했습니다. 이 페이지를 위해 OpenRouter를 호출하지는 않았습니다.
