---
title: "Telegram CLI: 메시지 보내기와 답장(co telegram) | ConnectOnion"
description: "내가 소유한 봇으로 쓰는 텔레그램(Telegram) CLI입니다. 스크립트에서 메시지를 보내거나, Claude Code나 Codex가 메시지를 받고 답하게 하세요. 웹훅이 필요 없습니다."
heading: "Telegram CLI(`co telegram`)"
source: "d0be9b5c17ea"
anchors: ["setup","send-from-the-terminal","use-it-as-an-agent-tool","listen-the-bot-as-a-directory-of-files","upgrades-reach-the-listener"]
---

> **`send`는 안정 기능이고, `listen`, `receive`, `reply`, `done`, `consume`은 실험 기능입니다.** 실험 기능은 가짜 서버로만 테스트했고 아직 실제 봇으로는 테스트하지 않았습니다. 수정, 삭제, 반응은 구현되지 않았으며 실행하면 그렇게 알려 줍니다.

내가 소유한 봇으로 터미널이나 에이전트에서 일반 텍스트 Telegram 메시지를 보내고, 사람들이 봇에 보낸 메시지를 파일 디렉터리로 받습니다. Telegram을 직접 호출하므로 OpenOnion 크레딧이나 OpenOnion 자격 증명을 쓰지 않습니다.

## 설정

1. Telegram에서 [@BotFather](https://t.me/BotFather)에게 메시지를 보내 봇을 만드세요.
2. 봇 토큰을 전역 자격 증명 파일에 넣으세요.

   ```dotenv
   # ~/.co/keys.env
   TELEGRAM_BOT_TOKEN=123456789:your-token
   ```
3. 봇과 채팅을 시작하거나, 봇을 대상 그룹에 추가하거나, 대상 채널의 관리자로 지정하세요. 봇이 글을 쓸 수 없는 곳이면 Telegram이 메시지를 거부합니다.

토큰은 비밀 값입니다. `co status`와 `co keys`는 토큰을 찾았는지 보여 주지만 값은 기본적으로 숨깁니다. 전체 자격 증명이 꼭 필요할 때만 혼자 쓰는 터미널에서 `--reveal` 옵션을 명시적으로 쓰세요.

## 터미널에서 보내기

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram send @my_channel "Version 1.7 is ready for review"
```

첫 번째 인자는 숫자로 된 채팅 ID나 채널 사용자 이름입니다. 그룹과 채널 id는 `-`로 시작하며(`-100123`), 옵션이 아니라 id로 처리합니다. 토큰이 설정되어 있지 않으면 종료 코드 3으로, Telegram이 거부하면 Telegram이 밝힌 이유와 `Next: co telegram check`를 출력하며 종료 코드 1로 끝납니다. 그래서 스크립트가 메시지가 받아들여졌는지 알 수 있습니다.

## 에이전트 도구로 쓰기

```python
from connectonion import Agent, send_telegram

agent = Agent("operator", tools=[send_telegram])
agent.input("Tell @my_channel that the deployment needs review")
```

직접 호출할 수도 있습니다.

```python
from connectonion import send_telegram

result = send_telegram("@my_channel", "Deployment complete")
if not result["success"]:
    print(result["error"])
```

메시지는 일반 텍스트로 보내며, HTML이나 마크다운 파싱 모드는 켜지 않습니다.

## 수신 대기: 봇을 파일 디렉터리로

같은 봇으로 메시지를 받을 수도 있습니다. `co telegram listen`은 같은 토큰으로 Telegram의 `getUpdates`를 롱 폴링하고 모든 메시지를 `~/.co/inbox/telegram/`에 기록합니다. `received.jsonl`(로그, 절대 삭제되지 않음)에 한 줄, `new/`(대기열)에 파일 하나가 생깁니다. 파일을 읽을 수 있는 것이라면 무엇이든 답할 수 있습니다. 동사는 [`co feishu`](feishu.md)와 같고, 위의 `send`는 예전 그대로입니다.

```bash
co telegram check                  # token, listener, connection, unread count
co telegram listen                 # hold the long poll, write the directory; Ctrl-C stops
co telegram receive                # block for the next message, take it, print one JSON line
echo "on it" | co telegram reply -100123.55   # quotes the message it answers, in its chat
co telegram done -100123.55        # took it, decided not to answer
co telegram consume -- claude -p   # one command per message, stdout is the reply
co telegram ls                     # what is waiting
co telegram chats                  # which conversations exist
co telegram log -f                 # everything, as it arrives
```

```json
{"id":"-100123.55","chat":"-100123","thread":null,"sender":"4242","sender_name":"Ellis Yew",
 "text":"@OpsBot look at the deploy","kind":"text","quoted":null,"mentioned":true,
 "at":"2026-09-02T10:31:07Z"}
```

- **id는 `<chat>.<message_id>`입니다.** Telegram은 채팅마다 메시지 번호를 매기므로, 번호만 쓰면 두 번째 그룹에서 온 `55`가 첫 번째 그룹 메시지의 중복으로 버려졌을 것입니다. `reply`는 id를 다시 파싱해 Telegram이 원하는 인용 형식으로 바꿉니다.
- **`thread`**: 그룹에 주제가 있으면 포럼 주제이고, 아니면 `null`입니다.
- **`mentioned`**: 비공개 채팅에서는 true입니다. 그룹에서는 메시지가 봇의 사용자 이름을 @로 멘션하거나, `/command@YourBot` 형식이거나, 봇 자신의 메시지에 답장했을 때 true입니다. 개인정보 보호 모드가 켜져 있으면(BotFather 기본값) 그룹은 어차피 명령어, @멘션, 봇에 대한 답장만 봇에 전달합니다. 봇이 모든 메시지를 보게 하려면 `/setprivacy`로 끄고 봇을 다시 추가하세요.
- **`kind`**: `text`이거나, 도착한 것에 Telegram이 붙인 이름(`photo`, `voice`, `document`, `sticker`…)입니다. 텍스트는 캡션이고, 캡션이 없으면 `[photo]`가 됩니다. 파일 자체는 아직 다운로드하지 않습니다.

`receive`와 `consume`은 실행 중인 리스너가 없으면 하나를 시작합니다. 토큰이 취소되었거나 잘못 입력되었으면 리스너가 1초 안에 거부당하고, 두 명령은 올 수 없는 메시지를 기다리는 대신 이를 알리고 종료 코드 3으로 끝납니다. 폴링 오프셋은 일부러 메모리에만 둡니다. Telegram은 확인되지 않은 업데이트를 하루 동안 보관하므로 한 시간 동안 꺼져 있던 리스너도 따라잡을 수 있고, 인박스는 이미 기록한 것을 버립니다. 하루 넘게 꺼져 있던 리스너는 그사이 도착한 메시지를 놓칩니다. Telegram에도 더 이상 남아 있지 않기 때문입니다.

두 가지 실패는 다시 시작해도 해결되지 않으므로, 리스너가 재시도하지 않고 종료 코드 3으로 끝납니다. 토큰이 취소되었거나(Telegram이 401로 응답), 다른 누군가가 이 봇의 업데이트를 읽고 있는 경우입니다(409. 같은 토큰을 쓰는 다른 `co telegram listen`이나 봇에 설정된 웹훅). Telegram은 업데이트 하나를 한 곳에만 넘기므로, 리스너가 둘이면 각각 대화의 절반을 무작위로 보게 됩니다.

`co telegram edit`, `delete`, `react`는 다른 모든 서비스와 동사를 맞추려고 있습니다. 자격 증명을 요구하기 전에 지원 여부부터 확인하고, `co telegram <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co telegram send`를 출력하며 종료 코드 `1`로 끝납니다.

## 업그레이드가 리스너에 반영되는 방식

실행 중인 리스너는 시작할 때의 코드를 계속 씁니다. 그래서 업그레이드한 뒤에는 진행 중인 전송이 없을 때 그 자리에서 스스로 다시 시작하며, 두 버전이 다른 동안에는 `check`가 둘 다 표시합니다. 버전 추적이 생기기 전에 시작한 리스너는 그렇게 할 수 없으니 명령 하나로 교체하세요.

```bash
co telegram listen --restart     # stop the running listener, start a background one on the installed code
```

세부 사항은 모든 서비스에서 같습니다. [WhatsApp: 업그레이드가 리스너에 반영되는 방식](whatsapp.md#upgrades-reach-the-listener)을 참고하세요.

내 에이전트가 답하게 하려면 Feishu와 똑같이 `~/.co/host.yaml`의 `listen:` 아래에 채널을 `telegram`으로 추가하고 `co ai`를 실행하세요.
