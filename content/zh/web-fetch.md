---
title: "WebFetch：让 Python 智能体抓取网页 | ConnectOnion"
description: "把 WebFetch() 作为 Agent 的工具传入，抓取、解析和分析网页，也可以把 web_fetch 复制到项目里自行修改。"
heading: "WebFetch"
lead: "让你的智能体能够抓取、解析和分析网页。"
source: "119013fb6b4e"
anchors: ["quick-start","usage","option-1-import-directly","option-2-copy-and-customize","installation","low-level-methods","fetchurl","striptagshtml","gettitlehtml","getlinkshtml","getemailshtml","getsociallinkshtml","high-level-methods-llm-powered","analyzepageurl","getcontactinfourl","composing-functions","research-agent-example","api-reference","configuration","customizing"]
---

若要在终端里搜索网页或把页面读成 Markdown，请用[面向 AI 智能体的网页搜索 CLI](/cli/search)。

## 快速开始

```python
from connectonion import Agent, WebFetch

web = WebFetch()
agent = Agent("researcher", tools=[web])

agent.input("What does stripe.com do?")
agent.input("Get contact info from acme.com")
```

## 用法

### 方式一：直接导入

```python
from connectonion import WebFetch

agent = Agent("researcher", tools=[WebFetch()])
```

### 方式二：复制后自行修改

```bash
co copy web_fetch
```

```python
from tools.web_fetch import WebFetch  # Your local copy
```

## 安装

```python
from connectonion import WebFetch

web = WebFetch()
```

## 底层方法

直接进行 HTTP 请求和解析

### fetch(url)

HTTP GET 请求，返回原始 HTML

```python
html = web.fetch("example.com")
# Returns: "<!DOCTYPE html>..."
```

### strip_tags(html)

去掉 HTML 标签，只返回正文文本

```python
text = web.strip_tags(html)
# Returns clean text without HTML
```

### get_title(html)

获取页面标题

```python
title = web.get_title(html)
# Returns: "Example Domain"
```

### get_links(html)

从 HTML 里提取所有链接

```python
links = web.get_links(html)
# Returns: [{'text': 'Home', 'href': '/'}, {'text': 'About', 'href': '/about'}]
```

### get_emails(html)

从 HTML 里提取邮箱地址

```python
emails = web.get_emails(html)
# Returns: ['support@example.com', 'sales@company.org']
```

### get_social_links(html)

提取社交媒体链接

```python
html = web.fetch("openai.com")
social = web.get_social_links(html)
# Returns: {'twitter': 'https://x.com/OpenAI', 'youtube': '...', 'github': '...'}
```

## 高层方法（由 LLM 驱动）

用 AI 分析网页

### analyze_page(url)

用 LLM 了解一个页面/公司是做什么的

```python
result = web.analyze_page("stripe.com")
# Returns: "Stripe is a technology company that builds economic infrastructure..."
```

### get_contact_info(url)

用 LLM 提取联系信息

```python
result = web.get_contact_info("stripe.com/contact")
# Returns: "Email: support@stripe.com, Phone: ..."
```

## 组合函数

把底层方法串起来，搭建自定义流程：

```python
# Get clean text from a URL
text = web.strip_tags(web.fetch("example.com"))

# Get title and text
html = web.fetch("example.com")
title = web.get_title(html)
text = web.strip_tags(html)
```

## 研究智能体示例

```python
from connectonion import Agent, WebFetch, Memory

web = WebFetch()
memory = Memory()

agent = Agent(
    name="researcher",
    tools=[web, memory],
    system_prompt="""You are a web researcher. You can:
    - Fetch and analyze websites
    - Extract contact information
    - Find social media profiles
    - Remember findings for later"""
)

# Research a company
agent.input("Research stripe.com and tell me what they do")

# Find contact info
agent.input("Get contact information from acme.com")

# Build a lead list
agent.input("Find all email addresses on techstartup.io and save them to memory")

# Competitive analysis
agent.input("Compare what stripe.com and square.com offer")
```

## API 参考

| 方法 | 类型 | 说明 |
| --- | --- | --- |
| fetch(url) | 底层 | HTTP GET，返回原始 HTML |
| strip_tags(html) | 底层 | 去掉 HTML 标签，返回文本 |
| get_title(html) | 底层 | 提取页面标题 |
| get_links(html) | 底层 | 提取所有链接 |
| get_emails(html) | 底层 | 提取邮箱地址 |
| get_social_links(html) | 底层 | 提取社交媒体链接 |
| analyze_page(url) | LLM | 用 AI 分析页面/公司是做什么的 |
| get_contact_info(url) | LLM | 用 AI 提取联系信息 |

## 配置

```python
# Custom timeout (default: 15 seconds)
web = WebFetch(timeout=30)

# Use with agent
agent = Agent("researcher", tools=[web])
```

## 自行修改

想改变 WebFetch 的行为？把源代码复制到你的项目里，再从那里导入：

```bash
co copy web_fetch
```

```python
# from connectonion import WebFetch  # Before
from tools.web_fetch import WebFetch  # After — customize freely!
```
