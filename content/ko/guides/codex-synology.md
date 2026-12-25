---
title: "Codex로 Synology NAS의 교정본 검토하기 | ConnectOnion"
description: "납품 폴더만 Codex에 열어 PDF 경로를 찾고 수정본을 올리기 전에 대상을 확인합니다."
heading: "Codex로 Synology NAS의 교정본 검토하기"
source: "c1c6e88a2526"
anchors: ["check-the-account-yourself","ask-codex-for-a-shortlist","preview-the-revision","faq","why-does-codex-see-no-files","related"]
---

원본은 별도로 보관하고 납품 폴더만 볼 수 있는 DSM 사용자를 만드세요. Codex가 사용할 셸에서 시험하세요.

## 1. 직접 로그인하기

채팅에 비밀번호를 넣지 마세요. 예상 밖의 공유 폴더가 보이면 중단하세요. 예시 경로를 바꿔 주세요.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 2. 후보 목록 요청하기

다음 요청을 Codex에 보내세요. 파일 이름이 모델에 전달될 수 있으니 허용된 자료만 사용하세요.

```text
co syno로 /delivery 아래 PDF를 찾아 경로와 크기만 보여 줘. 전송, 삭제, 공유는 하지 말고 내가 고를 때까지 기다려 줘.
```

## 3. 수정본 업로드 미리 보기

로컬에 proof-v2.pdf를 준비하고 대상과 이름을 확인하세요. 실제 업로드에는 쓰기 권한이 필요하며 승인 후 별도로 실행하세요.

```bash
co syno upload ./proof-v2.pdf /delivery --dry-run
```

## FAQ

### Codex에서 파일이 안 보이나요?

CLI와 프로필을 쓸 수 있고 NAS에 접속할 수 있는지 확인하세요. 원격 환경에서는 어려울 수 있습니다. 인증 정보는 신뢰하는 컴퓨터에 두세요.

## 관련 가이드

- [Synology MCP 서버와 CLI 중 무엇을 쓸까?](/guides/synology-mcp)
- [SSH 없이 Synology NAS 파일 검색하고 전송하기](/guides/synology-without-ssh)
- [Synology QuickConnect CLI 로그인과 연결 문제 해결](/guides/synology-quickconnect-cli)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code와 Synology NAS 연결](/guides/claude-code-synology)
