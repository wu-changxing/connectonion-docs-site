---
title: "Python AI 에이전트 Gmail 연동 | ConnectOnion"
description: "에이전트 도구로 Gmail 메시지를 읽고, 검색하고, 정리하고, 분석하세요. 구현 코드를 프로젝트에 복사해 원하는 대로 수정할 수도 있습니다."
heading: "Gmail"
lead: "에이전트가 Gmail의 모든 기능을 쓰게 하세요. 이메일을 읽고, 검색하고, 정리하고, 분석합니다."
source: "b0cba9d448ca"
anchors: ["usage","quick-start","setup","from-the-terminal","agent-methods","reading-emails","readinboxlast10-unreadfalse","listinboxlast10-unreadfalse","getsentemailsmaxresults10","getallemailsmaxresults50","getemailbodyemailid","getemailattachmentsemailid","search","listsearchquery-maxresults10","searchemailsquery-maxresults10","actions","markreademailid","markunreademailid","archiveemailemailid","staremailemailid","labels","getlabels","addlabelemailid-label","getemailswithlabellabel-maxresults10","stats","countunread","crm-features","getallcontactsmaxemails500","analyzecontactemail-maxemails50","complete-example","customizing","troubleshooting","missing-gmailreadonly-scope","credentials-not-found"]
---

## 사용법

방법 1: 바로 import하기

```python
from connectonion import Gmail

agent = Agent("assistant", tools=[Gmail()])
```

방법 2: 복사해서 수정하기

```bash
co copy gmail
```

```python
from tools.gmail import Gmail  # Your local copy
```

## 빠른 시작

```python
from connectonion import Agent, Gmail

gmail = Gmail()
agent = Agent("assistant", tools=[gmail])

agent.input("Show me my recent emails")
agent.input("Find emails from alice@example.com")
```

## 설정

Google로 인증하세요.

```bash
co auth google
```

이제 에이전트가 Gmail을 읽고 관리할 수 있습니다.

**계정을 바꾸고 싶으신가요?** `co auth google`을 다시 실행해 다른 Google 계정을 연결하세요.

## 터미널에서 쓰기

같은 계정을 명령 하나로 쓸 수 있습니다. [co gmail](/cli/gmail)이 이 도구를 감싸고 있어, 에이전트를 작성하지 않고도 읽기, 답장, 보내기, 검색을 할 수 있습니다.

```bash
co gmail
co gmail read 3
co gmail reply 3 "Sounds good."
co gmail search "from:alice@example.com is:unread"
```

목록에는 번호가 붙으며, 번호는 가장 최근에 표시한 목록을 가리킵니다. 파이프로 넘긴 출력에는 전체 메시지 ID가 담깁니다.

## 에이전트 메서드

### 이메일 읽기

#### read_inbox(last=10, unread=False)

받은편지함의 이메일을 읽습니다

- `last` - 이메일 수(기본값: 10)
- `unread` - 읽지 않은 이메일만(기본값: False)

#### list_inbox(last=10, unread=False)

`read_inbox`와 똑같이 가져오지만, 서식이 있는 텍스트 대신 **dict** 목록(id, sender, subject, date, unread)을 반환합니다. `co gmail`이 표를 그릴 때 쓰는 형태이며, 화면에 보여 주기보다 데이터를 처리할 때 알맞습니다.

- `last` - 이메일 수(기본값: 10)
- `unread` - 읽지 않은 이메일만(기본값: False)

#### get_sent_emails(max_results=10)

내가 보낸 이메일을 가져옵니다

#### get_all_emails(max_results=50)

모든 폴더(받은편지함, 보낸편지함, 보관함)의 이메일을 가져옵니다

#### get_email_body(email_id)

이메일 전체 내용을 가져옵니다

#### get_email_attachments(email_id)

첨부 파일 목록을 보여 줍니다(파일 이름, 크기)

### 검색

#### list_search(query, max_results=10)

`search_emails`와 같은 Gmail 검색 문법을 쓰지만 **dict** 목록(id, sender, subject, date, unread)을 반환합니다. 구조화된 결과라서 걸러 내거나 정렬하거나 `get_email_body()`에 바로 넘길 수 있습니다.

#### search_emails(query, max_results=10)

Gmail 검색 문법으로 검색합니다

검색어 예시:

- "from:alice@example.com"
- "subject:meeting"
- "is:unread has:attachment"
- "after:2024/01/01 before:2024/06/01"

### 작업

#### mark_read(email_id)

이메일을 읽음으로 표시합니다

#### mark_unread(email_id)

이메일을 읽지 않음으로 표시합니다

#### archive_email(email_id)

이메일을 보관합니다(받은편지함에서 제거)

#### star_email(email_id)

이메일에 별표를 답니다

### 라벨

#### get_labels()

모든 Gmail 라벨을 나열합니다

#### add_label(email_id, label)

이메일에 라벨을 추가합니다

#### get_emails_with_label(label, max_results=10)

특정 라벨이 붙은 이메일을 가져옵니다

### 통계

#### count_unread()

읽지 않은 이메일 수를 셉니다

### CRM 기능

#### get_all_contacts(max_emails=500)

이메일에서 중복 없이 모든 연락처를 추출합니다

- 정규식 기반의 빠른 추출
- 이메일과 이름이 담긴 연락처 목록을 반환합니다

#### analyze_contact(email, max_emails=50)

LLM으로 특정 연락처를 분석합니다

- 관계의 맥락, 주제, 패턴, 태그를 알려 줍니다
- 예: `gmail.analyze_contact("alice@example.com")`

## 전체 예제

```python
from connectonion import Agent, Gmail, Memory

gmail = Gmail()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[gmail, memory],
    system_prompt="You help manage emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and save important deadlines to memory")
agent.input("Archive all newsletter emails from this week")
agent.input("Find all emails from alice@example.com about the project")
agent.input("Who are my top 10 most frequent contacts?")
agent.input("Analyze my relationship with bob@company.com")
```

## 원하는 대로 수정하기

Gmail의 동작을 바꾸고 싶으신가요? 소스를 프로젝트에 복사하세요.

```bash
co copy gmail
```

그런 다음 복사한 파일에서 import하세요.

```python
# from connectonion import Gmail  # Before
from tools.gmail import Gmail      # After - customize freely!
```

## 문제 해결

#### gmail.readonly 스코프가 없을 때

`co auth google`을 실행하세요

#### 자격 증명을 찾을 수 없을 때

`co auth google`을 실행하세요
