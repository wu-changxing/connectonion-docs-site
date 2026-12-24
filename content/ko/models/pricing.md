---
title: "LLM API 요금표: 관리형 키 요금 | ConnectOnion"
description: "공식 API와 같은 요금입니다. 추가 수수료도 숨은 비용도 없으며 쓴 만큼만 냅니다. ConnectOnion에서 관리형 키 요금이 어떻게 적용되는지 Python 예제와 설정 안내로 알아보세요."
heading: "관리형 키 요금"
lead: "공식 API와 같은 요금입니다. 추가 수수료도 숨은 비용도 없으며 쓴 만큼만 냅니다."
source: "48f5c274af8e"
anchors: ["how-managed-keys-work","add-credits-to-your-account","openai-models","google-gemini-models","anthropic-claude-models","faq","is-there-a-markup-over-official-api-pricing","do-credits-expire","how-do-i-check-my-balance","can-i-switch-between-managed-keys-and-my-own-keys","get-started"]
---

## 관리형 키의 동작 방식

- **1.**: 계정에 크레딧을 추가하세요. [여기서 크레딧을 구매](https://o.openonion.ai/purchase)하거나 `co purchase`를 실행하면 됩니다
- **2.**: `co/` 접두사를 붙여 아무 모델이나 쓰세요: `model="co/gpt-5"`
- **3.**: 크레딧은 공식 API 요율에 따라 토큰 단위로 차감됩니다. 만료되지 않습니다.

### 계정에 크레딧 추가하기

무료 등급이 있습니다. GitHub 저장소에 스타를 누르면 $0.90의 무료 크레딧을 드립니다

## OpenAI 모델

| 모델 | 입력 / 100만 토큰 | 출력 / 100만 토큰 | 적합한 용도 |
| --- | --- | --- | --- |
| `gpt-5` | $1.25 | $10.00 | 코딩, 에이전트 작업 |
| `gpt-5-mini` | $0.25 | $2.00 | 빠르고 경제적 |
| `gpt-5-nano` | $0.05 | $0.40 | 가장 저렴한 OpenAI 모델 |
| `gpt-4o` | $2.50 | $10.00 | 이전 세대 플래그십 |
| `gpt-4o-mini` | $0.15 | $0.60 | 가장 경제적 |
| `o4-mini` | $1.10 | $4.40 | 추론 |

## Google Gemini 모델

| 모델 | 입력 / 100만 토큰 | 출력 / 100만 토큰 | 적합한 용도 |
| --- | --- | --- | --- |
| `gemini-3.7-flash` 기본값 | $0.75 | $3.75 | 기본 모델. 2026-12-31까지 출시 기념 요금, 이후 $1.50 / $7.50 |
| `gemini-3.6-flash` | $1.50 | $7.50 | 이전 기본 모델, 빠른 Gemini(캐시 적용 시 $0.15) |
| `gemini-3.5-flash` | $1.50 | $9.00 | 이전 고속 Gemini |
| `gemini-3-pro-preview` | $2.00 | $12.00 | 최고 수준의 추론 |
| `gemini-2.5-pro` | $1.25 | $10.00 | 강력한 멀티모달, 2M 컨텍스트 |
| `gemini-2.5-flash` | $0.15 | $0.60 | 최고의 가격 대비 성능 |
| `gemini-2.0-flash` | $0.10 | $0.40 | 이전 세대 주력 모델 |

## Anthropic Claude 모델

| 모델 | 입력 / 100만 토큰 | 출력 / 100만 토큰 | 적합한 용도 |
| --- | --- | --- | --- |
| `claude-opus-4-5` | $5.00 | $25.00 | 가장 뛰어난 성능 |
| `claude-sonnet-4-5` | $3.00 | $15.00 | 가장 균형 잡힌 모델 |
| `claude-haiku-4-5` | $1.00 | $5.00 | 가장 빠른 Claude |
| `claude-opus-4-1` | $15.00 | $75.00 | 특화된 추론 |
| `claude-sonnet-4` | $3.00 | $15.00 | 이전 세대 |

## FAQ

### 공식 API 요금에 추가 수수료가 붙나요?

추가 수수료는 없습니다. 위 가격은 제공업체의 정가입니다. 관리형 `co/` 모델에서 `agent.total_cost`는 백엔드가 정규화한 사용량과 실제 청구에 적용된 요금 스냅샷을 사용합니다. 알 수 없는 관리형 모델은 기본 요금으로 청구하지 않고 거부합니다. 제공업체를 직접 호출할 때 모델이 클라이언트 요금표에 없으면 로컬의 호환용 추정치를 그대로 씁니다.

### 크레딧은 만료되나요?

아니요. 크레딧은 만료되지 않습니다. 언제든 원할 때 쓰세요.

### 잔액은 어떻게 확인하나요?

터미널에서 `co status`를 실행하거나 [대시보드](https://o.openonion.ai/dashboard)를 방문하세요.

### 관리형 키와 내 키를 오가며 쓸 수 있나요?

네. 관리형 키를 쓰려면 `co/` 접두사를 붙이고, 본인의 API 키를 쓰려면 떼면 됩니다. 코드는 그대로 두고 모델 이름만 바꾸세요.

### 시작하기

- **무료 크레딧:** [저장소에 스타를 누르고](https://github.com/openonion/connectonion) $0.90의 무료 크레딧을 받으세요
- **크레딧 추가:** [크레딧 구매](https://o.openonion.ai/purchase)는 $0.99부터입니다
- **전체 모델:** 기능과 선택 가이드는 전체 [모델 카탈로그](/models)를 참고하세요
