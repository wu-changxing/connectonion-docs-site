---
title: "BrowserAutomation：自然な言葉でブラウザを操作 | ConnectOnion"
description: "Playwright を使い、自然な言葉でブラウザを自動操作します。移動、クリック、入力、スクリーンショットなど、したいことを書くだけです。CSS セレクターは要りません。"
heading: "BrowserAutomation"
lead: "Playwright を使い、自然な言葉でブラウザを自動操作します。移動、クリック、入力、スクリーンショットなど、したいことを書くだけです。CSS セレクターは要りません。"
source: "85e38aa5945a"
anchors: ["installation","quick-start","with-an-agent","direct-usage","api-reference","navigation","interaction","screenshot","waiting","forms","persistent-sessions","screenshots","hover-advanced-mouse","system-info","humanized-input","typing","scrolling","reading-page-content","forms-2","file-uploads","waiting-2","viewport","use-with-agent","common-patterns","login-once-reuse-session","screenshot-workflow","data-extraction","notes"]
---

一度ログインすれば、セッションは `~/.co/browser_profile/` に残ります。ビジョン対応の LLM を使い、説明の文から要素を見つけます。

## インストール

```bash
pip install playwright
playwright install chromium
```

## クイックスタート

### エージェントで使う

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation()
agent = Agent("web", tools=[browser], model="co/gemini-3.7-flash")

agent.input("go to news.ycombinator.com and get the top 5 story titles")
```

### 直接使う

```python
from connectonion.useful_tools.browser_tools import BrowserAutomation

with BrowserAutomation() as browser:
    browser.go_to("https://example.com")
    browser.click("the contact button")
    browser.keyboard_type("hello@example.com")
    browser.keyboard_press("Enter")
    browser.take_screenshot("result.png")
```

## API リファレンス

### 移動

- go_to(url)
- get_current_url()
- get_text()
- get_links_from_page(filter?)

### 操作

- click(description)
- hover(description)
- mouse_click(x, y)
- right_click(description)
- double_click(description)
- keyboard_type(text)
- keyboard_press(key)
- scroll(times?, description?)

### スクリーンショット

- take_screenshot(path?, full_page?)
- set_viewport(width, height)

### 待機

- wait(seconds)
- wait_for_element(description)
- wait_for_text(text)
- wait_for_manual_login(site)

### フォーム

- select_option(field, option)
- check_checkbox(description, checked?)
- upload_file_by_selector(selector, file_path)
- upload_file_after_click_by_selector(selector, file_path)

## セッションの保持

一度ログインすれば、Cookie とセッションが `~/.co/browser_profile/` に自動で保存されます。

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

## スクリーンショット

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

## ホバーと高度なマウス操作

ホバーで開くメニューを表示する、ピクセル座標を指定してクリックする、コンテキストメニューを開く、といった操作ができます。

```python
browser.hover("the Like button")         # Hover to reveal menus/tooltips
browser.take_screenshot()                # See what appeared
browser.mouse_click(x, y)                # Click exact coordinates (for hover menus)

browser.right_click("the file icon")     # Open context menu
browser.double_click("the file name")    # Double-click to open/select
```

`mouse_click(x, y)` は `hover()` の後に役立ちます。説明の文でクリックすると DOM が再び走査され、ホバーで開いたメニューが閉じてしまうためです。

## システム情報

キーボードショートカットを使う前に `get_system_info()` を呼び出すと、現在の OS に合った修飾キーがわかります。

```python
info = browser.get_system_info()
# → "OS: macOS. Use Meta for shortcuts (Meta+a select all, Meta+c copy...)"
# → "OS: Windows. Use Control for shortcuts..."
```

## 人間らしい入力

`click()`、`hover()`、`keyboard_type()`、`scroll()` の呼び出しは、すべて自動で人間らしい動きになります。専用の API はなく、普段使うツールに組み込まれています。ドライバーレベルの痕跡（`navigator.webdriver`）は Patchright がすでに隠しています。この層が整えるのは、行動を見る検出器が注目する、イベントそのものの形です。

- マウスは、直線で瞬間移動するのではなく、人間らしい速度変化で曲線（ベジェ）の軌道を動く
- カーソルはページごとに最後の位置を覚えていて、次の操作は、目標のピクセルに突然現れるのではなく、そこから始まる
- キー入力の間隔は、一定ではなく対数正規分布に従う
- スクロールのイベントは、実際のホイールやトラックパッドを模倣する（ページごとの「ペルソナ」がどちらかを選び、そのセッションの間は一貫して使う）
- CJK（日中韓）のテキストは、OS の実際のクリップボードからの貼り付けで入力する（元のクリップボードの内容は保存して復元する）。貼り付けがブロックされた場合は、CDP の IME 変換に切り替わる

ツールのシグネチャは変わりません。どの呼び出しでも、内部で自動的に行われます。

## 文字の入力

```python
browser.click("the email input")
browser.keyboard_type("user@example.com")

browser.keyboard_press("Enter")
browser.keyboard_press("Control+Enter")
browser.keyboard_press("Escape")
browser.keyboard_press("Tab")
```

`keyboard_type()` の後に `take_screenshot()` を呼び出し、正しい欄に文字が入ったことを確認してください。

## スクロール

```python
browser.scroll()                                     # 5 scrolls on main content
browser.scroll(times=3, description="the sidebar")  # Scroll a specific area
```

AI が最適なスクロール方法（要素のスクロール、ページのスクロール、マウスホイール）を選びます。

## ページの内容を読む

```python
browser.get_text()                           # All visible text from the page
browser.get_links_from_page()                # All unique URLs
browser.get_links_from_page("github.com")   # URLs containing "github.com"
```

## フォーム

```python
browser.select_option("country dropdown", "Australia")
browser.check_checkbox("I agree to terms")
browser.check_checkbox("newsletter", checked=False)  # Uncheck
```

## ファイルのアップロード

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

どちらのアップロード用メソッドも、iframe 内のアップロード欄に使える `frame_url_contains` と `frame_name` を受け付けます。セレクターが複数の要素に一致する場合は、`index` を渡してください。

## 待機

```python
browser.wait(2)                              # Wait 2 seconds
browser.wait_for_element("the save button") # Wait for element to appear
browser.wait_for_text("Payment successful") # Wait for text on page
browser.wait_for_manual_login("Gmail")      # Pause for 2FA/CAPTCHA
```

## 表示領域

```python
browser.set_viewport(1920, 1080)
browser.set_viewport(375, 812)   # iPhone
```

## エージェントと組み合わせる

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation(headless=False)  # Visible for debugging
agent = Agent("scraper", tools=[browser], model="co/gemini-3.7-flash")

agent.input("Go to news.ycombinator.com, get the top 5 story titles")
agent.input("Navigate to github.com/trending and screenshot the page")
agent.input("Fill in the contact form on example.com with test data")
```

## よくあるパターン

### 一度ログインして、セッションを使い回す

```python
browser = BrowserAutomation()
browser.go_to("https://app.example.com/login")
browser.wait_for_manual_login("example.com")  # Log in once

# Every run after: session is restored from ~/.co/browser_profile/
```

### スクリーンショットのワークフロー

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

### データの抽出

```python
browser.go_to("https://example.com/products")
text = browser.get_text()
links = browser.get_links_from_page("/product/")
```

## 注意

- Google Chrome がインストールされていれば、それを使います（サイトとの互換性が高いため）。ブラウザがない場合は、chromium がユーザー単位で自動インストールされます（管理者権限は不要、v1.2.1 以降）
- 表示領域のデフォルトは、できるだけ多くの内容が見えるように 1920×1200 です
- エージェントのツールとして使うときは、トークンの超過を防ぐため出力が切り詰められます
- v1.2.1 からは Windows でもそのまま動きます（名前付きパイプを使うので WSL は不要）。macOS と Linux にも対応しています
