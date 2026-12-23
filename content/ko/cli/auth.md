---
title: "co auth | ConnectOnion"
description: "관리형 모델을 쓰려면 한 번만 설정하면 됩니다. 제공업체 키가 필요 없습니다. 에이전트를 OpenOnion에 인증하고, 여러 제공업체의 모델을 co/ 접두사로 쓸 수 있게 합니다."
heading: "co auth"
lead: "관리형 모델을 쓰려면 한 번만 설정하면 됩니다. 제공업체 키가 필요 없습니다. 에이전트를 OpenOnion에 인증하고, 여러 제공업체의 모델을 co/ 접두사로 쓸 수 있게 합니다."
source: "eff877e8b52b"
anchors: ["quick-start","what-co-auth-does","behind-the-scenes","what-co-auth-google-does","use-managed-models-co-prefix","openai","anthropic","google","troubleshooting","missing-token","network-issue","global-vs-project"]
---

**빠른 시작:** `co auth`를 한 번 실행하면 `co/gpt-5`, `co/claude-sonnet-4-5`, `co/gemini-3.7-flash`를 바로 쓸 수 있습니다. 관리할 API 키가 없습니다.

## 빠른 시작

명령 두 개로 설정이 모두 끝납니다.

```bash
# Authenticate with OpenOnion (required first)
co auth

# Optional: Connect your Google account for Gmail & Calendar
co auth google
```

`co/` 모델을 쓰려면 먼저 `co auth`가 필요합니다. `co auth google`은 선택 사항이며 Gmail·Calendar 도구를 쓸 때만 필요합니다.

## `co auth`가 하는 일

```bash
co auth
```

```text
Authenticating with OpenOnion...
✓ Token saved to ~/.co/keys.env
✓ AGENT_EMAIL set
✓ IS_EMAIL_ACTIVE=true

You can now use co/ prefixed models.
```

### 내부 동작

- 1.에이전트를 인증하고 보안 토큰을 저장합니다
- 2.토큰은 `~/.co/keys.env`에 `OPENONION_API_KEY`로 저장됩니다
- 3.프로젝트에 `.env`가 있으면 그것도 업데이트합니다
- 4.`~/.co/keys.env`에 `AGENT_EMAIL`과 `IS_EMAIL_ACTIVE=true`가 추가됩니다

실행한 뒤 `~/.co/keys.env`는 이런 모습입니다.

```
OPENONION_API_KEY=oo_live_abcd1234...
AGENT_EMAIL=0x7a9f3b2c@mail.openonion.ai
IS_EMAIL_ACTIVE=true
```

## `co auth google`이 하는 일

에이전트가 Gmail로 메일을 보내고 Calendar를 읽을 수 있도록 Google 계정을 연결합니다.

```bash
co auth google
```

- 1.8.3 후보 버전은 **Gmail, Drive, Calendar, YouTube** 권한을 요청합니다. 동의 범위를 줄이려면 --scopes를 쓰세요
- OAuth 승인을 위해 브라우저를 엽니다
- 자격 증명은 로컬의 `~/.co/keys.env`와 이미 있는 프로젝트 .env에만 저장합니다
- 다시 실행하면 다른 Google 계정으로 바뀝니다
- 자세한 내용은 [Google 연동](/google-integration)을 참고하세요

## 관리형 모델 쓰기(`co/` 접두사)

인증하고 나면 어떤 `co/` 모델이든 쓸 수 있습니다. 제공업체의 API 키는 필요 없습니다.

```python
from connectonion import llm_do

response = llm_do("Hello", model="co/gpt-4o")
```

여러 제공업체에서 동작합니다.

### OpenAI

- co/gpt-5
- co/gpt-5-mini
- co/o4-mini

### Anthropic

- co/claude-opus-4-5
- co/claude-sonnet-4-5
- co/claude-haiku-4-5

### Google

- co/gemini-3.7-flash(기본값)
- co/gemini-3-pro-preview

## 문제 해결

### 토큰이 없나요?

`co auth`를 다시 실행하세요. `~/.co/keys.env`의 `OPENONION_API_KEY`가 새로 고쳐집니다.

### 네트워크 문제인가요?

다시 시도하거나 연결을 확인하세요. `co auth`는 `oo.openonion.ai`에 접속할 수 있어야 합니다.

### 전역과 프로젝트

`co auth`는 로컬 `.co` 디렉터리에 키가 있으면 그것을 먼저 쓰고, 없으면 `~/.co`를 씁니다.
