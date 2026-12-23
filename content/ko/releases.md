---
title: "ConnectOnion 릴리스 채널"
description: "ConnectOnion의 안정 버전, 안정화 중인 버전, 프리뷰 버전과 정확한 설치 명령어를 안내합니다."
heading: "릴리스 채널"
lead: "안정 버전을 설치하고 이전 버전을 둘러보세요."
source: "00a29a795092"
anchors: ["connectonion-198","connectonion-199a2","earlier-releases"]
---

권장 · 안정 버전

## ConnectOnion 1.9.8

평소에 쓰는 기본 버전입니다. 일반 업그레이드에서 프리뷰 릴리스가 이 버전을 대체하는 일은 없습니다.

`python -m pip install --upgrade connectonion`

[안정 버전 릴리스 노트 읽기](/releases/1.9.8)

직접 선택 · 최신 프리뷰

## ConnectOnion 1.9.9a2

정확한 버전을 지정하면 아직 테스트 중인 작업을 써 볼 수 있습니다. Python 3.11 이상이 필요합니다.

`python -m pip install --upgrade 'connectonion==1.9.9a2'`

[프리뷰 노트 읽기](/releases/1.9.9a2) [모든 릴리스](/releases/archive)

## 이전 릴리스

지난 프리뷰, 릴리스 검증 기록, 버전 정책은 전체 아카이브에서 볼 수 있습니다.

- [전체 릴리스 기록](https://github.com/openonion/connectonion/releases)
- [1.9.0a10 · REM 리더](/releases/1.9.0a10)
- [1.9.7 · 이전 안정 버전](/releases/1.9.7)
- [1.9.0a9 · 첫 REM 리더](/releases/1.9.0a9)

**릴리스 채널의 작동 방식**

정확한 버전을 지정하면 일반적인 안정 버전 설치에 영향을 주지 않고 프리뷰를 쓸 수 있습니다. 승격은 배포된 패키지와 실제 브라우저로 테스트한 뒤에 이루어집니다.

- **알파**: X.Y.ZaN 완성되지 않은, 직접 선택해서 쓰는 개발 버전입니다.
- **베타**: X.Y.ZbN 기능은 완성되었고 테스트가 계속됩니다.
- **릴리스 후보**: X.Y.ZrcN 릴리스를 막는 문제의 수정만 남았습니다.
- **안정 버전 / LTS**: X.Y.Z 일반 설치에 권장합니다.

[릴리스 정책 읽기](/releases/archive)
