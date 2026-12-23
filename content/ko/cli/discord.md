---
title: "Discord CLI: 채널 읽기와 서버 관리(co discord) | ConnectOnion"
description: "내가 소유한 봇으로 쓰는 실험 단계 Discord(디스코드) CLI입니다. 채널을 읽고, 메시지를 올리고, 역할과 멤버를 관리하세요. 서버 변경은 미리보기부터 보여 줍니다."
heading: "Discord CLI(`co discord`)"
source: "f54074982278"
anchors: ["read-messages-already-on-this-computer","preview-a-history-import","connect-a-server","preview-apply-and-verify","inbox","bot-inbox-setup","as-your-own-account-experimental","what-a-message-looks-like","sending","when-the-connection-drops","upgrades-reach-the-listener"]
---

**실험 기능입니다.** 서버 관리에는 봇을 쓰세요. 개인 계정을 연결해도 인박스에서 쓰는 ID만 바뀝니다. 관리용 ID는 `co discord bot`으로, 인박스는 `co discord check`로 확인하세요.

## 이미 이 컴퓨터에 있는 메시지 읽기

```bash
co discord inbox --dm --since 7d --json
co discord search "agenda" --dm -n 10
co discord read 345 --json
co discord chats
co discord inbox --chat 234 --sender Ellis
```

이 조회 명령은 이미 처리한 메시지를 포함해 로컬에서 받은 메시지를 읽습니다. 대기열은 건드리지 않고 리스너도 시작하지 않습니다. 메시지 ID와 채널 ID는 내 결과에 나온 것을 쓰세요. 목록은 최신 시각부터 보여 줍니다. 로컬 저장소에는 이 컴퓨터에서 이전에 연결했을 때의 기록이 들어 있을 수 있습니다.

`--dm`은 확인된 개인 일대일 DM만 포함합니다. 그룹 DM, 서버 채널, 봇 DM, 유형을 알 수 없는 예전 메시지는 제외됩니다. 수신 대기를 멈춘 동안에는 공백이 생깁니다. 내가 보낸 메시지를 포함해 더 오래된 메시지는 Discord 앱에서 확인하세요. 로컬 결과가 비어 있다고 해서 로그 밖에 메시지가 없다는 뜻은 아닙니다. 현재 연결은 `co discord check`로 확인하세요.

번들된 **co-discord** 스킬이 Codex와 Claude Code를 안내합니다. 이 스킬만 링크하려면 `co skills link --only co-discord`를, 번들 스킬을 모두 링크하려면 `co skills link`를 실행하세요. 두 소스 모두 `co skills discover --no-save`로 확인할 수 있습니다.

## 대화 기록 가져오기 미리보기

Discord는 [개인 계정 자동화를 금지](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots)하며 해당 계정을 폐쇄할 수 있습니다. 이런 위험 없이 공백을 확인하려면 Discord 앱을 쓰세요. 아래 명령은 오프라인 미리보기입니다.

```bash
co discord backfill --limit 20
co discord backfill --chat 234 --before 345 --limit 20
```

`--yes`를 붙이면 연결된 개인 계정으로 Discord에 접속해 이 컴퓨터에 일반 텍스트로 저장합니다. 기본값은 최근 일대일 DM 하나에서 최신 기록 50개를 훑는 것입니다. `--chats`로 대화를 최대 10개까지 고르거나 `--chat`으로 DM 채널 ID 하나를 지정하세요. 한 번에 최대 `--limit`개(1~1000)의 기록을 훑으며, 양쪽이 보낸 메시지와 읽을 수 있는 텍스트가 없는 기록도 포함됩니다. 더 이전으로 계속 가려면 반환된 chat ID와 before ID를 쓰세요. 가득 찬 페이지가 마지막 페이지일 수도 있습니다. 거부되거나 요청 제한에 걸리면 자동으로 재시도하지 않고 가져오기를 멈춥니다.

```bash
co discord inbox --dm --include-sent
co discord search "agenda" --dm --include-sent --json
```

보관 기록에는 메시지 텍스트와 첨부 파일 자리표시가 남습니다. 봇, 웹훅, 빈 이벤트는 건너뜁니다. 첨부 파일을 다운로드하지 않으며, 나중에 수정된 텍스트를 반영하지도 않습니다. 다시 가져오면 ID가 같은 항목은 건너뛰고, 실시간 대기열 항목은 건드리지 않으며, 읽음 확인도 보내지 않습니다. 연결을 해제해도 기록은 디스크에 남습니다. 리스너는 여전히 실시간 메시지만 처리합니다.

## 서버 연결하기

1. [Discord Developer Portal](https://discord.com/developers/applications)에서 봇을 만드세요.
2. `co discord setup`을 실행해 저장 위치를 확인하세요. 그런 다음 `co discord setup --yes`를 실행하고, 입력이 보이지 않는 프롬프트에 봇 토큰을 붙여 넣으세요. 검증이 끝나면 선택한 env 파일(보통 `~/.co/keys.env`)의 `DISCORD_BOT_TOKEN`을 교체합니다. 셸에서 덮어쓴 값이 있으면 먼저 해제해야 합니다.
3. setup이나 `co discord bot`이 알려 준 설치 링크를 열어 서버를 고르고, 필요한 권한을 Server Settings에서 부여하세요. 링크는 추가 권한을 하나도 요청하지 않습니다. 역할을 바꾸려면 봇의 역할을 관리할 역할보다 위에 두세요. 멤버를 나열하려면 Server Members Intent가 필요합니다.
4. `co discord server list`를 실행하세요. 아래 예제의 ID는 내 결과에 나온 ID로 바꾸세요. 서버 명령은 인박스 리스너 없이도 동작합니다.

| 목적 | 시작할 명령 |
| --- | --- |
| 서버, 감사 로그, 이벤트, 활성 스레드, 이모지 살펴보기 | `co discord server --help` |
| 채널과 카테고리 관리, 기록 읽기, 메시지 고정 또는 보내기 | `co discord channel --help` |
| 역할 생성, 수정, 삭제 | `co discord role --help` |
| 역할 할당, 별명과 타임아웃 설정, 추방, 차단, 차단 해제 | `co discord member --help` |
| 초대 나열, 생성, 취소 | `co discord invite --help` |

## 미리 보고, 적용하고, 확인하기

봇 관리 변경은 `--yes`를 붙이지 않으면 모두 오프라인 미리보기입니다. 미리보기는 로컬 인자만 검사하고, 접근 권한은 적용할 때 Discord가 확인합니다. 확정하기 전에 대상 ID를 확인하세요. **인박스의 `send`와 `reply`는 즉시 전송됩니다.**

```bash
co discord server list
co discord channel list 123
co discord channel create 123 notes --reason "Weekly meeting notes"
co discord channel create 123 notes --reason "Weekly meeting notes" --yes
co discord channel list 123 --json
```

```bash
co discord member list 123 --limit 50
co discord role list 123
co discord member grant 123 345 456
co discord member show 123 345
co discord member timeout 123 345 10
co discord member timeout 123 345 0
co discord invite create 234 --uses 1 --hours 24
```

`--permissions`로 역할을 수정하면 10진수 권한 비트필드 전체가 교체됩니다. 부여와 회수는 멤버의 역할을 한 번에 하나씩 바꿉니다. 타임아웃을 0분으로 하면 해제됩니다. 사용자를 차단해도 메시지 기록은 보존됩니다. 초대 코드는 비공개로 다루세요.

```bash
co discord channel history 234 --limit 20
co discord channel send 234 "New release"
co discord edit 345 "Updated release" --channel 234
co discord react 345 "👍" --channel 234
co discord react 345 "👍" --channel 234 --remove
co discord channel pin 234 345
co discord delete 345 --channel 234
```

실시간 기록에서 얻은 메시지 ID에는 `--channel`을 함께 쓰세요. 없으면 CLI가 로컬 인박스 로그에서 채널을 찾습니다. 메시지는 작성자만 수정할 수 있습니다. 다른 사람의 메시지를 삭제하려면 Manage Messages 권한이 필요합니다. 채널 기록과 서버 목록은 한 페이지만 반환합니다. 커서는 해당 명령의 도움말을 확인하세요.

모든 관리 명령은 `--json`을 지원하며, 결과 하나는 stdout으로, 안내는 stderr로 나갑니다. 종료 코드 0에는 미리보기도 포함됩니다. 1은 요청이나 저장 실패, 2는 잘못된 입력, 3은 봇 토큰 없음을 뜻합니다. 시간 초과가 나면 쓰기를 반복하기 전에 서버를 확인하세요. HTTP 429이면 안내된 시간만큼 기다리세요. CLI는 관리 쓰기를 절대 자동으로 재시도하지 않습니다.

## 인박스

내가 소유한 Discord 봇, 또는 (실험 기능이며 Discord 약관에 어긋나는) 내 계정을 파일 디렉터리로 바꿉니다. 봇이 볼 수 있는 모든 메시지는 로그의 한 줄이자 대기열의 파일 하나가 되므로, 파일을 읽을 수 있는 것이라면 무엇이든 답할 수 있습니다. 플랫폼만 다를 뿐 동사는 [`co feishu`](feishu.md)와 같습니다.

```bash
co discord check                        # token, listener, connection, unread count
co discord listen                       # hold the Gateway connection; every message → ~/.co/inbox/discord/
co discord receive                      # block for the next message, take it, print one JSON line
echo "on it" | co discord reply 123456789012345678   # a reply to that message, in its channel
co discord send 234567890123456789 "deployment finished"
co discord done 123456789012345678      # took it, decided not to answer
co discord consume -- claude -p         # one command per message, stdout is the reply
co discord ls                           # what is waiting
co discord chats                        # which channels have spoken
co discord log -f                        # everything, as it arrives
```

리스너가 Discord의 Gateway로 직접 연결하므로 열어야 할 공개 엔드포인트가 없고, OpenOnion 자격 증명도 쓰이지 않습니다.

### 봇 인박스 설정

1. [https://discord.com/developers/applications](https://discord.com/developers/applications)에서 애플리케이션을 만든 다음 **Bot** 페이지에서 봇을 추가하세요.
2. 같은 페이지의 **Privileged Gateway Intents** 아래에서 **Message Content Intent**를 켜세요. 켜지 않으면 Discord가 코드 4014로 연결을 닫고, `co discord listen`은 이유를 알리며 멈춥니다.
3. View Channels, Read Message History, Send Messages 권한으로 봇을 서버에 초대하세요(OAuth2 → URL Generator, scope `bot`).
4. 토큰을 전역 자격 증명 파일에 넣으세요.

   ```dotenv
   # ~/.co/keys.env
   DISCORD_BOT_TOKEN=...
   ```

토큰은 로컬 프로세스만 읽습니다. OpenOnion으로 보내거나, 인박스에 기록하거나, 오류에 포함하는 일은 절대 없습니다. `co status`와 `co keys`는 토큰을 찾았는지만 보여 주고 값은 숨깁니다.

## 내 계정으로 사용하기(실험 기능)

> **경고.** 이 기능은 일반 사용자 계정을 자동화합니다("셀프봇"). Discord 약관이 금지하는 행위이며([지원 문서 115002192352](https://support.discord.com/hc/articles/115002192352)), Discord는 이를 이유로 계정을 제한하거나 폐쇄할 수 있습니다. **먼저 버려도 되는 계정을 연결해** 1~2주 정도 써 본 다음에 중요한 계정을 연결하세요.

```bash
co discord link --yes                 # shows a QR; scan it with the Discord phone app
co discord link --token --yes         # or paste a token (hidden input, or piped on stdin)
co discord check                      # says "acting as your own Discord account @you"
co discord listen                     # DMs and group DMs → ~/.co/inbox/discord/
co discord reply 123456789012345678 "yes, after lunch"
```

`link`는 위 경고를 출력하며, `--yes`를 붙이거나 프롬프트에서 `y`를 입력해야 진행됩니다. QR은 Discord 자체의 "Log in with QR code"입니다. 휴대폰에 로그인할 계정이 표시되고, 거기서 확인하면 co만 쓰는 새 세션의 토큰을 받습니다. Discord가 캡차를 요구하면 co는 이를 알리고 아무것도 연결하지 않습니다. 이때는 `--token`을 쓰세요. `~/.co/keys.env`에 `DISCORD_USER_TOKEN=...`을 넣어도 됩니다. 다른 클라이언트가 쓰지 않는 토큰을 사용하세요. 한 세션을 두 클라이언트가 함께 쓰면 계정이 의심 대상으로 표시됩니다.

토큰은 `~/.co/inbox/discord/user-session.json`에 보관되며 나만 읽을 수 있습니다(모드 0600). 이 토큰은 계정에 대한 전체 접근 권한입니다. 연결을 해제하려면 파일을 삭제하세요. 파일이 있는 동안 인박스 작업은 연결된 계정을 사용합니다. 서버 관리와 `channel send`, `edit`, `delete`, `react`는 항상 봇을 사용합니다.

하는 일과 하지 않는 일:

- 다이렉트 메시지와 그룹 DM을 **받습니다**. 서버의 메시지는 채널 id가 `~/.co/keys.env`의 `DISCORD_USER_CHANNELS=<id>,<id>`에 있지 않으면 무시합니다. 계정 자신의 메시지는 대기열에 넣지 않습니다.
- 계정에 이미 있는 DM과 그룹 DM(리스너가 파악합니다), 그리고 허용 목록에 있는 채널에서만 **답장하고 보냅니다**. 메시지를 보내기 전마다 "입력 중…"을 표시하고, 길이에 따라 늘어나는 시간만큼 잠시 기다립니다.
- 전송을 채널당 분당 3회, 전체 분당 10회로 **제한합니다**. 한도를 넘는 전송은 대기열에 넣지 않고 거부합니다.
- 새 DM 열기, 친구 요청 보내기, 서버 가입, 그 밖의 채널에 게시하기를 **거부합니다**. 계정 폐쇄로 이어지는 행동들입니다.
- Discord가 이의를 제기하면 **완전히 멈춥니다**. 401, "account disabled"나 "verify your account" 응답, 캡차, Gateway 종료 코드 4004가 여기에 해당합니다. co는 리스너를 멈추고 이유를 `user-stopped.json`에 기록하며, 스스로 다시 로그인하지 않습니다. 공식 앱에서 계정 문제를 해결한 다음 `co discord link --yes`를 다시 실행하세요.
- Gateway에는 웹 클라이언트(Chrome, 오프라인 표시)로 자신을 알립니다. 이때 내세우는 클라이언트 빌드는 `connectonion/inbox/discord_user.py`의 상수 하나이며, Discord가 새 빌드를 내놓으면 구식이 됩니다.

## 메시지의 형태

```json
{"id":"123456789012345678","chat":"234567890123456789","thread":null,
 "sender":"456789012345678901","sender_name":"Ellis","text":"@OpsBot check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-05T05:00:00.000000+00:00"}
```

- **`id`**: Discord의 메시지 id이며 플랫폼 전체에서 고유합니다.
- **`chat`**: 채널 id입니다. Discord에서는 스레드도 하나의 채널이므로, 스레드 안의 메시지는 `chat`이 그 스레드의 id이고 거기에 답장하면 스레드 안에 답이 달립니다.
- **`mentioned`**: 다이렉트 메시지이면 true이고, 서버에서는 메시지가 봇을 멘션하거나 봇의 메시지에 답장했을 때 true입니다. 역할 멘션과 `@everyone`은 해당하지 않습니다.
- **`kind`**: `text`이거나, 텍스트 없는 첨부 파일이면 `image` / `audio` / `video` / `document`입니다. 이때 텍스트는 `[image]`와 같은 식이 됩니다. 파일은 아직 다운로드하지 않습니다.
- 봇(이 봇 포함)과 웹훅이 보낸 메시지는 기록하지 않습니다.

## 보내기

답장은 대상 메시지를 참조할 뿐 누구에게도 알림을 보내지 않습니다. 텍스트에 무엇이 적혀 있든 답장받는 사람, 역할, `@everyone` 모두 마찬가지입니다. Discord의 메시지 길이 한도는 2000자이며, 더 긴 메시지는 보내기 전에 거부합니다. 요청 제한(HTTP 429)은 한 번까지 기다렸다가 재시도하고, 두 번째는 보고합니다.

답장에는 메시지와 텍스트에서 만든 nonce가 붙습니다. 그래서 시간 초과 뒤에 재시도한 답장은 두 번 게시되지 않고, Discord가 이미 게시한 메시지를 돌려줍니다. `co discord reply --again`은 의도적으로 두 번째로 게시하는 것이며 새 nonce를 받습니다.

## 연결이 끊어지면

리스너는 Discord가 요청한 간격으로 하트비트를 보냅니다. 하트비트에 응답이 없으면 더 이상 메시지를 전달하지 않는 연결을 기다리지 않고 직접 소켓을 닫은 뒤, 다시 연결해 세션을 **재개**하고, Discord는 놓친 내용을 다시 보내 줍니다. 인박스에 이미 있는 메시지가 다시 오면 중복으로 로그에 남기고 대기열에는 다시 넣지 않습니다. 세션 상태는 메모리에만 있으므로 리스너를 완전히 다시 시작하면 처음부터 새로 식별합니다. 아무것도 실행되지 않는 동안 도착한 내용은 다시 받지 못합니다.

다시 연결해도 해결되지 않는 종료도 있습니다. 이때 `listen`은 할 일을 알려 주며 종료 코드 3으로 끝납니다. 4004(토큰 거부), 4014(Message Content intent 꺼짐), 그리고 샤딩과 intent 오류인 4010~4013입니다.

## 업그레이드가 리스너에 반영되는 방식

실행 중인 리스너는 시작할 때의 코드를 계속 씁니다. 그래서 업그레이드한 뒤에는 진행 중인 전송이 없을 때 그 자리에서 스스로 다시 시작하며, 두 버전이 다른 동안에는 `check`가 둘 다 표시합니다. 버전 추적이 생기기 전에 시작한 리스너는 그렇게 할 수 없으니 명령 하나로 교체하세요.

```bash
co discord listen --restart     # stop the running listener, start a background one on the installed code
```

세부 사항은 모든 서비스에서 같습니다. [WhatsApp: 업그레이드가 리스너에 반영되는 방식](whatsapp.md#upgrades-reach-the-listener)을 참고하세요.

내 에이전트가 답하게 하려면 Feishu와 똑같이 `~/.co/host.yaml`의 `listen:` 아래에 채널을 `discord`로 추가하고 `co ai`를 실행하세요.
