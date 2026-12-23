---
title: "Microsoft Teams CLI: 채팅 읽고 보내기(co teams) | ConnectOnion"
description: "회사와 학교 계정을 위한 Microsoft Teams(팀즈) CLI입니다. 채팅을 읽고, 팀과 채널을 나열하고, 미리보기를 거쳐 메시지를 보내세요."
heading: "Microsoft Teams CLI(`co teams`)"
source: "56bb0ec049a3"
anchors: ["setup","terminal-usage","row-numbers-ids-and-safety","for-agents","what-it-does-not-do","when-it-refuses"]
---

터미널에서 Microsoft Teams의 일대일, 그룹, 회의 채팅을 읽고, 미리보기 단계를 거쳐 일반 텍스트 채팅 메시지를 보내고, 가입한 팀과 채널을 나열합니다. `co auth microsoft`의 회사 또는 학교 로그인을 그대로 씁니다(#1907). 에이전트는 `Teams()`로 같은 접근 권한을 얻습니다.

`check`, `chats`, `ls`, `read`, `teams`, `channels`는 읽기 전용입니다. `send`는 기본적으로 미리보기를 출력하고, `--yes`를 넘기기 전까지 아무것도 보내지 않습니다.

## 설정

**회사 또는 학교** Microsoft 계정(Entra ID)을 연결하세요.

```bash
co auth microsoft
co teams check
```

`co teams check`는 저장된 토큰을 살펴보고, 테넌트 종류(`work_or_school` 또는 `personal`)와 위임된 Teams 스코프 네 가지(`Chat.Read`, `ChatMessage.Send`, `Team.ReadBasic.All`, `Channel.ReadBasic.All`) 중 무엇이 허용되었는지 보여 줍니다. 조직이 전체 동의를 막아서 `co auth microsoft --core`로 로그인했다면, 테넌트가 전체 로그인을 허용할 때까지 `Chat.Read`에 `✗`가 표시됩니다.

## 터미널에서 쓰기

```bash
co teams                                       # recent chats, numbered 1, 2, ...
co teams chats --unread --since 7d             # unread chats active in the last 7 days
co teams ls --ids                              # alias for chats, with full chat IDs
co teams read 1                                # read chat 1 as plain text, oldest first
co teams send 1 "RC27 is green"                # preview target chat ID and message text
co teams send 1 "RC27 is green" --yes          # actually post the message
co teams teams                                 # joined Teams, numbered 1, 2, ...
co teams channels 1                            # channels in team 1
```

모든 하위 명령어에서 `--json`으로 구조화된 출력을 받을 수 있습니다(ID가 포함되고, `stdout`이 유효한 JSON으로 유지되도록 `Next:`는 `stderr`로 갑니다).

```bash
co teams check --json
co teams chats --limit 20 --json
co teams read 19:abc@thread.v2 --json
co teams send 19:abc@thread.v2 "On my way" --json
co teams teams --json
co teams channels <team-id> --json
```

## 행 번호, ID, 안전장치

- `chats`(`ls`), `teams`, `channels`는 행에 `1, 2, …`로 번호를 매기고, `--ids`를 넘기지 않으면 긴 Graph ID를 숨깁니다.
- 행 번호는 `~/.co/teams-listings`에 15분 동안 저장되고(ID만 저장하며 메시지 텍스트나 주제는 절대 저장하지 않습니다) 선택한 Microsoft 계정에 묶여 있습니다. 계정을 바꾸거나 다시 나열한 결과가 비어 있으면 이전 행 번호는 무효가 됩니다. 여러 명령에서 특정 목록을 계속 쓰려면 `Listing:` 줄의 값을 `--listing <id>`로 넘기거나, 전체 Graph 채팅/팀 ID를 직접 넘기세요.
- `chats`는 `GET /me/chats?$expand=lastMessagePreview&$orderby=lastMessagePreview/createdDateTime desc`를 요청하고, `lastMessagePreview.createdDateTime`이 `viewpoint.lastMessageReadDateTime`보다 나중이면(또는 메시지가 있는 채팅을 아직 열지 않았으면) `[UNREAD]`를 표시합니다.
- `read`는 `GET /chats/{id}/messages?$top={limit}`를 가져와 HTML 태그를 제거하고, `@mentions`와 첨부 파일 이름을 깔끔한 일반 텍스트로 바꾸고, 메시지를 시간순(오래된 것부터)으로 출력합니다.
- `send`에는 `ChatMessage.Send`가 필요합니다. `--yes`가 없으면 `POST /chats/{id}/messages`를 호출하지 않고 대상 채팅과 메시지 텍스트를 출력한 뒤 종료 코드 `0`으로 끝납니다. `-`를 넘기거나 표준 입력을 파이프로 연결하면 `stdin`에서 메시지 본문을 읽습니다.
- `send --yes`가 요청을 보낸 뒤 전송 시간 초과나 업스트림 게이트웨이 시간 초과를 만나면, `co teams`는 무작정 다시 시도하라고 절대 권하지 않습니다. 메시지가 이미 전달되었을 수 있으므로 먼저 `co teams read`를 실행하라고 안내합니다.

## 에이전트용

```python
from connectonion import Agent, Teams

agent = Agent("teams-assistant", tools=[Teams()])
agent.input("Check my unread Teams chats from today and summarize them.")
```

`Teams()`는 `Outlook`의 자격 증명 레코드, 토큰 갱신, 요청 제한 재시도를 가져다 쓰되 `Outlook`의 메일 메서드는 노출하지 않습니다. 공개 메서드는 `check`, `list_chats`, `chat_items`, `read_chat`, `message_items`, `send_message`, `list_teams`, `team_items`, `list_channels`, `channel_items`입니다.

도구 승인 정책에서 `Teams.send_message`(그리고 `bash`의 `co teams send`)는 사람의 승인이 필요한 외부 부작용(`ask`)이자 `as_owner` 동작으로 분류됩니다. 그래서 지켜보는 사람 없이 소유자가 아닌 사람과 하는 채팅 턴에서는 내 이름으로 메시지를 올릴 수 없습니다.

## 하지 않는 일

- **개인 Microsoft 계정(`outlook.com`, `hotmail.com`, `live.com`):** Microsoft Graph의 Teams 채팅·팀 API는 회사나 학교의 Entra ID 테넌트에서만 동작합니다. 개인 계정은 소비자용 MSA 테넌트 `9188040d-6c67-4c5b-b112-36a304b66dad`(또는 MSA 압축 티켓)를 가지므로 Graph를 호출하기 전에 바로 거부합니다. 성공할 수 없는 재인증을 되풀이하게 하지 않기 위해서입니다.
- **테넌트 관리자 동의 없이 채널 메시지 읽기:** `co teams channels`는 사용자 혼자 허용할 수 있는 `Channel.ReadBasic.All`로 팀의 채널을 나열합니다. 채널 게시물과 답글을 읽으려면(`GET /teams/{id}/channels/{id}/messages`) `ChannelMessage.Read.All`이 필요한데, Microsoft는 이를 테넌트 관리자 동의로 제한합니다. 그래서 `co teams`는 일반 사용자 로그인으로 채널 스레드를 읽을 수 있는 척하지 않습니다.
- **반복 확인하는 `co teams listen` 루프 없음:** Microsoft의 API 이용 약관과 Graph Teams 폴링 정책은 변경을 확인하려고 Teams 리소스를 **하루 한 번**보다 자주 폴링하는 것을 금지합니다. 계속 폴링하면 API 접근이 제한되거나 정지될 위험이 있고, Graph 변경 알림에는 공개 웹훅 엔드포인트가 필요합니다. 대신 필요할 때 `co teams chats`와 `co teams read`를 쓰세요.

## 거부될 때

| 메시지 | 해결 방법 |
| --- | --- |
| `Microsoft Teams Graph APIs require a work or school Microsoft account … (tenant 9188040d-6c67-4c5b-b112-36a304b66dad)` | `co auth microsoft`로 조직의 회사 또는 학교 계정에 로그인하세요. 개인 `outlook.com` 계정은 Graph Teams API에서 지원되지 않습니다 |
| `Missing Microsoft Chat.Read scope` / `Missing Microsoft ChatMessage.Send scope` | Teams 권한이 포함되도록 `--core` 없이 `co auth microsoft`를 실행하세요 |
| `No recent Teams chats list` / `Listing unavailable, expired, or for another account` | `co teams chats`(또는 `co teams teams`)를 실행해 새 행 번호를 받거나, 전체 Graph ID를 넘기세요 |
| `Microsoft Teams did not confirm whether the message was sent` | 다시 보내기 전에 `co teams read <chat>`을 실행하세요. 메시지가 이미 채팅에 있을 수 있습니다 |
