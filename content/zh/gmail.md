---
title: "Python 智能体接入 Gmail | ConnectOnion"
description: "用一个智能体工具读取、搜索、整理和分析 Gmail 邮件，也可以把源代码复制到你的项目里自行修改。"
heading: "Gmail"
lead: "让你的智能体完整使用 Gmail：读取、搜索、整理和分析邮件。"
source: "b0cba9d448ca"
anchors: ["usage","quick-start","setup","from-the-terminal","agent-methods","reading-emails","readinboxlast10-unreadfalse","listinboxlast10-unreadfalse","getsentemailsmaxresults10","getallemailsmaxresults50","getemailbodyemailid","getemailattachmentsemailid","search","listsearchquery-maxresults10","searchemailsquery-maxresults10","actions","markreademailid","markunreademailid","archiveemailemailid","staremailemailid","labels","getlabels","addlabelemailid-label","getemailswithlabellabel-maxresults10","stats","countunread","crm-features","getallcontactsmaxemails500","analyzecontactemail-maxemails50","complete-example","customizing","troubleshooting","missing-gmailreadonly-scope","credentials-not-found"]
---

## 用法

方式一：直接导入

```python
from connectonion import Gmail

agent = Agent("assistant", tools=[Gmail()])
```

方式二：复制后自行修改

```bash
co copy gmail
```

```python
from tools.gmail import Gmail  # Your local copy
```

## 快速开始

```python
from connectonion import Agent, Gmail

gmail = Gmail()
agent = Agent("assistant", tools=[gmail])

agent.input("Show me my recent emails")
agent.input("Find emails from alice@example.com")
```

## 设置

用 Google 账号授权：

```bash
co auth google
```

现在你的智能体可以读取和管理 Gmail 了。

**想换账号**？再运行一次 `co auth google`，连接另一个 Google 账号。

## 在终端里使用

同一个账号，一条命令就能用。[co gmail](/cli/gmail) 封装了这个工具，不用写智能体也能读取、回复、发送和搜索：

```bash
co gmail
co gmail read 3
co gmail reply 3 "Sounds good."
co gmail search "from:alice@example.com is:unread"
```

列表里的邮件有编号，编号对应你最近一次列出的结果。用管道输出时会带上完整的邮件 ID。

## 智能体方法

### 读取邮件

#### read_inbox(last=10, unread=False)

读取收件箱里的邮件

- `last`：邮件数量（默认：10）
- `unread`：只读未读邮件（默认：False）

#### list_inbox(last=10, unread=False)

获取的内容和 `read_inbox` 一样，但返回的是**字典**列表（id、sender、subject、date、unread），不是排好版的文本。`co gmail` 就是用这种结构生成表格的；如果你要处理数据而不是展示，也该用它。

- `last`：邮件数量（默认：10）
- `unread`：只读未读邮件（默认：False）

#### get_sent_emails(max_results=10)

获取你发出的邮件

#### get_all_emails(max_results=50)

获取所有文件夹里的邮件（收件箱、已发送、归档）

#### get_email_body(email_id)

获取邮件的完整内容

#### get_email_attachments(email_id)

列出附件（文件名、大小）

### 搜索

#### list_search(query, max_results=10)

Gmail 查询语法和 `search_emails` 相同，但返回的是**字典**列表（id、sender、subject、date、unread），也就是结构化的结果，可以筛选、排序，或直接传给 `get_email_body()`。

#### search_emails(query, max_results=10)

用 Gmail 查询语法搜索

查询示例：

- "from:alice@example.com"
- "subject:meeting"
- "is:unread has:attachment"
- "after:2024/01/01 before:2024/06/01"

### 操作

#### mark_read(email_id)

把邮件标为已读

#### mark_unread(email_id)

把邮件标为未读

#### archive_email(email_id)

归档邮件（移出收件箱）

#### star_email(email_id)

给邮件加星标

### 标签

#### get_labels()

列出全部 Gmail 标签

#### add_label(email_id, label)

给邮件加标签

#### get_emails_with_label(label, max_results=10)

获取带有指定标签的邮件

### 统计

#### count_unread()

统计未读邮件数量

### CRM 功能

#### get_all_contacts(max_emails=500)

从邮件里提取所有不重复的联系人

- 基于正则表达式，提取速度快
- 返回联系人列表，包含邮箱和姓名

#### analyze_contact(email, max_emails=50)

用 LLM 分析指定的联系人

- 给出关系背景、话题、规律和标签
- 示例：`gmail.analyze_contact("alice@example.com")`

## 完整示例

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

## 自行修改

想改变 Gmail 工具的行为？把源代码复制到你的项目里：

```bash
co copy gmail
```

然后从本地副本导入：

```python
# from connectonion import Gmail  # Before
from tools.gmail import Gmail      # After - customize freely!
```

## 故障排查

#### 缺少 gmail.readonly 权限

运行 `co auth google`

#### 找不到凭据

运行 `co auth google`
