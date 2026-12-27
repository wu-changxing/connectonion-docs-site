---
title: "Slack CLI: 읽기, 검색, 답장(co slack) | ConnectOnion"
description: "내가 소유한 앱으로 채널 기록을 읽고, 메시지를 검색하고, 스레드에 답장하는 실험 단계 Slack(슬랙) CLI입니다. 공개 URL이 필요 없습니다."
heading: "Slack CLI(`co slack`)"
source: "d7d68ccdec9c"
anchors: ["setup","by-hand","what-lands","what-a-message-looks-like","sending","reading-the-workspace","when-the-connection-drops","upgrades-reach-the-listener"]
---

> **실험 기능입니다.** `co slack`은 가짜 서버로만 테스트했고 아직 실제 워크스페이스에서는 테스트하지 않았습니다. 수정, 삭제, 반응은 구현되지 않았으며 실행하면 그렇게 알려 줍니다. 각자 자기 워크스페이스에서 수신 대기와 답장을 써 볼 수 있도록 1.8.9에 포함했습니다. 문제가 생기면 알려 주세요. 읽기 동사(`channels`, `history`, `thread`, `search`)와 `co auth slack`은 더 최근에 추가되었고, 마찬가지로 실제 워크스페이스에서 테스트하지 않았습니다.

내가 소유한 Slack 앱을 파일 디렉터리로 바꿉니다. 봇이 볼 수 있는 모든 메시지는 로그의 한 줄이자 대기열의 파일 하나가 되므로, 파일을 읽을 수 있는 것이라면 무엇이든 답할 수 있습니다. 플랫폼만 다를 뿐 동사는 [`co discord`](discord.md)와 같습니다.

```bash
co slack check                          # both tokens, listener, connection, unread count
co slack listen                         # hold the Socket Mode connection; every message → ~/.co/inbox/slack/
co slack receive                        # block for the next message, take it, print one JSON line
echo "on it" | co slack reply C0123456789:1727500000.123456   # a reply, in that message's thread
co slack send C0123456789 "deployment finished"
co slack done C0123456789:1727500000.123456   # took it, decided not to answer
co slack consume -- claude -p           # one command per message, stdout is the reply
co slack ls                             # what is waiting
co slack chats                          # which channels have spoken
co slack log -f                         # everything, as it arrives

co slack channels                       # the channels and DMs the bot is in, from Slack
co slack history ops -n 20              # what #ops said lately, oldest first
co slack thread C0123456789:1727500000.123456   # a message and its replies
co slack search "deploy failed" --in ops       # needs SLACK_USER_TOKEN
```

리스너는 Slack의 **Socket Mode**를 사용합니다. WebSocket으로 Slack에 직접 연결하므로 공개 URL도, 열린 포트도, OpenOnion 자격 증명도 필요 없습니다.

## 설정

```bash
co auth slack
```

이 명령은 이미 작성된 매니페스트로 앱을 만드는 링크를 출력합니다. Socket Mode가 켜져 있고, 이벤트가 구독되어 있고, Messages 탭이 켜져 있고, 인박스와 읽기 동사에 필요한 스코프가 모두 들어 있습니다. 그다음에는 몇 번 클릭하고 세 번 붙여 넣으면 됩니다.

1. 링크를 여세요. Slack에 매니페스트가 이미 들어간 **Create from a manifest**가 나타납니다(실제 워크스페이스에서 확인했습니다). 워크스페이스를 고르고 **Next**, **Create**를 차례로 클릭하세요. Slack이 보여 주는 두 경고 "This manifest was created by a 3rd party"와 "Socket Mode … requires additional setup"은 정상이며, 3단계가 바로 그 추가 설정입니다. (양식이 비어 있으면 **From a manifest** → JSON을 고르고 출력된 매니페스트를 붙여 넣으세요.)
2. **Install App** → **Install to Workspace** → **Allow**. **Bot User OAuth Token**(`xoxb-…`)을 복사하고, `co slack search`를 쓰려면 **User OAuth Token**(`xoxp-…`)도 복사하세요.
3. **Basic Information** → **App-Level Tokens** → **Generate Token and Scopes**에서 `connections:write`를 추가하고 `xapp-…` 토큰을 복사하세요. 이 토큰은 매니페스트로 만들 수 없습니다.

각 토큰은 입력이 보이지 않는 프롬프트로 받으며, 절대 인자로 받지 않습니다(셸 기록에 남기 때문입니다). 터미널이 없으면 순서에 상관없이 파이프로 넘기세요. 접두사로 구분합니다.

```bash
printf '%s\n' "$BOT" "$APP" "$USER" | co auth slack
```

무엇이든 저장하기 전에 모든 토큰을 Slack에서 확인합니다. 봇 토큰과 사용자 토큰은 `auth.test`로, 앱 수준 토큰은 `apps.connections.open`으로 확인합니다. Slack이 거부하는 토큰이 있으면 종료 코드 1로 끝나고 아무것도 저장하지 않습니다. 토큰에 빠진 스코프(Slack의 `x-oauth-scopes` 헤더에서 읽음)는 그것을 추가하는 단계와 함께 나열하며, 동작하는 토큰은 그대로 저장합니다. 저장 위치는 선택한 env 파일입니다(`co --env-file`로 바꾸지 않으면 `~/.co/keys.env`).

```dotenv
SLACK_BOT_TOKEN=xoxb-...     # reads channels, posts replies
SLACK_APP_TOKEN=xapp-...     # opens the Socket Mode connection
SLACK_USER_TOKEN=xoxp-...    # optional: co slack search runs as you
```

프롬프트에서 Enter를 누르면 이미 설정된 토큰을 유지합니다. 그래서 나중에 사용자 토큰을 추가하려고 다시 실행해도 다른 것은 바뀌지 않습니다.

그런 다음 봇이 듣거나 읽어야 할 모든 채널에 봇을 초대하세요. 해당 채널에서 `/invite @YourBot`을 입력하면 됩니다. `co slack check`는 두 토큰을 모두 테스트하고, 봇 토큰에 빠진 읽기 스코프를 알려 줍니다.

토큰은 로컬 프로세스만 읽습니다. OpenOnion으로 보내거나, 인박스에 기록하거나, 오류에 포함하는 일은 절대 없습니다. `co status`와 `co keys`는 토큰을 찾았는지만 보여 주고 값은 숨깁니다.

### 직접 만들기

매니페스트로 만든 앱은 손으로 직접 만드는 앱과 같습니다.

| 앱 설정 위치 | 내용 |
| --- | --- |
| Socket Mode | 켜기, `connections:write`가 있는 앱 수준 토큰 필요 |
| OAuth & Permissions → Bot Token Scopes | `chat:write`, `app_mentions:read`, `im:history`, `channels:history`, 읽기 동사용으로 `channels:read`, `groups:read`, `im:read`, `groups:history`, `users:read` |
| OAuth & Permissions → User Token Scopes | `search:read`(`co slack search`에만 필요) |
| Event Subscriptions → bot events | `message.im`, `app_mention`, 선택 사항으로 `message.channels` |
| App Home | Messages Tab 켜기, "Allow users to send … messages" 체크 |

스코프를 바꿀 때마다 Slack이 앱을 다시 설치하라고 요청합니다. 다시 설치하지 않으면 새 스코프가 토큰에 들어가지 않습니다.

## 들어오는 메시지

- **봇에게 보낸 다이렉트 메시지**: 항상, `mentioned: true`로 들어옵니다.
- **봇을 @멘션한 채널 메시지**: 항상, `mentioned: true`로 들어옵니다.
- **봇이 시작했거나 답장한 스레드의 메시지**: `message.channels`를 구독했을 때 `mentioned: true`로 들어옵니다. 그래서 매번 @멘션하지 않아도 대화를 이어 갈 수 있습니다.
- **봇이 볼 수 있는 그 밖의 채널 메시지**(`message.channels` 구독 시): Discord와 마찬가지로 `mentioned: false`로 기록되어 `log`와 `chats`에 대화방 내용이 그대로 보입니다. `co ai`와 `consume`은 봇에게 보낸 메시지에만 답합니다.
- **절대 들어오지 않는 것**: 봇(이 봇 포함)이 보낸 메시지, 수정, 삭제, 참여, 그 밖의 시스템 하위 유형.

`message.channels`와 `app_mention`이 모두 켜져 있으면 Slack은 @멘션을 이벤트마다 한 번씩, 두 번 보냅니다. 둘의 id가 같으므로 인박스에는 하나만 남습니다.

## 메시지의 형태

```json
{"id":"C0123456789:1727500000.123456","chat":"C0123456789","thread":"1727499000.000100",
 "sender":"U0123456789","sender_name":"","text":"<@U0BOT00000> check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2024-09-28T05:06:40Z"}
```

- **`id`**: `<channel>:<ts>`입니다. Slack의 `ts`는 채널 안에서만 고유하므로 id에 채널이 포함됩니다.
- **`chat`**: 채널 id입니다. 다이렉트 메시지는 `D…`, 채널은 `C…`, 비공개 채널은 `G…`입니다.
- **`thread`**: 메시지가 스레드 안에 있으면 스레드 첫 메시지의 `ts`이고, 아니면 `null`입니다.
- **`sender_name`**: Slack이 이벤트에 프로필을 포함할 때만 채워집니다. 이름을 조회하려면 다른 스코프가 필요하므로 조회하지 않습니다.
- **`kind`**: `text`이거나, 텍스트 없이 공유된 파일이면 `image` / `audio` / `video` / `document`입니다. 이때 텍스트는 `[image]`와 같은 식이 됩니다. 파일은 다운로드하지 않습니다(다운로드하려면 `files:read`가 필요합니다).

## 보내기

`co slack reply <id>`는 메시지의 **스레드 안에서** 답합니다. 메시지가 온 스레드에 답하거나, 최상위 메시지였다면 그 아래 새 스레드를 만듭니다. Slack이 직접 권장하는 방식입니다(답장이 아니라 스레드의 첫 메시지에 답하기). `co slack send <channel> "text"`는 채널 최상위에 게시하며, 그 메시지의 스레드에 게시하려면 `--reply-to <id>`를 붙이세요.

텍스트는 입력한 그대로 Slack에 전달됩니다. Slack은 마크다운이 아니라 자체 *mrkdwn*(`*bold*`, `<https://x|link>`, 누군가를 멘션하는 `<@U123>`)을 읽습니다.

Slack은 메시지를 4,000자 미만으로 유지하라고 권장하며, 40,000자를 넘으면 거부하지 않고 잘라 냅니다. 조용히 잘린 답변은 오류보다 나쁘므로 `co slack`은 40,000자를 넘는 메시지를 보내기 전에 거부합니다. 40,000자 이하의 긴 메시지에는 Slack의 "Show more"가 표시됩니다. 요청 제한(HTTP 429)은 Slack의 `Retry-After`가 말하는 만큼(최대 30초) 한 번까지 기다렸다가 재시도하고, 두 번째는 보고합니다.

Slack에는 게시에 쓸 멱등 키가 없습니다(Discord의 nonce에 해당하는 것이 Slack에는 없습니다). Slack이 받아들인 뒤 답장이 시간 초과되었다면, 재시도할 경우 두 번 게시됩니다. 먼저 스레드를 확인하세요.

`co slack edit`, `delete`, `react`는 다른 모든 서비스와 동사를 맞추려고 있습니다. 자격 증명을 요구하기 전에 지원 여부부터 확인하고, `co slack <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co slack send`를 출력하며 종료 코드 `1`로 끝납니다.

## 워크스페이스 읽기

인박스에는 리스너가 실행되는 동안 도착한 메시지, 그중에서도 봇에게 보냈거나 봇이 듣고 있는 곳에서 나온 메시지만 있습니다. `channels`, `history`, `thread`, `search`는 Web API로 Slack에 직접 묻습니다. 그래서 에이전트가 그 자리에 없었더라도 "오늘 #ops에서 배포에 대해 뭐라고 했어?"에 답할 수 있습니다.

```bash
co slack channels                        # id, #name or @person, kind, member count
co slack history ops -n 50               # latest 50, oldest first
co slack thread C0123456789:1727500000.123456
co slack search "deploy failed" --in ops --from alice -n 10
```

메시지마다 현지 시각, 작성자, id, 답장 수가 나오고, 그 아래에 텍스트가 들여쓰기로 표시됩니다.

```text
2024-09-28 15:10  Alice  C0123456789:1727500200.000200  (2 replies)
  @Bob deploy failed on staging
```

`--json`은 같은 내용을 인박스와 같은 필드 이름으로 한 줄에 객체 하나씩 출력합니다.

```json
{"id":"C0123456789:1727500200.000200","chat":"C0123456789","thread":null,"at":"2024-09-28T05:10:00Z",
 "sender":"U0ALICE001","sender_name":"Alice","text":"@Bob deploy failed on staging","replies":2}
```

- **id 대신 이름.** 작성자와 `<@U…>` 멘션은 표시 이름으로 보여 줍니다. 실행할 때마다 한 사람당 한 번씩 봇 토큰으로 조회합니다(`users.info`. 그래서 봇 스코프에 `users:read`가 있습니다). 검색도 같은 방식으로 이름을 찾으므로 사용자 토큰뿐 아니라 봇 토큰도 필요합니다.
- **비밀 값으로 저장한 토큰도 인식합니다.** 모든 토큰을 `co env get`과 같은 방식으로 읽습니다. 프로세스, env 파일, 그다음은 `co env set NAME value --secret`이 쓰는 저장소입니다.
- **다음 단계는 마지막에 나옵니다.** 읽기 동사는 모두 `Next:` 줄 하나로 끝나며, 출력한 내용에 있는 실제 id를 알려 줍니다(열어 볼 스레드, 또는 스레드에 답할 `send --reply-to`). `--json`에서는 이 줄이 stderr로 나가므로 stdout은 한 줄에 JSON 객체 하나를 유지합니다.
- **채널은 이름으로.** `history`와 `thread`는 id나 이름을 받습니다. `ops`라고 쓰거나, 따옴표로 묶어 `'#ops'`라고 쓰세요. bash에서는 따옴표 없는 `#`이 주석을 시작하기 때문입니다.
- **읽은 메시지에 답하기.** id는 인박스와 같은 `<channel>:<ts>`입니다. `co slack send <channel> "text" --reply-to <id>`는 그 메시지의 스레드에 답합니다. `co slack reply`는 인박스에서 답변 완료로 표시하므로 인박스가 받은 메시지에 쓰세요.
- **스레드.** `thread`에 답장의 id를 주면 첫 메시지부터 스레드 전체를 읽습니다. `history`는 스레드의 첫 메시지를 답장 수와 함께 보여 주며, 답장 자체는 `thread`에 있습니다.
- **검색은 내 자격으로 실행됩니다.** Slack의 `search.messages`는 봇 토큰을 거부합니다. 그래서 `search`는 이 호출 하나에만 `SLACK_USER_TOKEN`(`xoxp-`, 스코프 `search:read`)을 쓰며, 봇이 있는 채널만이 아니라 내가 볼 수 있는 것을 봅니다. 이 토큰이 없으면 종료 코드 1로 끝나며 추가하는 방법을 알려 줍니다. `--in`과 `--from`은 Slack의 `in:#ops`와 `from:@alice`로 바뀌고, 다른 수식어(`before:`, `has:link`)는 텍스트에 넣을 수 있습니다.

[co-slack 스킬](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-slack/SKILL.md)은 흔한 두 가지 요청, 즉 "오늘 #ops에서 뭐라고 했어"와 "X에 관한 메시지를 찾아 그 스레드에 답장해 줘"를 에이전트가 단계별로 처리하도록 안내합니다.

여기 있는 것은 모두 읽기 전용입니다. Slack이 거부하면 오류가 이유와 다음에 실행할 것을 알려 주고, 명령은 종료 코드 1로 끝납니다.

| Slack의 응답 | 의미 | 다음 할 일 |
| --- | --- | --- |
| `missing_scope` | Slack이 지목한 스코프가 토큰에 없음 | OAuth & Permissions에서 추가하고, Reinstall to Workspace 후 `co slack check` |
| `not_in_channel` | 봇이 초대된 적이 없음 | 해당 채널에서 `/invite @YourBot` |
| `channel_not_found` | 이 토큰으로는 그런 채널이 없음 | `co slack channels` |
| `invalid_auth`, `token_revoked` | 토큰이 더 이상 동작하지 않음 | `co auth slack` |

요청 제한(HTTP 429)은 Slack의 `Retry-After`가 말하는 만큼, 최대 30초까지 한 번 기다리고, 두 번째는 보고합니다.

## 연결이 끊어지면

Slack이 보낸 모든 이벤트에는 인박스에 기록된 **뒤에** 엔벨로프 id로 확인 응답을 보냅니다. 쓰기에 실패하면(디스크가 가득 찬 경우) Slack에 알리지 않으므로 Slack이 이벤트를 다시 보냅니다. 인박스에 이미 있는 메시지는 중복으로 로그에 남기고 대기열에는 다시 넣지 않습니다.

Slack은 몇 시간마다 Socket Mode 연결을 새로 고칩니다. Slack이 `disconnect` 메시지를 보내면 리스너가 새 URL을 요청해 다시 연결합니다. 네트워크가 끊겨도 똑같이 하며, 재시도 간격은 최대 30초까지 늘어납니다. 리스너를 완전히 다시 시작하면 Slack 스스로 재시도하는 것 외에는 다시 받지 못합니다.

다시 연결해도 해결되지 않는 실패도 있습니다. 이때 `listen`은 할 일을 알려 주며 종료 코드 3으로 끝납니다. Slack이 거부하는 토큰(`invalid_auth`, `token_revoked`), `xapp-` 토큰이 있어야 할 자리에 들어간 `xoxb-` 토큰(`not_allowed_token_type`), 앱 설정에서 꺼진 Socket Mode(`link_disabled`)입니다.

## 업그레이드가 리스너에 반영되는 방식

실행 중인 리스너는 시작할 때의 코드를 계속 씁니다. 그래서 업그레이드한 뒤에는 진행 중인 전송이 없을 때 그 자리에서 스스로 다시 시작하며, 두 버전이 다른 동안에는 `check`가 둘 다 표시합니다. 버전 추적이 생기기 전에 시작한 리스너는 그렇게 할 수 없으니 명령 하나로 교체하세요.

```bash
co slack listen --restart     # stop the running listener, start a background one on the installed code
```

세부 사항은 모든 서비스에서 같습니다. [WhatsApp: 업그레이드가 리스너에 반영되는 방식](whatsapp.md#upgrades-reach-the-listener)을 참고하세요.

내 에이전트가 답하게 하려면 Feishu와 똑같이 `~/.co/host.yaml`의 `listen:` 아래에 채널을 `slack`으로 추가하고 `co ai`를 실행하세요.
