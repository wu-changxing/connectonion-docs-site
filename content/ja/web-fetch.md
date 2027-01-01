---
title: "WebFetch：AI エージェントの Web スクレイピング | ConnectOnion"
description: "WebFetch() をエージェントのツールとして渡すと、Web ページを取得、解析、分析できます。web_fetch をプロジェクトにコピーしてカスタマイズすることもできます。"
heading: "WebFetch"
lead: "エージェントに Web スクレイピングの力を与えます。Web ページの取得、解析、分析ができます。"
source: "119013fb6b4e"
anchors: ["quick-start","usage","option-1-import-directly","option-2-copy-and-customize","installation","low-level-methods","fetchurl","striptagshtml","gettitlehtml","getlinkshtml","getemailshtml","getsociallinkshtml","high-level-methods-llm-powered","analyzepageurl","getcontactinfourl","composing-functions","research-agent-example","api-reference","configuration","customizing"]
---

ターミナルから Web を検索したり、ページを Markdown で読んだりするには、[AI エージェント向け Web 検索 CLI](/cli/search) を使います。

## クイックスタート

```python
from connectonion import Agent, WebFetch

web = WebFetch()
agent = Agent("researcher", tools=[web])

agent.input("What does stripe.com do?")
agent.input("Get contact info from acme.com")
```

## 使い方

### 方法 1：そのままインポートする

```python
from connectonion import WebFetch

agent = Agent("researcher", tools=[WebFetch()])
```

### 方法 2：コピーしてカスタマイズする

```bash
co copy web_fetch
```

```python
from tools.web_fetch import WebFetch  # Your local copy
```

## インストール

```python
from connectonion import WebFetch

web = WebFetch()
```

## 低レベルのメソッド

HTTP と解析を直接行う操作です

### fetch(url)

HTTP GET リクエストを送り、HTML をそのまま返します

```python
html = web.fetch("example.com")
# Returns: "<!DOCTYPE html>..."
```

### strip_tags(html)

HTML タグを取り除き、本文のテキストだけを返します

```python
text = web.strip_tags(html)
# Returns clean text without HTML
```

### get_title(html)

ページのタイトルを取得します

```python
title = web.get_title(html)
# Returns: "Example Domain"
```

### get_links(html)

HTML からすべてのリンクを抽出します

```python
links = web.get_links(html)
# Returns: [{'text': 'Home', 'href': '/'}, {'text': 'About', 'href': '/about'}]
```

### get_emails(html)

HTML からメールアドレスを抽出します

```python
emails = web.get_emails(html)
# Returns: ['support@example.com', 'sales@company.org']
```

### get_social_links(html)

ソーシャルメディアのリンクを抽出します

```python
html = web.fetch("openai.com")
social = web.get_social_links(html)
# Returns: {'twitter': 'https://x.com/OpenAI', 'youtube': '...', 'github': '...'}
```

## 高レベルのメソッド（LLM を使用）

AI で Web ページを分析します

### analyze_page(url)

LLM を使い、そのページや会社が何をしているのかを把握します

```python
result = web.analyze_page("stripe.com")
# Returns: "Stripe is a technology company that builds economic infrastructure..."
```

### get_contact_info(url)

LLM を使って連絡先情報を抽出します

```python
result = web.get_contact_info("stripe.com/contact")
# Returns: "Email: support@stripe.com, Phone: ..."
```

## 関数を組み合わせる

低レベルのメソッドをつなげて、独自のワークフローを作れます。

```python
# Get clean text from a URL
text = web.strip_tags(web.fetch("example.com"))

# Get title and text
html = web.fetch("example.com")
title = web.get_title(html)
text = web.strip_tags(html)
```

## 調査エージェントの例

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

## API リファレンス

| メソッド | 種類 | 説明 |
| --- | --- | --- |
| fetch(url) | 低レベル | HTTP GET で HTML をそのまま返す |
| strip_tags(html) | 低レベル | HTML タグを取り除き、テキストを返す |
| get_title(html) | 低レベル | ページのタイトルを抽出する |
| get_links(html) | 低レベル | すべてのリンクを抽出する |
| get_emails(html) | 低レベル | メールアドレスを抽出する |
| get_social_links(html) | 低レベル | ソーシャルメディアのリンクを抽出する |
| analyze_page(url) | LLM | ページや会社が何をしているのかを AI で分析する |
| get_contact_info(url) | LLM | 連絡先情報を AI で抽出する |

## 設定

```python
# Custom timeout (default: 15 seconds)
web = WebFetch(timeout=30)

# Use with agent
agent = Agent("researcher", tools=[web])
```

## カスタマイズ

WebFetch の動作を変えたいときは、ソースをプロジェクトにコピーし、そこからインポートします。

```bash
co copy web_fetch
```

```python
# from connectonion import WebFetch  # Before
from tools.web_fetch import WebFetch  # After — customize freely!
```
