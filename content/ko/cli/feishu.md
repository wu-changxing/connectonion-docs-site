---
title: "봇을 위한 Feishu·Lark CLI(co feishu, co lark) | ConnectOnion"
description: "QR 코드로 봇을 만들고, 메시지를 JSON으로 받고, 터미널에서 답장하는 Feishu·Lark CLI입니다. Claude Code와 Codex에서 쓸 수 있습니다."
heading: "Feishu·Lark CLI(`co feishu`, `co lark`)"
source: "7b02e36352f7"
anchors: ["setup","the-directory","the-verbs","sending-to-a-person-or-a-group-by-name","changing-a-message-after-it-has-gone-out","markdown-not-plain-text","your-own-agent-no-flags","any-other-agent-two-lines","what-the-tool-does-for-you","the-free-edition39s-api-quota","lark","keeping-it-running","upgrades-reach-the-listener","what-it-does-not-do","integration-acceptance","recovering-a-disconnected-listener"]
---

Feishu 봇을 파일이 담긴 디렉터리로 바꿉니다. 누군가 봇에게 보낸 메시지는 모두 로그의 한 줄과 대기열의 파일 하나가 되고, 파일을 읽을 수 있는 것이라면 무엇이든 답할 수 있습니다. `co lark`는 Lark(중국 외 지역의 Feishu)를 대상으로 하는 같은 도구이며, 자격 증명은 따로 씁니다.

공식 SDK의 장기 연결로 Feishu를 직접 호출합니다. 밖으로 나가는 연결이므로 NAT 뒤에 있는 노트북에서도 공개 주소 없이 동작하고, OpenOnion 자격 증명이 필요 없으며, 요금도 청구되지 않습니다.

## 설정

```bash
co auth feishu
```

Feishu SDK(`lark-oapi`)는 connectonion에 포함되어 있으므로 따로 설치할 것이 없습니다.

`co auth feishu`는 QR 코드와 링크를 출력합니다. Feishu나 Lark로 스캔하고 승인하면 애플리케이션이 만들어집니다. 내 테넌트 안에, 내 소유로 만들어지며, 자격 증명은 `~/.co/keys.env`에 저장됩니다.

**이미 봇이 있나요?** `co auth feishu --app-id cli_…`는 새로 만드는 대신 그 봇을 인증합니다. 그래서 봇이 이미 들어가 있는 그룹과 이미 받은 권한이 그대로 유지됩니다. 새 애플리케이션은 어떤 그룹에도 들어가 있지 않으므로 보통은 이쪽이 낫습니다. `lark-cli`가 설치되어 있으면 `co auth feishu`가 거기 설정된 애플리케이션 ID를 나열하므로 복사해서 쓸 수 있습니다. 읽는 것은 ID뿐입니다. 옆에 있는 비밀 키는 키체인 참조이고, 이를 일반 텍스트 파일로 복사하면 보안이 약해지기 때문입니다(#1497). 개발자 콘솔에 갈 필요도, 복사할 것도 없습니다. Feishu에서 시작하고 테넌트가 Lark에 있으면 스스로 Lark로 옮겨 가므로, 먼저 고를 것도 없습니다.

그런 다음 봇을 그룹에 추가하고 @로 멘션하거나, 다이렉트 메시지를 보내세요.

```bash
co feishu check                  # says what is missing, if anything
```

`check`는 빠진 항목이 있으면 이름을 알려 주고 종료 코드 3으로 끝납니다.

<details> <summary>이미 있는 애플리케이션 쓰기</summary>

`co auth feishu`는 항상 새 애플리케이션을 만듭니다. Feishu에는 내가 소유한 애플리케이션을 나열하는 API가 없기 때문입니다. 이미 있는 것을 쓰려면 직접 설정하세요.

1. [https://open.feishu.cn/app](https://open.feishu.cn/app)(Lark: [https://open.larksuite.com/app](https://open.larksuite.com/app))에서 **bot** 기능을 켭니다.
2. *Permissions*에서 `im:message.group_at_msg:readonly`(봇을 @로 멘션한 그룹 메시지), `im:message:send_as_bot`(답장), 그리고 **`im:message.group_msg`** 를 추가합니다. 마지막 권한이 있어야 연결이 끊긴 뒤 리스너가 그 사이의 메시지를 다시 읽을 수 있고, 없으면 복구가 아예 실행되지 않습니다. 이것은 민감한 권한입니다. 애플리케이션이 들어가 있는 그룹의 모든 메시지를 읽을 수 있게 됩니다. 사람들이 봇에게 직접 메시지를 보낸다면 `im:message.p2p_msg:readonly`도 추가하세요.
3. *Events*에서 **long connection**을 고르고 `im.message.receive_v1`을 구독합니다. 요청 URL은 필요 없습니다. 이 이벤트가 전달하는 모든 메시지 유형은 각자의 `kind`를 가진 인박스 레코드가 됩니다. 텍스트, 포스트, 이미지, 파일, 오디오, 미디어, 스티커 등이며, 파일과 이미지는 리소스 키를 `attachments`에 유지합니다. 원한다면 WhatsApp 리스너가 기록하는 채팅 이벤트도 구독할 수 있고, 같은 방식으로 도착합니다.
   | Lark 이벤트 | 인박스 `kind` | 봇에게 온 것인가 |
   | --- | --- | --- |
   | `im.message.reaction.created_v1` | `reaction`(이 인박스가 아는 메시지에 대한 것) | 아니요 |
   | `im.message.recalled_v1` | `recall` | 아니요 |
   | `im.chat.member.bot.added_v1` | `joined` | 예 |
   | `im.chat.member.bot.deleted_v1`, `im.chat.member.user.added_v1` / `deleted_v1` / `withdrawn_v1`, `im.chat.updated_v1`, `im.chat.disbanded_v1` | `group-info` | 아니요 |
   `im.message.reaction.deleted_v1`과 `im.message.message_read_v1`은 수신 확인만 하고 버립니다. 그 밖의 이벤트는 로그에 SDK의 `processor not found`가 남고 Feishu가 다시 보내므로 구독을 해제하세요. Lark에는 봇용 메시지 수정 이벤트가 없으므로 수정 내용은 전달되지 않습니다.
4. 테넌트에 게시한 다음, 자격 증명을 `~/.co/keys.env`에 씁니다. `co env set`은 기본적으로 이 두 이름을 거부합니다. 직접 입력한 앱 비밀 키는 출처를 확인할 수 없기 때문입니다. 그러니 어디서 왔는지 알려 주세요.

   ```bash
   co env set FEISHU_APP_ID cli_xxx --from-console
   co env set FEISHU_APP_SECRET xxx --from-console --secret
   ```

   `--secret`은 값을 파일에 그대로 두지 않고 암호화합니다. 편집기로 직접 써도 됩니다.

   ```dotenv
   FEISHU_APP_ID=cli_xxx
   FEISHU_APP_SECRET=xxx
   # Lark uses its own pair
   LARK_APP_ID=cli_yyy
   LARK_APP_SECRET=yyy
   ```

</details>

## 디렉터리

```text
~/.co/inbox/feishu/
├── received.jsonl   every message received, one JSON line, appended, never deleted
├── sent.jsonl       every message sent, and every send that failed
├── done.jsonl       durable completion IDs, including messages handled without replying
├── queue.lock       short kernel lock for queue mutations (never delete lock files)
├── new/             messages nobody has taken yet, one file each
│   └── 1756808267-om_9f8e
├── cur/             taken but not yet replied; back to new/ after an hour
├── bad/             files that were in new/ but are not messages (a zero-byte file from a full disk); one log line each
├── log              the tool's own log: connected, reconnecting, send failed
├── listen.lock      held by the running listener (a kernel lock)
└── listen.pid       the running listener's pid, for you
```

내장된 받기, 완료 처리, 오래된 메시지 복구는 모두 짧은 커널 잠금 하나로 조율됩니다. 메시지를 가져간 시각을 기록하는 일과 이름을 바꾸는 일 사이에 정리 작업이 끼어들 수 없습니다. 완료는 대기열에서 지우기 전에 `done.jsonl`에 기록되므로, 소비하는 쪽이 일부러 답하지 않기로 한 메시지가 다시 전달되어도 되살아나지 않습니다. 답장을 보낸 것처럼 꾸미지 않고 완료만 기록합니다. 잠금 파일은 그대로 남아 있고, 프로세스가 끝나면 커널이 소유권을 해제합니다.

이 도구가 다루는 파일은 이름이 `<arrival>-<id>`인 것뿐입니다. `new/`에 들어온 다른 파일(`.DS_Store`, 편집기의 스왑 파일, 메모)은 그대로 둡니다. 가져가지도, 정리하지도, 삭제하지도 않습니다.

`new/`의 파일과 `received.jsonl`의 줄은 바이트까지 똑같습니다.

```json
{"id":"om_9f8e","chat":"oc_a1b2","thread":null,"sender":"on_7c6d",
 "sender_name":"Eric Fu","text":"@OpsAgent look at today's failed deploys",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-02T10:31:07Z"}
```

`sender_name`은 그 ID가 누구인지 나타내며, 플랫폼에 이름이 없으면 비어 있습니다. 키는 여전히 `sender`입니다. 이름은 고유하지 않고 바뀔 수도 있습니다.

`quoted`에는 답장이 가리키는 원래 메시지가 들어 있고(`{"id", "sender", "text", "kind", "from_me"}`), 답장이 아니면 `null`입니다. `from_me`는 봇에 대한 답장과 같은 그룹의 다른 사람에 대한 답장을 구분합니다. 둘은 서로 다른 이벤트이며, `mentioned`도 같은 값을 읽습니다.

아래의 메시지 종류, 첨부 파일, 유형별 발신자 동작에는 선택해서 쓰는 **1.9.3rc15** 프리뷰가 필요합니다. 게시된 뒤 `python -m pip install --upgrade 'connectonion==1.9.3rc15'`로 설치하세요.

`kind`는 무엇이 도착했는지 알려 줍니다. 글로 읽을 수 있는 것은 `text`이고, 그 밖에는 플랫폼이 쓰는 이름 그대로입니다. `image`, `sticker`, `audio` 등이 실제 유형으로 나옵니다. Feishu가 `[file]` 같은 텍스트 자리 표시자를 남길 수 있으므로, 처리 방법은 자리 표시자가 아니라 `kind`로 정하세요. 파일이나 이미지가 든 서식 있는 포스트는 `kind: post`이고, 텍스트만 있는 포스트는 `text`입니다.

플랫폼이 제공한 경우 Feishu/Lark 메시지에는 `attachments`와 `sender_ids`도 들어 있습니다(선택 필드). `listen --raw` 없이도 대기열, `receive`, `consume`을 거치며 유지됩니다.

```json
{
  "kind": "file",
  "attachments": [
    {
      "type": "file",
      "key": "file_v3_example",
      "name": "receipts.zip"
    }
  ],
  "sender_ids": {
    "union_id": "on_example",
    "open_id": "ou_example"
  }
}
```

`attachments`에는 서식 있는 포스트의 별도 파일 목록과 본문에 넣은 이미지를 포함해 원본 리소스 참조가 들어 있습니다. 항목마다 `type`과 `key`가 있고, 있으면 `name`도 들어갑니다. 유형은 `file`, `image`, `audio`, `media`, `folder`입니다. 폴더 참조는 다운로드할 수 있는 파일이 아닙니다. 같은 유형/키를 여러 번 참조해도 메시지마다 한 번만 나옵니다. 이 메타데이터 필드만 노출하며, 관계없는 제공업체 데이터는 노출하지 않습니다. 리스너는 ZIP을 파일로 기록할 뿐, 내용을 다운로드하거나 압축을 풀거나 업로드하거나 실행하지 않습니다. 그런 단계와 그에 맞는 검증은 소비하는 프로그램의 몫입니다.

Host의 내장 인박스 소비자도 텍스트가 아닌 메시지나 첨부 파일이 있는 메시지에는 정규화된 JSON 레코드를 에이전트에게 넘깁니다. 일반 텍스트 메시지는 평소처럼 텍스트로 넘깁니다. 그래서 `raw`를 노출하거나 발신자의 권한을 바꾸지 않고도, 에이전트가 입력을 받는 마지막 단계에서 원본 첨부 파일 키를 쓸 수 있습니다.

`chat`은 메시지가 온 곳입니다. 거기에 답장하면 답이 질문 옆에 달립니다. `sender`는 기존대로 `union_id`를 우선하고 없으면 `open_id`를 씁니다. 기록 조회 응답은 둘 중 하나만 줄 수도 있습니다. `sender_ids`는 실제로 받은 식별자에 이름을 붙여 보여 주므로, 앱 범위의 연결을 쓰는 애플리케이션은 기존 키를 바꾸지 않고 `sender_ids.open_id`를 확인할 수 있습니다. 다른 앱에서 온 ID를 같은 앱의 연결로 취급하면 안 됩니다. `mentioned`는 봇이 @로 멘션되었는지 나타냅니다(다이렉트 메시지에서는 항상 true). `listen --raw`로 시작하지 않는 한 Feishu에서 온 그 밖의 것은 보관하지 않으므로, 그룹 이름이나 연락처 카드가 실수로 프롬프트에 들어가는 일이 없습니다.

기록 복구는 이 리스너가 이미 기록한 대화를 조회합니다. 첫 저널 쓰기가 중단되기 직전에 기억해 둔 대화도 포함됩니다. 원래의 메시지 ID, 시각, 유형, 첨부 파일 참조를 유지하고, 같은 인박스 중복 제거를 거칩니다. 새 인박스가 예전 채팅을 자동으로 찾거나 가져오지는 않습니다. 이전할 때는 알고 있는 대화와 복구 경계를 명시적으로 정해야 합니다.

메시지를 소비하는 데 아래 명령들이 꼭 필요한 것은 아닙니다.

```bash
ls ~/.co/inbox/feishu/new/                # how many are waiting
tail -f ~/.co/inbox/feishu/received.jsonl # watch live
grep on_7c6d ~/.co/inbox/feishu/received.jsonl | jq -r .text
co feishu receive --no-start -t 0       # claim with a fresh visibility timestamp
co feishu done MESSAGE_ID              # finish durably without sending a reply
```

기본 디렉터리는 `$AGENT_CONFIG_PATH`를 따르며, 보통 `~/.co`입니다. 두 번째 애플리케이션 묶음에는 따로 루트를 줄 수 있습니다: `CO_INBOX_HOME=~/.co/inbox-ops co feishu listen`. 이 변수는 채널 하나가 아니라 루트 전체를 옮깁니다. 하나만 옮기고 나머지를 두면 언제나 반쯤만 설정된 컴퓨터가 되었기 때문입니다.

## 동사

```bash
co feishu listen                 # hold the connection, write the directory; Ctrl-C stops
co feishu receive                # block until a message arrives, take it, print it as one JSON line
co feishu receive -t 300         # give up after 5 minutes (exit 124, like timeout(1)); -t 0 looks once
co feishu send oc_a1b2 "all green"
echo "all green" | co feishu send oc_a1b2          # text from stdin, like mail
co feishu reply om_9f8e "fixed"                     # back to the chat and thread that message came from
co feishu done om_9f8e           # took it, decided not to answer; do not bring it back
co whatsapp edit om_9f8e "the corrected text"   # replace a message this account sent
co whatsapp delete om_9f8e       # delete a message for everyone
co feishu check                  # credentials, connectivity, listener, unread; exit 3 on a problem
co feishu ls                     # unread: id, chat, sender, text
co feishu log -f                 # the tool's log, following
co feishu listen --raw           # also keep Feishu's own payload on each received.jsonl line
co feishu receive --no-start     # wait for a message but never start a listener (a cron job, a test)
co feishu consume -- ./answer.sh   # the loop: receive, run the command, reply with its stdout
```

`receive`는 이미 대기열에 있는 메시지라면 리스너 없이도 가져옵니다. 대기열이 비어 있고 실행 중인 리스너가 없으면 백그라운드에서 `listen`을 시작하므로, 따로 기억해야 할 데몬이 없습니다. 그 리스너가 바로 종료되면(SDK가 없거나 플랫폼이 자격 증명을 거부한 경우) `receive`와 `consume`은 로그에서 이유를 출력하고 리스너의 종료 코드로 끝납니다. 사람이 조치해야 하면 3, 아니면 1입니다. `receive`가 기다리는 동안 리스너가 나중에 죽으면, 제한 시간이 끝날 때가 아니라 1초 안에 알아챕니다. 포그라운드의 `listen`은 동작을 지켜보거나 서비스 관리자에서 쓰기 위한 것입니다. 디렉터리마다 리스너는 하나입니다. 같은 디렉터리에서 두 번째로 `listen`을 실행하면 `already listening (pid N)`을 출력하고 종료 코드 1로 끝납니다.

종료 코드는 모든 동사에서 같습니다.

| 종료 코드 | 의미 | 할 일 |
| --- | --- | --- |
| 0 | 완료 |  |
| 1 | 플랫폼이나 리스너가 거부함. 그쪽의 문장이 stderr에 나옵니다 | 읽어 보세요. `log`에도 같은 줄이 있습니다 |
| 2 | 사용법 오류: 알 수 없는 플래그, 보낼 내용 없음 | `co feishu <verb> --help` |
| 3 | 설정되지 않음: 자격 증명, SDK, 봇 기능 중 하나가 없음 | `check`가 어떤 항목인지 알려 줍니다 |
| 124 | `receive -t N`이 N초 동안 아무것도 받지 못함 | `timeout(1)`과 같습니다 |

`listen`은 절대 트레이스백을 출력하지 않습니다. Feishu가 자격 증명을 거부하면 한 줄(`Feishu refused the credentials: 10003 invalid param`)을 쓰고, `log`를 가리키고, 잠금을 해제하고, 장기 연결을 시도하지 않은 채 종료 코드 1로 끝납니다. Feishu가 방금 거부한 자격 증명으로는 연결할 수 없고, SDK 자체의 재시도에 맡기면 2분마다 나오는 `connect failed` 줄 뒤에 거부 이유가 숨겨지기 때문입니다.

`reply ID`에는 ID만 있으면 됩니다. 채팅과 스레드는 `received.jsonl`에서 읽습니다. `--again`을 넘기지 않으면 같은 메시지에 두 번 답하는 것을 거부하므로, 다시 실행되는 루프가 중복으로 올리는 일이 없습니다. 가져간 뒤 답장도 하지 않고 `done`으로 표시하지도 않은 메시지는, 소비하던 쪽이 죽은 것으로 보고 한 시간 뒤 `new/`로 돌아옵니다. `done`은 소비하는 쪽이 답하지 않기로 했다고 알리는 방법입니다. `done`은 이 인박스가 받은 적 없는 ID를 거부합니다(종료 코드 1, `Next: co feishu ls`). 그러지 않으면 그 ID가 완료된 것으로 기록되어, 실제로 그 ID를 가진 메시지가 도착한 날 버려지게 됩니다. `send`와 `reply`는 Feishu가 새 메시지에 준 ID를 출력하고, 거부되면 Feishu가 밝힌 이유와 함께 종료 코드 1로 끝납니다.

### 이름으로 사람이나 그룹에 보내기

`send`는 채팅 ID뿐 아니라 메시지를 보낼 상대를 그대로 받습니다(#3000).

```bash
co feishu send alex@example.com "Hello"        # an email
co feishu send +61412345678 "Hello"            # a phone; +country code outside mainland China
co feishu send "Ops Room" "Deploy done"        # a group the bot is in, by its exact name (any case)
co feishu send on_7c6d "Hello"                 # a person's id, the `sender` of a received message
co feishu send ou_4f2a "Hello"                 # an open id, as other tools print it
co feishu send oc_a1b2 "Hello"                 # a chat id, as before
co feishu send Alex "Hello"                    # a saved contact (below)
```

시도하는 순서는 이렇습니다. ID나 이메일이면 그대로 쓰고, 그다음 저장된 연락처를 찾고, 전화번호처럼 생겼으면 조회하고, 나머지는 모두 그룹 이름으로 봅니다. 일치하는 것이 없거나 같은 이름의 그룹이 둘이면, 고를 수 있는 ID를 보여 주며 거부하고 아무것도 보내지 않습니다. `sent.jsonl`에는 이름이 연결된 ID가 기록됩니다.

보내지 않고 사람과 그룹만 찾으려면 이렇게 하세요.

```bash
co feishu lookup alex@example.com     # → on_… (the id send takes); exit 1 if the bot cannot see them
co feishu groups                      # every group the bot is in: chat id, name, "external" for a shared group
co feishu contacts add Alex alex@example.com
co feishu contacts add "Sam Lee" +61412345678   # the number is looked up once, now
co feishu contacts add Ops oc_a1b2
co feishu contacts ls
co feishu contacts rm Alex
```

`groups`는 Feishu에 물어보므로 아직 아무도 글을 쓰지 않은 그룹도 나열합니다. `chats`는 이 인박스가 메시지를 받은 대화만 나열합니다. 연락처는 `~/.co/inbox/feishu/contacts.json`에 있는 로컬 이름입니다. Feishu에서는 아무것도 바뀌지 않으며, `co lark`는 연락처를 따로 보관합니다.

`co auth`가 허용하는 스코프 외에 각각 필요한 것은 다음과 같습니다.

| 하려는 일 | 스코프 | 없으면 |
| --- | --- | --- |
| 이메일이나 ID로 보내기 | 없음 |  |
| 전화번호 조회나 발송, 전화번호를 연락처로 저장 | `contact:user.id:readonly` | 필요한 스코프와 허용 링크를 보여 주며 거부 |
| `groups`, 이름으로 그룹에 보내기 | `im:chat:readonly` | 위와 같음 |

링크는 `check`가 기록 복구를 위해 출력하는 것과 같은 클릭 한 번짜리 페이지입니다. 승인하고 명령을 다시 실행하세요. Feishu에는 있다고 나오지만 봇이 볼 수 없는 사람은 앱의 연락처 범위 밖에 있습니다(Developer Console > Permissions). 봇이 메시지를 보낼 수 없는 사람(오류 230013)은 앱의 사용 가능 범위 밖에 있으며(App Release > Version Management), 거부 메시지가 이를 알려 줍니다.

### 이미 나간 메시지 바꾸기

`edit`는 이 계정이 보낸 메시지의 텍스트를 바꾸고, `delete`는 모든 사람에게서 메시지를 지웁니다. 둘 다 `send`나 `reply`가 출력한 ID를 받습니다.

```bash
ID=$(co whatsapp send 61400000000@s.whatsapp.net "deploy finished at **14:02**")
co whatsapp edit "$ID" "deploy finished at **14:20**"
co whatsapp delete "$ID"
```

WhatsApp은 수정한 사람이 나라고 표시하고 이를 확인하므로 **내가 보낸 메시지만 수정할 수 있습니다**. 받은 메시지를 수정하려고 하면 ID가 잘못되었다고 하지 않고 그 이유를 알려 줍니다. `delete`는 이 계정이 그룹의 관리자라면 다른 사람의 메시지에도 쓸 수 있습니다. 이는 WhatsApp이 판단하며, 거부할 때는 그 이유를 알려 줍니다.

**지금은 WhatsApp에서만 됩니다.** `co feishu edit`, `delete`, `react`(그리고 `co lark`의 같은 동사)는 자격 증명을 요구하기 전에 제공업체가 지원하는지 확인하고, 종료 코드 `1`과 함께 `co feishu <verb> is not implemented. WhatsApp is the only provider with it so far; Feishu and Lark have the endpoint for it (...) and nobody has wired it up. Next: co feishu send`를 출력합니다. 그래서 없는 기능을 잘못된 ID나 빠진 자격 증명 문제로 오해하는 일이 없습니다.

### 일반 텍스트가 아니라 마크다운

`send`, `reply`, `edit`는 텍스트를 마크다운으로 읽고 WhatsApp의 표기로 바꿉니다. 텍스트를 쓰는 것은 대개 모델이고, 모델은 마크다운으로 쓰기 때문입니다. 바꾸지 않으면 `**ready**`가 별표가 붙은 채로 도착합니다.

| 쓰는 내용 | 도착하는 모습 |
| --- | --- |
| `**ready**` | *ready*가 굵게 |
| `*maybe*` | *maybe*가 기울임으로 |
| `~~dropped~~` | dropped에 취소선 |
| `# Deploy failed` | *Deploy failed*가 굵게 |
| `- one` | one |
| `[the run](https://…)` | the run: https://… |

펜스 코드 블록이나 `` `backticks` `` 안의 내용은 바꾸지 않습니다. `--plain`은 입력한 문자를 그대로 보냅니다.

Feishu와 Lark는 마크다운을 직접 렌더링하므로 거기서는 아무것도 바꾸지 않습니다. `send`와 `reply`는 `md` 요소 하나가 든 `post` 메시지로 나가고, 굵게, 기울임, 목록, 링크, 코드 블록은 서식이 적용된 채로 도착합니다. 표는 Feishu의 `md` 요소에 포함되지 않으므로 `| a | b |` 표는 줄 그대로 도착합니다. `--plain`은 입력한 문자 그대로 `text` 메시지를 보냅니다.

## 플래그 없이 내 에이전트로 답하기

에이전트가 어느 채널에 답할지는 이름과 신뢰 수준이 이미 들어 있는 `~/.co/host.yaml`에 함께 적습니다.

```yaml
name: oo
trust: open
listen:
  feishu:
    chats: [oc_a1b2]      # absent or empty = every group the bot is in
    mention_only: true    # a group needs an @; a direct message is already one
  lark: {}
```

그런 다음 평소처럼 시작하세요.

```bash
co ai                     # answers the channels in the file
co server                 # so does a deployed Host
```

명령줄은 이 파일을 설정하는 곳이 아니라 한 번의 실행에서 덮어쓰는 곳입니다. `co ai --listen lark`는 이번에만 Lark에만 답하고, `co ai --no-listen`은 어디에도 답하지 않습니다. 명령줄에 적은 채널도 옵션은 여전히 파일에서 가져옵니다. 알 수 없는 채널이 있거나 `host.yaml`을 파싱할 수 없으면 시작을 멈추고 무엇이 문제인지 알려 줍니다. 그러지 않으면 아무도 연락할 수 없는 에이전트가 잘 동작하는 에이전트와 똑같아 보이기 때문입니다.

대화마다 자체 세션을 유지하므로 후속 질문은 앞의 질문을 기억하고, 한 그룹의 두 스레드가 서로 엉뚱한 말처럼 읽히지 않습니다. 한 채팅에서 다른 채팅의 메시지를 보는 일은 없습니다. 새 채팅은 마지막으로 말한 채팅이 아니라 시스템 프롬프트에서 시작합니다. Host에서는 이 턴이 `.co/session_results.jsonl`에 대화형 턴과 나란히 기록되며, `via: feishu`와 발신자가 함께 남습니다.

1.8.5에서는 봇에게 말을 걸 수 있는 사람이면 누구나 명령할 수 있습니다. 직접 만든 애플리케이션은 내 테넌트와 봇이 초대된 그룹으로 범위가 제한되므로, 그 대상은 인터넷 전체가 아니라 내 회사입니다. 발신자 허용 목록은 1.9에 들어옵니다.

둘 다 `receive`처럼 자신이 의존하는 리스너를 지켜봅니다. 죽은 리스너는 다시 시작합니다. 종료 코드 3으로 끝난 리스너(SDK 없음, 플랫폼이 거부한 토큰)는 이유와 함께 한 번 보고하고(`feishu: the listener exited 3: …`), 문제를 고치고 다시 시작할 때까지 그 채널에는 답하지 않습니다. 웹 UI, 다른 채널, Host 자체는 계속 동작합니다. 다른 이유로 끝나고 다시 시작되지 않는 리스너는 한 번 보고한 뒤 1분마다 다시 시도하며, 그동안에도 이미 대기열에 있는 메시지에는 답합니다.

## 다른 에이전트로 답하기, 두 줄이면 됩니다

```bash
m=$(co feishu receive)                       # {"id":"om_9f8e","chat":"oc_a1b2","text":"...",...}
echo "done, all green" | co feishu reply om_9f8e
```

루프를 도구에 맡길 수도 있습니다.

```bash
co feishu consume -- claude -p                 # one claude per message; its stdout is the reply
co feishu consume -- codex exec -
co feishu consume -- ./answer.sh
```

`consume`은 stdin에 메시지 JSON을 넣고 다음 변수를 설정해 명령을 실행합니다: `CO_PROVIDER`, `CO_CHAT`, `CO_THREAD`, `CO_SENDER`, `CO_MSG_ID`, 그리고 `CO_CHAT_DIR`(명령이 자체 상태를 보관할 수 있는 채팅별 디렉터리). stdout이 비어 있지 않으면 답장으로 보내고 메시지는 완료됩니다. stdout이 비어 있고 종료 코드가 0이면 명령이 답하지 않기로 한 것입니다. 이 경우도 완료되며 `log`에 남습니다. 종료 코드가 0이 아니거나 Feishu가 답장을 거부하면 아무것도 보내지 않고, 루프는 계속하면서 메시지 ID와 함께 stderr에 보고하며, 메시지는 가져간 상태로 남습니다. 소비하던 쪽이 죽었을 때처럼 한 시간 뒤 `new/`로 돌아오므로, 일시적인 실패는 다시 시도되고 질문이 말없이 사라지는 일은 없습니다. 아예 실행할 수 없는 명령(실행 권한이 없는 `./answer.sh`)은 메시지를 가져가기 전에 종료 코드 2로 거부합니다.

`consume`은 1.8.5b1에서 `serve`라는 이름이었습니다. 예전 이름은 별칭으로 남기지 않고 없앴습니다. 이 프로젝트는 숨겨진 명령을 내놓지 않으며, `serve`는 선택해서 쓰는 베타 한 버전에 몇 시간 동안만 공개되었습니다. 이름을 바꾼 이유는 여기서 무언가를 서비스(serve)하는 것이 아니기 때문입니다. 대기열에서 메시지를 꺼내 하나씩 명령에 넘기는 일이며, 이 설계 전체에서 이를 소비자(consumer)라고 부르고 `lark-cli event consume`도 그렇게 부릅니다. 다른 에이전트가 짐작할 수 있는 동사가, 알려 줘야만 아는 동사보다 낫습니다.

`consume`은 명령을 한 번에 하나씩 실행합니다. 이 명령용으로 작성된 것들은 늘 혼자 실행되었고, 일부는 동시에 두 번 실행하면 안전하지 않기 때문입니다. `--workers N`은 대화 N개에 동시에 답합니다. N이 얼마든 한 대화 안의 메시지는 순서가 유지됩니다.

명령이 실행되는 동안 `consume`은 계속 살아 있다고 알리므로, 한 시간은 메시지를 가져간 때가 아니라 마지막 생존 신호부터 셉니다. 90분 걸리는 명령도 중단되지 않으며, 프로세스가 죽은 경우에는 예전처럼 다음 소비자에게 넘어갑니다. 네 번 넘겨졌는데 한 번도 끝나지 않은 메시지는 로그에 `gave up` 줄을 남기고 완료 처리합니다. 그 메시지에 무언가 가져가는 쪽을 망가뜨리는 것이 있다는 뜻이고, 다시 넘기면 매시간 끝없이 다음 소비자까지 망가뜨릴 뿐이기 때문입니다.

## 도구가 대신 해 주는 일

- 핸들러에서는 파일 두 개를 쓰는 일만 하고 Feishu가 정한 3초 안에 수신 확인을 보냅니다. 에이전트는 다른 곳에서 실행됩니다.
- 수신 확인을 보내기 전에 로그 줄과 대기열 파일을 쓰므로, 확인한 뒤 비정상 종료되어도 잃는 것이 없습니다.
- 다시 전달된 메시지는 로그와 대조해 ID로 걸러 내므로, 재시작한 뒤에도 중복이 제거됩니다.
- 가져갔지만 답하지 않은 메시지는 한 시간 뒤 `new/`로 돌려놓으므로, 소비하던 쪽이 작업 도중에 죽어도 메시지가 사라지지 않습니다.
- 스스로 다시 연결하고, 시도할 때마다 `log`에 씁니다.
- 요청 한도에 걸린 발송은 간격을 늘려 가며 세 번 다시 시도합니다. Feishu는 그룹마다 초당 메시지 다섯 개를 허용하며, 그 그룹의 모든 봇이 이를 나눠 씁니다.
- Feishu가 캐시된 토큰이 더 이상 유효하지 않다고 하면 새 테넌트 토큰을 가져옵니다. 그래서 콘솔에서 앱 비밀 키를 교체해도, 이전 토큰의 두 시간이 끝날 때까지 `consume`의 모든 답장이 실패하는 일이 없습니다.
- 커널이 관리하는 잠금으로 디렉터리마다 리스너를 하나로 유지합니다. SIGKILL로 종료되거나 재부팅된 리스너는 잠금을 남기지 않으므로, 다음 `receive`가 이미 없는 pid를 기다리지 않고 새로 시작합니다.
- 다시 전달된 메시지를 복구 기회로 다룹니다. 로그 줄은 썼지만 대기열 파일을 쓰지 못했다면(둘 사이에 비정상 종료된 경우) 다시 온 메시지는 중복으로 버리지 않고 대기열에 넣습니다. 대기열에 있거나, 가져갔거나, 답한 메시지만 중복입니다.
- `reply --again`은 실제로 두 번째 메시지를 올립니다. Feishu는 답장 키 하나에 한 시간 동안 메시지 하나만 허용합니다. 같은 텍스트를 다시 시도하면 같은 키를 써서 버려지지만, `--again`은 새 키를 써서 올라갑니다.

## 무료 버전의 API 할당량

Feishu 무료 버전(基础免费版)은 2024년 11월부터 **한 테넌트에서 직접 만든 앱을 모두 합쳐 집계 대상 API 호출을 한 달 10,000건**으로 제한하고, 다 쓰면 그달 말까지 집계 대상 호출을 거부합니다(오류 `99991403`). 유료 버전에는 이 제한이 없습니다. Feishu는 2026년 6월에 한시적으로 무료 한도를 1,000,000건으로 올렸습니다. 지금 내게 적용되는 숫자는 관리 콘솔(管理后台 > 费用中心 > 权益数据)에서 볼 수 있습니다.

집계 대상에 대한 Feishu의 자체 목록에 따라 이 도구가 쓰는 호출은 다음과 같습니다.

| 호출 | 집계되나 | 시점 |
| --- | --- | --- |
| 장기 연결로 메시지 받기 | 아니요(이벤트 구독) | 메시지마다 |
| `tenant_access_token` | 아니요(인증) | 프로세스마다 최대 한 번 |
| `bot/v3/info` | 예 | `listen` 시작마다, `check`마다 한 번 |
| `messages/{id}/reply`, `messages`(보내기) | 예 | `reply`나 `send`마다 한 번 |
| `contact/v3/users/batch_get_id` | 예 | `lookup`마다, 전화번호로 `send`할 때마다, 전화번호를 `contacts add`할 때마다 한 번 |
| `im/v1/chats` | 예 | `groups`마다, 그룹 이름으로 `send`할 때마다, 그룹 100개당 한 번 |

그러니 한 달 10,000건은 답장 10,000건이고, 수신 대기에는 비용이 들지 않습니다. `check`를 타이머로 반복 실행하지 마세요. 1분마다 자기 상태를 확인하던 봇이 한 달 할당량을 일주일 만에 다 쓴 사례가 있습니다.

## Lark

`co lark`는 같은 도구이고 세 가지만 다릅니다. 도메인은 `open.larksuite.com`이고, 자격 증명은 `LARK_APP_ID`와 `LARK_APP_SECRET`이며, 디렉터리는 `~/.co/inbox/lark/`입니다. 위의 모든 동사, 플래그, 파일, 종료 코드는 똑같습니다. Feishu 테넌트와 Lark 테넌트는 디렉터리가 따로 있는 별개의 애플리케이션이며, 둘 사이에 공유하는 것은 없습니다. 오류 메시지는 지금 통신하는 플랫폼의 이름을 쓰므로, `co lark` 사용자가 Feishu 콘솔로 안내받는 일은 없습니다.

## 계속 실행해 두기

`receive`, `consume`, `co ai`, Host는 죽은 리스너를 다시 시작하므로, 대부분의 설정에서는 소비 루프만으로 충분합니다. 소비하는 것이 없을 때도 연결을 유지하려면, 이미 쓰고 있는 서비스 관리자에서 `listen`을 실행하세요. macOS에서는 이렇게 합니다.

```xml
<!-- ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>ai.openonion.co-feishu-listen</string>
  <key>ProgramArguments</key><array><string>/usr/local/bin/co</string><string>feishu</string><string>listen</string></array>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>/tmp/co-feishu-listen.err</string>
</dict></plist>
```

```bash
launchctl load ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist
```

Linux에서는 `Restart=always`를 설정한 `systemd --user` 유닛이 같은 역할을 합니다. 어느 쪽이든 프로세스가 `~/.co/keys.env`를 직접 읽으므로 유닛에는 비밀 값이 들어가지 않습니다. 리스너는 stdout에 아무것도 쓰지 않으며, 활동은 `log`에 남습니다.

## 업그레이드가 리스너에 적용되는 방식

실행 중인 리스너는 시작할 때의 코드를 계속 씁니다. 그래서 업그레이드한 뒤에는 진행 중인 발송이 없을 때 그 자리에서 스스로 다시 시작하며, 두 버전이 다른 동안에는 `check`가 둘 다 알려 줍니다. 버전 추적이 생기기 전에 시작한 리스너는 그럴 수 없으므로 명령 하나로 교체하세요.

```bash
co feishu listen --restart     # stop the running listener, start a background one on the installed code
```

자세한 내용은 모든 제공업체에서 같습니다. [WhatsApp: 업그레이드가 리스너에 적용되는 방식](whatsapp.md#upgrades-reach-the-listener)을 참고하세요.

## 하지 않는 일

누가 에이전트에게 명령할 수 있는지는 정하지 않습니다. Feishu의 `group_at_msg` 권한 덕분에 봇에게는 이미 @로 멘션한 메시지만 옵니다. 발신자 허용 목록처럼 더 세밀한 제어는 디렉터리를 소비하는 쪽의 몫입니다. 이미지, 파일, 카드는 전달하지 않으며(텍스트가 아닌 메시지는 `[image]`처럼 대괄호로 묶은 유형으로 도착합니다), 부분 답장을 스트리밍하지도 않습니다.

메시지는 나만 읽을 수 있는 디렉터리에 일반 텍스트로 저장됩니다. 로그는 계속 커지므로 다른 로그처럼 `logrotate`로 순환시키세요.

## 1.8.5 통합 승인

이 구현은 안정 버전 1.8.4 위에 통합되고 있습니다. 가상 테스트는 답하지 않은 뒤의 확실한 완료 처리, 일부만 쓰인 뒤의 재전달, 끝이 잘린 JSONL, 안전하지 않은 ID 충돌, 가져간 시각과 경쟁하는 오래된 메시지 정리를 다룹니다. 읽지 않은 잘못된 형식의 파일은 receive와 ls 모두에서 격리되고, 유효한 메시지는 계속 쓸 수 있습니다. 전달이 끝나기 전에 대기열과 로그 쓰기가 디스크에 기록됩니다.

실제 채널 전달과 네트워크가 끊긴 동안의 제공업체 동작은 별도의 승인 관문으로 남아 있습니다. 로컬 동시성 테스트로는 Feishu가 아무리 긴 연결 끊김 동안에도 이벤트를 보관한다고 말할 수 없습니다. 가상 테스트를 실행하려고 기존 리스너나 폴링 자동화를 멈춰서는 안 됩니다.

## 연결이 끊긴 리스너 복구하기

이 후보 버전은 시작할 때와 SDK가 다시 연결된 뒤에 기록을 대조합니다. 이 인박스에 이미 기록된 대화만 쓰며, 봇이 접근할 수 있는 모든 채팅을 찾거나 가져오지는 않습니다. 첫 실행은 리스너가 시작한 시각을 새 기록 경계로 삼습니다. 다시 시작할 때는 인박스와 함께 `recovery.json`을 보존하세요. 삭제하면 그 복구 경계가 사라집니다.

모든 기록 페이지는 WebSocket 이벤트와 같은 메시지 ID 중복 제거와 완료 기록을 거칩니다. 성공하면 체크포인트가 앞으로 나아갑니다. 페이지 실패, 권한 거부, 저장 실패가 있으면 체크포인트는 그대로이고, 다음에 다시 연결하거나 시작할 때 다시 시도합니다. 타이머로 시도하지는 않습니다. 기록 페이지마다 테넌트의 할당량을 쓰는 API 호출이기 때문입니다. 한 번 실행할 때 최신 대화부터 최대 40번 호출하고, 대화마다 최대 2페이지(메시지 100개)를 읽습니다. Lark가 거부한 대화(230001 잘못된 컨테이너, 230002 봇이 채팅에 없음)는 한 번 기록하고 건너뛰며, 나머지는 계속 복구합니다. 진짜 스레드 ID(`omt_…`)만 스레드로 읽습니다. 해결되지 않은 복구 실패는 `co lark check`가 알려 줍니다.

**같은 앱을 쓰는 다른 클라이언트.** Lark는 각 이벤트를 app_id당 장기 연결 하나에만 전달합니다. 두 번째 프로세스(다른 컴퓨터, 예전 스크립트)가 같은 봇으로 연결하면 메시지 일부를 말없이 가져갑니다. 복구 실행이, 이 리스너가 연결되어 있던 동안 봇에게 온 메시지를 발견하면 `WARNING message <id> reached the bot but not this listener — another client may be connected with this app_id`를 기록하고 `co lark check`에도 보여 줍니다. 메시지 자체는 복구로 전달됩니다. 해결 방법은 다른 클라이언트를 멈추는 것입니다. 이 작업은 WebSocket 콜백 밖에서 실행되므로, 기록을 가져오느라 실시간 이벤트의 수신 확인이 늦어지지 않습니다.

복구에는 봇 권한 **`im:message.group_msg`** 와 알고 있는 각 대화에 대한 접근 권한이 필요합니다. 없으면 매번 `230027 … need scope: im:message.group_msg`로 실패하고, 체크포인트는 앞으로 나아가지 않고 유지되며, `co <provider> check`가 권한을 허용하는 링크를 출력합니다. 클릭 한 번이면 되고 Developer Console은 필요 없습니다. `co auth`로 만든 애플리케이션은 처음부터 이 권한을 요청합니다.

그룹 복구는 이 봇을 멘션한 메시지만 받아들입니다. 관계없는 그룹 대화를 에이전트의 일로 만들지 않습니다. 알고 있는 다이렉트 채팅은 다이렉트 메시지의 의미를 유지합니다. 알고 있는 스레드와 기록에서 찾은 스레드는 따로 페이지를 넘깁니다. 인박스가 본 적 없는 대화의 메시지, 삭제된 메시지, 제공업체가 더 이상 내놓지 않는 기록은 복구할 수 있다고 약속할 수 없습니다. 이 한계는 `co feishu`에도 똑같이 적용됩니다.

2026년 9월 15일 실제 Lark 테넌트에서 측정했습니다. 리스너를 강제 종료하고, 90초의 공백 동안 메시지를 올리고, 리스너를 다시 시작했습니다. 결과는 `history recovery complete: 1 new message(s)`였고, 메시지는 정확히 한 번 대기열에 들어갔으며, 그 메시지에 대한 WebSocket `received` 줄은 없었습니다. 즉 플랫폼의 재전달이 아니라 복구가 메시지를 전달했습니다. 이 관문이 생긴 계기인 9월 8일의 유실은 위에서 말한 권한 누락으로 설명됩니다. 당시에는 어떤 설정 경로도 그 권한을 허용하지 않았습니다. [실행 기록](https://github.com/openonion/connectonion/blob/main/docs/acceptance/1.8.5/lark-live-2026-09-15.md)을 참고하세요.

주장하지 않는 것: 그 실행은 강제 종료된 리스너와 멈춘 리스너를 재현했을 뿐, 전송이 중단되고 재연결까지 거부된 상황을 재현하지는 않았습니다. 이 실행이 보여 주는 것은, 플랫폼이 다시 전달하지 않아도 복구가 전달한다는 점입니다.
