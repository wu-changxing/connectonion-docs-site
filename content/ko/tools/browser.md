---
title: "co browser로 브라우저 스크린샷 찍기 | ConnectOnion"
description: "co browser take_screenshot /tmp/full.png --full-page를 실행해 전체 페이지를 저장하거나, 뷰포트를 설정해 모바일 화면을 디버깅하세요."
heading: "브라우저 스크린샷"
lead: "웹 애플리케이션 디버깅을 위한 빠른 브라우저 스크린샷"
source: "c8a64795b503"
anchors: ["quick-start","command-format","examples","basic-screenshots","save-to-specific-path","custom-viewport-sizes","common-viewport-sizes","complete-examples","use-cases","debug-local-development","document-bugs","test-responsive-design","cicd-integration","url-handling","installation","standard-installation","framework-examples","nextjs","fastapi","django","react-dev-server","common-error-messages","tips","quick-debug","organize-screenshots","test-viewports","discover-functions","limitations","summary"]
---

## 빠른 시작

명령 두 개로 스크린샷을 찍으세요. 코드는 필요 없습니다.

```bash
co browser go_to localhost:3000
co browser take_screenshot
```

- 즉시 캡처
- 계속 유지되는 브라우저
- 원하는 뷰포트
- PNG 형식

## 명령 형식

co browser <function> [args...]

<function> 필수. `co browser help`에 나오는 함수(예: go_to, take_screenshot, click) 또는 AI 에이전트를 쓰는 `do`

[args...] 선택. 해당 함수에 넘길 일반 문자열 인자

첫 명령이 브라우저 하나를 소유하는 백그라운드 데몬을 시작합니다. 이후 모든 명령은 `co browser close`를 실행할 때까지 같은 브라우저를 조작합니다.

## 예제

### 기본 스크린샷

```bash
# Screenshot local development
co browser go_to localhost:3000
co browser take_screenshot

# With specific port
co browser go_to localhost:8080
co browser take_screenshot

# External site
co browser go_to example.com
co browser take_screenshot
```

### 특정 경로에 저장하기

```bash
# Save to temp directory
co browser take_screenshot /tmp/debug.png

# Save with custom name
co browser take_screenshot homepage.png

# Save to subdirectory
co browser take_screenshot screenshots/test.png
```

### 뷰포트 크기 직접 지정하기

```bash
# Phone-sized viewport
co browser set_viewport 390 844

# Tablet-sized viewport
co browser set_viewport 768 1024

# Desktop-sized viewport
co browser set_viewport 1920 1080
```

이름으로 고르는 기기 프리셋은 없습니다. 너비와 높이를 픽셀로 직접 넘기세요.

## 자주 쓰는 뷰포트 크기

이름으로 고르는 프리셋은 없습니다. 원하는 픽셀 크기로 `set_viewport width height`를 넘기세요.

| 명령 | 비슷한 기기 | 아이콘 |
| --- | --- | --- |
| set_viewport 390 844 | iPhone 14/15 |  |
| set_viewport 360 800 | 일반적인 Android |  |
| set_viewport 768 1024 | iPad |  |
| set_viewport 1920 1080 | Full HD 데스크톱 |  |

## 전체 예제

```bash
co browser set_viewport 390 844
co browser go_to localhost:3000/checkout
co browser take_screenshot /tmp/checkout-mobile.png
```

```bash
co browser set_viewport 1920 1080
co browser go_to localhost:3000/xray
co browser take_screenshot bug-report.png
```

```bash
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot desktop.png
```

## 활용 사례

### 로컬 개발 디버깅

개발하면서 화면을 빠르게 확인합니다

```bash
# Quick check of homepage
co browser go_to localhost:3000
co browser take_screenshot

# Debug specific route
co browser go_to localhost:3000/api/status
co browser take_screenshot
```

### 버그 기록

문제를 눈에 보이는 증거로 남깁니다

```bash
# Capture error state
co browser go_to localhost:3000/error
co browser take_screenshot bug.png

# Mobile-specific issue
co browser set_viewport 390 844
co browser go_to localhost:3000/mobile-bug
co browser take_screenshot mobile-issue.png
```

### 반응형 디자인 테스트

여러 뷰포트 크기에서 레이아웃을 확인합니다

```
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot view-mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot view-tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot view-desktop.png
```

### CI/CD 연동

시각적 테스트를 자동화합니다

```bash
# In GitHub Actions
co browser go_to $DEPLOY_URL
co browser take_screenshot artifacts/deployed.png
co browser close
```

## URL 처리

이 명령은 URL을 똑똑하게 처리합니다.

- localhost→http://localhost
- localhost:3000→http://localhost:3000
- example.com→https://example.com
- http://example.com→http://example.com(변경 없음)

## 설치

### 표준 설치

브라우저 자동화는 Patchright(탐지 회피 패치를 적용한 Playwright 포크)를 기반으로 합니다.

```bash
pip install patchright
patchright install chrome
```

브라우저를 찾지 못하면 관리자 권한 없이 사용자별로 Chromium을 자동 설치합니다(v1.2.1+).

## 프레임워크별 예제

### Next.js

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser go_to localhost:3000/_error
co browser take_screenshot error.png
```

### FastAPI

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/docs
co browser take_screenshot api-docs.png
```

### Django

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/admin
co browser take_screenshot admin.png
```

### React 개발 서버

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
```

## 자주 나오는 오류 메시지

- **❌ unknown command: frobnicate**: 함수 이름을 찾을 수 없습니다. co browser help를 실행해 쓸 수 있는 함수를 확인하세요
- **❌ Browser tools not installed**: 실행하세요: pip install patchright && patchright install chrome
- **❌ Cannot reach http://localhost:3000**: 서버가 실행 중인가요?
- **❌ Cannot save to /root/test.png (permission denied)**: 파일 권한을 확인하세요

## 팁

### 빠른 디버깅

`co browser go_to localhost:3000 && co browser take_screenshot`만 실행하면 바로 확인할 수 있습니다

### 스크린샷 정리하기

`/tmp/bugs/issue-123.png`처럼 의미가 드러나는 절대 경로를 쓰세요. 데몬은 상대 경로를 자신의 작업 디렉터리 기준으로 해석합니다

### 뷰포트 테스트하기

스크린샷을 찍기 전에 `set_viewport width height`를 쓰세요. 이름으로 고르는 기기 프리셋은 없습니다

### 함수 찾아보기

`co browser help`를 실행하면 호출할 수 있는 모든 함수와 인자가 나옵니다

## 제한 사항

- 데몬 하나에 브라우저 창 하나입니다. 다른 설정으로 시작하려면 먼저 닫으세요
- 상대 경로는 셸의 현재 디렉터리가 아니라 데몬의 작업 디렉터리를 기준으로 해석됩니다
- 기본적으로 브라우저 창이 보입니다(창 없이 실행하려면 `--headless`를 넘기세요)
- 스크린샷은 PNG로 저장됩니다

복잡한 흐름은 `co browser "..."`로 AI 에이전트에 브라우저를 맡기거나, `BrowserAutomation` 도구로 에이전트를 직접 만드세요.

## 요약

`co browser`는 셸에서 스크립트로 다룰 수 있는, 계속 유지되는 브라우저를 제공합니다. 결과가 정해진 단계는 함수를 직접 호출하고, 나머지는 `do "..."`로 AI 에이전트에 맡기세요. 개발 중 디버깅에 딱 맞습니다.
