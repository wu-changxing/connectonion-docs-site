---
title: "BrowserAutomation: 자연어 브라우저 자동화 | ConnectOnion"
description: "Playwright로 브라우저를 자연어로 자동화하세요. 이동, 클릭, 입력, 스크린샷까지 원하는 것을 설명하기만 하면 됩니다. CSS 선택자는 필요 없습니다."
heading: "BrowserAutomation"
lead: "Playwright로 브라우저를 자연어로 자동화하세요. 이동, 클릭, 입력, 스크린샷까지 원하는 것을 설명하기만 하면 됩니다. CSS 선택자는 필요 없습니다."
source: "85e38aa5945a"
anchors: ["installation","quick-start","with-an-agent","direct-usage","api-reference","navigation","interaction","screenshot","waiting","forms","persistent-sessions","screenshots","hover-advanced-mouse","system-info","humanized-input","typing","scrolling","reading-page-content","forms-2","file-uploads","waiting-2","viewport","use-with-agent","common-patterns","login-once-reuse-session","screenshot-workflow","data-extraction","notes"]
---

한 번만 로그인하면 세션이 `~/.co/browser_profile/`에 유지됩니다. 비전 LLM이 설명을 보고 요소를 찾습니다.

## 설치

```bash
pip install playwright
playwright install chromium
```

## 빠른 시작

### 에이전트와 함께 쓰기

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation()
agent = Agent("web", tools=[browser], model="co/gemini-3.7-flash")

agent.input("go to news.ycombinator.com and get the top 5 story titles")
```

### 직접 쓰기

```python
from connectonion.useful_tools.browser_tools import BrowserAutomation

with BrowserAutomation() as browser:
    browser.go_to("https://example.com")
    browser.click("the contact button")
    browser.keyboard_type("hello@example.com")
    browser.keyboard_press("Enter")
    browser.take_screenshot("result.png")
```

## API 레퍼런스

### 이동

- go_to(url)
- get_current_url()
- get_text()
- get_links_from_page(filter?)

### 상호작용

- click(description)
- hover(description)
- mouse_click(x, y)
- right_click(description)
- double_click(description)
- keyboard_type(text)
- keyboard_press(key)
- scroll(times?, description?)

### 스크린샷

- take_screenshot(path?, full_page?)
- set_viewport(width, height)

### 대기

- wait(seconds)
- wait_for_element(description)
- wait_for_text(text)
- wait_for_manual_login(site)

### 폼

- select_option(field, option)
- check_checkbox(description, checked?)
- upload_file_by_selector(selector, file_path)
- upload_file_after_click_by_selector(selector, file_path)

## 유지되는 세션

한 번만 로그인하세요. 쿠키와 세션이 `~/.co/browser_profile/`에 자동으로 저장됩니다.

```python
# First run — log in manually
browser = BrowserAutomation()
browser.go_to("https://x.com")
browser.wait_for_manual_login("X.com")  # You handle 2FA/CAPTCHA
# Session saved automatically

# Every run after — already logged in
browser = BrowserAutomation()
browser.go_to("https://x.com")  # Session restored
```

## 스크린샷

```python
# Returns base64 image (saved to .tmp/ automatically)
browser.take_screenshot()

# Custom filename
browser.take_screenshot("login_page.png")

# Full page capture
browser.take_screenshot(full_page=True)

# Headless vs visible
BrowserAutomation(headless=False)  # Default — opens visible window
BrowserAutomation(headless=True)   # Runs in background (faster, no window)
```

## 호버와 고급 마우스 조작

호버 메뉴를 열거나, 정확한 픽셀 좌표를 클릭하거나, 컨텍스트 메뉴를 여세요.

```python
browser.hover("the Like button")         # Hover to reveal menus/tooltips
browser.take_screenshot()                # See what appeared
browser.mouse_click(x, y)                # Click exact coordinates (for hover menus)

browser.right_click("the file icon")     # Open context menu
browser.double_click("the file name")    # Double-click to open/select
```

`mouse_click(x, y)`는 `hover()` 다음에 쓰면 유용합니다. 설명으로 클릭하면 DOM을 다시 훑으면서 호버 메뉴가 닫히기 때문입니다.

## 시스템 정보

키보드 단축키를 쓰기 전에 `get_system_info()`를 호출해 현재 OS에 맞는 보조 키를 확인하세요.

```python
info = browser.get_system_info()
# → "OS: macOS. Use Meta for shortcuts (Meta+a select all, Meta+c copy...)"
# → "OS: Windows. Use Control for shortcuts..."
```

## 사람처럼 입력하기

모든 `click()`, `hover()`, `keyboard_type()`, `scroll()` 호출은 자동으로 사람처럼 동작합니다. 별도의 API 없이 이미 쓰는 도구에 내장되어 있습니다. Patchright는 드라이버 수준의 흔적(`navigator.webdriver`)을 이미 숨깁니다. 이 계층은 행동 기반 탐지기가 살펴보는 이벤트 자체의 모양을 다듬습니다.

- 마우스는 직선으로 순간 이동하지 않고, 사람의 속도 변화를 따라 곡선(베지에) 경로로 움직입니다
- 커서는 페이지마다 마지막 위치를 기억하므로, 다음 동작이 목표 픽셀에 갑자기 나타나지 않고 그 자리에서 시작합니다
- 키 입력 간격은 일정하지 않고 로그 정규 분포를 따릅니다
- 스크롤 이벤트는 실제 휠이나 트랙패드를 흉내 냅니다(페이지별 "페르소나"가 하나를 골라 그 세션 동안 일관되게 유지합니다)
- 한중일(CJK) 텍스트는 실제 OS 클립보드로 붙여 넣으며(기존 클립보드 내용은 저장했다가 복원), 붙여 넣기가 막히면 CDP IME 조합으로 대체합니다

도구 시그니처는 바뀌지 않습니다. 호출할 때마다 내부에서 처리됩니다.

## 입력하기

```python
browser.click("the email input")
browser.keyboard_type("user@example.com")

browser.keyboard_press("Enter")
browser.keyboard_press("Control+Enter")
browser.keyboard_press("Escape")
browser.keyboard_press("Tab")
```

`keyboard_type()` 다음에는 `take_screenshot()`을 호출해 텍스트가 올바른 필드에 들어갔는지 확인하세요.

## 스크롤하기

```python
browser.scroll()                                     # 5 scrolls on main content
browser.scroll(times=3, description="the sidebar")  # Scroll a specific area
```

AI가 가장 알맞은 스크롤 방식(요소 스크롤, 페이지 스크롤, 마우스 휠)을 고릅니다.

## 페이지 내용 읽기

```python
browser.get_text()                           # All visible text from the page
browser.get_links_from_page()                # All unique URLs
browser.get_links_from_page("github.com")   # URLs containing "github.com"
```

## 폼

```python
browser.select_option("country dropdown", "Australia")
browser.check_checkbox("I agree to terms")
browser.check_checkbox("newsletter", checked=False)  # Uncheck
```

## 파일 업로드

```python
# Upload to an existing file input. Hidden inputs are supported.
browser.upload_file_by_selector('input[type="file"]', "cover.png")

# Click an upload button that opens the OS file picker, then attach the file.
browser.upload_file_after_click_by_selector(
    "button",
    "cover.png",
    text="Upload from computer",
)
```

두 업로드 도우미 모두 iframe 안의 업로드 컨트롤을 위해 `frame_url_contains`와 `frame_name`을 받습니다. 선택자가 여러 컨트롤과 일치하면 `index`를 넘기세요.

## 대기

```python
browser.wait(2)                              # Wait 2 seconds
browser.wait_for_element("the save button") # Wait for element to appear
browser.wait_for_text("Payment successful") # Wait for text on page
browser.wait_for_manual_login("Gmail")      # Pause for 2FA/CAPTCHA
```

## 뷰포트

```python
browser.set_viewport(1920, 1080)
browser.set_viewport(375, 812)   # iPhone
```

## 에이전트에서 사용하기

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation(headless=False)  # Visible for debugging
agent = Agent("scraper", tools=[browser], model="co/gemini-3.7-flash")

agent.input("Go to news.ycombinator.com, get the top 5 story titles")
agent.input("Navigate to github.com/trending and screenshot the page")
agent.input("Fill in the contact form on example.com with test data")
```

## 자주 쓰는 패턴

### 한 번 로그인하고 세션 재사용하기

```python
browser = BrowserAutomation()
browser.go_to("https://app.example.com/login")
browser.wait_for_manual_login("example.com")  # Log in once

# Every run after: session is restored from ~/.co/browser_profile/
```

### 스크린샷 워크플로

```python
browser.go_to("https://example.com")
browser.click("Login")
browser.keyboard_type("user@example.com")
browser.keyboard_press("Tab")
browser.keyboard_type("password123")
browser.take_screenshot("before_submit.png")
browser.keyboard_press("Enter")
browser.wait(2)
browser.take_screenshot("after_login.png")
```

### 데이터 추출

```python
browser.go_to("https://example.com/products")
text = browser.get_text()
links = browser.get_links_from_page("/product/")
```

## 참고 사항

- Google Chrome이 설치되어 있으면 사용합니다(사이트 호환성이 더 좋음). 브라우저가 없으면 chromium을 사용자별로 자동 설치합니다(관리자 권한 불필요, v1.2.1+)
- 콘텐츠를 최대한 많이 볼 수 있도록 뷰포트 기본값은 1920×1200입니다
- 에이전트 도구로 쓰면 토큰 초과를 막기 위해 출력이 잘립니다
- v1.2.1부터 Windows에서도 네이티브로 실행되며(named pipe 전송, WSL 불필요), macOS와 Linux도 지원합니다
