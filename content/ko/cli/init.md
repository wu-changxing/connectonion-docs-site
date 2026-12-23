---
title: "co init: 로컬 설정 완료 또는 프로젝트 초기화 | ConnectOnion"
description: "ID, 로컬 프로필, 번들 스킬 링크, 명령어 색인을 초기화합니다. 로컬이나 프로젝트 설정을 다시 실행하면 직접 수정한 내용은 그대로 두고 빠진 연동을 복구합니다."
heading: "ConnectOnion init 명령"
source: "0deb21e94754"
anchors: ["quick-start","global-setup-no-path","codex-cli-and-browser-sign-in","rem-setup","telling-codex-and-claude-code-that-co-exists","rerun-to-repair-missing-setup","project-setup-explicit-path","options","migrating-scripts"]
---

`co init`은 로컬 ID, 프로필, 코딩 에이전트 연동, REM을 준비합니다. 프로젝트를 초기화하려면 `co init ./`처럼 디렉터리를 명시해야 합니다.

## 빠른 시작

```bash
co init                           # identity, profile, skills, command index and first REM notebook
co init --yes                     # same prompt-free global setup
co init --no-rem                  # skip REM setup
co init ./ --yes                  # configuration in this existing project
co init /path/to/project --yes    # configuration in another existing project
co init ./ --template co-ai       # also add the hosted agent template
```

경로는 이미 있는 디렉터리여야 합니다. 기본 `co-ai` 템플릿으로 새 디렉터리를 만들려면 `co create my-agent`를 쓰세요.

## 전역 설정: 경로 없음

경로 없이 `co init`을 실행하면 `~/.co/keys/`에 서명용 ID를 만들거나 이미 있는 것을 다시 쓰고, 관리형 키 인증을 시도해 자격 증명을 `~/.co/keys.env`에 저장합니다. 로컬 프로필 `~/.co/agent.json`이 없으면 그것도 만듭니다. 이미 있는 프로필은 그대로 둡니다. 그 필드만 바꾸려면 `co setup --name my-agent --bio "My work" --no-skills`를 쓰세요.

### Codex CLI와 브라우저 로그인

전역 `co init`은 `--no-rem`을 붙여도 다음 순서로 Codex를 찾습니다.

1. PATH에 있는 `codex`
2. `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`
3. `/Applications/Codex.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex`

명시적으로 지정한 `CODEX_CMD`는 그대로 유지합니다. 이전에 단독 설치한 `~/.local/bin/codex`도, 그 디렉터리가 PATH에 없더라도 다시 씁니다. REM의 `codex exec` 실행과 `co rem doctor`도 같은 방식으로 찾습니다.

찾지 못하면 init은 macOS와 Linux용 [OpenAI 공식 단독 설치 프로그램](https://github.com/openai/codex#installing-and-running-codex-cli)을 사용합니다. `https://chatgpt.com/codex/install.sh`에서 HTTPS로 스크립트를 내려받아 임시로 저장하고, `CODEX_NON_INTERACTIVE=true`와 `CODEX_INSTALL_DIR="$HOME/.local/bin"`을 설정해 `sh`로 실행합니다. [설치 프로그램](https://github.com/openai/codex/blob/main/scripts/install/install.sh)은 설치하기 전에 릴리스의 SHA-256 다이제스트를 확인합니다. npm, Homebrew, sudo가 필요 없고 설치 중에 묻는 것도 없습니다. 직접 실행하려면 다음 명령이 같은 일을 합니다.

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_NON_INTERACTIVE=true sh
```

단독 설치가 실패했을 때만, npm이 있으면 `npm install -g @openai/codex`를, 그다음 macOS에 Homebrew가 있으면 `brew install --cask codex`를 시도합니다. 요약에는 다시 쓴 경로, 설치한 버전과 경로, 또는 실패 이유와 다시 시도할 정확한 명령이 나옵니다. 되돌리는 방법도 한 줄 출력합니다. 단독 설치 프로그램은 셸 프로필에 `Codex installer` PATH 블록을 추가할 수 있습니다. `codex`만 입력해 쓰려면 터미널을 새로 여세요. ConnectOnion은 예약 실행을 포함해 설치된 전체 경로를 바로 쓸 수 있습니다.

init은 `<resolved CLI> login status`를 확인합니다. 필요하면 `<resolved CLI> login`을 실행하며, ChatGPT 로그인을 위해 브라우저가 열립니다. 이 시도를 최대 45초 기다린 뒤 상태를 다시 확인합니다. 로그인을 취소하거나 실패하거나 끝내지 않아도 init의 나머지는 계속 진행됩니다. REM은 `claude auth status --json`을 확인한 뒤, 준비된 Claude Code가 있으면 대신 사용합니다. 없으면 예약이 Codex 로그인을 기다리고 있다고 기록하고, 로컬 노트 설정을 마친 뒤, 정확한 로그인 명령과 그다음에 실행할 `co rem start`를 출력합니다. init을 반복해도 기존 노트와 예약은 유지됩니다.

단독 설치를 되돌리려면 `~/.local/bin/codex`, `~/.local/bin/codex-code-mode-host`, `~/.codex/packages/standalone/`(`CODEX_HOME`을 설정했다면 출력된 패키지 경로)을 삭제하고, 셸 프로필에서 `# >>> Codex installer >>>`와 `# <<< Codex installer <<<` 사이의 블록을 지우세요. `auth.json`, 세션, 그 밖의 Codex 설정은 남겨 두세요. `CODEX_HOME`과 `CODEX_CMD`를 설정했다면 예약 작업에서도 유지됩니다. 패키지 관리자로 설치했다면 `npm uninstall -g @openai/codex` 또는 `brew uninstall --cask codex`를 쓰세요.

### REM 설정

전역 `co init`은 설정에 관해 아무것도 묻지 않습니다. Codex에 로그인되어 있지 않으면 브라우저를 엽니다. `~/.co/rem`을 준비하고, 로컬 Codex / Claude Code 세션과 인증된 모든 Google·Microsoft 메일함에 대한 init 동의를 기록하고, 평소의 스케줄러로 유지 관리 작업을 설치하고(macOS는 launchd를 통한 Codex exec, Linux는 systemd 사용자 타이머), 첫 노트를 포그라운드에서 만듭니다. 예상 비용은 정보로만 보여 주며, 확인을 받으려고 멈추지 않습니다. `--yes`를 붙이거나 터미널 없이 실행해도 같은 작업을 합니다. 메일함이 없으면 세션만으로 계속하고 `co auth google` / `co auth microsoft`를 출력합니다. 나중에 연결한 메일함은 다음 예약 실행부터 자동으로 포함됩니다. 명시적으로 제거한 소스는 계속 제거된 상태로 남습니다.

마지막 출력은 스케줄러 이름과 설정을 되돌리는 방법을 알려 줍니다. `co rem stop`은 예약을 끄고, `co rem sources`는 소스를 나열하며, `co rem sources remove SOURCE`는 소스 하나를 제거하고, `co auth logout`은 OpenOnion 자격 증명을 삭제합니다. `co auth`에는 메일함 연결을 끊는 명령이 없으므로, 메일함 접근은 Google이나 Microsoft 계정에서 철회하세요. 유지 관리를 멈춘 뒤 `~/.co/rem`을 삭제하면 노트가 제거됩니다.

`--no-rem`은 REM을 건너뜁니다. 전역 init을 다시 실행해도 기존 REM은 바뀌지 않으며, `--background`도 같은 REM 단계를 씁니다. 노트를 다시 만들려면 `co rem init`을 쓰세요. 지원되는 스케줄러가 없어도 init은 노트를 만들고, 수동 동기화를 예약하는 방법을 설명합니다. [REM: 여기서 시작하세요](rem.md#start-here)를 참고하세요.

기존 프로젝트 안에서 실행하더라도 현재 디렉터리의 `.env`, `.co/`, `agent.py` 등 프로젝트 파일을 만들거나 수정하지 **않습니다**.

이미 있는 전역 제공업체 자격 증명은 유지됩니다. `--key`를 명시하면 그 제공업체 키를 전역에 저장합니다. 프로세스 환경에만 있거나 프로젝트에서 불러온 키는 전역 저장소로 복사하지 않습니다. 비밀 값이 셸 기록에 남지 않게 하세요. 비공개 키 파일을 직접 편집해도 됩니다.

인증을 완료하지 못해도 로컬 ID 설정은 그대로 쓸 수 있고, 나중에 `co auth`를 실행하라고 알려 줍니다. 로컬 초기화가 성공했다고 해서 관리형 모델이나 이메일이 인증된 것은 아닙니다.

### Codex와 Claude Code에 `co`가 있다고 알리기

`co init`, `co init ./`, `co create`, `co setup`은 모두 이 컴퓨터의 코딩 에이전트를 위해 두 가지 일을 합니다. 설치된 에이전트(`~/.codex` 또는 `~/.claude` 디렉터리가 있는 것)에만 적용됩니다.

- `co skills link`를 실행해 ConnectOnion의 번들 스킬이 `~/.codex/skills/`와 `~/.claude/skills/`에 나타나게 합니다.
- ConnectOnion의 명령어 색인을 `~/.codex/AGENTS.md`와 `~/.claude/CLAUDE.md`의 `<!-- co:begin <version> -->`와 `<!-- co:end -->` 사이에 씁니다. 색인은 CLI에서 생성합니다. 규칙 몇 가지(브라우저나 스크립트를 쓰기 전에 `co commands`와 `co <cmd> --help`를 쓰고, 자격 증명을 뒤지지 말 것)와 최상위 명령어마다 한 줄이 들어 있습니다.

바꾼 경로는 모두 출력합니다. Codex 샌드박스 안의 `~/.codex`처럼 쓸 수 없는 디렉터리는 그렇다고 한 줄로 알리고 건너뛰며, init은 끝까지 진행됩니다. 나중에 샌드박스 밖에서 `co skills link`와 `co skills index`를 실행하세요. 직접 만든 스킬 디렉터리는 유지되며, 프로젝트 init에 `--force`를 붙여도 마찬가지입니다. 표시 밖에 직접 쓴 텍스트는 절대 건드리지 않습니다. 블록을 없애려면 `co skills index --remove`를, init을 다시 실행하지 않고 새로 고치려면 `co skills index`를 쓰세요. `host()`나 `co ai`로 시작한 에이전트는 오래된 블록을 스스로 새로 고치고, `co doctor`는 블록이 없거나 오래되었으면 알려 줍니다. [co skills index](/cli/skills#co-skills-index)를 참고하세요.

### 다시 실행해 빠진 설정 복구하기

초기화는 서명 키가 이미 있을 때를 포함해 실행할 때마다 이 파일들을 확인합니다. 없어진 `keys.env`를 그 ID로 복원하고, 없는 로컬 프로필을 만들고, 끊어진 번들 스킬 심볼릭 링크를 복구하고, 지난 실행 이후 설치된 코딩 에이전트를 연결합니다. 기존 ID, 프로필, 사용자 스킬 디렉터리, 생성된 블록 밖의 지침 텍스트는 유지합니다. 프로젝트를 초기화한 뒤 `co skills link`를 따로 실행할 필요가 없습니다.

전역 디렉터리는 기본적으로 `~/.co/`입니다. 프로세스에 `AGENT_CONFIG_PATH`를 명시하면 그곳의 ID, 프로필, 사용자 스킬 라이브러리를 함께 선택합니다. 브라우저 설치와 게시는 별도 명령입니다. REM은 `AGENT_CONFIG_PATH`와 관계없이 `co rem`과 같은 기본값인 `~/.co/rem`을 씁니다.

## 프로젝트 설정: 경로 명시

`co init ./`는 전역 ID를 사용해 선택한 디렉터리를 초기화합니다. 경로 없는 init과 같은 로컬 프로필, 스킬, 명령어 색인 설정도 마칩니다. 프로젝트용 키 쌍을 따로 만들거나 REM을 초기화하지는 않습니다.

| 파일 | 동작 |
| --- | --- |
| `.env` | 없는 자격 증명을 만들거나 추가합니다. 기존 제공업체 값과 애플리케이션 값은 유지합니다 |
| `.env`의 ID 항목 | `co reset` 이후를 포함해 전역 ID로 새로 고칩니다 |
| `CO_INVITE_CODE` | 프로젝트마다 한 번 만들고, 이후 실행에서는 유지합니다 |
| `.co/host.yaml` | 없으면 프로젝트 설정을 만듭니다 |
| `.co/docs/` | 함께 제공되는 프레임워크 문서를 새로 고칩니다 |
| `.co/admins.txt` | 만든 ID를 관리자로 기록합니다 |
| `agent.py` 같은 템플릿 파일 | `--template`을 쓸 때만 만듭니다. `--force`가 없으면 기존 파일을 유지합니다 |
| `.gitignore` | Git 저장소 안에서 초기화할 때 비밀 값과 런타임 파일 제외 항목을 추가합니다 |

개인 Google/Microsoft OAuth 자격 증명과 컴퓨터별 설정 경로는 전역 키에서 프로젝트로 복사하지 않습니다. `.env`와 `keys.env`는 모두 소스 관리에 넣지 마세요.

```bash
# Add configuration without generating agent.py
co init ./ --yes

# Add the hosted template
co init ./ --template co-ai --yes

# Generate a custom agent
co init ./ --template custom --description "Monitor a site and alert me"

# Refresh configuration and bundled docs without selecting a code template
co init ./ --yes
```

비어 있지 않거나 특수한 디렉터리에서는 `--yes`를 붙이지 않으면 확인을 요청합니다. `--yes`는 기존 템플릿 코드를 덮어써도 된다는 뜻이 아닙니다. 덮어쓰기는 `--force`가 허용합니다. 새로 고쳐지는 `.co/docs/`는 생성된 프레임워크 참고 자료로 여기고, 개인 메모를 두지 마세요.

## 옵션

| 옵션 | 의미 |
| --- | --- |
| `PATH` | 선택 사항. 이미 있는 프로젝트 디렉터리입니다. 생략하면 전역 설정을 합니다 |
| `--key` | 제공업체 키를 명시합니다. PATH가 없으면 전역 저장소에, 있으면 프로젝트 설정에 저장합니다 |
| `--yes`, `-y` | 프로젝트 확인 질문을 건너뜁니다 |
| `--template`, `-t` | 프로젝트 전용: `co-ai` 또는 `custom`. 생략하면 설정만 합니다 |
| `--description` | 프로젝트 전용: 커스텀 템플릿 설명 |
| `--force` | 프로젝트 전용: 기존 템플릿 파일을 바꾸도록 허용합니다 |

PATH 없이 프로젝트 전용 옵션을 쓰면 파일을 쓰기 전에 실패하고, `co init ./`를 쓰는 예시를 보여 줍니다.

## 스크립트 옮기기

예전에 암묵적인 프로젝트 초기화에 의존하던 명령에는 경로를 추가해야 합니다.

```bash
# Before: co init --yes --template co-ai
co init ./ --yes --template co-ai
```

전역 설정 스크립트는 `co init --yes`를 그대로 써도 됩니다. `co create`도 이제 프로젝트를 만들 때 같은 로컬 코딩 에이전트 설정을 마칩니다. 실행할 때는 명시적인 프로세스 변수가 선택한 env 파일보다 우선합니다. env 파일은 `co --env-file PATH`로 프로젝트 파일을 지정하지 않으면 전역 `~/.co/keys.env`이며, 파일 사이에서 키별로 값을 대신 가져오는 일은 없습니다. `co env`는 선택한 파일의 내용을 보여 주고 `co env set`은 수정합니다. 인증과 자격 증명 진단은 [CLI 레퍼런스](/cli)를 참고하세요.

프리뷰 1.9.3rc26에서는 초기화를 다시 실행하면 이전에 설치된 ConnectOnion 패키지를 가리키는 번들 스킬 심볼릭 링크도 새로 고칩니다. 개인 스킬 디렉터리와 설치된 패키지 구조 밖을 가리키는 링크는 유지됩니다. 로컬 프로필에 없는 필드에는 기본값을 채우고, 잘못된 스킬 메타데이터는 그대로 둔 채 복구 방법을 알려 줍니다. 네 가지 진입점이 모두 이 준비 과정을 공유합니다.
