---
title: "OpenAI Skydive와 CLI 비교: 앱 자동화의 토큰 비용"
description: "실시간 데스크톱 영상과 걸러낸 명령 결과를 비교합니다. Gmail 예시를 직접 해 보고, 언제 화면에서 Skydive를 조종하고 언제 팀을 위해 스크립트를 저장할지 판단하세요."
heading: "Skydive와 CLI 비교: 모델은 무엇을 봐야 할까요?"
lead: "실시간 데스크톱 영상과 걸러낸 명령 결과를 비교합니다. Gmail 예시를 직접 해 보고, 언제 화면에서 Skydive를 조종하고 언제 팀을 위해 스크립트를 저장할지 판단하세요."
source: "928f1b0ce921"
anchors: ["skydive-vs-command-line-where-the-tokens-go","give-a-coding-agent-access-to-the-apps-it-needs","build-the-recurring-workflow-at-the-command-line","faq","what-is-openai-skydive","how-to-use-skydive-with-someone-supervising","what-are-the-skydive-alternatives-for-app-automation","skydive-vs-codex-or-skydive-vs-claude-for-inbox-work","skydive-vs-muse-or-skydive-vs-duet-for-a-team-workflow","how-do-skydive-pricing-and-usage-limits-work","is-the-command-line-cheaper-in-tokens-than-computer-use","related"]
---

읽지 않은 최신 이메일을 확인해야 한다고 해 봅시다. 명령을 쓰면 모델이 보기 전에 결과를 받은편지함 항목 하나로 줄일 수 있습니다. 반복 작업에서는 이렇게 프롬프트를 제어할 수 있으므로, 토큰을 아끼려면 CLI를 먼저 고릅니다. 레이아웃을 보면서 그때그때 조정해야 한다면 화면 자체가 유용한 맥락입니다.

## 1. Skydive와 명령줄: 토큰은 어디에 쓰일까

[OpenAI의 설명](https://openai.com/index/meet-skydive/)에 따르면 Skydive는 클릭하고 입력하는 동안에도 데스크톱 전체의 실시간 영상을 모델로 스트리밍합니다. 음성을 쓰면 오디오 토큰 스트림이 더해집니다. Pro와 Business Premium에서 Skydive는 ChatGPT Work, Codex와 공유하는 사용량을 씁니다. [백그라운드 듣기는 조용할 때도 사용량에 포함됩니다](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows). 이 사용량으로 언제 한도에 닿을지는 알 수 있습니다. 하지만 받은편지함 조회에 토큰이 얼마나 드는지는 알 수 없습니다.

셸이 있으면 모델은 짧은 명령을 씁니다. 모델이 결과를 보기 전에 컴퓨터가 로컬에서 행을 검색하고, 정렬하고, 버릴 수 있습니다. [ConnectOnion을 설치](/quickstart)한 Unix 셸에서 시험해 보세요. 받은편지함을 열지 않고 명령어 목록을 검색합니다. 에이전트에게 돌아오는 줄은 `co gmail inbox List recent inbox emails, numbered for read/reply.` 하나뿐이어야 합니다.

```bash
co commands | grep '^co gmail inbox '
```

## 2. 코딩 에이전트에게 필요한 앱 접근 권한 주기

셸만으로는 받은편지함을 읽을 수 없습니다. [Gmail을 연결](/guides/claude-code-gmail)하고 나면 같은 에이전트가 `co gmail inbox --unread -n 1`로 읽지 않은 메일 목록을 하나만 요청할 수 있습니다. 많아야 메시지 항목 하나와 목록 정보가 나옵니다. 그 항목이 관련 있어 보이면 [Gmail CLI](/cli/gmail)로 ID를 지정해 그 메시지를 읽으세요. 그렇지 않으면 본문은 프롬프트에 들어가지 않습니다.

내 계정에서 허용되는 가장 좁은 명령을 고르세요.

| 작업 | 명령과 접근 범위 |
| --- | --- |
| 파일을 찾거나 오늘 회의 확인하기 | [`co gdrive search invoice`](/guides/claude-code-google-drive)는 파일 이름을 검색합니다. [`co gcalendar today`](/guides/claude-code-google-calendar)는 오늘 일정을 나열합니다. |
| 봇 인박스 확인하기 | [`co feishu`](/guides/claude-code-feishu)와 `co lark`는 [공식 봇 SDK](https://github.com/larksuite/oapi-sdk-python)를 씁니다. 설정된 봇을 통해 동작합니다. |
| 로컬 채팅 읽기 | [`co wechat`](/guides/claude-code-wechat)은 macOS 전용이며 읽기 전용입니다. 채팅을 나열하고, 읽고, 검색하고, 연락처를 찾을 수 있습니다. 보내기, 답장, 삭제는 할 수 없습니다. |
| WhatsApp 인박스 연결하기 | [`co whatsapp`](/guides/ai-agent-whatsapp)은 번호에 연결된 기기를 추가합니다. 전용 번호를 쓰세요. 메시지를 자동화하기 전에 [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy)를 검토하세요. 위반하면 접근 권한을 잃을 수 있습니다. |

## 3. 반복 워크플로는 명령줄에서 만들기

유통업체에서 일하는 FDE(Forward Deployed Engineer)라면, 직원이 이메일로 받은 주문을 내부 ERP와 대조하는 모습을 지켜보는 것부터 시작할 수 있습니다. ERP에 API나 CLI가 없다면 직원이 감독하는 상태에서 Skydive를 써 보세요. 직원은 어떤 주문이 정정 건인지 짚어 주고, 변경하기 전에 멈출 수 있습니다.

매일 하는 실행에는 승인된 내부 데이터 소스를 대상으로 읽기 전용 주문 조회 명령을 만드세요. 주문 ID를 넣으면 상태를 돌려주게 하세요. 바로 여기서 CLI가 엔지니어링 표준으로서 제 몫을 합니다.

- **원자적입니다.** 주문 조회를 받은편지함 검색과 따로 테스트하세요.
- **토큰 효율이 매우 높습니다.** 기록은 로컬에서 비교하고 모델에는 차이만 보여 주세요.
- **`--help`가 곧 프롬프트입니다.** 에이전트는 인자와 예시가 필요한 순간에 바로 물어볼 수 있습니다.
- **CLI 자체가 실행 가능한 코드입니다.** 테스트한 명령을 스크립트로 저장하세요. diff를 검토하고, 버전을 관리하고, 이미 아는 주문으로 다시 실행하고, 예약하세요.

실시간 세션에서 이어진 클릭은 다음 엔지니어에게 실행할 수 있는 절차를 남기지 않습니다. 저장소에 커밋한 스크립트가 있으면 예외를 재현하고 대조 규칙을 한곳에서 바꿀 수 있습니다.

## 자주 묻는 질문

### OpenAI Skydive란 무엇인가요?

[Mac과 Windows용 ChatGPT 데스크톱 인터페이스](https://learn.chatgpt.com/docs/features/skydive)입니다. 앱을 탐색하는 동안 말하거나 입력할 수 있고, 지켜보면서 방향을 잡아 줄 수 있습니다.

### 누군가 감독하는 상태에서 Skydive를 쓰는 방법

ChatGPT를 업데이트하고, 프로필 옆의 Skydive를 고른 다음, 권한 안내를 따르세요. 클릭해 달라고 하기 전에 내보내기 버튼이 어디 있는지 짚어 달라고 해 보세요. 작업을 끝내려면 Stop을 고르세요. 계정과 시스템 요구 사항은 [OpenAI의 설정 안내](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)를 참고하세요.

### 앱 자동화에 쓸 수 있는 Skydive 대안은 무엇인가요?

데이터 접근이 목적이라면 오픈소스 대안인 [ConnectOnion](https://github.com/openonion/connectonion)이 에이전트에게 셸 명령을 제공합니다. 위에서 다룬 받은편지함 조회를 할 수 있습니다. 슬라이드에서 차트를 어디에 둘지 고르는 것처럼 눈으로 판단해야 하는 일은 사람이 화면을 계속 지켜보게 하세요.

### 받은편지함 작업에는 Skydive와 Codex, Skydive와 Claude 중 무엇이 좋나요?

반복되는 다이제스트라면 [Codex](/guides/connect-codex-to-apps)나 [Claude Code](/guides/connect-claude-code-to-apps)에 관련 메일을 돌려주는 테스트된 명령을 주세요. 받은편지함 레이아웃을 한 번 바꾸는 일을 직접 안내하고 싶을 때는 Skydive를 고르세요.

### 팀 워크플로에는 Skydive와 Muse, Skydive와 Duet 중 무엇이 좋나요?

각 도구로 같은 인계 테스트를 해 보세요. 내가 일을 마친 뒤 팀원이 새 ID로 주문 확인을 다시 실행하고, 모델에 정확히 무엇이 들어갔는지 살펴볼 수 있나요? 그 점이 중요하다면 어떤 어시스턴트를 쓰든 조회 기능은 스크립트로 두세요.

### Skydive의 요금과 사용 한도는 어떻게 되나요?

이용할 수 있는 요금제는 [OpenAI의 이용 안내](https://learn.chatgpt.com/docs/features/skydive)에서, 공유 사용량과 크레딧은 [고객센터](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)에서 확인하세요. 포함된 사용량을 다 쓴 뒤에도 남은 크레딧으로 작업이 계속될 수 있습니다.

### 명령줄이 컴퓨터 사용보다 토큰이 적게 드나요?

그럴 수 있습니다. 로컬에서 걸러내면 관련 없는 데이터가 프롬프트에 들어가지 않습니다. 메일함 전체를 컨텍스트에 쏟아부으면 그 장점이 사라질 수 있습니다. 이 작업에 대해 토큰을 측정해 비교한 자료는 없습니다.

## 관련 문서

- [CLI와 MCP 비교](/guides/cli-vs-mcp)
- [에이전트 CLI 하네스란?](/guides/what-is-an-agent-cli-harness)

2026-12-23 업데이트. 명령어는 ConnectOnion 1.9.8을 기준으로 확인했습니다. 명령어 목록 예시는 연결된 계정 없이도 실행됩니다.
