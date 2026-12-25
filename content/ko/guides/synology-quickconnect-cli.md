---
title: "Synology QuickConnect CLI 로그인과 연결 문제 해결 | ConnectOnion"
description: "QuickConnect ID로 접속해 프로필을 확인하고 빈 폴더 목록과 연결 시간 초과 문제를 해결합니다."
heading: "Synology QuickConnect CLI 로그인과 연결 문제 해결"
source: "0a81d1866ed2"
anchors: ["save-a-named-profile","check-the-right-nas","diagnose-a-timeout","faq","does-traffic-always-take-a-direct-route","related"]
---

DSM에 표시된 ID를 복사하세요. CLI는 웹 로그인 페이지 대신 ID로 HTTPS 주소를 찾습니다.

## 1. 프로필 저장

DSM에서 QuickConnect를 켜고 File Station 접근을 확인하세요. YOUR_ID와 alice를 바꾸고 터미널에 비밀번호와 필요한 인증 코드를 입력하세요.

```bash
pip install 'connectonion[synology]'
co syno login --name studio --quickconnect YOUR_ID --username alice
```

## 2. NAS 확인

기존 기본값을 피하려면 프로필을 지정하세요. 특정 프로젝트만 안 보이면 DSM 폴더 권한을 확인하세요.

```bash
co syno --nas studio ls --json
```

## 3. 시간 초과 진단

내부망에서 HTTPS 주소를 시험하세요. 성공하면 ID와 릴레이 설정을 확인하세요. 사설 인증 기관을 쓰면 도움말에 따라 CA 파일을 지정하세요.

```bash
co syno login --help
```

## FAQ

### 항상 직접 연결하나요?

HTTPS 직접 연결에 실패하면 Synology 릴레이를 사용할 수 있습니다. 인증서 검증은 유지됩니다.

## 관련 가이드

- [Synology MCP 서버와 CLI 중 무엇을 쓸까?](/guides/synology-mcp)
- [SSH 없이 Synology NAS 파일 검색하고 전송하기](/guides/synology-without-ssh)
- [Codex로 Synology NAS의 교정본 검토하기](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code와 Synology NAS 연결](/guides/claude-code-synology)
