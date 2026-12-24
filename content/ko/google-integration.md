---
title: "AI 에이전트 Google 연동 | ConnectOnion"
description: "AI 에이전트에서 Gmail로 이메일을 보내고 캘린더 일정을 읽으세요. 설정은 30초면 끝납니다. ConnectOnion에서 Google 연동을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "내 컴퓨터에서 Google 로그인 한 번"
source: "5e24cf5790c7"
anchors: ["connect-and-choose-a-tool","credentials-stay-on-this-computer","review-before-writing","upgrade-and-recover"]
---

Gmail, Drive, Calendar, YouTube가 동의 절차 하나와 내 컴퓨터에 저장된 로그인 하나를 함께 씁니다.

ConnectOnion 1.8.3에서 사용할 수 있습니다. 한 번 업그레이드하면 로컬에 저장된 Google 로그인을 계속 다시 쓸 수 있습니다.

## 연결하고 도구 고르기

```bash
co auth
co auth google
co gmail inbox
co gdrive list
co gcalendar list
co youtube channel
```

| CLI | Python | 기본 스코프 |
| --- | --- | --- |
| [co gmail](/cli/gmail) | Gmail | gmail.readonly, gmail.send, gmail.modify |
| [co gdrive](/cli/gdrive) | GDrive | drive |
| [co gcalendar](/cli/gcalendar.md) | GoogleCalendar | calendar |
| [co youtube](/cli/youtube.md) | YouTube | youtube |

신원 확인을 위해 userinfo.email과 userinfo.profile도 요청합니다. 지원하는 서비스에 대해서는 넓은 권한이지만, 모든 Google API에 대한 권한은 아닙니다. 실제로 승인된 스코프만 저장하며, 거부한 권한을 허용된 것으로 간주하는 일은 없습니다.

```bash
co auth google --scopes youtube.readonly
```

## 자격 증명은 이 컴퓨터에만 남습니다

CLI는 임시 키와 루프백 콜백을 만듭니다. 브로커는 Google 코드를 교환하고, 자격 증명 묶음을 그 키로 암호화해 CLI로 바로 보냅니다. Google 자격 증명 행이나 스코프 열은 기록하지 않습니다.

액세스 토큰, 리프레시 토큰, 만료 시각, 스코프, 계정 이메일은 ~/.co/keys.env 또는 AGENT_CONFIG_PATH/keys.env에 소유자만 접근할 수 있는 권한으로 저장됩니다. 프로젝트에 .env가 이미 있으면 함께 갱신됩니다. 도중에 취소하면 이전 로그인이 그대로 유지됩니다.

갱신할 때는 로컬의 리프레시 토큰을 TLS로 상태를 저장하지 않는 브로커에 보냅니다. Google 애플리케이션 시크릿은 서버에만 있습니다. 사용자 토큰은 교환하는 동안에만 잠시 서버에 있을 뿐, 자격 증명으로 계속 보관되지 않습니다. 콘텐츠 요청은 컴퓨터에서 Google로 바로 갑니다.

## 쓰기 전에 검토하기

캘린더 변경은 --yes를 붙이기 전까지 로컬에서 미리 보기만 합니다. YouTube 업로드와 메타데이터 수정에는 --confirm과 함께 정확한 미리 보기 다이제스트가 필요합니다. Gmail 초안을 보낼 때는 확인을 요청합니다. Gmail에서 직접 보내기/답장하기와 Drive 쓰기는 바로 실행되므로 승인된 작업에만 사용하세요.

캘린더는 기본 캘린더를 사용합니다. 빈 시간은 09:00~17:00 UTC 범위에서 찾으며 다른 참석자의 일정은 보지 않습니다. YouTube는 메타데이터를 읽을 뿐 영상 데이터는 읽지 않습니다. 동의했다고 해서 업로드 승인, 처리 완료, 할당량이 보장되지는 않습니다. TikTok은 포함되지 않습니다.

## 업그레이드와 복구

브로커를 쓰려면 이에 맞는 로컬 토큰 방식의 CLI가 필요합니다. 폴링 방식이나 본문 없이 갱신하는 예전 클라이언트는 업그레이드해야 합니다. 기존 데이터베이스 행은 그대로 두며 이전하거나 초기화하지 않습니다. 기존 로컬 리프레시 토큰은 계속 쓸 수 있습니다.

```bash
co status
co auth google
```

브라우저와 CLI를 같은 컴퓨터에서 실행하세요. 동의는 최대 5분까지 기다립니다. 토큰 파일을 절대 출력하지 마세요. 권한을 취소하려면 Google 계정의 권한 설정을 이용하고 로컬의 GOOGLE_* 항목을 삭제하세요. 대시보드에서는 이 컴퓨터의 자격 증명을 지울 수 없습니다.
