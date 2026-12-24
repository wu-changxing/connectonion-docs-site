---
title: "co setup: 프로필 설정과 스킬 가져오기 | ConnectOnion"
description: "co init이 만든 프로필을 수정하고, 내 스킬 라이브러리를 가져오고, 내 스킬을 덮어쓰지 않으면서 로컬 코딩 에이전트 연동을 복구하세요."
heading: "co setup: 프로필을 수정하고 스킬 가져오기"
source: "6da5260f966e"
anchors: ["what-setup-prepares","preserve-edits-or-recreate-the-profile","import-a-skill-library","authentication-and-recovery","options"]
---

`co init`은 로컬 ID, 기본 프로필, 번들 스킬 링크, 코딩 에이전트용 명령어 색인을 준비합니다. 그 프로필을 수정하고 다른 코딩 도구에 보관 중인 스킬을 가져오려면 `co setup`을 쓰세요.

```bash
co setup --name my-alias --bio "What I work on"
```

`--no-skills`는 라이브러리 탐색, 복사, 매니페스트 생성을 건너뜁니다. 그래도 ID, 기본 프로필, 번들 스킬 링크, 명령어 색인은 복구합니다.

라이브러리를 가져오지 않고 이 로컬 연동만 준비하려면:

```bash
co setup --no-skills
```

## setup이 준비하는 것

| 항목 | 동작 |
| --- | --- |
| `~/.co/keys/` | 컴퓨터의 ID를 재사용하고, 없으면 만듭니다 |
| `~/.co/keys.env` | ID를 바꾸지 않고 없는 파일을 복구하며, 새 ID라면 관리형 키 인증을 시도합니다 |
| `~/.co/agent.json` | 프로필이 없으면 만듭니다. `--name`과 `--bio`를 명시하면 해당 필드만 업데이트합니다 |
| 번들 스킬 링크 | 설치된 Codex와 Claude Code에 링크하고, 내 스킬 디렉터리는 유지합니다 |
| 생성된 명령어 색인 | 코딩 에이전트 지침 파일에서 표시된 블록만 새로 고치고, 내가 쓴 텍스트는 유지합니다 |
| `~/.co/skills/` | `--no-skills`가 아니면 내 라이브러리를 찾아 가져옵니다 |
| `agent.json.skills` | 그 라이브러리에서 메타데이터를 생성하며, 기존 게시 설정은 유지합니다 |

setup은 이 준비 과정을 현재 CLI 프로세스에서 실행합니다. PATH에 다른 `co`가 설치되어 있지 않아도 됩니다. ID가 이미 있더라도 실행할 때마다 빠진 것이 있는지 확인합니다.

기본 전역 디렉터리는 `~/.co/`입니다. 프로세스에 `AGENT_CONFIG_PATH`를 명시하면 ID, 프로필, 사용자 스킬 라이브러리가 함께 선택되며, `co skills`와 런타임 스킬 플러그인도 같은 라이브러리를 읽습니다. 전역 `co setup`은 프로젝트용 `--env-file` 옵션을 받지 않으며, 지정하면 파일을 만들거나 복구하기 전에 거부합니다.

## 수정 내용 유지하기 또는 프로필 다시 만들기

```bash
# Update only the named fields; keep other profile metadata
co setup --name writing-tools --bio "Tools for writing" --no-skills

# Recreate the complete profile, backing up the old file to agent.json.bak
co setup --name writing-tools --bio "Tools for writing" --force --no-skills
```

프로필 옵션이 없으면 기존 프로필을 유지합니다. 프로필 필드를 업데이트하면 이전 서명이 제거되어 바뀐 프로필에 다시 서명할 수 있습니다. `--force`는 프로필을 다시 만들며, 사용자 스킬 디렉터리를 교체하거나 가져온 라이브러리를 강제로 복사하지는 않습니다. 가져온 스킬을 명시적으로 새로 고치려면 `co skills copy <name> --force`를 쓰세요.

## 스킬 라이브러리 가져오기

기본 setup은 다음을 실행합니다.

```bash
co skills discover
co skills copy --all
co skills manifest
```

이미 가져온 스킬은 유지됩니다. 새 매니페스트 항목은 `publish: false`로 만들어지고, 기존 게시 설정, 직접 추가한 항목, 추가 스킬 메타데이터는 그대로 남습니다. 게시하기 전에 프로필과 라이브러리를 검토하세요.

```bash
co skills list
co announce --dry-run
```

`--dry-run`은 게시할 내용을 보내지 않고 보여 주기만 합니다. setup 자체는 프로필을 게시하지 않습니다. 소스 우선순위와 프로젝트에 함께 딸려 가는 항목은 [co skills](/cli/skills)를 참고하세요.

## 인증과 복구

setup은 OpenOnion 토큰이 있는지 알려 주지만, 토큰을 출력하거나 서버가 검증했다고 주장하지는 않습니다. 토큰이 없어도 로컬 설정은 쓸 수 있으며, 복구 방법으로 `co auth`를 출력합니다. 읽기 전용인 코딩 에이전트 디렉터리는 건너뛰고, 쓰기가 가능한 셸에서 실행할 복구 명령을 알려 줍니다.

```bash
co auth
co skills link
co skills index
```

## 옵션

| 옵션 | 의미 |
| --- | --- |
| `--name`, `-n` | 별칭과 이름 설정. 새 프로필의 기본값은 `$USER`입니다 |
| `--bio`, `-b` | 소개 설정. 기존 프로필에서 생략한 필드는 바뀌지 않습니다 |
| `--force`, `-f` | 이전 프로필을 백업하고 `agent.json`을 다시 생성 |
| `--no-skills` | 사용자 라이브러리 가져오기를 건너뛰고 기본 연동 복구만 수행 |

로컬 초기화에는 [co init](/cli/init)을, 기존 프로젝트에는 `co init ./`를, 새 프로젝트 디렉터리에는 [co create](/cli/create)를 쓰세요. 모두 같은 로컬 연동을 마무리하므로, 어떤 명령으로 시작해도 스킬이 링크되지 않은 채로 남지 않습니다.

프리뷰 1.9.3rc26에서는 초기화를 다시 실행하면 이전에 설치된 ConnectOnion 패키지를 가리키는 번들 스킬 심볼릭 링크도 새로 고칩니다. 개인 스킬 디렉터리와, 설치된 패키지 구조 바깥을 가리키는 링크는 보존됩니다. 로컬 프로필에서 빠진 필드는 기본값으로 채워집니다. 잘못된 스킬 메타데이터는 그대로 두고 고치는 방법을 알려 줍니다. 네 가지 진입 명령이 모두 이 준비 과정을 공유합니다.
