---
title: "BrowserAutomation：自然语言控制浏览器 | ConnectOnion"
description: "基于 Playwright，用自然语言自动操作浏览器。打开网页、点击、输入、截图，说出你想做什么就行，不需要 CSS 选择器。"
heading: "BrowserAutomation"
lead: "基于 Playwright，用自然语言自动操作浏览器。打开网页、点击、输入、截图，说出你想做什么就行，不需要 CSS 选择器。"
source: "85e38aa5945a"
anchors: ["installation","quick-start","with-an-agent","direct-usage","api-reference","navigation","interaction","screenshot","waiting","forms","persistent-sessions","screenshots","hover-advanced-mouse","system-info","humanized-input","typing","scrolling","reading-page-content","forms-2","file-uploads","waiting-2","viewport","use-with-agent","common-patterns","login-once-reuse-session","screenshot-workflow","data-extraction","notes"]
---

登录一次，会话就会保存在 `~/.co/browser_profile/`。它用视觉 LLM 按描述查找元素。

## 安装

```bash
pip install playwright
playwright install chromium
```

## 快速开始

### 配合智能体

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation()
agent = Agent("web", tools=[browser], model="co/gemini-3.7-flash")

agent.input("go to news.ycombinator.com and get the top 5 story titles")
```

### 直接使用

```python
from connectonion.useful_tools.browser_tools import BrowserAutomation

with BrowserAutomation() as browser:
    browser.go_to("https://example.com")
    browser.click("the contact button")
    browser.keyboard_type("hello@example.com")
    browser.keyboard_press("Enter")
    browser.take_screenshot("result.png")
```

## API 参考

### 导航

- go_to(url)
- get_current_url()
- get_text()
- get_links_from_page(filter?)

### 交互

- click(description)
- hover(description)
- mouse_click(x, y)
- right_click(description)
- double_click(description)
- keyboard_type(text)
- keyboard_press(key)
- scroll(times?, description?)

### 截图

- take_screenshot(path?, full_page?)
- set_viewport(width, height)

### 等待

- wait(seconds)
- wait_for_element(description)
- wait_for_text(text)
- wait_for_manual_login(site)

### 表单

- select_option(field, option)
- check_checkbox(description, checked?)
- upload_file_by_selector(selector, file_path)
- upload_file_after_click_by_selector(selector, file_path)

## 持久会话

只需登录一次，cookie 和会话会自动保存到 `~/.co/browser_profile/`：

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

## 截图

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

## 悬停与进阶鼠标操作

展开悬停菜单、点击精确的像素坐标，或打开右键菜单：

```python
browser.hover("the Like button")         # Hover to reveal menus/tooltips
browser.take_screenshot()                # See what appeared
browser.mouse_click(x, y)                # Click exact coordinates (for hover menus)

browser.right_click("the file icon")     # Open context menu
browser.double_click("the file name")    # Double-click to open/select
```

在 `hover()` 之后用 `mouse_click(x, y)` 很方便，因为按描述点击会重新扫描 DOM，让悬停菜单消失。

## 系统信息

使用键盘快捷键之前，先调用 `get_system_info()`，得到当前操作系统正确的修饰键：

```python
info = browser.get_system_info()
# → "OS: macOS. Use Meta for shortcuts (Meta+a select all, Meta+c copy...)"
# → "OS: Windows. Use Control for shortcuts..."
```

## 拟人化输入

每次调用 `click()`、`hover()`、`keyboard_type()` 和 `scroll()` 都会自动拟人化。没有单独的 API，就内置在你已经在用的工具里。Patchright 已经隐藏了驱动层的痕迹（`navigator.webdriver`）；这一层修正的是事件本身的形态，也就是行为检测器关注的内容：

- 鼠标沿弯曲的（贝塞尔）路径移动，速度变化像真人，而不是直线瞬移
- 光标会记住每个页面上一次的位置，下一个动作从那里开始，而不是突然出现在目标像素上
- 按键间隔遵循对数正态的节奏，不是固定间隔
- 滚动事件模拟真实的滚轮/触控板（每个页面的“角色”会选定一种，并在该会话里保持一致）
- 中日韩文字通过真实的系统剪贴板粘贴输入（会先保存你的剪贴板，之后恢复）；如果粘贴被阻止，就改用 CDP 的 IME 输入

工具的签名都没有变，这些在每次调用时自动完成。

## 输入文字

```python
browser.click("the email input")
browser.keyboard_type("user@example.com")

browser.keyboard_press("Enter")
browser.keyboard_press("Control+Enter")
browser.keyboard_press("Escape")
browser.keyboard_press("Tab")
```

调用 `keyboard_type()` 之后，用 `take_screenshot()` 确认文字输入到了正确的位置。

## 滚动

```python
browser.scroll()                                     # 5 scrolls on main content
browser.scroll(times=3, description="the sidebar")  # Scroll a specific area
```

用 AI 选择最合适的滚动方式（滚动元素、滚动页面或鼠标滚轮）。

## 读取页面内容

```python
browser.get_text()                           # All visible text from the page
browser.get_links_from_page()                # All unique URLs
browser.get_links_from_page("github.com")   # URLs containing "github.com"
```

## 表单

```python
browser.select_option("country dropdown", "Australia")
browser.check_checkbox("I agree to terms")
browser.check_checkbox("newsletter", checked=False)  # Uncheck
```

## 上传文件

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

两个上传函数都接受 `frame_url_contains` 和 `frame_name`，用于 iframe 里的上传控件。选择器匹配到多个控件时，请传入 `index`。

## 等待

```python
browser.wait(2)                              # Wait 2 seconds
browser.wait_for_element("the save button") # Wait for element to appear
browser.wait_for_text("Payment successful") # Wait for text on page
browser.wait_for_manual_login("Gmail")      # Pause for 2FA/CAPTCHA
```

## 可见区域

```python
browser.set_viewport(1920, 1080)
browser.set_viewport(375, 812)   # iPhone
```

## 配合智能体使用

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation(headless=False)  # Visible for debugging
agent = Agent("scraper", tools=[browser], model="co/gemini-3.7-flash")

agent.input("Go to news.ycombinator.com, get the top 5 story titles")
agent.input("Navigate to github.com/trending and screenshot the page")
agent.input("Fill in the contact form on example.com with test data")
```

## 常见模式

### 登录一次，重复使用会话

```python
browser = BrowserAutomation()
browser.go_to("https://app.example.com/login")
browser.wait_for_manual_login("example.com")  # Log in once

# Every run after: session is restored from ~/.co/browser_profile/
```

### 截图流程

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

### 提取数据

```python
browser.go_to("https://example.com/products")
text = browser.get_text()
links = browser.get_links_from_page("/product/")
```

## 说明

- 装有 Google Chrome 时会使用它（网站兼容性更好）；如果没有任何浏览器，会自动为当前用户安装 chromium（不需要管理员权限，v1.2.1+）
- 可见区域默认是 1920×1200，尽量多显示内容
- 作为智能体工具使用时，输出会被截断，防止 token 溢出
- 从 v1.2.1 起可以在 Windows 上原生运行（使用命名管道，不需要 WSL），也支持 macOS 和 Linux
