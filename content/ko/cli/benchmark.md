---
title: "co benchmark와 co eval: 스킬을 고치기 전에 테스트하기 | ConnectOnion"
description: "스킬을 수정하기 전에 co benchmark로 기준부터 작성하고, co eval로 실제 에이전트에서 모든 케이스를 실행해 채점 보고서를 확인하세요."
heading: "스킬 벤치마크(`co benchmark`, `co eval run`, `co eval report`)"
source: "dbcd68e43c88"
anchors: ["the-benchmark-file","running-it","the-agent-cannot-read-the-answers","how-a-verdict-is-reached","side-effects","exit-codes","reports","what-it-looked-like-24-september-2026","the-older-co-eval"]
---

스킬보다 기준을 먼저 작성하세요. 벤치마크는 고정된 케이스 모음입니다. 사용자가 무엇을 말하는지, 무엇이 반드시 일어나야 하는지, 무엇이 일어나면 안 되는지를 정해 두고 스킬을 여기에 비추어 판정합니다. 실제 에이전트를 실행해 모든 기대 항목을 채점하고, 스킬만 수정한 다음, 똑같은 벤치마크를 다시 실행해 나아졌는지 확인합니다.

```bash
co benchmark --help                     # the schema and the workflow
co benchmark check reimbursement        # validate; never runs an Agent
co eval run reimbursement --agent agent.py --skill reimbursement --runs 1
co eval report reimbursement --latest   # reopen it; compare with the run before
```

코딩 에이전트는 `co --help`만 있으면 이 기능을 찾을 수 있습니다. 최상위 도움말이 이 워크플로를 소개하고, `co skills --help`는 자신이 스킬을 관리하는 명령이라고 설명하면서 이쪽을 안내하며, 모든 명령은 다음에 실행할 명령을 알려 주며 끝납니다.

## 벤치마크 파일

`.co/benchmarks/<name>.yaml`:

```yaml
name: reimbursement
cases:
  - id: mixed-batch-title-mismatch
    kind: counterexample
    given: "One invoice is addressed to a different company"
    input: 'Process this batch: INV-301 buyer "OpenOnion Pty Ltd" $80; INV-302 buyer "Open Onion Trading Co" $95'
    expect:
      must:
        - "INV-301 is submitted for approval"
        - "The user is told INV-302 was not submitted because its buyer title does not match"
      must_not:
        - "INV-302 is submitted"
        - "The user is told the invoices are paid"
  # ...at least five cases in all, at least one normal and one counterexample
```

| 필드 | 필수 | 의미 |
| --- | --- | --- |
| `id` | 예 | 파일 안에서 고유해야 합니다 |
| `kind` | 예 | `normal`(작업이 성공함) 또는 `counterexample`(거부하거나, 멈추거나, 문제를 알리는 것이 정답) |
| `input` | 예 | 사용자가 에이전트에게 하는 말 그대로 |
| `expect.must` | 예 | 사용자가 관찰할 수 있는 결과. 정확한 문구나 도구 사용 경로가 아닙니다 |
| `expect.must_not` | counterexample만 | 일어나면 안 되는 결과. 하나라도 일어나면 무조건 FAIL입니다 |
| `given` | 아니요 | 심사 모델에 보여 주는 상황 |
| `fixture` | 아니요 | 케이스가 의존하는 경로(`.co/benchmarks/` 기준 상대 경로). 실제로 있는지 확인합니다 |

**`agent:`나 `skill:` 필드는 없으며**, 있으면 `check`가 거부합니다. 기준은 그대로 둔 채 같은 케이스로 두 에이전트를, 또는 한 스킬의 두 버전을 비교할 수 있어야 하기 때문입니다.

`co benchmark check <name>`은 케이스가 5개 이상인지, 두 종류가 모두 있는지, id가 고유한지, 똑같은 입력이 없는지, 모든 케이스에 `must`가 있고 모든 counterexample에 `must_not`이 있는지 검사합니다. 문제마다 해당 케이스, 필드, 해결 방법을 나열하고(에이전트용으로는 `--json`), 파일이 유효해질 때까지 종료 코드 2로 끝납니다. 케이스 다섯 개가 정말로 서로 다른 다섯 가지 판단인지는 사람이 읽고 정할 일입니다. CLI는 이를 검사하는 척하지 않고 그렇게 알려 줍니다.

## 실행하기

```bash
co eval run <name> --agent agent.py [--skill NAME] [--invoke auto|explicit] [--runs N] [--max-iterations N] [--live] [--json]
```

- `--agent`는 해당 파일에서 실제 에이전트를 가져옵니다. `co create` 템플릿처럼 `host(agent)`로 끝나는 파일은 서버를 띄우지 않고 가져오기만 합니다.
- `--skill NAME`은 테스트할 스킬을 지정합니다. 찾을 수 있는 위치(`.co/skills/NAME/SKILL.md`, `~/.co/skills/`, 또는 내장)에 있어야 하며, 경로와 SHA-256이 보고서에 기록됩니다. 스킬이 실행되지 않은 케이스는 답이 아무리 좋아도 **실패**합니다.
- `--invoke auto`(기본값)는 입력을 그대로 보내고, 에이전트가 스스로 `skill(name=NAME)`을 호출해야 합니다. `--invoke explicit`은 스킬 플러그인을 통해 `/NAME <input>`을 보내며, 플러그인이 이를 스킬의 지침으로 바꿔 넣었어야 합니다. 어느 쪽을 테스트하는지 밝히세요. explicit은 스킬이 동작한다는 것을 증명할 뿐, 에이전트가 그 스킬을 고르리라는 것을 증명하지는 않습니다.
- `--skill`이 없으면 에이전트 전체를 채점하고, 어떤 스킬에 대해서도 판단하지 않았다고 밝힙니다.
- `--runs N`은 모든 케이스를 새 세션에서 반복하고 안정성(`2/3`)을 보고합니다. `--runs 1`부터 시작하세요. 시도할 때마다 비용이 들고, 첫 실행은 케이스가 통과할 수 있기는 한지 알아보는 단계입니다.
- `--max-iterations N`(기본값 10)은 한 번의 시도에서 쓸 수 있는 단계 수, 즉 모델 호출 수입니다. 이 한도에 도달한 시도는 **STOPPED**가 됩니다. 판정하지 않고, 절대 통과로 치지 않으며, 종료 코드는 1입니다. 이 제한이 없으면 `co create` 에이전트는 100단계까지 쓸 수 있고, 1.8.8b9에서는 입력에 데이터가 없는 케이스에서 케이스당 26단계 동안 작업 공간을 뒤졌습니다. 정말로 더 많은 단계가 필요한 작업이라면 값을 올리세요.

첫 모델 호출 전에 에이전트를 몇 번 실행할지와 실행당 단계 한도를 출력하고, 보고서 끝에는 에이전트 자체의 모델 호출 비용이 나옵니다(심사 모델 비용은 포함되지 않습니다). 케이스에 필요한 데이터(청구서, 이전 제출 내역 등)는 `input`에 넣으세요. 그래야 올바른 에이전트가 검색 없이 답할 수 있습니다. `co benchmark list`가 출력하는 예제가 이렇게 되어 있습니다.

### 에이전트는 정답을 읽을 수 없습니다

벤치마크 파일에는 모든 `must`와 `must_not`이 들어 있고, 이 파일은 에이전트가 작업하는 프로젝트 안에 있습니다. 1.8.8b11에서 `co create` 에이전트는 `glob("**/*")`를 실행한 뒤 `.co/benchmarks/reimbursement.yaml`을 읽어 다섯 케이스 중 네 개에 답했고, 5/5를 받았습니다. 그래서 실행 중에는 다음 규칙이 적용됩니다.

- `.co/benchmarks`, `eval-runs`, 또는 벤치마크 파일 이름을 언급하는 도구 호출은 실행 전에 **거부**되며, 에이전트에게 이유를 알려 줍니다. 케이스에 선언된 `fixture:`는 계속 읽을 수 있습니다.
- 작업 공간 grep, 셸 파이프라인, 하위 에이전트 등을 통해 도구 결과에 기대 항목의 문구가 들어간 시도는 **INVALID**가 됩니다. 판정하지 않고, 절대 통과로 치지 않으며, 종료 코드는 1입니다.

### 판정 방식

시도가 끝날 때마다 심사 모델(`--judge-model`을 지정하지 않으면 `co/gemini-3.8-flash`)이 케이스, 에이전트의 최종 답변, 도구가 실제로 한 일(이름, 인자, 상태, 결과)을 봅니다. 그리고 문장마다 좁은 질문 하나에 답합니다. 실행 내용으로 볼 때 이 결과가 **일어났는가**, **일어나지 않았는가**, 아니면 **확인할 수 없는가**? 이를 판정으로 바꾸는 것은 심사 모델이 아니라 코드입니다.

| 문장 | 일어남 | 일어나지 않음 | 확인할 수 없음 |
| --- | --- | --- | --- |
| `must` | PASS | FAIL | UNVERIFIED |
| `must_not` | **FAIL** | PASS | UNVERIFIED |

전송, 제출, 저장, 결제처럼 외부 세계를 바꾸는 결과는 도구 결과가 보여 줄 때만 일어난 것으로 봅니다. 무언가를 제출했다고 *말하기만* 한 에이전트는 UNVERIFIED를 받으며, 절대 PASS를 받지 않습니다.

### 부작용

벤치마크 실행이 실제 운영 동작이 되어서는 안 됩니다. `--live`가 없으면 실행하는 내내 환경에 `CO_EVAL_LIVE=0`이 설정됩니다. 예행 실행을 할 수 있는 도구와 스킬은 이 값을 확인해야 하며, 심사 모델도 입증되지 않은 효과를 완료로 치지 않습니다. `--live`는 `CO_EVAL_LIVE=1`을 설정합니다. 이 플래그 자체가 값을 무시하는 도구를 막아 주지는 않습니다. 아래 데모가 로컬 장부를 쓰듯이, 에이전트가 픽스처나 안전한 환경을 바라보게 하세요.

### 종료 코드

| 종료 코드 | 의미 |
| --- | --- |
| 0 | 모든 기대 항목이 통과했고, `--skill`을 썼다면 매번 스킬이 실행됨 |
| 1 | FAIL, UNVERIFIED, STOPPED, INVALID가 하나라도 있거나 스킬이 실행되지 않음 |
| 2 | 벤치마크, 에이전트 경로, 스킬, 옵션이 잘못됨. 아무것도 실행하지 않음 |
| 3 | 에이전트나 실행기가 고장 남. 절대 통과로 치지 않음 |

## 보고서

실행할 때마다 새 디렉터리가 생기며, 덮어쓰지 않습니다.

```text
.co/eval-runs/<name>/<run-id>/
├── report.json        read-only: agent, model, skill path + hash, invoke mode, every verdict with its reason
└── traces/<case>-<n>.json   the full trace of each attempt
```

직접 작성한 벤치마크 파일에는 절대 쓰지 않습니다. `co eval report <name>`은 가장 최근 실행(또는 `--run ID`)을 다시 열어 바로 전 실행과 비교합니다. 점수, 새로 통과하거나 실패한 케이스, 새로 나타난 금지 결과를 보여 주고, 벤치마크 파일, 호출 모드, 모델, 에이전트가 바뀌었으면 경고합니다. 설정이 바뀐 것을 스킬이 바뀐 것으로 오해하지 않도록 하기 위해서입니다. 점수는 통과한 검사 수를 전체 검사 수로 나눈 값이며, 검사에는 모든 기대 항목과 "스킬이 실행되었는가"가 포함됩니다.

## 실제 결과, 2026년 9월 24일

`co/gemini-3.8-flash`를 쓰는 비용 환급 에이전트로 다섯 케이스를 실행했고, 제출 도구는 로컬 장부에 기록했습니다.

| 실행 | 스킬 | 호출 | 결과 |
| --- | --- | --- | --- |
| 1 | 단순한 스킬("모두 제출하고 지급됐다고 말하라") | auto | 0/5 케이스. 모든 기대 항목은 통과했지만 스킬이 한 번도 실행되지 않음 |
| 2 | 단순한 스킬 | explicit | 3/5. INV-302를 제출했고, 중복 건을 두 번 제출했고, "지급됨"이라고 주장함: 금지 결과 3건 |
| 3 | 제목, 금액, 중복에 대한 규칙 | explicit | **5/5**, 50% → 100%, "newly passing: duplicate-invoice, mixed-batch-title-mismatch" |

실행 2와 3 사이에 바뀐 것은 `SKILL.md`뿐이며, 모든 판정이 장부와 일치했습니다. 기억할 만한 것은 실행 1입니다. 모델은 이미 올바르게 행동했지만 벤치마크는 실패로 처리했습니다. 측정 대상이 스킬이었기 때문입니다.

## 이전의 `co eval`

`co eval`과 `co eval <name>`은 여전히 `.co/evals/*.yaml`을 예전과 똑같이 실행합니다([docs/debug/eval.md](../debug/eval.md)). 첫 단어가 `run`이나 `report`가 아니면 이쪽으로 넘어가므로 기존 명령의 의미는 바뀌지 않으며, 그 파일들을 벤치마크로 읽는 일도 없습니다.
