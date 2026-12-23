---
title: "Python 에이전트 로깅과 세션 기록 | ConnectOnion"
description: "Agent의 log와 quiet 옵션을 설정하고, .co/logs의 일반 텍스트 활동 로그와 .co/evals의 실행별 세션 기록을 살펴보세요."
heading: "로깅"
lead: "디버깅과 분석을 위해 활동을 자동으로 기록합니다."
source: "195fe8cace56"
anchors: ["quick-start","logging-modes","log-locations","plain-text-format-cologs","session-yaml-format-coevals","use-cases","view-logs","watch-plain-text-logs-in-real-time","search-for-errors","see-all-tool-calls","list-sessions","environment-variable","git-ignore","parameters"]
---

## 빠른 시작

python

```python
# Default: logs to .co/logs/{name}.log + .co/evals/{input_slug}.yaml
agent = Agent("assistant")

# Quiet mode: no console output, but sessions still recorded
agent = Agent("assistant", quiet=True)

# Disable all logging
agent = Agent("assistant", log=False)

# Custom log file path
agent = Agent("assistant", log="debug.log")
```

## 로깅 모드

| quiet | log | 콘솔 | 일반 텍스트 | 세션 | 용도 |
| --- | --- | --- | --- | --- | --- |
| False | True/None | 예 | 예 | 예 | 개발(기본값) |
| True | True/None | 아니요 | 아니요 | 예 | 평가/테스트 |
| False | False | 예 | 아니요 | 아니요 | 벤치마크 |
| False | "path" | 예 | 사용자 지정 | 예 | 로그 경로 직접 지정 |

## 로그 위치

# shell

```bash
.co/
├── logs/
│   └── assistant.log        # Plain text logs
└── evals/
    ├── what_should_i_do.yaml       # Session YAML (one per unique first input)
    └── what_should_i_do/
        └── run_1.yaml               # Per-run metadata + full messages
```

## 일반 텍스트 형식(.co/logs/)

python

```log
============================================================
Session started: 2024-12-02 10:32:14
============================================================

[10:32:14] INPUT: Generate a Python function...
[10:32:14] -> LLM Request (co/gemini-3.7-flash) • 2 msgs • 3 tools
[10:32:15] <- LLM Response (1.1s) • 1 tools • 1.2k tokens • $0.0012
[10:32:15] -> Tool: generate_code({"language": "python"})
[10:32:15] <- Result (0.05s): def hello(): print("Hi")...
[10:32:16] [OK] Complete (2.3s)
```

## 세션 YAML 형식(.co/evals/)

세션은 재생과 평가에 쓸 수 있도록 YAML로 저장됩니다.

yaml

```yaml
name: assistant
timestamp: 2024-12-02 10:32:14

turns:
  - input: "Generate a Python function"
    model: "co/gemini-3.7-flash"
    duration_ms: 2300
    tokens: 1234
    cost: 0.0012
    tools_called: [generate_code]
    result: "Here's a Python function..."
    messages: '[{"role":"system",...}]'
```

이어서 진행하는 세션에서는 각 턴의 `tools_called`, 토큰, 비용을 그 턴에 해당하는 `user_input` 트레이스 경계부터 집계합니다. 재생을 위해 메시지 기록은 계속 누적되므로, 이전 작업은 컨텍스트로 남지만 다시 집계되거나 이번 턴의 몫으로 계산되지 않습니다.

### 활용 사례

- 세션 재생: 저장된 세션에서 컨텍스트를 복원합니다
- 회귀 테스트: 기대 결과와 실제 결과를 비교합니다
- 개발 중 비교: 프롬프트를 수정한 뒤 무엇이 달라졌는지 확인합니다

## 로그 보기

### 일반 텍스트 로그를 실시간으로 보기

```bash
tail -f .co/logs/assistant.log
```

### 오류 검색하기

```bash
grep ERROR .co/logs/assistant.log
```

### 모든 도구 호출 보기

```bash
grep "Tool:" .co/logs/assistant.log
```

### 세션 목록 보기

```bash
ls -la .co/evals/
```

## 환경 변수

환경 변수로 로그 파일을 바꿀 수 있습니다(가장 높은 우선순위).

```bash
CONNECTONION_LOG=debug.log python agent.py
```

## Git에서 제외하기

`.gitignore`에 추가하세요.

python

```gitignore
.co/logs/
.co/evals/
*.log
```

## 매개변수

`quiet` (bool): 콘솔 출력을 끕니다. 세션은 계속 기록됩니다. 기본값: `False`

`log` (bool|str|Path): 파일 로깅을 제어합니다

- `None`/`True`: 기본값 `.co/logs/{name}.log`
- `False`: 모든 로깅을 끕니다
- `"path/to/file.log"`: 로그 경로를 직접 지정합니다
