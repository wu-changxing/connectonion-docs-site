---
title: "Python AI 에이전트 웹 스크래핑(WebFetch) | ConnectOnion"
description: "WebFetch()를 Agent 도구로 넘겨 웹 페이지를 가져오고, 파싱하고, 분석하세요. web_fetch를 프로젝트에 복사해 원하는 대로 수정할 수도 있습니다."
heading: "WebFetch"
lead: "에이전트에 웹 스크래핑 능력을 주세요. 웹 페이지를 가져오고, 파싱하고, 분석합니다."
source: "119013fb6b4e"
anchors: ["quick-start","usage","option-1-import-directly","option-2-copy-and-customize","installation","low-level-methods","fetchurl","striptagshtml","gettitlehtml","getlinkshtml","getemailshtml","getsociallinkshtml","high-level-methods-llm-powered","analyzepageurl","getcontactinfourl","composing-functions","research-agent-example","api-reference","configuration","customizing"]
---

터미널에서 웹을 검색하거나 페이지를 마크다운으로 읽으려면 [AI 에이전트용 웹 검색 CLI](/cli/search)를 쓰세요.

## 빠른 시작

```python
from connectonion import Agent, WebFetch

web = WebFetch()
agent = Agent("researcher", tools=[web])

agent.input("What does stripe.com do?")
agent.input("Get contact info from acme.com")
```

## 사용법

### 방법 1: 바로 import하기

```python
from connectonion import WebFetch

agent = Agent("researcher", tools=[WebFetch()])
```

### 방법 2: 복사해서 수정하기

```bash
co copy web_fetch
```

```python
from tools.web_fetch import WebFetch  # Your local copy
```

## 설치

```python
from connectonion import WebFetch

web = WebFetch()
```

## 저수준 메서드

HTTP 요청과 파싱을 직접 처리하는 작업

### fetch(url)

HTTP GET 요청을 보내고 원본 HTML을 반환합니다

```python
html = web.fetch("example.com")
# Returns: "<!DOCTYPE html>..."
```

### strip_tags(html)

HTML 태그를 제거하고 본문 텍스트만 반환합니다

```python
text = web.strip_tags(html)
# Returns clean text without HTML
```

### get_title(html)

페이지 제목을 가져옵니다

```python
title = web.get_title(html)
# Returns: "Example Domain"
```

### get_links(html)

HTML에서 모든 링크를 추출합니다

```python
links = web.get_links(html)
# Returns: [{'text': 'Home', 'href': '/'}, {'text': 'About', 'href': '/about'}]
```

### get_emails(html)

HTML에서 이메일 주소를 추출합니다

```python
emails = web.get_emails(html)
# Returns: ['support@example.com', 'sales@company.org']
```

### get_social_links(html)

소셜 미디어 링크를 추출합니다

```python
html = web.fetch("openai.com")
social = web.get_social_links(html)
# Returns: {'twitter': 'https://x.com/OpenAI', 'youtube': '...', 'github': '...'}
```

## 고수준 메서드(LLM 기반)

AI가 웹 페이지를 분석합니다

### analyze_page(url)

LLM으로 페이지나 회사가 무엇을 하는지 파악합니다

```python
result = web.analyze_page("stripe.com")
# Returns: "Stripe is a technology company that builds economic infrastructure..."
```

### get_contact_info(url)

LLM으로 연락처 정보를 추출합니다

```python
result = web.get_contact_info("stripe.com/contact")
# Returns: "Email: support@stripe.com, Phone: ..."
```

## 함수 조합하기

저수준 메서드를 이어 붙여 나만의 워크플로를 만드세요.

```python
# Get clean text from a URL
text = web.strip_tags(web.fetch("example.com"))

# Get title and text
html = web.fetch("example.com")
title = web.get_title(html)
text = web.strip_tags(html)
```

## 리서치 에이전트 예제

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

## API 레퍼런스

| 메서드 | 유형 | 설명 |
| --- | --- | --- |
| fetch(url) | 저수준 | HTTP GET, 원본 HTML 반환 |
| strip_tags(html) | 저수준 | HTML 태그 제거, 텍스트 반환 |
| get_title(html) | 저수준 | 페이지 제목 추출 |
| get_links(html) | 저수준 | 모든 링크 추출 |
| get_emails(html) | 저수준 | 이메일 주소 추출 |
| get_social_links(html) | 저수준 | 소셜 미디어 링크 추출 |
| analyze_page(url) | LLM | 페이지나 회사가 무엇을 하는지 AI로 분석 |
| get_contact_info(url) | LLM | 연락처 정보를 AI로 추출 |

## 설정

```python
# Custom timeout (default: 15 seconds)
web = WebFetch(timeout=30)

# Use with agent
agent = Agent("researcher", tools=[web])
```

## 원하는 대로 수정하기

WebFetch의 동작을 바꾸고 싶으신가요? 소스를 프로젝트에 복사하고 그 파일에서 import하세요.

```bash
co copy web_fetch
```

```python
# from connectonion import WebFetch  # Before
from tools.web_fetch import WebFetch  # After — customize freely!
```
