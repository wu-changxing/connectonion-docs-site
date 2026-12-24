---
title: "AI 브라우저 자동화 예제(Playwright) | ConnectOnion"
description: "Playwright로 웹 브라우저를 자연어 명령으로 조작하세요. ConnectOnion에서 브라우저 자동화를 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "브라우저 자동화"
source: "c08f911c8d89"
anchors: ["what-youll-learn","quick-start","complete-browser-agent","interactive-demo-script","common-use-cases","website-monitoring","data-extraction","form-automation","installation","pro-tips","ready-to-automate-the-web"]
---

Playwright로 웹 브라우저를 자연어 명령으로 조작하세요.

## 배울 내용

- 웹사이트를 이동하고 요소와 상호작용하기
- 스크린샷 찍기(전체 페이지 또는 뷰포트)
- 콘텐츠를 추출하고 데이터 수집하기
- 자연어로 브라우저 조작하기

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

# Initialize browser tool
browser = BrowserAutomation()

# Create agent with browser capabilities
agent = Agent("browser-bot", tools=[browser])

# Control browser with natural language
result = agent.input("Navigate to example.com and take a screenshot")
print(result)

# Extract content
content = agent.input("Extract all the links from the page")
print(content)

# Complex interactions
agent.input("Fill the search box with 'AI agents' and click search")
```

```text
Screenshot saved to example_screenshot.png
[{text: 'About', href: '/about'}, {text: 'Contact', href: '/contact'}]
Search completed successfully
```

## 완성된 브라우저 에이전트

```python
#!/usr/bin/env python3
"""Browser automation agent with Playwright integration"""

import os
from connectonion import Agent
from playwright.sync_api import sync_playwright
from typing import Optional, Dict, Any

class BrowserTool:
    """Tool for browser automation using Playwright"""

    def __init__(self):
        self.playwright = None
        self.browser = None
        self.page = None

    def start_browser(self, headless: bool = False) -> str:
        """Start a new browser instance"""
        self.playwright = sync_playwright().start()
        self.browser = self.playwright.chromium.launch(headless=headless)
        self.page = self.browser.new_page()
        return "Browser started successfully"

    def navigate(self, url: str) -> str:
        """Navigate to a URL"""
        if not self.page:
            return "Browser not started. Please start browser first."
        self.page.goto(url)
        return f"Navigated to {url}"

    def screenshot(self, filename: str = "screenshot.png", full_page: bool = False) -> str:
        """Take a screenshot of the current page"""
        if not self.page:
            return "Browser not started. Please start browser first."
        self.page.screenshot(path=filename, full_page=full_page)
        return f"Screenshot saved to {filename}"

    def extract_text(self, selector: str = "body") -> str:
        """Extract text content from the page"""
        if not self.page:
            return "Browser not started. Please start browser first."
        element = self.page.query_selector(selector)
        if element:
            return element.text_content()
        return "No content found"

    def click(self, selector: str) -> str:
        """Click an element on the page"""
        if not self.page:
            return "Browser not started. Please start browser first."
        self.page.click(selector)
        return f"Clicked element: {selector}"

    def fill(self, selector: str, text: str) -> str:
        """Fill a form field with text"""
        if not self.page:
            return "Browser not started. Please start browser first."
        self.page.fill(selector, text)
        return f"Filled {selector} with text"

    def extract_links(self) -> list:
        """Extract all links from the current page"""
        if not self.page:
            return []
        links = self.page.eval_on_selector_all(
            "a[href]",
            "elements => elements.map(e => ({text: e.textContent, href: e.href}))"
        )
        return links

    def close_browser(self) -> str:
        """Close the browser and clean up"""
        if self.browser:
            self.browser.close()
        if self.playwright:
            self.playwright.stop()
        return "Browser closed"

# Create the browser tool instance
browser = BrowserTool()

# Create agent with browser tool
agent = Agent(
    "browser-agent",
    tools=[browser],
    system_prompt="""You are a browser automation assistant.
    Help users navigate websites, take screenshots, and extract content.
    Always start the browser before performing actions.
    Be helpful and explain what you're doing."""
)

if __name__ == "__main__":
    # Example usage
    print("🌐 Browser Automation Agent")
    print("=" * 50)

    # Start browser
    result = agent.input("Start the browser in headless mode")
    print(f"✅ {result}")

    # Navigate to a website
    result = agent.input("Navigate to https://example.com")
    print(f"✅ {result}")

    # Take screenshot
    result = agent.input("Take a full page screenshot and save as example.png")
    print(f"✅ {result}")

    # Extract content
    result = agent.input("Extract all the links from the page")
    print(f"📋 Links found: {result}")

    # Clean up
    result = agent.input("Close the browser")
    print(f"✅ {result}")
```

## 대화형 데모 스크립트

```python
#!/usr/bin/env python3
"""Interactive demo of the browser agent"""

from agent import agent, browser

print("🌐 Browser Automation Demo")
print("=" * 50)

# Step 1: Start browser
print("Step 1: Starting browser...")
result = agent.input("Start the browser (not headless so we can see it)")
print(f"✅ {result}\n")

# Step 2: Navigate to documentation
print("Step 2: Navigating to ConnectOnion docs...")
result = agent.input(
    "Navigate to https://docs.connectonion.com and tell me the page title"
)
print(f"✅ {result}\n")

# Step 3: Take screenshot
print("Step 3: Taking a screenshot...")
result = agent.input("Take a screenshot and save it as docs_homepage.png")
print(f"✅ {result}\n")

# Step 4: Extract navigation links
print("Step 4: Extracting navigation links...")
result = agent.input(
    "Extract all navigation links and tell me what sections are available"
)
print(f"📋 {result}\n")

# Step 5: Navigate to examples
print("Step 5: Going to examples section...")
result = agent.input(
    "Click on the Examples link if available and tell me what you see"
)
print(f"✅ {result}\n")

# Step 6: Full page screenshot
print("Step 6: Taking full page screenshot...")
result = agent.input(
    "Take a full page screenshot of the examples and save as examples_full.png"
)
print(f"✅ {result}\n")

# Clean up
print("Cleaning up...")
result = agent.input("Close the browser")
print(f"✅ {result}")

print("\n" + "=" * 50)
print("Demo complete! Check out:")
print("  - docs_homepage.png")
print("  - examples_full.png")
```

```text
🌐 Browser Automation Demo
==================================================
Step 1: Starting browser...
✅ Browser started successfully

Step 2: Navigating to ConnectOnion docs...
✅ Navigated to https://docs.connectonion.com - Title: "ConnectOnion Documentation"

Step 3: Taking a screenshot...
✅ Screenshot saved to docs_homepage.png

Step 4: Extracting navigation links...
📋 Found 12 sections: Getting Started, Core Concepts, Advanced Features, Examples, Blog, Roadmap

Step 5: Going to examples section...
✅ Clicked Examples link - Now viewing example projects

Step 6: Taking full page screenshot...
✅ Full page screenshot saved to examples_full.png

Cleaning up...
✅ Browser closed

==================================================
Demo complete! Check out:
  - docs_homepage.png
  - examples_full.png
```

## 자주 쓰는 사례

### 웹사이트 모니터링

```python
# Monitor website changes
agent.input("Navigate to status.example.com")
agent.input("Take a screenshot and save with timestamp")
agent.input("Extract the status text and check if all systems operational")
```

```text
Navigated to status.example.com
Screenshot saved: status_20250906_150000.png
Status: All systems operational ✅
```

### 데이터 추출

```python
# Scrape product information
agent.input("Navigate to shop.example.com/products")
agent.input("Extract all product names and prices")
agent.input("Save the data to products.json")
```

```text
Navigated to shop.example.com/products
Extracted 25 products with prices
Data saved to products.json
```

### 폼 자동화

```python
# Fill and submit forms
agent.input("Navigate to example.com/contact")
agent.input("Fill the name field with 'John Doe'")
agent.input("Fill the email field with 'john@example.com'")
agent.input("Click the submit button")
```

```text
Navigated to example.com/contact
Filled name field
Filled email field
Form submitted successfully
```

## 설치

```bash
pip install connectonion
pip install playwright
playwright install
```

## 팁

- 프로덕션에서는 헤드리스 모드를 써서 리소스를 아끼세요
- 동적 콘텐츠에는 대기를 추가하세요: `page.wait_for_selector()`
- try-except 블록으로 오류를 매끄럽게 처리하세요
- 구체적인 선택자를 써서 요소를 안정적으로 지정하세요
- `browser.close()`로 리소스를 정리하세요

## 웹을 자동화할 준비가 되셨나요?

ConnectOnion으로 나만의 브라우저 자동화 에이전트를 만들어 보세요

[모든 예제 보기](/examples) [GitHub에서 보기](https://github.com/openonion/connectonion)
