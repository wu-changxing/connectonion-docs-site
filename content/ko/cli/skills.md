---
title: "co skills: 에이전트 스킬 찾기, 가져오기, 링크하기 | ConnectOnion"
description: "내 스킬 라이브러리를 찾아 가져오고, 번들 스킬을 코딩 에이전트에 링크하고, 초기화 과정이 관리하는 명령어 색인을 확인하세요."
heading: "co skills: 스킬 찾기와 가져오기"
source: "5e5d0cbfe69b"
anchors: ["quick-start","why","which-tier-travels","commands","co-skills-discover","co-skills-copy-ltnamegt","co-skills-link","co-skills-index","co-skills-manifest","co-skills-list","sources","index-format","how-it-composes","see-also"]
---

AI 코딩 에이전트(Claude Code, Codex, Cursor, Kiro)에 흩어진 스킬 파일을 훑고, 원하는 것을 `~/.co/skills/`로 가져와 ConnectOnion에서 쓰세요.

스킬이 에이전트에게 웹 검색을 시키면 [AI 에이전트용 웹 검색 CLI](/cli/search)를 실행하면 됩니다.

## 빠른 시작

```bash
# Scan every known agent skill directory
co skills discover

# Pull a discovered skill into ~/.co/skills/
co skills copy ship-feature

# Or into this project, which is the tier a deploy carries
co skills copy ship-feature --to-project

# See what's already imported
co skills list

# Link ConnectOnion's own skills into Claude Code and Codex
co skills link

# Tell Claude Code and Codex that co exists (co init does this for you)
co skills index
```

네 가지 초기화 진입 명령(`co init`, `co init ./`, `co create`, `co setup`)은 이미 번들 스킬을 링크하고 명령어 색인을 새로 고칩니다. 한 부분만 복구하려면 개별 명령을 쓰세요. 사용자 라이브러리의 기본 위치는 `~/.co/skills/`입니다. 프로세스에 `AGENT_CONFIG_PATH`를 명시하면 탐색, 가져오기, 매니페스트, 런타임 로딩에 다른 전역 디렉터리를 씁니다.

## 왜 필요한가요

한 도구(예: Claude Code)를 위해 작성한 스킬은 보통 `~/.claude/skills/`처럼 그 도구의 디렉터리에 저장됩니다. `co skills`는 ConnectOnion에 정식 가져오기 경로를 제공합니다.

- `co ai`는 `.co/skills/`와 `~/.co/skills/`에서 프로젝트와 사용자의 ConnectOnion 스킬을 불러옵니다.
- 런타임 `skills` 플러그인은 Claude 스킬을 직접 불러올 수도 있지만, `~/.co/skills/`로 가져오면 게시와 매니페스트 생성이 일관되게 이루어집니다.
- `co setup`은 탐색/복사/매니페스트 과정을 대신 실행합니다.

```
~/.claude/skills/<name>/SKILL.md   ─┐
~/.codex/skills/<name>/SKILL.md    ─┤
~/.cursor/rules/<name>.mdc         ─┼─→  co skills discover  →  ~/.co/skills/index.json
~/.kiro/steering/<name>.md         ─┤                              │
~/.co/skills/<name>/SKILL.md       ─┘                              ▼
                                                          co skills copy <name>
                                                                   │
                                                                   ▼
                                                      ~/.co/skills/<name>/SKILL.md
                                                      (now visible to co ai, skills plugin, publishing)
```

게시는 별도의 명시적인 동작입니다. `co announce`는 프로필의 스킬 메타데이터를 목록에 올리고, `publish: true`이면 스킬 본문과 딸린 파일도 포함합니다.

## 어느 계층이 함께 배포되나요

`~/.co/skills/`는 내 라이브러리입니다. 이 컴퓨터의 모든 프로젝트가 그 안의 스킬을 쓸 수 있지만, 사용자 라이브러리는 프로젝트 배포에 포함되지 않습니다. 배포할 때는 **프로젝트의** `.co/skills/`만 함께 나가고 다른 것은 나가지 않습니다. `Deploys` 열이 뜻하는 것이 이것입니다.

```
Name           Where     Deploys
ship-feature   user         ✗      in your library, stays here
greet-visitor  project      ✓      in .co/skills/, goes with the deploy
```

`--to-project`는 함께 배포되는 쪽으로 복사합니다.

```bash
co skills copy ship-feature --to-project    # → ./.co/skills/ship-feature/
```

스킬은 마크다운 파일 하나가 아니라 디렉터리이므로 스킬 자체의 파일도 함께 복사됩니다. 하지만 `.env*`와 개인 키는 스킬의 `.gitignore`에 무엇이 적혀 있든 절대 함께 나가지 않습니다.

생성된 `index.json`에는 스킬의 출처가, `agent.json.skills`에는 게시에 필요한 스킬 메타데이터가 기록됩니다.

## 명령어

### `co skills discover`

알려진 모든 스킬 루트를 돌며 YAML 프런트매터(`name`, `description`)를 파싱하고, 플러그인 네임스페이스 항목(이름에 `:`가 들어간 것)을 걸러 낸 뒤, `~/.co/skills/index.json`에 색인을 씁니다.

```bash
co skills discover
```

**출력:**

```
                Discovered skills (57)
┏━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳────────────────────────────┓
┃ Name                  ┃ Source ┃ Description                ┃
┡━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇────────────────────────────┩
│ ship-feature          │ claude │ Ship a feature end-to-end… │
│ frontend-test         │ claude │ Use browser agent to test… │
│ tweet                 │ claude │ Post a tweet or thread to… │
│ ship-feature          │ codex  │ Ship a feature end-to-end… │
│ ...                   │        │                            │
└───────────────────────┴────────┴────────────────────────────┘
Index written to /Users/you/.co/skills/index.json
```

**옵션:**

| 옵션 | 설명 |
| --- | --- |
| `--no-save` | 표만 출력하고 `index.json`은 업데이트하지 않음 |
| `--json` | 표 대신 원본 색인 JSON 출력 |
| `--include-namespaced` | 플러그인 네임스페이스 스킬(이름에 `:`가 들어간 것) 포함. 기본적으로는 걸러 냅니다 |

### `co skills copy <name>`

찾은 스킬을 원본 디렉터리에서 `~/.co/skills/<name>/`으로 복사합니다. 스킬 원본이 디렉터리이면(Claude/Codex에서 흔한 경우) `SKILL.md`와 함께 있는 파일(README, 도우미 스크립트 등)도 모두 복사합니다.

```bash
co skills copy ship-feature
co skills copy ship-feature x-reply tweet
co skills copy --all                # Copy every discovered skill
co skills copy --all --source claude  # Copy every Claude skill only
co skills copy --all --force        # Refresh all, overwriting existing
```

같은 이름의 스킬이 여러 소스에 있으면(예: `ship-feature`가 `~/.claude/skills/`와 `~/.codex/skills/` *양쪽에* 있을 때), 명령은 복사를 거부하고 하나를 골라 달라고 요청합니다.

```bash
co skills copy ship-feature --source claude
```

`--all`을 쓰면 이름 충돌을 **`SOURCES` 우선순위**에 따라 자동으로 해결합니다: `co-project` > `co-user` > `claude` > `codex` > `cursor` > `kiro`. 고유한 스킬 이름마다, 그 스킬이 있는 소스 중 우선순위가 가장 높은 곳에서 한 번만 복사합니다.

**옵션:**

| 옵션 | 짧은 형태 | 설명 |
| --- | --- | --- |
| `--all` | `-a` | 찾은 스킬을 모두 복사(소스 우선순위로 중복 제거) |
| `--source` | `-s` | 특정 소스 선택: `claude`, `codex`, `cursor`, `kiro`, `co-user`, `co-project` |
| `--force` | `-f` | 대상 위치의 기존 스킬 덮어쓰기 |

### `co skills link`

반대 방향입니다. `discover`/`copy`는 에이전트 도구에서 스킬을 **안으로** 가져오고, `link`는 ConnectOnion의 **번들** 스킬을 **밖으로** 내보냅니다. 그래서 직접 아무것도 작성하지 않아도 Claude Code와 Codex가 `co browser`, `co gmail`, `co gdrive` 등을 쓸 수 있습니다.

```bash
co skills link
co skills link --only co-discord
co skills discover --no-save
```

Discord 스킬은 `co ai`에도 포함되어 있습니다. 프로젝트용 복사본이 필요하면 `co copy co-discord`를 쓰세요. 예를 들어 목록의 일부는 다음과 같이 나올 수 있습니다.

```
                     Linking bundled skills
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┓
┃ Skill                          ┃ claude         ┃ codex          ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━┩
│ browser-workflow-skill-builder │ linked         │ linked         │
│ co-browser                     │ linked         │ already linked │
│ co-discord                     │ linked         │ linked         │
│ co-mail-and-drive              │ linked         │ linked         │
│ install-connectonion           │ linked         │ linked         │
│ ship-feature                   │ already linked │ already linked │
└────────────────────────────────┴────────────────┴────────────────┘
```

대상은 `~/.claude/skills/`와 `~/.codex/skills/`이지만, 설치된 도구에만 적용됩니다. `~/.codex`가 없으면 Codex는 `no .codex, skipped`로 표시되고 아무것도 만들지 않습니다. 다시 실행해도 안전하며, ConnectOnion을 업그레이드해 추가된 스킬도 이렇게 받습니다.

**내 디렉터리와, 다른 소스를 가리키는 정상 링크는 유지합니다.** `~/.claude/skills/co-browser/`가 링크가 아니라 실제 디렉터리라면 같은 이름의 내 스킬이므로 그대로 둡니다(`exists, not ours — skipped`로 표시됩니다). 제거된 설치본을 가리키는 끊어진 링크는 자동으로 복구합니다. 기존 디렉터리나 정상 링크를 명시적으로 교체하려면 `--force`를 붙이세요.

macOS와 Linux에서는 심볼릭 링크이므로 ConnectOnion을 업그레이드하면 스킬도 그 자리에서 업데이트됩니다. Windows에서는 심볼릭 링크에 개발자 모드나 관리자 권한이 필요하므로 파일을 복사합니다. 다시 실행해도 기존 복사본은 유지됩니다. `co skills link --force`는 같은 이름의 내 디렉터리도 교체하므로, 쓰기 전에 내용을 확인하세요.

| 옵션 | 설명 |
| --- | --- |
| `--only NAME` | 정확한 이름으로 번들 스킬 하나만 링크. 다른 링크는 바뀌지 않습니다. |
| `--force` | 내 디렉터리까지 교체(기존 내용이 사라짐) |

### `co skills index`

스킬은 에이전트가 이미 필요하다고 짐작할 때만 로드됩니다. 그런데 Codex나 Claude Code에 `co`가 있다는 사실을 알려 주는 것이 전혀 없어서, "내 Linear 보드에 열린 게 뭐야?"라는 질문이 브라우저로 넘어가곤 했습니다. `co skills index`는 각 도구가 모든 세션에서 읽는 파일에 최상위 `co` 명령어 전체의 짧은 목록을 생성해 넣습니다.

| 도구 | 파일 | 쓰는 조건 |
| --- | --- | --- |
| Codex | `~/.codex/AGENTS.md` | `~/.codex`가 있을 때 |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude`가 있을 때 |

```bash
co skills index            # write or refresh the block
co skills index --remove   # take it out again
```

블록은 설치된 버전이 적힌 표시 사이에 들어가며, 그 바깥은 절대 바꾸지 않습니다.

```markdown
<!-- co:begin 1.9.2 -->
## ConnectOnion (`co`) — generated by `co init`; refresh: `co skills index`; remove: `co skills index --remove`
- You have `co`, the ConnectOnion CLI. Below is every top-level command.
- For outside services (...), handing work to someone or another machine, or memory: run `co commands` and read `co <cmd> --help` before using a browser or writing a script.
- Don't look for credentials yourself: run the command; if a key is missing, it says how to add it.

co linear — Linear issues from the terminal, with your personal API key: list, read, search, create, update, comment.
...
<!-- co:end -->
```

목록은 CLI 자체에서 생성합니다. 보이는 최상위 명령어마다 한 줄씩이고, 숨겨졌거나 지원 중단된 명령어는 빼며, 실험 기능에는 표시를 붙입니다. 그래서 `co`에 실제로 있는 것과 어긋날 수 없습니다. 하위 명령어는 `co <cmd> --help`에 있습니다. 약 56줄, 약 1,100토큰입니다.

세 가지가 모두 같은 함수를 통해 이 목록을 최신으로 유지합니다.

- `co init`, `co init ./`, `co create`, `co setup`은 목록을 쓰고 `co skills link`를 실행합니다. 다시 실행하면 내 스킬 디렉터리를 교체하지 않고 빠진 부분을 복구합니다.
- 에이전트가 시작될 때마다(`host()`이므로 `co ai`도 포함) 버전 표시가 설치된 버전과 다르면 새로 고치고, 바꾼 파일마다 한 줄을 출력합니다. 블록이 최신이면 버전 표시만 읽습니다. `~/.codex`도 `~/.claude`도 없는 서버(`co deploy --to` 호스트, Docker, CI)는 절대 건드리지 않습니다.
- `co doctor`는 블록이 없거나 오래되었으면 **Skills → Command index** 아래에 `Next: co skills index`와 함께 알려 줍니다.

이 명령이 만들었고 다른 내용이 없는 파일은 `--remove`로 삭제되며, 그 밖의 경우에는 블록만 지워집니다.

### `co skills manifest`

스킬 디렉터리에서 스킬 메타데이터를 만들어 `agent.json["skills"]`에 병합합니다. 게시 워크플로는 스킬 프런트매터를 직접 파싱하지 않고 이것을 사용합니다.

```bash
# Default: scan ~/.co/skills/ → merge into ~/.co/agent.json
co skills manifest

# Scan a different directory
co skills manifest --path ./skills

# Optional standalone JSON export for debugging
co skills manifest -o ./skills-metadata.json

# Merge into a specific agent.json (replaces skills[], strips signature)
co skills manifest --path ./skills -o agent.json

# Print to stdout instead of writing
co skills manifest --stdout
```

**기본값**:

- `--path` → `~/.co/skills/`
- `--out` → `~/.co/agent.json`

`index.json`과 `agent.json`은 용도가 다릅니다.

- `index.json`: 스킬이 *어디에서 왔는지*(모든 에이전트 디렉터리의 원본 경로). `discover`가 씁니다
- `agent.json.skills`: *내 라이브러리에* 무엇이 있는지, 게시에 필요한 형태로 기록

`agent.json`에 병합하면 내용이 바뀌어 다시 서명해야 하므로 기존 `signature` / `signer` 필드가 제거됩니다. 새 항목은 `publish: false`를 씁니다. 새로 고칠 때는 기존 게시 설정, 스킬별 추가 메타데이터, 본문이 이 라이브러리 밖에 있는 직접 관리 항목을 보존합니다.

**출력 형태:**

```json
[
  {"name": "ship-feature", "description": "Ship a feature end-to-end...", "publish": false},
  {"name": "tweet", "description": "Post a tweet or thread to X...", "publish": false}
]
```

**옵션:**

| 옵션 | 짧은 형태 | 설명 |
| --- | --- | --- |
| `--path` | `-p` | 훑을 스킬 디렉터리(기본값 `~/.co/skills/`) |
| `--out` | `-o` | 출력 파일(기본값은 `~/.co/agent.json`에 병합). `agent.json`이 아니면 독립된 JSON을 씁니다 |
| `--stdout` |  | 파일에 쓰지 않고 JSON을 stdout에 출력 |

### `co skills list`

현재 `~/.co/skills/`에 설치된 스킬을 나열합니다. 하위 명령어 없이 `co skills`만 입력하면 기본으로 실행됩니다.

```bash
co skills list
```

## 소스

| 소스 ID | 루트 | 구조 |
| --- | --- | --- |
| `co-project` | `./.co/skills/` | `<name>/SKILL.md` |
| `co-user` | `~/.co/skills/` | `<name>/SKILL.md` |
| `claude` | `~/.claude/skills/` | `<name>/SKILL.md` |
| `codex` | `~/.codex/skills/` | `<name>/SKILL.md` |
| `cursor` | `~/.cursor/rules/` | `<name>.mdc` |
| `kiro` | `~/.kiro/steering/` | `<name>.md` |

없는 루트는 조용히 건너뜁니다. 새 에이전트를 추가하려면 `connectonion/cli/commands/skills_commands.py`의 `SOURCES` 테이블만 확장하면 됩니다.

## 색인 형식

`~/.co/skills/index.json`:

```json
{
  "generated_at": "2026-05-13T20:45:00+00:00",
  "sources": ["co-project", "co-user", "claude", "codex", "cursor", "kiro"],
  "skills": [
    {
      "name": "ship-feature",
      "description": "Ship a feature end-to-end — update tests, docs, docs-site, then release to PyPI…",
      "source": "claude",
      "path": "/Users/you/.claude/skills/ship-feature/SKILL.md"
    }
  ]
}
```

색인은 **데이터베이스가 아니라 캐시**입니다. `discover`를 실행할 때마다 다시 생성되므로 오래된 항목은 자동으로 사라집니다.

## 전체 흐름

```
co skills discover                              ← scan agent dirs → index.json
co skills copy --all                            ← materialize ~/.co/skills/
co skills manifest                              ← merge skill metadata into ~/.co/agent.json
co ai                                           ← auto-loads .co/skills/ and ~/.co/skills/
co setup                                        ← run the full setup sequence
publish workflow                               ← sign + announce ~/.co/agent.json
```

`co skills copy`를 실행하고 나면 `co_ai` 스킬 로더(`cli/co_ai/skills/loader.py::discover_skills()`)가 그 스킬을 사용자 수준 스킬로 자동 인식합니다. 런타임 `skills` 플러그인도 `.co/skills/`, `.claude/skills/`, `~/.co/skills/`, `~/.claude/skills/`를 우선순위에 따라 확인합니다.

## 관련 문서

- [co copy](/cli/copy): 내장 도구/플러그인/스킬/프롬프트 복사(다른 명령, 비슷한 개념)
- [스킬 개요](/features/skills): 스킬이 에이전트를 확장하는 방식
- [스킬 플러그인](/useful-plugins/skills): 런타임 자동 탐색

프리뷰 1.9.3rc26에서는 초기화를 다시 실행하면 이전에 설치된 ConnectOnion 패키지를 가리키는 번들 스킬 심볼릭 링크도 새로 고칩니다. 개인 스킬 디렉터리와, 설치된 패키지 구조 바깥을 가리키는 링크는 보존됩니다. 로컬 프로필에서 빠진 필드는 기본값으로 채워집니다. 잘못된 스킬 메타데이터는 그대로 두고 고치는 방법을 알려 줍니다. 네 가지 진입 명령이 모두 이 준비 과정을 공유합니다.
