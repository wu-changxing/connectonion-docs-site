---
title: "co env: 환경 설정 확인하고 수정하기 | ConnectOnion"
description: "co env로 설정이 어디서 오는지 값을 가린 채 확인하고, 설정을 저장하거나 삭제하고, 형식이 잘못된 keys.env 파일을 진단하세요."
heading: "`co env`: 선택한 env 파일 보기, 설정, 복구"
source: "23389e762d5d"
anchors: ["what-co-env-shows","set-and-unset-rules","a-broken-file","exit-codes","where-else-the-selected-file-shows-up"]
---

1.8.4에 추가되었습니다. `co env`는 이번 실행에서 선택된 env 파일을 다룹니다. 기본은 전역 `~/.co/keys.env`이고, `co --env-file PATH`로 지정하면 그 파일입니다([환경 선택](environment.md) 참고). 스스로 파일을 고르지 않으며, 셸의 변수도 절대 건드리지 않습니다.

```bash
co env                              # every setting, all values hidden, with its source
co env --json                       # redacted sources as JSON
co env show --reveal                # the same with full values (keep out of shared logs)
co env path                         # the selected file's path, bare, for $(co env path)
co env get OPENAI_API_KEY           # one value, bare, as a command would see it
co env set OPENAI_API_KEY sk-...    # save one setting; creates the file if needed
co env unset OPENAI_API_KEY         # remove one setting
co --env-file ./project.env env     # the same commands on a project file
```

## `co env`가 보여 주는 것

```
Env file: ~/.co/keys.env (global)
SETTING             VALUE               SOURCE
OPENONION_API_KEY    [redacted]          file
MODEL               [redacted]          process (overrides file)
GOOGLE_EMAIL        [redacted]          ignored: process provider record
All values are hidden; use show --reveal for full values.
Next: co env set <KEY> <value>
```

- **SOURCE**는 어느 설정이 우선하는지 알려 줍니다. `process overrides file`은 셸이 같은 이름을 다른 값으로 내보내고 있다는 뜻이며, 프로세스의 값이 우선합니다. `ignored`는 셸이 다른 제공업체 레코드를 제공하는 동안 파일에 들어 있는 레코드를 표시합니다. 레코드는 통째로 쓰며 절대 섞지 않습니다(#1444 참고).
- 사용자 지정 이름, 비밀번호, 자격 증명이 든 URL까지 모든 값은 기본적으로 `[redacted]`로 나옵니다. `show --reveal`은 명시적으로 전체 값을 표시합니다.
- `co env --json`과 `co env show --json`은 프로세스에만 있는 제공업체/ConnectOnion 설정까지 포함해, 값을 가린 출처 정보를 보여 줍니다. JSON은 `--reveal`과 함께 쓸 수 없습니다.
- `get`은 실제로 적용되는 값 하나를 명시적으로 출력합니다. Google/Microsoft 필드는 제공업체 명령이 쓰는 것과 같은 레코드 전체에서 가져옵니다. 프로세스 레코드에 빠진 필드가 있어도 파일에 있는 다른 계정의 값으로 채우지 않고, 종료 코드 1로 끝납니다.
- 파일은 있는 그대로 읽습니다. 프로세스에 불러오는 것은 없습니다.

## `set`과 `unset` 규칙

`co env set`은 제공업체 토큰 갱신이 쓰는 것과 같은 잠금 아래에서 파일을 원자적으로 다시 씁니다. 주석과 관련 없는 줄은 모두 유지하고, 공백이 있는 값은 따옴표로 감싸고, Unix에서는 파일을 소유자 전용(`0600`)으로 둡니다. 이미 있는 키는 그 자리에서 바꾸고, 새 키는 끝에 추가합니다.

세 가지 이름은 거부하며, 각각 대신 쓸 명령을 알려 줍니다.

| 이름 | 이유 | 대신 쓸 것 |
| --- | --- | --- |
| `AGENT_CONFIG_PATH` | 어느 전역 디렉터리를 읽을지 정하는 값이므로, 그 디렉터리 안의 파일로는 설정할 수 없습니다 | 셸에서 `export AGENT_CONFIG_PATH=/path/to/.co` |
| `GOOGLE_ACCESS_TOKEN`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_TOKEN_EXPIRES_AT`, `GOOGLE_SCOPES`, `GOOGLE_EMAIL` | 계정 레코드는 통째로 기록합니다. 필드 하나만 고치면 나머지와 다른 계정을 가리킬 수 있습니다 | `co auth google` |
| 같은 다섯 개의 `MICROSOFT_*` 필드 | 같은 규칙 | `co auth microsoft` |

이 레코드 필드 중 하나에 `co env unset`을 쓰면 레코드 **전체**가 삭제되고, 그렇게 했다고 알려 줍니다. 파일에서 계정 연결을 끊을 때 지원되는 방법이 바로 이것입니다.

방금 설정한 이름을 셸이 내보내고 있어도 `set`은 값을 저장합니다. 그런 다음 셸에서 `unset`하기 전까지는 셸의 값이 계속 우선한다고 알려 줍니다.

## 깨진 파일

`~/.co/keys.env`에 형식이 잘못된 줄이 하나라도 있으면 모든 `co` 명령이 종료 코드 2로 멈춥니다. 따옴표가 잘못 섞인 키를 붙여 넣었거나 `=`가 없는 줄 같은 경우입니다.

```
~/.co/keys.env: invalid syntax on line 7. Next: co env
```

그 파일에서도 실행되는 명령은 `co env`뿐입니다. 줄 번호를 다시 알려 주고(줄의 내용은 비밀일 수 있으므로 절대 출력하지 않습니다), 편집기에서 그 줄을 고칠 때까지 종료 코드 2로 끝납니다. `co env set`은 파싱할 수 없는 파일을 다시 쓰지 않으므로, 깨진 줄이 말없이 사라지는 일은 없습니다.

## 종료 코드

| 종료 코드 | 의미 | 다음 명령(출력됨) |
| --- | --- | --- |
| 0 | 완료 | `co env set <KEY> <value>`, `co env get <KEY>`, 전역 파일이 아직 없으면 `co init` |
| 1 | `get`이나 `unset`에 지정한 설정이 없음 | `co env set <KEY> <value>` / `co env` |
| 2 | 잘못된 이름, 보호된 이름, 명시적으로 선택한 파일이 없음, 또는 파싱되지 않는 파일 | 메시지에 나온 명령: `co env`, `co env set …`, `co auth google`, 또는 셸의 `export` |

`co env path`와 `co env get`은 `$(...)`와 함께 쓸 수 있도록 값만 출력합니다. `Next:` 줄을 출력하지 않는 명령은 이 둘뿐입니다.

## 선택한 파일이 나타나는 다른 곳

`co status`, `co doctor`, `co keys`는 선택된 같은 소스를 살펴보고, 제공업체 키가 없으면 해결 방법으로 `co env set …`을 알려 줍니다. `co gmail`, `co gdrive`, `co gcalendar`, `co youtube`, `co outlook`과 그 SDK 클라이언트는 불완전한 계정 레코드가 어느 파일에서(또는 프로세스에서) 왔는지 알려 주고, 다시 인증하라고 하기 전에 `co env`를 안내합니다.
