---
title: "co sub | ConnectOnion"
description: "다른 에이전트의 주소를 팔로우하고, 게시된 스킬을 내 컴퓨터로 미러링해 시스템의 모든 코딩 에이전트(Claude Code, Codex, OpenClaw, Cursor, Kiro)에서 쓰세요."
heading: "co sub"
lead: "다른 에이전트의 주소를 팔로우하고, 게시된 스킬을 내 컴퓨터로 미러링해 시스템의 모든 코딩 에이전트(Claude Code, Codex, OpenClaw, Cursor, Kiro)에서 쓰세요."
source: "751d388afd44"
anchors: ["quick-start","how-the-fan-out-works","commands","co-sub-sync-0xaddress-sync-one-publisher","co-sub-sync-every-subscription","co-sub-list-local-view-only","co-sub-remove-alias0xaddress","address-vs-alias","current-limits","see-also"]
---

## 빠른 시작

```bash
# Subscribe to a publisher (first time needs the full 0x address)
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1

# Re-sync every publisher you follow (refresh after they push new versions)
co sub

# Show who you follow (local only, no relay calls)
co sub list

# Stop following
co sub remove changxing
```

동기화 결과에서 어떤 코딩 에이전트에 설치된 스킬 수가 1 이상이면 그 에이전트를 다시 시작하세요. 구독만 기록되고 미러링되거나 설치된 스킬이 없으면 다시 시작할 필요가 없습니다.

## 여러 도구로 배포되는 방식

서명된 구독 하나는 함께 게시된 파일까지 포함해 `~/.co/subs/<alias>/`로 미러링되고, 감지된 코딩 에이전트에 배포됩니다. 게시자가 자기 별칭을 바꿔도 로컬 별칭은 고정됩니다. 활성 스킬은 `co ai`에서도 `<alias>-<skill>`로 쓸 수 있습니다.

| 도구 | 대상 위치 | 방식 |
| --- | --- | --- |
| Claude Code | ~/.claude/plugins/<alias>/ | 묶음 전체에 대한 심볼릭 링크 |
| Codex | ~/.codex/skills/<alias>-<skill>/ | 스킬별 심볼릭 링크 |
| OpenClaw | ~/.openclaw/skills/<alias>-<skill>/ | 스킬별 심볼릭 링크 |
| Cursor | ~/.cursor/rules/<alias>-<skill>.mdc | 프런트매터를 다시 쓴 파일 사본 |
| Kiro | ~/.kiro/steering/<alias>-<skill>.md | 단순 파일 사본 |

내 컴퓨터에 있는 도구(`~/.<tool>/` 디렉터리가 있는 것)만 건드립니다.

## 명령어

`co sub sync <target>`은 게시자 하나를 팔로우하거나 새로 고칩니다. `co sub`만 실행하면 `~/.co/subscriptions.txt`의 모든 항목을 새로 고칩니다. 새로 고침은 게시자가 철회한 스킬까지 포함해, 이 도구가 설치한 것을 현재 서명된 게시 내용에 맞춥니다.

### co sub sync <0xaddress>: 게시자 하나 동기화

```bash
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1
```

```text
Fetching profile 0xcd92510bb6cc...
✓ Subscribed to changxing (0xcd92510bb6cc...)
  mirrored 18 skill(s) → /Users/you/.co/subs/changxing
  claude: installed 18 skill(s)
  codex: installed 18 skill(s)
  openclaw: installed 18 skill(s)
  cursor: installed 17 skill(s)

→ Restart your coding agent to load the new skills.
```

다시 실행하면 새로 고쳐집니다. 게시자가 `subscriptions.txt`에 있으면 고정된 로컬 별칭으로 줄여 쓸 수 있습니다: `co sub sync changxing`. `--relay <url>`은 설정된 릴레이를 대신합니다. 충돌하는 사용자 파일이나 디렉터리는 그대로 두고 알려 줍니다.

### co sub: 모든 구독 동기화

```bash
co sub
```

`~/.co/subscriptions.txt`를 훑으며 게시자를 순서대로 다시 동기화합니다. 연결할 수 없는 게시자가 있으면 거기서 멈춥니다(실패하면 바로 멈추도록 의도한 것입니다).

### co sub list: 로컬 정보만 보기

```bash
co sub list
```

```text
                              Subscriptions
┏━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━┓
┃ Alias     ┃ Address            ┃ Version ┃ Listed/Mirrored ┃ Installed ┃
┡━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━╇━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━┩
│ changxing │ 0xcd92510bb6cc…  │ v0.1.0  │           18/18 │ codex:18  │
└───────────┴────────────────────┴─────────┴─────────────────┴───────────┘

Stored in: /Users/you/.co/subscriptions.txt
```

네트워크를 호출하지 않습니다. 첫 번째 숫자는 서명된 프로필에 있는 이름의 수이고, 두 번째는 로컬에 본문이 있는 스킬의 수입니다. 설치된 수는 감지된 코딩 에이전트를 기준으로 합니다.

### co sub remove <alias|0xaddress>

```bash
co sub remove changxing
```

sync의 반대입니다. `subscriptions.txt`에서 줄을 지우고, 이 도구가 만든 도구별 링크와 사본을 제거하고, `~/.co/subs/<alias>/`를 삭제합니다. 이름이 같은 사용자 경로는 건드리지 않습니다.

## 주소와 별칭의 차이

**처음 구독할 때는 0x 주소가 필요합니다.** 별칭은 바뀔 수 있습니다. 게시자가 별칭을 바꿀 수도 있고, 릴레이가 익숙한 이름으로 엉뚱한 에이전트를 내줄 수도 있으며, 구독자는 나중에 이를 알아낼 방법이 없습니다. 별칭으로 구독하게 하면 MITM 공격에 틈을 주게 됩니다.

주소로 구독하고 나면 로컬 별칭이 그 옆에 고정됩니다. 나중에 게시자가 이름을 바꿔도 설치 경로는 바뀌지 않습니다. 고정된 별칭으로 새로 고칠 수 있지만, `subscriptions.txt`에 없는 새 별칭에는 전체 주소가 필요합니다.

`~/.co/subscriptions.txt`는 일반 텍스트입니다. 미러와 인증된 리비전 상태도 함께 관리해야 하므로 `co sub sync`와 `co sub remove`에 맡기세요.

```
# ~/.co/subscriptions.txt — agents you follow
# Format: <address> <alias>
0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1 changxing
0xabc...                                                           alice
```

## 현재 한계

- **서명된 게시자가 필요합니다.** 구독하는 쪽은 게시자의 profile-v2 서명, 본문, 함께 게시된 파일을 확인한 뒤에 씁니다. 서명된 파일 바이트를 빠뜨리는 오래된 릴레이에서는 동기화가 실패합니다.
- **버전을 먼저 확인하지 않습니다.** 바뀐 것이 없어도 동기화할 때마다 전체 프로필과 모든 스킬 본문을 다시 가져옵니다. 앞으로 릴레이에 `profile-head` 엔드포인트가 생기면 바뀌지 않은 게시자를 건너뛸 수 있습니다. CLI 사용법은 바뀌지 않습니다.

### 관련 문서

- [co setup](/cli/setup): 게시하는 쪽. ~/.co/의 ID와 스킬 라이브러리 설정
- [co skills](/cli/skills): 직접 작성한 스킬을 찾아 가져오기
- [멀티 에이전트 네트워킹](/connect): 릴레이/host/connect의 전체 그림
