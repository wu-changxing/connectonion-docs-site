---
title: "ConnectOnion 설치와 첫 co 명령어 사용법 | ConnectOnion"
description: "Python 패키지를 설치하고 co init을 실행한 뒤 AI 에이전트를 Gmail, 브라우저, 채팅 앱에 연결하세요. 설정 상태는 터미널에서 확인합니다."
heading: "빠른 시작"
lead: "환경을 확인하고 Outlook과 Gmail을 연결하세요. 메일, 브라우저, 파일, 채팅에 모두 같은 co 명령어를 씁니다."
source: "af89a1b5b962"
anchors: ["install","give-your-agent-an-identity","inspect-and-choose-your-environment","send-and-read-email","connect-gmail","connect-outlook","the-aha-moment-work-across-environments","drive-a-browser","chat-apps","use-it-from-claude-code-and-codex","chat-with-your-agent","find-other-commands","next"]
---

여기 나오는 모든 단계는 터미널에서 실행하는 `co` 명령입니다. 먼저 에이전트가 쓰는 환경을 확인하고, Outlook, Gmail, 브라우저 등 필요한 서비스를 연결한 다음 해당 명령을 실행합니다. Python 코드를 작성하지 않아도 되고 API 키도 필요 없습니다. 예시 출력은 CLI가 실제로 출력하는 내용이며, 주소만 짧게 줄였습니다.

## 1. 설치

```bash
pip install connectonion
```

Python 3.11 이상이 필요합니다. 이 명령으로 `co` 명령어가 설치됩니다.

## 2. 에이전트에 ID 주기

```bash
co init
```

```text
🚀 Welcome to ConnectOnion!
✨ Setting up global configuration...
  ✓ Generated master keypair
  ✓ Your address: 0xcbef...3318
  ✓ Created ~/.co/keys.env
✓ Saved to ~/.co/keys.env
✓ Authenticated (Balance: $5.00)
✓ Global configuration: ~/.co/keys.env
```

이 명령 하나로 에이전트는 세 가지를 갖게 됩니다.

- 키 쌍과 `0x` 주소. 어디서나 쓰는 에이전트의 ID입니다
- 관리형 모델용 **$5 크레딧**이 든 OpenOnion 계정. OpenAI, Anthropic, Google 키가 없어도 시작할 수 있습니다
- `0x…@mail.openonion.ai` 형식의 전용 메일함

`co status`로 모두 확인하세요.

```text
│ Agent Address:
│ 0xcbef…3318
│ Email: 0xcbef…@mail.openonion.ai
│ Balance: $5.0000
```

`co status`는 찾을 수 있는 자격 증명(OpenAI, Anthropic, Gemini, Telegram, Discord 등)도 모두 나열하며, 값은 숨깁니다.

## 3. 환경 확인하고 선택하기

```bash
co env                      # values hidden, with their source
co env path                 # the selected settings file
```

프로젝트 디렉터리 안에 있더라도 명령은 기본적으로 전역 `~/.co/keys.env`를 사용합니다. `co init ./`는 현재 프로젝트에 ConnectOnion을 명시적으로 추가하지만, 이후의 CLI 명령이 그 프로젝트의 `.env`를 자동으로 선택하지는 **않습니다**. 그 파일을 쓰려면 명령마다 앞에 `--env-file`을 붙이세요.

```bash
co init ./
co --env-file ./.env env
co --env-file ./.env outlook
```

선택한 파일이 전역 파일을 대체합니다. 빠진 값이 있어도 전역 설정에서 가져오지 않습니다. `co env`는 기본적으로 값을 가립니다. 일반 설정에는 `co env set KEY VALUE`를 쓰되, Google과 Microsoft는 토큰 기록이 함께 유지되도록 `co auth`로 연결하세요. 드러난 값이나 `co env get` 출력을 공유 로그에 남기지 마세요. → [co env](/cli/env) · [환경 선택](/cli/environment)

## 4. 이메일 보내고 읽기

```bash
co email inbox
```

```text
Inbox: no emails
Send one: co email send <to> "<subject>" "<body>"
```

```bash
co email send you@example.com "Hello" "Sent by my agent."
```

메일함은 OpenOnion이 호스팅하므로 이메일 서비스나 DNS 레코드가 필요 없습니다. → [co email](/cli/email)

## 5. Gmail 연결

```bash
co auth google
```

```text
Opening Google consent. Credentials will be saved only on this computer.
Google connected. Actual granted scopes saved locally. Next: co status
```

동의 절차는 OpenOnion의 Google 앱으로 진행되므로 Google Cloud 프로젝트나 동의 화면을 만들 필요가 없습니다. 자격 증명은 CLI가 생성한 일회용 키로 암호화되어 돌아옵니다. 그다음에는 이렇게 씁니다.

```bash
co gmail inbox                 # recent mail, numbered, with a listing ID
co gmail read 1 --listing <id> # one email's full body
co gmail reply 1 "Thanks, on it." --listing <id>
co gcalendar today             # today's events
co gdrive list                 # recent Drive files
```

→ [co gmail](/cli/gmail) · [co gcalendar](/cli/gcalendar) · [co gdrive](/cli/gdrive)

## 6. Outlook 연결

```bash
co auth microsoft                  # once, opens Microsoft consent
co outlook                         # recent inbox, numbered with a listing ID
co outlook read 1 --listing <id>   # use the ID printed by your own inbox
co outlook calendar today          # today's calendar
```

메시지를 읽어도 `--mark-read`를 붙이지 않으면 읽음으로 표시되지 않습니다. Outlook에는 보내기, 답장, 연락처 명령도 따로 있습니다. 프로젝트마다 다른 계정을 쓰려면 인증할 때와 이후 모든 작업에서 같은 파일을 지정하세요.

```bash
co --env-file ./.env auth microsoft
co --env-file ./.env outlook
```

→ [co outlook](/cli/outlook)

## 진가가 드러나는 순간: 여러 환경을 넘나드는 작업

필요한 서비스를 연결했다면 코딩 에이전트에게 이렇게 부탁한다고 상상해 보세요. "내 Telegram 봇에서 맥락을 읽고, 공식 문서를 확인하고, 동료의 에이전트에게 허용된 점검을 실행해 달라고 한 다음, 요약을 이메일로 보내 줘." 이때 실제로 보이는 명령은 `co telegram receive`, `co search`와 `co fetch`, `co call`, 그리고 마지막으로 수신자를 명시한 `co email send`입니다. 검색 단계는 [AI 에이전트용 웹 검색 CLI](/cli/search)를 보세요.

![검증된 co search 프리뷰가 GitHub와 웹사이트 출처를 들어 ConnectOnion이 무엇인지 답하는 모습](https://www.connectonion.com/aha-search.gif)

이 GIF는 **검증된 읽기 전용 `co search ConnectOnion` 답변만** 보여 줍니다. 전체 워크플로가 아닙니다. 설정된 검색 엔진에 따라 계정 크레딧이 쓰일 수 있으며, `co search`는 **1.8.9 프리뷰**에 있습니다. Telegram의 `receive`는 실험 기능이고, 내가 관리하는 봇에 전달된 메시지만 읽습니다. 원격 에이전트는 연결할 수 있어야 하고 요청한 명령을 허용해야 합니다. 그 에이전트의 Codex를 쓰려면 그쪽에 Codex가 설치·인증되어 있고 사용이 허용되어 있어야 합니다. 이메일 보내기는 별도로 승인받아야 하는 동작입니다. 이 GIF를 만들 때 Telegram 메시지, 원격 에이전트, 이메일은 사용하지 않았습니다.

## 7. 브라우저 조작

```bash
co browser go_to https://example.com
co browser get_text
co browser "find the pricing page and summarise the plans"
```

`co browser`는 실제 브라우저 하나를 계속 열어 둡니다. 그래서 2FA를 포함해 직접 마친 로그인이 이후 모든 명령에서 그대로 유지됩니다. `co browser help`는 모든 함수를 나열합니다. → [co browser](/cli/browser-command)

## 8. 채팅 앱

```bash
co whatsapp listen             # scan the QR once; every message becomes a file
co whatsapp receive            # the next message, as one JSON line
co telegram send <chat> "Deploy finished."
```

Feishu, Lark, Discord도 같은 동사(`listen`, `receive`, `send`, `reply`)를 씁니다. SMS는 `co sms pair`입니다. → [co whatsapp](/cli/whatsapp) · [co telegram](/cli/telegram) · [co discord](/cli/discord) · [co feishu](/cli/feishu) · [co sms](/cli/sms)

## 9. Claude Code와 Codex에서 사용하기

```bash
co skills link
```

```text
            Linking 30 bundled skill(s)
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━┓
┃ Skill                          ┃ claude ┃ codex  ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━┩
│ agent-identity                 │ linked │ linked │
│ co-browser                     │ linked │ linked │
│ co-google                      │ linked │ linked │
│ co-inbox                       │ linked │ linked │
│ …                              │        │        │
Next: What is linked now:  co skills list
```

위의 모든 것은 셸 명령이므로 코딩 에이전트에는 셸과 이 스킬만 있으면 됩니다. Claude Code나 Codex에 "내 Gmail 확인해 줘"라고 하면 스스로 `co gmail inbox`를 실행할 수 있습니다. → [co skills](/cli/skills)

## 10. 에이전트와 채팅하기

```bash
co ai
```

`co ai`는 ConnectOnion AI 코딩 에이전트를 시작하고 `chat.openonion.ai` 링크를 출력합니다. 브라우저에서 열거나 다른 사람에게 보내세요. 받는 사람은 아무것도 설치하지 않아도 됩니다. `co ai "summarise my unread mail"`은 프롬프트 하나를 실행하고 종료합니다. → [co ai](/cli/ai)

## 11. 다른 명령어 찾기

```bash
co commands                    # every command and subcommand, one per line
co <command> --help            # the reference for any of them
co doctor                      # if something is off
```

메모리(`co wiki`), 내 서버(`co deploy --to`, `co server ssh`), 일정 실행(`co schedule`), 원격 에이전트(`co call`) 등을 찾을 수 있습니다. → [전체 co 명령어](/cli)

## 다음 단계

- **다른 모델 쓰기.** `co env set`으로 `~/.co/keys.env`에 내 OpenAI, Anthropic, Google 키를 넣으세요. 관리형 `co/` 모델도 계속 쓸 수 있습니다.
- **Python으로 나만의 에이전트 만들기.** 같은 기능을 Python 도구로도 쓸 수 있습니다. `co create my-agent`를 실행한 뒤 [Python SDK](/agent)를 읽어 보세요.
