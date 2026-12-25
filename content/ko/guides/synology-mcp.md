---
title: "Synology MCP 서버와 CLI 중 무엇을 쓸까? | ConnectOnion"
description: "공유 폴더 목록을 조회하면서 Synology MCP 서버와 co syno의 클라이언트 지원 범위와 권한을 비교합니다."
heading: "Synology MCP 서버와 CLI 중 무엇을 쓸까?"
source: "d32b81281fff"
anchors: ["list-shares-through-mcp","run-the-same-check-in-a-terminal","compare-permissions","faq","is-co-syno-a-synology-mcp-server","related"]
---

MCP 도구만 지원하는 클라이언트에는 서버가 필요합니다. 셸을 실행할 수 있는 Claude Code나 Codex, 스크립트에서는 `co syno`로 File Station에 접근하세요.

## 1. MCP로 공유 폴더 확인하기

외부 프로젝트 [mcp-synology](https://pypi.org/project/mcp-synology/)는 도구 호출을 DSM API 요청으로 변환합니다. 안내에 따라 HTTPS와 전용 계정을 설정하고 도구 목록을 확인하세요. 폴더 이름만 요청하고 쓰기 작업은 거절하세요.

## 2. 터미널에서 같은 목록 조회하기

컴퓨터에 설치한 뒤 HTTPS 주소나 QuickConnect ID를 입력하고 같은 계정으로 로그인하세요. 스크립트에서 JSON 결과를 읽을 수 있습니다.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 3. 권한 비교하기

목록이 다르면 NAS, DSM 사용자, 도구 필터부터 확인하세요. 고객 이름이 포함된 폴더 목록은 공개 로그에 남기지 마세요.

## FAQ

### co syno는 MCP 서버인가요?

CLI입니다. MCP 전용 클라이언트에는 호환 서버가 필요합니다. 인증 정보 저장 방식과 활성 도구를 확인하세요.

## 관련 가이드

- [SSH 없이 Synology NAS 파일 검색하고 전송하기](/guides/synology-without-ssh)
- [Synology QuickConnect CLI 로그인과 연결 문제 해결](/guides/synology-quickconnect-cli)
- [Codex로 Synology NAS의 교정본 검토하기](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code와 Synology NAS 연결](/guides/claude-code-synology)
