---
title: "WhatsApp CLI: 터미널에서 메시지 보내기 및 받기 (co whatsapp) | ConnectOnion"
description: "WhatsApp CLI로 터미널에서 메시지를 보내고 받고 답장할 수 있습니다. JSON 출력과 QR 코드 연결을 지원합니다. 계정 정지 위험이 있으니 전용 번호를 사용하세요."
heading: "WhatsApp CLI(`co whatsapp`)"
source: "297eff162af1"
anchors: ["stable-commands-198post1", "read-this-before-you-link-a-number", "why-not-the-official-api", "setup", "the-directory", "which-message-a-reply-answers", "photos-documents-and-voice-notes", "joining-a-group-its-earlier-messages", "groups-find-the-chat-id", "groups-when-the-bot-answers", "sending-needs-the-listener-running", "upgrades-reach-the-listener", "a-new-person-check-the-number-save-a-name-then-send", "reading-a-chat-back-your-own-side-included", "sending-photos-and-files", "answer-every-message-with-a-program", "the-protocol-snapshot", "environment", "preview-199a12", "sending-to-a-group-by-its-name", "mentioning-someone-in-a-group", "voice-notes-as-text", "large-file-downloads", "process-messages-without-replying", "frequently-asked-questions", "is-there-a-whatsapp-cli", "can-claude-code-or-codex-use-a-whatsapp-cli", "can-i-send-a-whatsapp-message-from-the-command-line-on-linux-or-mac", "is-there-a-ban-risk", "can-it-work-in-groups", "what-was-checked"]
---

`co whatsapp`은 WhatsApp 메시지를 보내고 받기 위한 ConnectOnion의 명령줄 도구입니다. 받은 메시지는 로그에 한 줄로 기록되고 대기열에 파일로 저장되므로, 직접 읽거나 스크립트 또는 AI 에이전트가 읽어서 답장할 수 있습니다.

번호를 연결하기 전에 [계정 정지 위험](#read-this-before-you-link-a-number)을 읽어 보세요. 이 도구는 비공식 클라이언트이므로 반드시 전용 번호만 사용해야 합니다. 아래 명령은 안정 버전 1.9.8.post1 기준입니다.

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen                               # after installing libmagic; scan the QR code
co whatsapp send +61412345678 "The backup finished"   # run this and the next line in a second terminal
co whatsapp receive -t 60
```

`send`와 `reply`는 확인 절차 없이 바로 메시지를 보냅니다. 파일 첨부나 스크립트 사용법은 [명령줄에서 WhatsApp 메시지 보내기](/guides/send-whatsapp-message-command-line)(영어)를 참고하세요. 에이전트가 메시지를 읽고 답장하게 하려면 [Claude Code와 WhatsApp](/guides/claude-code-whatsapp)(영어)을 참고하세요.

## 안정 버전 명령 (1.9.8.post1)

| 명령 | 기능 |
|---|---|
| `co whatsapp listen` | QR 코드 또는 `--phone` 페어링 코드로 번호를 연결하고 연결을 유지합니다. |
| `co whatsapp check` | 메시지를 보내지 않고 연결된 기기, 연결 상태, 리스너를 확인합니다. |
| `co whatsapp ls` | 읽지 않은 메시지를 목록으로 보여 주며, 메시지는 대기열에 그대로 남습니다. |
| `co whatsapp receive` | 대기열에서 다음 메시지를 꺼내 JSON 한 줄로 출력합니다. |
| `co whatsapp send` | 채팅 ID, 저장된 연락처 또는 전화번호로 [텍스트, 사진, 파일을 보냅니다](/guides/send-whatsapp-message-command-line). |
| `co whatsapp reply` | 받은 메시지에 같은 채팅에서 답장합니다. |
| `co whatsapp edit` | 이 계정이 보낸 메시지의 텍스트를 바꿉니다. |
| `co whatsapp delete` | 채팅의 모든 참여자에게서 메시지를 삭제합니다. |
| `co whatsapp react` | 메시지에 반응을 추가합니다. |
| `co whatsapp done` | 받은 메시지를 답장 없이 처리됨으로 표시합니다. |
| `co whatsapp chats` | 이 수신함에 기록된 채팅과 채팅 ID를 보여 줍니다. |
| `co whatsapp log` | 받은 메시지를 JSON으로 출력합니다. `--chat`을 쓰면 대화 하나만 읽습니다. |
| `co whatsapp lookup` | 상대방에게 알리지 않고 전화번호가 WhatsApp에 등록되어 있는지 확인합니다. |
| `co whatsapp download` | 받은 메시지의 사진, 동영상, 음성 메시지 또는 문서를 내려받습니다. |
| `co whatsapp group create`, `group add` | 그룹을 만들거나 이 계정이 관리하는 그룹에 사람을 추가합니다. |
| `co whatsapp contacts add`, `ls`, `rm` | 전화번호에 붙일 로컬 이름을 저장하거나 목록으로 보거나 삭제합니다. |
| `co whatsapp consume` | 메시지가 올 때마다 프로그램을 실행하고 그 출력을 답장으로 보냅니다. |

각 명령의 옵션은 `co whatsapp <command> --help`로 확인하세요. 미리 보기 버전에만 있는 기능은 [미리 보기 버전(1.9.9a12)](#preview-199a12)에 정리되어 있습니다.

## 번호를 연결하기 전에 읽어 주세요

**계정 정지 위험.** `co whatsapp`은 비공식 클라이언트입니다. WhatsApp Web과 같은 방식으로 neonize와 whatsmeow를 통해 **추가 기기**를 연결합니다. 계정은 휴대폰에 그대로 있고, 이 컴퓨터는 휴대폰 외에 허용되는 네 대의 기기 중 하나가 됩니다. QR 코드를 스캔하기 전에 알아 두어야 할 점이 두 가지 있습니다.

**이 용도로만 쓰는 번호를 사용하세요.** 개인 번호나 직원이 주로 쓰는 번호는 절대 쓰지 마세요. 연결된 기기는 번호가 속한 모든 채팅을 봅니다. 개인 번호를 연결하면 그 사람의 사적인 대화가 대기열을 거치고, 에이전트까지 연결하면 모델에도 들어갑니다. SIM을 하나 사거나 남는 휴대폰을 쓰세요.

**WhatsApp 약관이 보장하는 사용 방식이 아닙니다.** 소비자용 클라이언트를 자동으로 사용하는 것은 Business Messaging Policy에 어긋나며, Meta는 이를 이유로 번호를 차단합니다. 번호가 살아남는다고 약속할 수 있는 사람은 없습니다. 공식 API가 못 하는 한 가지를 하는 대가이며, 기본으로 설치되지 않고 직접 선택해야 하는 추가 패키지인 이유이기도 합니다.

## 공식 API를 쓰지 않는 이유

WhatsApp Cloud API는 공식으로 지원되는 방법이고, 그룹이 필요해지기 전까지는 실제로 더 낫습니다. 하지만 사람이 만든 그룹에는 들어갈 수 없습니다. 참여 엔드포인트가 아예 없습니다. 직접 그룹을 만들 수만 있고, 참여자는 최대 8명이며, 그룹을 만들려면 Official Business Account가 필요합니다. 이 계정은 심사를 거쳐 부여되고 솔루션 제공업체를 통해 신청해야 합니다. "이미 만든 고객 그룹에 봇이 들어와 있다가 우리가 @로 부르면 답한다"는 용도라면 Cloud API로는 방법이 없습니다. 이 명령으로는 됩니다.

가능하면 Cloud API를 쓰세요. 일대일 고객 메시지, 알림, 내 사용자에게 제공할 모든 것이 그렇습니다.

## 설정

```bash
pip install 'connectonion[whatsapp]'

# …and libmagic, which the extra cannot install for you:
brew install libmagic        # macOS
apt install libmagic1        # Debian/Ubuntu
dnf install file-libs        # Fedora/RHEL
pip install python-magic-bin # Windows (this one does bundle the library)

co whatsapp listen
```

추가 패키지는 neonize를 설치하고, neonize는 시스템 라이브러리 `libmagic`의 *바인딩*인 `python-magic`을 불러옵니다. pip는 바인딩을 설치하지만, 바인딩 대상 라이브러리는 OS에서 옵니다. 그래서 `pip install 'connectonion[whatsapp]'`가 성공해도 첫 `co whatsapp listen`은 멈출 수 있으며, 이때 libmagic이 원인이라는 것과 내 플랫폼에 맞는 명령을 알려 줍니다. 한 번 설치하면 다시 나타나지 않습니다.

터미널에 QR 코드가 나타납니다. 휴대폰에서 **설정 → 연결된 기기 → 기기 연결**로 이동해 스캔하세요. 페어링 정보는 `~/.co/inbox/whatsapp/session.db`(또는 `WHATSAPP_SESSION`이 가리키는 위치)에 저장되며, 이 파일이 *곧* 연결된 기기입니다. 복사하면 기기를 복사한 것이고, 삭제하면 연결이 해제됩니다. 인박스의 나머지와 함께 모드 0700으로 만들어집니다.

**그 화면 앞에 있지 않나요?** QR은 약 20초마다 바뀌고 직접 봐야 합니다. 대신 연결할 휴대폰의 번호를 넣어 코드를 요청하세요.

```bash
co whatsapp listen --phone +61412345678
```

```text
Pairing code: H7J4-6CTZ
On the phone with +61412345678: WhatsApp > Settings > Linked devices > Link a device > Link with phone number instead, then type the code. It lasts a few minutes.
```

이 코드는 휴대폰을 가진 사람에게 일반 텍스트로 보낼 수 있습니다. 번호에 계정이 없는 경우처럼 WhatsApp이 코드 발급을 거부하면, `listen`은 WhatsApp이 밝힌 이유와 함께 종료 코드 3으로 멈춥니다. 코드는 포그라운드에 표시되므로 `--phone`은 `--restart`와 함께 쓸 수 없습니다.

```bash
co whatsapp check                # says what is missing, if anything
```

`check`는 종료 코드 3으로 끝나며 빠진 항목을 알려 줍니다. 추가 패키지가 없는지, 기기가 연결되지 않았는지, 번들된 프로토콜 구현이 실패하기 시작할 만큼 오래되었는지 확인합니다.

## 디렉터리

```
~/.co/inbox/whatsapp/
├── received.jsonl      every message ever received
├── sent.jsonl          every reply
├── own.jsonl           what the account owner typed on their phone (a record, never queued)
├── new/                unread, one file each
├── cur/                taken by a consumer
├── outbox/             replies waiting for the listener (see below)
├── media/              photos, documents and voice notes, as they arrived
├── session.db          the linked device
├── contacts.json       names you saved with `contacts add`
└── log
```

다른 모든 제공업체도 같은 디렉터리 구조를 사용합니다. [Feishu CLI 참조 문서](/ko/cli/feishu)에 명령이 자세히 설명되어 있으며, 여기서도 같은 방식으로 동작합니다.

`chat`은 그룹 메시지이면 그룹 JID(`1203630000000@g.us`)이고, 다이렉트 메시지이면 상대의 JID(`447700900123@s.whatsapp.net`)입니다. 그래서 `reply`는 어느 쪽이든 질문이 나온 곳에 도착합니다.

### 어떤 메시지에 대한 답장인지

받은 답장에는 `quoted`(id, 발신자, 텍스트, 종류, `from_me`)가 들어 있고, `text` 바로 뒤에 한 줄짜리 `reply_to`가 있습니다.

```json
{"text":"Yes please","reply_to":"↩ replying to you: \"Cover for the launch video, v2\" (id 3EB0COVER)", …}
```

반응에는 `↩ reacting to …`와 함께, 반응이 달린 메시지의 텍스트가 내 로그에서 가져와 표시됩니다. `co whatsapp log`는 이 필드가 생기기 전에 저장된 답장에도 이 줄을 추가합니다. 짧은 답장에 따라 행동하기 전에는 `text`와 `reply_to`를 함께 읽으세요.

## 사진, 문서, 음성 메시지

미디어 메시지는 `kind`가 해당 종류(`image`, `video`, `audio`, `document`, `sticker`)로 설정되어 도착하고, 도착하는 즉시 바이트를 `media/`로 가져옵니다. 기록에는 파일 이름이 들어 있습니다.

```json
{"id":"3EB0…","chat":"447700900123@s.whatsapp.net","kind":"image","text":"",
 "media":{"path":"/Users/you/.co/inbox/whatsapp/media/3EB0….jpg",
          "mime":"image/jpeg","size":184320}}
```

그래서 이 메시지를 받는 소비자는 파일을 열 수 있고, 이미지를 읽지 못하는 소비자라도 어떤 파일을 읽지 못하는지는 말할 수 있습니다.

문서는 원래 확장자를 유지하며(`.bin`이 아니라 `3EB0….pdf`), 보낼 때의 이름은 기록의 `media.name`에 남습니다(#2853).

**도착할 때, 그리고 나중에도.** WhatsApp은 얼마 뒤 자체 서버에서 미디어를 지우므로, 파일은 메시지가 도착할 때 가져옵니다. 기록에는 나중에 가져올 때 필요한 정보(`attachments`: WhatsApp 서버의 파일 경로, 키와 해시)도 남아 있어, 리스너가 놓친 파일을 나중에 가져올 수 있습니다.

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6             # → ~/.co/inbox/whatsapp/media/3EB0….pdf
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./files
```

리스너가 필요 없습니다. WhatsApp 미디어 서버에 HTTPS 요청을 한 번 보내고 로컬에서 복호화하며, 모든 해시를 확인합니다. WhatsApp에 파일이 더 이상 없으면 종료 코드 4로 끝납니다. 미디어가 없는 메시지이거나 co가 키를 보관하기 전에 받은 메시지이면 서로 다른 문장을 출력하며 종료 코드 1로 끝납니다(#2853). 키는 인박스의 나머지와 함께 모드 0700인 `received.jsonl`에 있으며, 이를 읽을 수 있는 사람은 누구나 그 파일을 열 수 있습니다.

**다운로드에 실패한 경우.** 만료되었거나 접근할 수 없는 파일이면 기록에 `{"media":{"error":"…"}}`를, `log`에 한 줄을 남기고 파일은 쓰지 않습니다. 0바이트 문서는 소비자가 빈 문서로 읽기 때문에 오류보다 나쁩니다.

안정 버전 1.9.8.post1에서는 64 MB가 넘는 파일도 같은 방식으로 거부됩니다. 그래서 수신함이 디스크를 가득 채우지 않습니다. 더 큰 파일을 내려받으려면 [미리 보기 버전(1.9.9a12)](#preview-199a12)을 참고하세요.

**`kind`의 의미.** 사람이 무엇을 보냈는지를 나타냅니다: `text`, `image`, `audio` 등. WhatsApp은 메시지에 전달용 메타데이터도 붙입니다(거의 모든 그룹 메시지에 `messageContextInfo`, 누군가 그룹에 처음 글을 올릴 때 `senderKeyDistributionMessage`). 이 메타데이터가 종류로 쓰이는 일은 절대 없습니다. #1858 이전에는 그랬고, 한 소유자의 그룹 메시지 중 46%가 `kind: "messagecontextinfo"`로 도착해서, `text`에만 답하는 소비자가 이를 건너뛰었습니다. 이 메타데이터만 담긴 프레임은 메시지가 아니므로 기록하지 않습니다. #1837 이전에는 기록했는데, 발신자의 실제 첫 메시지가 같은 id를 쓰기 때문에 실제 메시지가 중복으로 버려졌습니다.

안정 버전에서는 음성 메시지가 `kind: "audio"`인 오디오 파일로 저장됩니다. 받는 즉시 텍스트로 변환하는 기능은 [미리 보기 버전](#preview-199a12)에서 사용할 수 있습니다.

## 그룹 참여: 이전 메시지 받기

누군가 WhatsApp의 "share recent messages" 스위치를 켠 채 이 번호를 그룹에 추가하면, 약 1초 뒤 그 사람의 휴대폰이 해당 메시지들을 암호화된 묶음 하나로 보냅니다. 리스너는 묶음을 다운로드해 열고, 메시지마다 고유한 발신자, 시각, 종류와 `"history": true`를 붙여 `received.jsonl`에 기록합니다. 대기열에는 하나도 넣지 않으므로, 계정이 들어오기 전에 나온 질문에 답하는 일은 없습니다. `co whatsapp log --chat <id>`로 볼 수 있습니다. 그 안의 사진과 문서도 `download`에 필요한 정보를 보관합니다. 묶음 자체도 기록되며(`kind: "history"`), 메시지가 몇 개 들어 있었는지 또는 왜 읽지 못했는지 알려 줍니다. 해당 그룹의 항목만 받아들입니다(#2853).

neonize(와 whatsmeow)는 이 묶음을 열 수 없으므로 co가 직접 엽니다. 키 파생("Group History")과 zlib로 압축된 페이로드는 보내는 쪽을 구현한 오픈소스 클라이언트에서 가져왔으며, 실제 휴대폰이 보낸 묶음과 아직 대조해 보지 않았습니다. 키가 틀리면 MAC 검사에 실패하고 묶음의 기록에 그렇게 남습니다. 추측으로 채우는 것은 없습니다.

## 그룹: 채팅 ID 찾기

`co whatsapp chats`를 실행하면 이 수신함에 기록된 채팅이 표시됩니다. 그룹 ID는 `@g.us`로 끝납니다. 이 ID를 `send`에 전달하세요. 연결된 번호가 해당 그룹의 구성원이어야 합니다.

```bash
co whatsapp chats
co whatsapp send 1203630000000@g.us "Files attached below"
```

## 그룹: 봇이 답하는 경우

그룹에서 `mentioned`는 메시지가 연결된 번호를 @로 멘션하거나, 그 번호가 한 말에 답장하거나, 텍스트에 그 번호를 적었을 때 true입니다. 다이렉트 메시지에서는 항상 true입니다. 채널에 `mention_only`를 설정하면 에이전트는 그런 메시지에만 답하고, 설정하지 않으면 그룹의 모든 메시지에 답합니다.

연결이 완료되기 전에는 번호를 아직 알 수 없으므로 그룹의 어떤 메시지도 나에게 온 것으로 치지 않습니다. `mention_only` 채널은 그동안 모두에게 답하는 대신 조용히 있습니다.

## 보내려면 리스너가 실행 중이어야 합니다

WhatsApp은 연결된 기기마다 연결 하나만 허용합니다. 게시할 REST 엔드포인트가 없습니다. 모든 바이트가 `co whatsapp listen`이 유지하는 소켓으로 오가며, 두 번째 프로세스가 같은 세션을 열면 같은 기기 ID를 내세워 리스너의 연결을 빼앗게 됩니다.

그래서 `co whatsapp send`와 `co whatsapp reply`는 직접 연결하지 않습니다. 텍스트를 `outbox/`에 쓰면 리스너가 가져가서 보내고, 결과는 같은 길로 돌아옵니다. 실행 중인 리스너가 없으면 `receive`처럼 먼저 백그라운드에서 하나를 시작합니다(#1860). 그 전에는 한 소유자의 실패한 전송 7건 중 5건이 아무도 시작하지 않은 리스너를 30초 동안 기다린 것이었습니다. 리스너가 시작하지 못하거나, 시작하고도 응답이 없으면 `send`가 그렇게 알려 줍니다.

```
No listener answered in 30s, so nothing was sent. WhatsApp allows one connection
per linked device, so sending goes through the listener rather than opening a
second one. Next: co whatsapp listen
```

"Nothing was sent"는 약속이며, 지켜집니다. 실패를 출력하기 전에 요청을 `outbox/`에서 원자적 단계 하나로 회수하고, 리스너도 같은 종류의 단계로 요청을 가져가므로, 정확히 한쪽만 요청을 갖습니다. 리스너가 먼저 가져갔다면 `send`는 실패를 보고하지 않고 답을 기다립니다. 보낸 프로세스가 사라진 요청(강제 종료되었거나 이미 오래전에 실패 통보를 받은 것)은 다음 리스너가 `log`에 한 줄을 남기고 버리며, 뒤늦게 보내는 일은 절대 없습니다.

그래서 리스너가 실행 중이면 추가 패키지를 설치하지 않아도 `send`와 `reply`가 동작합니다. 리스너도 추가 패키지도 없으면 보낼 방법이 전혀 없으므로, `check`처럼 즉시 종료 코드 3으로 끝나며 pip 명령을 출력합니다.

## 업그레이드가 리스너에 반영되는 방식

리스너는 오래 실행되는 프로세스이고, `co`를 업그레이드해도 실행 중인 프로세스가 불러온 코드는 바뀌지 않습니다. 한 소유자의 리스너는 9월 21일부터 릴리스 여섯 개가 나올 동안 계속 실행되었습니다. 22일에 추가된 미디어 다운로드가 이 리스너에서는 한 번도 실행되지 않아, 누가 사진을 보내도 파일 없이 도착했고, `check`는 모두 정상이라고 했습니다(#1859). 이 내용은 WhatsApp뿐 아니라 모든 서비스의 `listen`에 적용됩니다.

- 리스너는 시작할 때의 버전을 `listener.json`에 기록합니다.
- 1분에 한 번 설치된 버전과 비교합니다. 업그레이드한 뒤에는 진행 중인 전송이 없을 때까지 기다렸다가 그 자리에서 스스로 다시 시작합니다(같은 pid, 같은 세션 파일, 다시 페어링할 필요 없음). 로그에는 `installed 1.8.9b15, running 1.8.9b13: restarting`이 남습니다. WhatsApp은 오프라인 기기의 메시지를 보관했다가 다시 연결되면 전달하므로, 그사이에 잃어버리는 것은 없습니다.
- 두 버전이 다른 동안에는 `check`가 둘 다 표시합니다.
- 다시 시작되거나 자동으로 시작된 리스너는 마지막 리스너가 시작할 때 쓴 플래그(`--raw`)를 유지하며, 이는 `listener.json`에 기록됩니다(#1882). 전에는 교체된 리스너가 플래그 없이 돌아와서 원본 보관과 실제 이름 기록이 조용히 멈췄습니다.
- 리스너가 종료되면 항상 `log`에 한 줄이 남습니다: `stopped by SIGTERM`, `stopped by listen --restart (pid N)`, 또는 예외. `--restart`는 포그라운드에서 실행 중인 리스너(예: tmux 창)를 멈추고 새 리스너를 백그라운드에서 시작하며, 그렇게 했다고 알려 줍니다.
- 백그라운드 리스너는 인박스 디렉터리에서 시작하므로, 명령을 실행한 디렉터리에 있는 connectonion 체크아웃을 불러오는 일은 없습니다(#1878). 재시작은 설치된 버전마다 한 번만 시도합니다. 그 뒤에도 버전이 다르면 로그에 남기고 다시 시도하지 않습니다.
- 이 기능이 생기기 전에 시작한 리스너는 스스로 다시 시작할 수 없습니다. `check`는 `listener started before version tracking`이라고 표시하며, 명령 하나로 교체할 수 있습니다.

```bash
co whatsapp listen --restart     # stop the running listener, start a background one
```

이전 리스너가 어떤 설치본에서 실행되었든, 새 리스너는 내가 입력한 `co`의 Python으로 실행됩니다(별도의 venv는 그대로 남고 더 이상 쓰이지 않을 뿐입니다). 그래서 그 `co`에 whatsapp 추가 패키지가 있어야 합니다. 없으면 `--restart`는 이전 리스너를 멈추고 아무것도 시작하지 못하는 대신, 설치 명령을 출력하며 종료 코드 3으로 끝나고 이전 리스너를 계속 실행해 둡니다(#3001).

## 새로운 사람: 번호 확인, 이름 저장, 그다음 보내기

새 고객의 휴대폰 번호를 받으면, 에이전트는 상대에게 무언가 닿기 전에 그 번호에 WhatsApp이 있는지, 누구의 것인지 알아보고 이름을 붙여 저장할 수 있습니다(#2964).

```bash
co whatsapp lookup +61412345678                     # or: 0412345678 --country AU
{"phone": "+61412345678", "on_whatsapp": true, "jid": "61412345678@s.whatsapp.net",
 "name": "Alex E.", "business": "", "about": "Building things", "has_photo": true, "saved_as": ""}

co whatsapp contacts add 61412345678@s.whatsapp.net --name "Alex Example" --note "Acme, new client"
co whatsapp send "Alex Example" "Hi Alex, it's the Acme team"
```

**`lookup PHONE...`**: 번호마다 JSON 한 줄을 출력합니다. 휴대폰의 연락처 동기화가 하는 것과 같은 조회를 WhatsApp 서버에 보내며, 상대에게는 아무것도 보내지 않으므로 사람이 지켜보지 않아도 안전하게 실행할 수 있습니다. `send`처럼 리스너를 거치며, 실행 중인 것이 없으면 하나를 시작합니다.

- `on_whatsapp: false`는 오류가 아니라 답입니다. 해당 줄에 그렇게 표시되고, 계정이 없는 번호가 하나라도 있으면 종료 코드 **4**로 끝납니다. 종료 코드 2는 번호가 아닌 값, 1은 응답하지 않은 리스너입니다.
- `name`은 이 기기에 동기화된 연락처에서 옵니다. 이 번호로 메시지를 보낸 적이 없는 사람이면 비어 있습니다. `business`는 인증된 비즈니스 이름, `about`은 프로필의 소개 텍스트, `has_photo`는 이 계정에 프로필 사진이 보이는지 여부입니다(개인정보 설정으로 숨긴 사진은 false로 나옵니다).
- 번호에는 국가 번호를 붙입니다(`+61412345678`, `0061…`). 0으로 시작하는 번호는 `--country AU`로 어떻게 읽을지 알려 주지 않으면 거부합니다. `0412345678`을 그대로 보내면 다른 계정이 되거나 계정이 없는 번호가 되고, 그러면 "WhatsApp에 없음"과 똑같아 보이기 때문입니다. `--country`는 그 나라 자체의 다이얼 규칙을 따릅니다(이탈리아는 0을 유지합니다). `whatsapp` 추가 패키지가 필요한 것은 이 부분뿐입니다. 없으면 `--country`가 설치 방법을 알려 주며, 국가 번호를 붙여 쓴 번호는 그대로 동작합니다.

**`contacts add WHO --name NAME [--note TEXT]`**: 이름을 로컬의 `~/.co/inbox/whatsapp/contacts.json`에 저장합니다. WHO는 `lookup`이 출력한 `jid`나 전화번호입니다. `contacts ls`는 목록(jid, 이름, 메모)을 보여 주고, `contacts rm NAME|JID|NUMBER`는 하나를 지웁니다. 이름 하나는 한 사람을 뜻하므로 이미 쓰고 있는 이름은 거부합니다.

저장한 이름은 `chats`, `ls`, `log`가 그 사람을 표시할 때 쓰이고, 리스너가 새 메시지의 `sender_name`에 쓰는 값이기도 합니다. 번호와 숫자가 전혀 겹치지 않는 LID로 사람을 가리키는 그룹에서 메시지를 써도 적용됩니다. 세션의 LID 매핑이 둘을 이어 주기 때문입니다. `log --sender "Alex Example"`은 이 이름으로 메시지를 찾습니다.

**`send`는 저장된 이름이나 전화번호도 받습니다.** 채팅 id와 똑같이 쓸 수 있습니다. 전화번호이거나, jid가 아니라 번호로 저장한 연락처이면 먼저 확인합니다. 리스너가 WhatsApp에 계정을 물어 WhatsApp이 알려 준 jid로 보내거나, `+61498765432 is not on WhatsApp, so nothing was sent`라며 거부하고 종료 코드 1로 끝납니다. `sent.jsonl`에는 jid가 기록됩니다.

## 내가 보낸 것까지 포함해 채팅 다시 읽기

`co whatsapp log --chat <id> --since 2d`는 그 채팅의 최근 이틀 치 메시지를 오래된 순서로 출력합니다. 여기에는 이 계정이 한 말도 포함됩니다. `co`가 보낸 답장(`sent.jsonl`)과 소유자가 휴대폰에서 입력한 것(`own.jsonl`)이며, 각각 `"from_me": true`로 표시되고 한 번만 나옵니다. 실패한 전송은 나오지 않습니다. `--sender`는 다른 사람의 메시지로 좁히므로 우리 쪽 메시지는 빠집니다(#3001).

## 사진과 파일 보내기

```bash
co whatsapp send 447700900123@s.whatsapp.net --image ./shortlist.png "Tonight's three options"
co whatsapp send 447700900123@s.whatsapp.net --file ./itinerary.pdf
co whatsapp send 120363…@g.us --image ./map.png --reply-to 3EB0C127D8F1A2B4E5F6
co whatsapp reply 3EB0C127D8F1A2B4E5F6 --image ./map.png "Here it is"
```

평점 카드, 지도 스크린샷, 이미지로 만든 일정표는 예전에는 긴 텍스트 덩어리로 바뀌었는데, 그룹 채팅에서 사람들이 건너뛰는 것이 바로 데이터가 빽빽한 텍스트입니다(#1856).

- `--image PATH`는 사진을 보냅니다. JPEG, PNG, WebP를 16 MB까지 지원하며 채팅에 바로 표시됩니다. 다른 형식이거나 더 큰 사진은 `--file`로 보내세요.
- `--file PATH`는 100 MB까지 어떤 파일이든 파일 이름과 형식을 붙여 문서로 보내므로, 휴대폰에서 열 수 있습니다.
- 텍스트는 캡션입니다. 선택 사항이며, `--plain`이 아니면 다른 전송과 마찬가지로 마크다운으로 읽습니다. `--image`나 `--file`과 함께 쓸 때 캡션을 생략하면 캡션이 없는 것입니다. stdin을 읽지 않으므로 스크립트가 캡션을 기다리다 멈추는 일은 없습니다.
- `reply MESSAGE_ID --image PATH` / `--file PATH`는 에이전트가 텍스트에 답하는 것과 같은 방식으로, 받은 메시지의 채팅에서 그 메시지를 인용하며 첨부 파일로 답합니다.
- `--reply-to`는 텍스트에서처럼 메시지를 인용합니다. `react`와 `delete`는 출력된 id에 쓸 수 있습니다. `edit`는 텍스트만 바꾸므로 적용되지 않습니다.
- 텍스트와 같은 `outbox/`를 거치며, 텍스트처럼 실행 중인 리스너가 없으면 하나를 시작합니다. 요청에는 파일의 절대 경로가 담기고 리스너가 거기서 파일을 읽습니다. 파일은 id가 출력될 때까지만 그 자리에 있으면 됩니다.
- 실제로 보내는 리스너가 내가 입력한 `co`보다 오래된 설치본일 수 있습니다(몇 주 전에 시작한 별도의 venv 등). 사진 기능이 생기기 전의 리스너는 요청을 텍스트로 읽고 `'text'`라고만 답했습니다(#3001). 이제 `send`는 먼저 실행 중인 리스너의 버전을 확인하고, 너무 오래되었으면 그 버전과 `co whatsapp listen --restart`를 알려 주며 종료 코드 1로 끝납니다. 대기열에는 아무것도 들어가지 않습니다.
- 대기열에 넣기 전에 검사합니다. 파일이 없거나 비어 있거나, 두 옵션을 함께 썼거나, WhatsApp이 채팅에 바로 표시하지 못하는 사진이거나, 한도를 넘는 파일이면 해결 방법을 알려 주는 문장과 함께 종료 코드 1로 끝납니다. 아무것도 보내지 않습니다.
- `sent.jsonl`은 캡션을 `text`로, 첨부 파일을 `media: {kind, path, size}`로 기록하므로 `log`에서 무엇이 나갔는지 볼 수 있습니다.

`co feishu send`, `co lark send`, `co discord send`, `co slack send`도 같은 두 옵션을 받지만 거부하며 아무것도 보내지 않습니다. 지금까지 구현한 것은 WhatsApp뿐입니다.

## 프로그램으로 모든 메시지에 답장하기

```bash
echo "on it" | co whatsapp reply 3EB0A1
co whatsapp consume -- claude -p       # one command per message; its output is sent as the reply
```

자동 답장을 승인한 경우에만 `consume`을 계속 실행해 두세요. 프로그램이 표준 출력에 쓰는 모든 내용이 발신자에게 전송됩니다.

`.co/host.yaml`이 있는 프로젝트에서 `consume`은 `trust:`가 허용하는 발신자에게만 답장하고, 발신자가 누구인지 명령에 알려 줍니다(`CO_CALLER_ADDRESS`, `CO_CALLER_TRUST`). `co trust add whatsapp:+<phone>`으로 사람을 추가하세요. 신뢰 설정은 `co trust --help`에서 확인할 수 있습니다.

## 프로토콜 스냅샷

추가 패키지는 `neonize`를 `>=`가 아니라 정확한 버전으로 고정합니다. wheel에는 whatsmeow의 WhatsApp 프로토콜 구현을 컴파일한 스냅샷이 들어 있습니다. 버전을 올리는 것은 곧 프로토콜 변경이므로 의도적으로 해야 합니다.

반대로 스냅샷은 시간이 지나면 낡고, 오래된 스냅샷을 쓰는 동안 WhatsApp이 무언가를 바꾸면 원인을 알기 어려운 방식으로 실패합니다. `check`는 공유 라이브러리에서 스냅샷의 날짜를 읽어 6개월이 넘으면 알려 줍니다.

그보다 빨리 낡을 수도 있습니다. 2026년 11월에 WhatsApp은 neonize 0.4.3의 연결을 `Client outdated (405)`로 거부하기 시작했고, 그래서 지금은 0.10.0으로 고정되어 있습니다. 이렇게 거부된 리스너는 성공할 수 없는 연결을 재시도하는 대신 `WhatsApp rejected this client as outdated (405)`와 업그레이드 명령을 출력하고 종료 코드 3으로 멈춥니다. `check`는 고정된 버전보다 오래된 neonize가 설치되어 있으면 알려 줍니다. 자체 venv에서 실행되는 리스너는 co를 업그레이드한 뒤에도 옛 버전을 그대로 쓰기 때문입니다. 세션 파일은 그대로 이어집니다. 0.10.0을 쓰는 리스너는 0.4.3에서 연결한 세션을 새 QR 스캔 없이 엽니다.

## 환경 변수

| 변수 | 기본값 | 하는 일 |
| --- | --- | --- |
| `WHATSAPP_SESSION` | `~/.co/inbox/whatsapp/session.db` | 연결된 기기를 저장하는 위치 |
| `CO_INBOX_HOME` | `~/.co/inbox` | 모든 서비스를 포함해 인박스 루트 전체를 옮김 |

## 미리 보기 버전(1.9.9a12)

아래 기능은 **1.9.9a12**에서 확인한 미리 보기 버전에만 있으며, 안정 버전 1.9.8.post1에는 없습니다. 미리 보기 버전은 별도의 Python 환경에 설치하세요.

```bash
pip install --pre 'connectonion[whatsapp]'
co --version
```

### 이름으로 그룹에 보내기

`co whatsapp group ls`는 리스너를 통해 이 계정이 어느 그룹에 있는지 WhatsApp에 물어, 각각의 채팅 id, 멤버 수, 이름을 출력합니다. 목록에 없는 그룹은 계정이 들어가 있지 않은 그룹이며, 거기에는 보낼 수 없습니다. 계정은 연결된 기기로서 메시지를 보내므로 그룹의 멤버여야 합니다.

```bash
co whatsapp group ls --search acme
co whatsapp group ls --json
co whatsapp send "Acme onboarding" "Files attached below"
```

`send`는 저장된 연락처, 채팅 id, 전화번호를 먼저 시도하고 그다음에 그룹 이름을 찾습니다. 대소문자를 무시하고 정확히 일치하는 이름이 우선이며, 없으면 이름에 그 텍스트가 들어간 유일한 그룹을 씁니다. 둘 이상의 그룹이 일치하면 아무것도 보내지 않고 후보를 나열합니다. 엉뚱한 그룹에 보낸 메시지는 되돌릴 수 없기 때문입니다. 이때는 채팅 id를 쓰세요.

### 그룹에서 누군가 멘션하기

`--mention`을 쓰면 휴대폰에서 `@` 뒤의 이름을 누른 것처럼 WhatsApp이 그 사람에게 알림을 보냅니다. 국가 번호가 붙은 전화번호, 채팅 id, 저장된 연락처 이름 중 하나를 사람마다 한 번씩 지정하세요.

```bash
co whatsapp send "Acme onboarding" "Can you check the invoice?" --mention 61411111111
co whatsapp reply 3EB0C4A1 "Done" --mention Priya --mention 61422222222
```

WhatsApp은 메시지의 멘션 목록에 있는 사람에게만 알림을 보냅니다. 텍스트에 `@61411111111`처럼 입력한 전화번호는 자동으로 목록에 들어가지만, 텍스트에 입력한 저장된 이름이나 LID는 들어가지 않습니다. `--mention`은 세 가지를 모두 목록에 넣습니다. 텍스트에 아직 표시되지 않은 사람은 텍스트 앞에 `@<number>`를 추가하므로, 그룹의 다른 사람들도 누구에게 하는 말인지 알 수 있습니다. 멘션은 텍스트와 함께 쓰며, 사진이나 파일에는 아직 쓸 수 없습니다. 한 메시지에서 번호와 LID를 함께 멘션할 수도 없습니다. 다른 인박스는 `--mention`을 거부하고 아무것도 보내지 않습니다. 리스너는 1.9.9a1 이상이어야 하며, 더 오래된 리스너는 아무것도 보내기 전에 거부합니다.

### 음성 메시지를 텍스트로

음성 메시지는 글 없이 `kind: "audio"`로 도착하므로 에이전트가 답할 내용이 없습니다. 리스너를 `--transcribe`로 시작하면 음성 메시지가 도착할 때마다 텍스트로 바꿉니다. 메시지를 대기열에 넣기 전에 받아쓴 내용이 `transcribed: true`와 함께 `text`에 들어가므로, 소비자는 입력된 텍스트와 똑같이 읽습니다. 음성 메시지마다 모델을 호출하고 크레딧이 들기 때문에, 설정하지 않으면 꺼져 있습니다. 받아쓰기에 실패하면 기록은 원래대로 남고 `media.transcript_error`가 붙으며, `.ogg` 파일도 그대로 있습니다. 이 플래그는 `listen --restart`와 자동 업그레이드 뒤에도 유지됩니다.

```bash
co whatsapp listen --transcribe
```

### 큰 파일 다운로드

**큰 파일.** 리스너는 도착할 때 64 MB가 넘는 파일을 가져오지 않으므로, 인박스가 자신이 있는 디스크를 가득 채우는 일이 없습니다. 이런 기록은 `{"media":{"skipped":"too large to fetch on arrival","size":…,"next":"co whatsapp download <id>"}}`로 표시되고 키를 보관합니다. `co whatsapp download`는 파일을 메모리에 올리지 않고 디스크로 스트리밍하므로 WhatsApp의 상한인 2 GB 문서(사람들이 압축하지 않은 동영상을 보내는 방식)까지 가져올 수 있습니다. `--max-size 500M`으로 더 낮은 상한을 정할 수 있습니다. 100 MB가 넘는 파일은 100 MB마다 진행 상황을 출력하며, 검사 중 하나라도 실패하면 일부만 받은 파일을 남기지 않습니다(#3079).

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./video --max-size 2G
```

### 답장하지 않고 메시지 처리하기

`co whatsapp consume --no-reply`는 프로그램의 출력을 채팅으로 보내지 않고 터미널에 표시합니다.

```bash
co whatsapp consume --once --no-reply -- cat
```

`--no-reply`가 없으면, 그리고 안정 버전에서는 항상, `consume`이 프로그램의 출력을 WhatsApp 답장으로 보냅니다.

## 자주 묻는 질문

### WhatsApp CLI가 있나요?

네. `connectonion[whatsapp]`을 설치한 다음 `co whatsapp`으로 터미널에서 메시지를 보내고 받고 답장할 수 있습니다. 이 도구는 추가 기기로 계정에 연결됩니다. Meta는 공식 WhatsApp Cloud API도 제공하며, 고객에게 메시지를 보낼 때는 이 공식 경로를 사용해야 합니다.

### Claude Code나 Codex에서 WhatsApp CLI를 사용할 수 있나요?

네, 둘 다 셸에서 `co whatsapp`을 실행할 수 있습니다. [Claude Code와 WhatsApp](/guides/claude-code-whatsapp)(영어), [Codex와 WhatsApp](/ko/guides/codex-whatsapp), [AI 에이전트를 WhatsApp에 연결하기](/ko/guides/ai-agent-whatsapp)를 참고하세요. MCP 서버는 필요하지 않습니다. 어떤 인터페이스가 언제 적합한지는 [CLI와 MCP 비교](/ko/guides/cli-vs-mcp)에서 설명합니다.

### Linux나 Mac의 명령줄에서 WhatsApp 메시지를 보낼 수 있나요?

네. WhatsApp 추가 패키지와 libmagic을 설치하고 번호를 한 번 연결한 뒤, 받는 사람의 전체 전화번호를 넣어 `co whatsapp send +61412345678 "The backup finished"`를 실행하세요. 파일 전송과 셸 스크립트는 [전송 가이드](/guides/send-whatsapp-message-command-line)(영어)에 설명되어 있습니다.

### 계정이 정지될 위험이 있나요?

네. WhatsApp 약관은 이 비공식 클라이언트를 허용하지 않으며, Meta는 일반 사용자용 클라이언트를 자동화한 번호를 정지합니다. 반드시 전용 번호만 사용하세요.

### 그룹에서도 사용할 수 있나요?

네. 연결된 번호를 그룹에 추가하고, `co whatsapp chats`로 그룹의 `@g.us` ID를 찾아 그 ID로 보내세요. 리스너는 해당 그룹으로 온 메시지를 기록합니다. 그룹 이름으로 보내려면 [미리 보기 버전(1.9.9a12)](#preview-199a12)이 필요합니다.

## 확인한 내용

이 페이지의 명령은 Linux에서 안정 버전 1.9.8.post1과 미리 보기 버전 1.9.9a12의 `--help`를 기준으로 확인했습니다. 이번 수정 과정에서 WhatsApp 계정을 연결하거나 메시지를 보내지 않았습니다.
