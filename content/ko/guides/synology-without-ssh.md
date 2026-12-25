---
title: "SSH 없이 Synology NAS 파일 검색하고 전송하기 | ConnectOnion"
description: "File Station에 HTTPS로 접속해 청구서 PDF를 찾고 내려받은 뒤 수정본 업로드를 미리 확인합니다."
heading: "SSH 없이 Synology NAS 파일 검색하고 전송하기"
source: "2a5976267e2c"
anchors: ["sign-in-to-file-station","find-the-exact-path","download-and-preview-a-return-upload","faq","can-ssh-stay-off-for-every-command","related"]
---

Python 3.11 이상을 사용하세요. 다운로드에는 읽기 권한, 업로드에는 대상 폴더 쓰기 권한이 필요합니다.

## 1. File Station 로그인

주소와 사용자 이름을 바꾸고 터미널에 비밀번호를 입력하세요. 목록에서 폴더를 골라 `/home/docs`를 대체하세요.

```bash
pip install 'connectonion[synology]'
co syno login --url https://nas.example:5001 --username alice
co syno ls --json
```

## 2. 전체 경로 찾기

하위 폴더까지 파일 이름으로 검색합니다. 연도별로 invoice.pdf가 있다면 전체 경로를 확인하세요.

```bash
co syno search invoice --in /home/docs --type file --json
```

## 3. 다운로드와 업로드 미리 보기

검색한 경로를 사용하세요. 점은 현재 로컬 폴더입니다. 수정본의 대상 경로를 확인한 뒤에만 `--dry-run`을 빼세요.

```bash
co syno download /home/docs/invoice.pdf --to .
co syno upload ./invoice-v2.pdf /home/docs --dry-run
```

## FAQ

### 모든 명령에서 SSH를 꺼도 되나요?

여기서는 HTTPS로 파일을 처리합니다. 서비스 조회 명령인 `co syno service list`에는 SSH가 필요합니다.

## 관련 가이드

- [Synology MCP 서버와 CLI 중 무엇을 쓸까?](/guides/synology-mcp)
- [Synology QuickConnect CLI 로그인과 연결 문제 해결](/guides/synology-quickconnect-cli)
- [Codex로 Synology NAS의 교정본 검토하기](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code와 Synology NAS 연결](/guides/claude-code-synology)
