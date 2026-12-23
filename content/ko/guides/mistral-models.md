---
title: "ConnectOnion에서 Mistral 모델 쓰는 방법 | ConnectOnion"
description: "미스트랄(Mistral)은 앱 CLI가 아니라 모델 제공자입니다. MISTRAL_API_KEY를 설정하고 Agent에 model=\"mistral/mistral-large-latest\"를 넘기세요. Mistral에는 관리형 co/ 키를 쓸 수 없습니다."
heading: "ConnectOnion에서 Mistral 모델을 쓰는 방법"
lead: "Mistral은 앱 CLI가 아니라 모델 제공자입니다. MISTRAL_API_KEY를 설정하고 Agent에 model=\"mistral/mistral-large-latest\"를 넘기세요. Mistral에는 관리형 co/ 키를 쓸 수 없습니다."
source: "4bc339c13d39"
anchors: ["install-the-package","set-your-mistral-key","name-the-model-with-the-mistral-prefix","keep-app-access-separate","faq","is-there-a-co-mistral-command","can-i-use-a-managed-co-mistral-model","does-this-connect-mistral-to-wechat-or-gmail","where-is-the-full-model-list","related"]
---

Mistral은 모델 제공자입니다. ConnectOnion에는 `co mistral`이라는 앱 명령이 없습니다. 모델 문서에 따르면 내 `MISTRAL_API_KEY`를 설정하고 `mistral/` 접두사를 붙인 모델 이름을 넘기면 됩니다. 예를 들면 `Agent("assistant", model="mistral/mistral-large-latest")`입니다. 같은 문서에 따르면 `co/` 접두사를 쓰는 관리형 키는 Mistral에 쓸 수 없습니다. 이 페이지는 에이전트가 어떤 모델을 호출하는지를 다룹니다. WeChat, Drive, Gmail 연동이 아닙니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 패키지 설치하기

모델은 Python에서 `Agent`나 `model=`을 받는 다른 호출에 지정합니다.

```bash
pip install connectonion
```

## 2. Mistral 키 설정하기

모델 문서에는 `MISTRAL_API_KEY`가 나옵니다. 내 Mistral 계정의 키를 쓰세요. 키를 커밋하지 마세요.

```bash
export MISTRAL_API_KEY="..."
```

## 3. mistral/ 접두사를 붙여 모델 지정하기

문서에 나온 이름은 `mistral/mistral-large-latest`, `mistral/mistral-small-latest`, `mistral/mistral-medium-latest`입니다. 문서는 Mistral을 OpenAI 호환 제공자로 다룹니다.

```python
from connectonion import Agent

agent = Agent("assistant", model="mistral/mistral-large-latest")
print(agent.input("Hello!"))
```

## 4. 앱 접근은 따로 관리하기

Gmail이나 Drive를 읽는 일은 여전히 `co gmail`이나 `co gdrive` 같은 `co` 명령이 합니다. 모델을 바꿔도 그 앱들이 연결되지는 않습니다. [모델 레퍼런스](/models)를 참고하세요.

## 자주 묻는 질문

### co mistral 명령어가 있나요?

아니요. Mistral은 `model="mistral/..."`과 `MISTRAL_API_KEY`로 선택합니다.

### 관리형 co/ Mistral 모델을 쓸 수 있나요?

모델 문서에 따르면 Mistral에는 아직 관리형 키를 쓸 수 없습니다. 내 키를 쓰세요.

### 이렇게 하면 Mistral이 WeChat이나 Gmail에 연결되나요?

아니요. 그것들은 앱 명령입니다. 모델은 어느 제공자가 에이전트에게 응답할지만 정합니다.

### 전체 모델 목록은 어디에 있나요?

[모델 페이지](/models)와 프레임워크의 모델 문서에 있습니다.

## 관련 문서

- [모델](/models)
- [OpenRouter 모델 쓰기](/guides/openrouter-models)
- [빠른 시작](/quickstart)
- [中文版：用 Mistral 模型](/zh/guides/mistral-models)

2026-12-23 업데이트. 모델 이름과 MISTRAL_API_KEY가 필요하다는 점은 이 사이트의 public/concepts/models.md와 openonion/connectonion의 docs/concepts/models.md를 기준으로 확인했습니다. 이 페이지를 위해 Mistral API를 호출하지는 않았습니다.
