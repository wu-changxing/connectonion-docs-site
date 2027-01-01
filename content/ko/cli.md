---
title: "co 명령어 전체 목록: 에이전트 CLI 하네스 | ConnectOnion"
description: "co commands 출력으로 만든 co 명령어 42개와 하위 명령어 목록입니다. Gmail, Outlook, WhatsApp, Telegram, Discord, 실제 브라우저, Drive, 서버 SSH, Claude Code 등을 다룹니다."
heading: "전체 co 명령어"
source: "8fb4a8d2405b"
anchors: ["identity-amp-account","mail-amp-calendar","chat-apps","browser-amp-network","files-amp-media","coding-agents-amp-memory","build-amp-test","run-amp-ship"]
---

ConnectOnion은 에이전트 CLI 하네스입니다. `co`로 시작하는 최상위 명령어가 42개 있습니다. 이 페이지는 1.8.8의 `co commands`로 생성했고, 요약도 그 출력을 그대로 옮긴 것입니다. 터미널에서 `co commands`를 실행하면 같은 목록을 볼 수 있고, 어떤 명령어든 `--help`를 붙이면 자세한 설명이 나옵니다.

스크립트나 에이전트에서 웹을 검색하거나 페이지를 마크다운으로 읽으려면 [AI 에이전트용 웹 검색 CLI](/cli/search)를 쓰세요.

```bash
pip install connectonion
co init          # your agent's keypair and 0x address
co auth          # sign in; $5 of model credit, no API key
co commands      # this page, in your terminal
```

## ID와 계정

| 명령어 | 하는 일 | 하위 명령어 |
| --- | --- | --- |
| [`co init`](/cli/init) | 전역 ~/.co/keys.env를 초기화합니다. 프로젝트에는 co init ./를 사용하세요. | — |
| [`co setup`](/cli/setup) | 전역 ~/.co/를 설정합니다. ID, agent.json, 스킬 라이브러리가 들어갑니다. | — |
| [`co auth`](/cli/auth) | OpenOnion에 로그인하거나(login, status, logout) 서비스를 연결합니다. | login · status · logout · google · microsoft · feishu · lark |
| `co keys` | 에이전트 키와 자격 증명을 표시합니다. | — |
| [`co env`](/cli/env) | 선택한 env 파일의 설정을 보고, 저장하고, 삭제합니다(--env-file을 지정하지 않으면 전역 ~/.co/keys.env). | show · path · get · set · rotate · unset |
| `co status` | 자격 증명 출처, 계정 상태, 배포를 확인합니다. | — |
| `co trust` | 신뢰 목록(연락처, 화이트리스트, 차단 목록, 관리자)을 관리합니다 | list · level · add · remove · block · unblock · admin |
| `co transfer` | 다른 에이전트 주소로 크레딧을 보내거나(되돌릴 수 없으며 먼저 확인합니다) 이체 내역을 봅니다. | — |
| `co doctor` | 설치 상태를 진단합니다. | — |
| `co commands` | 하위 명령어를 포함한 모든 명령어를 요약과 함께 한 줄씩 나열합니다. | — |
| `co reset` | 계정을 초기화합니다(데이터가 삭제됩니다). | — |

## 메일과 캘린더

| 명령어 | 하는 일 | 하위 명령어 |
| --- | --- | --- |
| [`co email`](/cli/email) | 에이전트의 주소로 이메일을 보내고 읽습니다 | send · inbox · read · addresses · default · name · share · unshare · upgrade · sent |
| [`co gmail`](/cli/gmail) | 내 Gmail 계정으로 이메일을 보내고 읽습니다. | inbox · read · reply · send · sent · search · mark · archive · star · attachments · download · unanswered · draft · label |
| [`co outlook`](/cli/outlook) | 내 Outlook 계정: 메일, 예약 발송, 연락처, 캘린더. | send · inbox · read · download · reply · scheduled · cancel · sent · search · contact · calendar |
| [`co onenote`](/cli/onenote) | 전자 필기장과 페이지를 번호로 나열하고, 페이지를 읽거나 만듭니다. | ls · pages · read · create |
| [`co gcalendar`](/cli/gcalendar) | Google Calendar 일정과 Meet 링크. | list · today · read · meetings · free · create · meet · update · delete |

## 채팅 앱

| 명령어 | 하는 일 | 하위 명령어 |
| --- | --- | --- |
| [`co whatsapp`](/cli/whatsapp) | WhatsApp을 인박스로 사용합니다: 수신 대기, 받기, 보내기, 답장. | listen · receive · send · reply · edit · delete · react · done · check · ls · chats · log · consume · group |
| [`co telegram`](/cli/telegram) | Telegram 봇: 보내기, 그리고 실험 기능인 수신 대기·받기·답장. | send · listen · receive · reply · done · check · ls · chats · log · consume |
| [`co discord`](/cli/discord) | 실험 기능: Discord 봇을 인박스로 사용합니다: 수신 대기, 받기, 보내기, 답장. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co feishu`](/cli/feishu) | Feishu 봇을 인박스로 사용합니다: 수신 대기, 받기, 보내기, 답장. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co lark`](/cli/feishu) | Lark(Feishu 글로벌 버전) 봇을 인박스로 사용합니다: 수신 대기, 받기, 보내기, 답장. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co sms`](/cli/sms) | 휴대폰을 페어링하고 에이전트의 암호화된 SMS 인박스를 읽습니다 | pair · inbox · devices |

## 브라우저와 네트워크

| 명령어 | 하는 일 | 하위 명령어 |
| --- | --- | --- |
| [`co browser`](/cli/browser-command) | 계속 유지되는 브라우저 하나를 조작합니다. | do · tab · network · cookies · status · close · config · help |
| `co remote-browser` | 원격 에이전트에 있는, 소유자에게 묶인 브라우저 세션을 OIP로 관리합니다. | config · start · status · sessions · stop · diagnose |
| [`co proxy`](/cli/proxy) | 이 컴퓨터의 인터넷 연결을 허가한 에이전트와 공유합니다. | share · status · stop · diagnose |
| [`co call`](/cli/call) | 원격 에이전트에서 명령 하나를 실행하고 결과를 출력합니다(LLM 없음). | — |

## 파일과 미디어

| 명령어 | 하는 일 | 하위 명령어 |
| --- | --- | --- |
| [`co gdrive`](/cli/gdrive) | Google Drive 파일을 나열, 검색, 다운로드, 업로드합니다. | list · search · info · get · put · rm |
| [`co syno`](/cli/synology) | Synology NAS에 연결해 상태를 살펴보고 일상적인 파일을 관리합니다. | login · logout · status · ls · info · search · download · upload · mkdir · copy · move · get · put · shares · nas · network · storage · service · share |
| [`co youtube`](/cli/youtube) | 저장된 Google 로그인으로 YouTube Data API를 사용합니다. | channel · list · video · put · update |
| [`co tiktok`](/cli/tiktok) | 실험 기능: TikTok 게시 계획과 읽기 전용 준비 상태 확인. 아무것도 업로드하지 않습니다. | post · inspect |

## 코딩 에이전트와 메모리

| 명령어 | 하는 일 | 하위 명령어 |
| --- | --- | --- |
| `co claude` | 실험 기능: ConnectOnion 세션 커넥터로 Claude Code를 실행합니다. | run |
| [`co skills`](/cli/skills) | 기존 SKILL.md 파일을 찾고, 복사하고, 나열하고, 링크합니다. 스킬을 작성하거나 벤치마크하지는 않습니다. | discover · copy · manifest · list · link |
| [`co sub`](/cli/sub) | 공개 스킬을 구독합니다. co sub sync <0xaddress>를 한 번만 실행하면 되고, 이후 co sub가 저장된 게시자를 모두 새로 고칩니다 | sync · list · remove |
| `co announce` | ~/.co/agent.json과 SKILL.md 본문(publish:true)을 릴레이에 게시합니다. | — |
| [`co rem`](/cli/rem) | 실험적 기능: 승인한 메일과 코딩 세션으로 만드는 에이전트의 메모리. | init · investigate · open · list · show · search · start · stop · status · sync · logs · doctor · advanced · scan · map-skills · stub · reflect · reflections · propose · review · abstract · capture · sources · config |

## 빌드와 테스트

| 명령어 | 하는 일 | 하위 명령어 |
| --- | --- | --- |
| [`co ai`](/cli/ai) | AI 코딩 에이전트를 시작하거나 프롬프트 하나를 실행합니다. | — |
| [`co create`](/cli/create) | 새 프로젝트를 만듭니다. | — |
| [`co copy`](/cli/copy) | 내장 도구와 플러그인을 복사해 수정합니다. | — |
| [`co audit`](/cli/audit) | CLI가 에이전트 하네스에 적합한지 확인합니다. --help 페이지를 실행해 사용법, 예제, 문서화된 플래그, 모든 하위 명령어에 도달할 수 있는지를 채점합니다. | — |
| [`co benchmark`](/cli/benchmark) | 스킬을 수정하기 전에 기준부터 작성합니다. | list · check |
| [`co eval`](/cli/benchmark) | 실제 에이전트로 벤치마크를 실행하고 채점 보고서를 살펴봅니다. | run · report · legacy |

## 실행과 배포

| 명령어 | 하는 일 | 하위 명령어 |
| --- | --- | --- |
| [`co deploy`](/deploy) | --to로 내 서버에 배포합니다. ConnectOnion Cloud는 종료되었습니다. | — |
| [`co server`](/cli/server) | 배포할 수 있는 서버를 등록하고, 나열하고, 사전 점검합니다 | add · ls · check · new · ssh · fix-key · forget · destroy |
| [`co schedule`](/cli/schedule) | .co/schedule.yaml에 정의한 이 에이전트의 반복 작업: 보고, 점검하고, 항목을 바로 실행하고, 일시 중지하거나 재개합니다. | list · check · run · pause · resume |

링크가 없는 명령어는 아직 가이드가 없습니다. `--help` 출력을 참고하세요.
