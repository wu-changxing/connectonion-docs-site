---
title: "AI 에이전트 메모리 도구(Memory) | ConnectOnion"
description: "ConnectOnion Memory 도구는 세션이 바뀌어도 유지되는 메모리를 에이전트에 제공합니다. 사실, 선호, 컨텍스트를 마크다운 파일로 저장하고, 에이전트가 도구로서 메모리를 자동으로 읽고 씁니다."
heading: "메모리 시스템"
lead: "마크다운 기반 저장소로 에이전트에 지속되는 메모리를 주세요."
source: "20a727c7b375"
anchors: ["quick-start","what-is-memory","storage-strategy","installation","basic-usage","creating-a-memory-instance","adding-memory-to-an-agent","memory-methods","writememory","readmemory","listmemories","searchmemory","examples","example-1-customer-notes","example-2-project-tracker","example-3-research-assistant","example-4-multi-agent-shared-memory","advanced-patterns","memory-with-different-tools","custom-file-organization","regex-search-patterns","file-format","single-file-default","alice-notes","bob-notes","auto-split-to-directory","best-practices","1-use-descriptive-keys","2-structure-your-content","3-keep-memories-updated","4-search-before-creating","5-use-consistent-naming","limitations","storage","concurrency","search-performance","troubleshooting","memory-not-found","invalid-key-name","memory-file-not-created","customizing","related-documentation"]
---

## 빠른 시작

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent(
    name="assistant",
    system_prompt="You are a helpful assistant with memory.",
    tools=[memory]
)

# Agent can now remember things
agent.input("Remember that Alice prefers email communication")
agent.input("What do I know about Alice?")
```

## 메모리란?

메모리는 간단한 파일 기반 저장 시스템으로, 에이전트가 다음을 할 수 있게 합니다.

- **지속 저장**: 세션이 바뀌어도 정보를 저장
- **키-값 조회**: 특정 키로 정보 가져오기
- **정규식 검색**: 패턴으로 모든 메모리 검색
- **마크다운 형식**: 사람이 읽을 수 있는 형식으로 지식 정리

### 저장 방식

메모리는 처음에 `memory.md` 파일 하나에 저장됩니다. 파일이 3000줄을 넘으면 메모리 키마다 별도의 `.md` 파일을 두는 디렉터리 구조로 자동으로 나뉩니다.

## 설치

Memory는 ConnectOnion에 포함되어 있습니다.

```bash
pip install connectonion
```

## 기본 사용법

### Memory 인스턴스 만들기

```python
from connectonion import Memory

# Default (creates memory.md)
memory = Memory()

# Custom file path
memory = Memory(memory_file="agent_knowledge.md")

# Legacy: directory structure (creates directory immediately)
memory = Memory(memory_dir="agent_knowledge")
```

### 에이전트에 메모리 추가하기

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent("assistant", tools=[memory])
```

이제 에이전트가 메모리 메서드 4개를 쓸 수 있습니다.

- write_memory(key, content) - 정보를 저장하거나 업데이트
- read_memory(key) - 정보 가져오기
- list_memories() - 저장된 모든 메모리 보기
- search_memory(pattern) - 정규식으로 검색

## 메모리 메서드

### write_memory

정보를 메모리에 저장합니다.

```python
memory.write_memory("alice-notes", "Alice prefers email\nAlice works at TechCorp")
# Returns: "Memory saved: alice-notes"
```

**키는 정리되어 저장됩니다:** 영문자와 숫자, 하이픈, 밑줄만 쓸 수 있으며 소문자로 변환됩니다.

### read_memory

저장된 정보를 가져옵니다.

```python
memory.read_memory("alice-notes")
# Returns:
# Memory: alice-notes
#
# Alice prefers email
# Alice works at TechCorp
```

### list_memories

저장된 모든 메모리를 보여 줍니다.

```python
memory.list_memories()
# Returns:
# Stored Memories (3):
# 1. alice-notes (85 bytes)
# 2. bob-notes (62 bytes)
# 3. project-x (120 bytes)
```

### search_memory

정규식으로 모든 메모리를 검색합니다.

```python
# Simple text search (case-sensitive by default)
memory.search_memory("email")

# Case-insensitive search with (?i) flag
memory.search_memory("(?i)email")

# Regex patterns
memory.search_memory(r"\w+@\w+\.\w+")  # Find email addresses
memory.search_memory(r"Project [A-Z]")  # Find project names
```

## 예제

### 예제 1: 고객 메모

```python
from connectonion import Agent, Memory

memory = Memory(memory_dir="customer_notes")
agent = Agent(
    name="sales-assistant",
    system_prompt="You help track customer information.",
    tools=[memory]
)

# Save customer info
agent.input("Remember that Alice from TechCorp is interested in our API product and prefers email contact")

# Later, recall the information
agent.input("What do I know about Alice?")
# Agent will use read_memory() to retrieve Alice's info
```

### 예제 2: 프로젝트 추적기

```python
from connectonion import Agent, Memory

memory = Memory(memory_dir="projects")
agent = Agent(
    name="project-manager",
    system_prompt="You track project status and notes.",
    tools=[memory]
)

# Save project updates
agent.input("Remember: Project Alpha is 80% complete, needs final testing")
agent.input("Remember: Project Beta is blocked, waiting on API keys")

# Search for blocked projects
agent.input("Which projects are blocked?")
# Agent will use search_memory("blocked") to find relevant projects
```

### 예제 3: 리서치 도우미

```python
from connectonion import Agent, Memory

def web_search(query: str) -> str:
    """Search the web for information."""
    # Your search implementation
    return f"Results for {query}"

memory = Memory(memory_dir="research")
agent = Agent(
    name="researcher",
    system_prompt="You research topics and save key findings.",
    tools=[web_search, memory]
)

# Research and save
agent.input("Research the history of Python programming and save key points")
# Agent will search, then use write_memory() to save findings

# Later, recall research
agent.input("What did I learn about Python's history?")
```

### 예제 4: 여러 에이전트가 메모리 공유하기

같은 Memory 인스턴스를 여러 에이전트에 넘기면 지식을 공유합니다.

```python
from connectonion import Agent, Memory

# Shared memory between agents
shared_memory = Memory(memory_dir="shared_knowledge")

researcher = Agent(
    name="researcher",
    system_prompt="You research and document findings.",
    tools=[shared_memory]
)

writer = Agent(
    name="writer",
    system_prompt="You write articles based on research.",
    tools=[shared_memory]
)

# Researcher saves findings
researcher.input("Research AI trends and save the findings")

# Writer uses the same memory
writer.input("Write an article based on AI trends research")
```

## 고급 패턴

### 다른 도구와 함께 메모리 쓰기

메모리는 다른 어떤 도구와도 함께 동작합니다.

```python
from connectonion import Agent, Memory

def calculate(expression: str) -> float:
    """Calculate math expressions."""
    return eval(expression)

def send_email(to: str, subject: str, body: str) -> str:
    """Send an email."""
    # Implementation
    return "Email sent"

memory = Memory()

agent = Agent(
    name="multi-tool-agent",
    tools=[calculate, send_email, memory]
)
```

### 파일 구성을 직접 정하기

목적별로 Memory 파일을 따로 쓰세요.

```python
# Separate memory files for different purposes
customer_memory = Memory(memory_file="data/customers.md")
project_memory = Memory(memory_file="data/projects.md")
research_memory = Memory(memory_file="data/research.md")

agent = Agent(
    name="organized-agent",
    tools=[customer_memory, project_memory, research_memory]
)
```

### 정규식 검색 패턴

저장된 모든 메모리에서 강력한 패턴 매칭을 할 수 있습니다.

```python
# Find email addresses
memory.search_memory(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b")

# Find phone numbers
memory.search_memory(r"\d{3}-\d{3}-\d{4}")

# Find dates (YYYY-MM-DD)
memory.search_memory(r"\d{4}-\d{2}-\d{2}")

# Find URLs
memory.search_memory(r"https?://[^\s]+")

# Case-insensitive keyword with word boundaries
memory.search_memory(r"(?i)\bproject\b")
```

## 파일 형식

### 단일 파일(기본값)

메모리는 처음에 섹션 제목을 사용하는 `memory.md` 파일 하나에 저장됩니다.

## alice-notes

Alice prefers email communication Works at TechCorp

## bob-notes

Bob from Marketing Prefers phone calls

### 디렉터리로 자동 분할

`memory.md`가 3000줄을 넘으면 자동으로 다음과 같이 옮겨집니다.

- memory/
- ├── alice-notes.md
- ├── bob-notes.md
- └── project-x.md

## 권장 사항

### 1. 의미가 드러나는 키 쓰기

```python
# Good
memory.write_memory("alice-techcorp-contact-info", content)

# Bad
memory.write_memory("note1", content)
```

### 2. 내용을 구조화하기

마크다운 서식으로 내용을 더 잘 정리하세요.

```python
content = """# Alice - TechCorp

## Contact Info
- Email: alice@techcorp.com

## Projects
- Interested in API product
"""
memory.write_memory("alice-techcorp", content)
```

### 3. 메모리를 최신으로 유지하기

오래된 메모는 주기적으로 정리하거나 새로 고치세요.

```python
# Update or overwrite outdated memories
agent.input("Review and update any memories older than 6 months")
```

### 4. 만들기 전에 검색하기

먼저 확인해서 중복을 피하세요.

```python
# Check if similar memory exists
agent.input("Do we have any notes about Alice?")
# Agent will search before creating duplicate memory
```

### 5. 이름을 일관되게 짓기

키 접두사 규칙을 정하고 계속 지키세요.

```python
memory.write_memory("customer-alice-techcorp", ...)
memory.write_memory("customer-bob-acmecorp", ...)
memory.write_memory("project-alpha", ...)
memory.write_memory("project-beta", ...)
```

## 제한 사항

### 저장 용량

검색할 때 모든 메모리를 불러옵니다. 저장소가 아주 크다면(파일 1000개 초과 또는 100MB 초과) 데이터베이스 백엔드를 고려하세요.

### 동시성

파일 기반 저장소는 높은 동시성에 최적화되어 있지 않습니다. 여러 에이전트가 같은 메모리에 쓰면 경쟁 상태가 생길 수 있습니다.

### 검색 성능

정규식 검색은 처음부터 끝까지 순차적으로 훑습니다. 대규모 검색에는 Elasticsearch 같은 도구를 고려하세요.

## 문제 해결

### "Memory not found"

키는 정리되어 저장됩니다. 저장된 메모리를 모두 나열해 실제 키를 확인하세요.

```python
print(memory.list_memories())
```

### "Invalid key name"

영문자와 숫자, 하이픈, 밑줄만 쓰세요.

```python
# Good
memory.write_memory("alice-notes", content)

# Bad — will be rejected or sanitized
memory.write_memory("alice@notes!", content)
```

### 메모리 파일이 만들어지지 않을 때

파일은 인스턴스를 만들 때가 아니라 처음 쓸 때 만들어집니다.

```python
import os
memory = Memory()
memory.write_memory("test", "content")
print(os.path.exists("memory.md"))  # True
```

## 원하는 대로 수정하기

Memory의 동작을 바꾸고 싶으신가요? 소스를 프로젝트에 복사하고 그 파일에서 import하세요.

```bash
co copy memory
```

```python
# from connectonion import Memory  # Before
from tools.memory import Memory      # After — customize freely
```

## 관련 문서

- [에이전트 기초](/agents)
- [도구](/tools)
- [플러그인](/plugins)
