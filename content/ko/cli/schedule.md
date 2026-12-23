---
title: "co schedule: 에이전트의 반복 작업 예약하기 | ConnectOnion"
description: "반복 작업을 .co/schedule.yaml에 적고, co schedule로 확인하고, 점검하고, 바로 실행하고, 일시 중지하고, 재개하세요."
heading: "예약 작업: `.co/schedule.yaml`과 `co schedule`"
source: "ac0cc05dafaf"
anchors: ["quick-start","entry-fields","how-it-runs","seeing-and-controlling-it-co-schedule","where-results-go"]
---

에이전트는 정해진 시각에 스스로 일할 수 있습니다. 매주 월요일 9시의 보고서나 15분마다의 동기화 같은 일입니다. 일정은 `.co/schedule.yaml`에 적습니다. 호스팅된 에이전트(`host(...)`를 호출하는 스크립트. 로컬이든 `co deploy` 이후든)가 이를 실행하고, `co schedule`로 일정을 보거나 항목을 실행, 일시 중지, 재개할 수 있습니다.

시계가 에이전트 프로세스 안에 있으므로, cron이나 systemd 설정 없이 macOS, Windows, Linux에서 똑같이 동작합니다(#521).

## 빠른 시작

```yaml
# .co/schedule.yaml
- name: morning report
  at: "Mon 09:00"
  tz: Australia/Sydney
  run: "Summarise last week's orders and email the team"

- name: sync
  every: 15m
  exec: "python scripts/sync.py"
```

```bash
co schedule check        # does the scheduler read it the way you meant?
co schedule              # what runs next, what ran last, how it went
```

호스팅된 에이전트를 시작하면(`host(...)`를 호출하는 `python agent.py` 또는 `co deploy`) 그때부터 항목이 실행됩니다.

## 항목 필드

| 필드 | 의미 |
| --- | --- |
| `name` | 항목을 표시하고 가리킬 때 쓰는 이름(`co schedule run <name>`). 기본값은 `run`이나 `exec`의 텍스트입니다. 고유해야 합니다. |
| `run` | 프롬프트. 에이전트에게 보낸 메시지와 같은 경로로 에이전트 턴을 실행하고, 다른 세션처럼 `.co/session_results.jsonl`에 기록됩니다. |
| `exec` | 프로젝트 디렉터리에서 실행하는 셸 명령. 종료 코드로 기록하고, 실패하면 stderr의 끝부분을 남깁니다. 결과가 분명해야 하는 작업에 쓰세요. 모델이 "스크립트를 실행했습니다"라고 말한 것은 스크립트가 실행되었다는 증거가 아닙니다(#709). 10분으로 제한됩니다. 시간이 초과되면 명령과 그 명령이 시작한 모든 것을 종료하고, 그 실행을 `failed`로 기록합니다. |
| `every` | 간격: `30s`, `15m`, `2h`, `1d`. 0보다 커야 합니다. |
| `at` | 시각: `"09:00"`(매일) 또는 `"Mon 09:00"`(매주). |
| `tz` | `at`에 적용할 IANA 시간대. 예: `Australia/Sydney`. 기본값은 UTC입니다. |

항목마다 `run`과 `exec` 중 정확히 하나, `every`와 `at` 중 정확히 하나가 필요합니다.

## 실행 방식

- **1분에 한 번 확인합니다.** 에이전트는 매분 실행할 때가 된 항목을 찾아 `.co/schedule-state.json`에 `running`으로 표시하고, 각각 별도 작업으로 실행합니다. 느린 항목이 다른 항목을 늦추는 일은 없으며, 확인 과정의 내부 정리가 실패해도 이미 잡은 항목은 시작됩니다.
- **한 번에 하나만 실행합니다.** 다시 실행할 때가 되었는데 아직 실행 중인 항목은 건너뛰고, 로그에 그렇게 남깁니다. 매번 시간을 넘기는 항목은 간격이 잘못 설정된 것입니다.
- **놓친 실행은 한 번만 따라잡습니다.** 에이전트가 꺼져 있는 동안 놓친 실행은 몇 번이었든 다음 확인 때 한 번만 실행됩니다. 새로 추가한 `at` 항목은 만들어지기 전의 시각을 소급해 실행하지 않습니다.
- **클러스터마다 스케줄러는 하나입니다.** `--workers N`에서는 워커 하나가 매번의 확인을 맡으므로 항목이 N번 시작되지 않습니다.
- **수정은 바로 적용됩니다.** 확인할 때마다 파일을 다시 읽습니다. 에이전트가 실행 중에 `schedule.yaml`에 쓴 항목은 다시 시작하지 않아도 실행됩니다.
- **잘못된 항목은 제외될 뿐, 전체를 멈추지 않습니다.** 시작할 때와 `co schedule check`에서 알려 주며, 다른 항목은 계속 실행됩니다.

## 확인하고 제어하기: `co schedule`

| 명령어 | 하는 일 | 쓰는 것 |
| --- | --- | --- |
| `co schedule` / `co schedule list` | 항목별 주기, 다음 실행, 마지막 실행, 상태, 실패 이유, 세션 ID, 일시 중지 여부. 스크립트에서는 `--json`. | 없음 |
| `co schedule check` | `schedule.yaml`을 스케줄러가 읽는 방식 그대로 검증합니다. 무시된 항목이 있으면 이름을 알려 주고 종료 코드 1로 끝납니다 | 없음 |
| `co schedule run <name>` | 일시 중지되었거나 실행할 때가 아니어도 다음 확인 때 항목을 실행합니다. 지금 실행 중이면 그 실행이 끝난 뒤 첫 확인 때 실행합니다 | 일정 상태 |
| `co schedule pause <name>` | 항목이 실행되지 않게 합니다 | 일정 상태 |
| `co schedule resume <name>` | 다시 일정대로 실행되게 합니다 | 일정 상태 |

`run`, `pause`, `resume`은 `.co/schedule-state.json`에 쓰며, `schedule.yaml`에는 절대 쓰지 않습니다. 상태 파일은 에이전트가 실행되는 컴퓨터에 속하고 배포할 때 덮어쓰지 않으므로, 일시 중지는 재시작과 배포 뒤에도 유지됩니다. 실행 중인 에이전트는 다음 확인 때, 즉 1분 안에 이를 반영합니다. 명령은 에이전트가 실행되는 컴퓨터의 에이전트 프로젝트 디렉터리에서 실행하세요.

에이전트의 홈 페이지도 **Scheduled** 섹션에서 같은 상태를 보여 줍니다. 실행 중인지, 일시 중지되었는지, 마지막으로 언제 실행했는지, 왜 실패했는지 알 수 있습니다.

## 결과가 저장되는 곳

| 파일 | 내용 |
| --- | --- |
| `.co/schedule-state.json` | 항목별 마지막 실행, 상태(`running`, `done`, `failed`), 실패 이유, 세션 ID, `paused` |
| `.co/session_results.jsonl` | `run` 항목별 전체 세션: 프롬프트, 대화 기록, 결과, 소요 시간. HTTP의 `GET /sessions`는 이 세션들을 에이전트의 관리자에게만 보여 줍니다. 서명한 사람이 없으므로 에이전트에 속하기 때문입니다. |

`done`은 턴이 끝났다는 뜻이지 작업이 성공했다는 뜻이 아닙니다. "드라이브에 접속할 수 없었습니다"라고 답한 모델도 끝난 것은 마찬가지입니다. 세션을 확인하거나, 명령이 성공 여부를 사실로 보고할 수 있는 일이라면 `exec`를 쓰세요.

항목이 실행되는 동안 에이전트가 멈추면, 다음에 시작할 때 그 실행을 "the agent stopped during this run"이라는 이유와 함께 `failed`로 기록합니다.
