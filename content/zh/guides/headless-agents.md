---
title: "无头智能体（headless agents）与无头软件 | ConnectOnion"
description: "看前线部署工程师（FDE）怎样把 Sage ERP 的发票查询做成一条只读 CLI 命令，再让 ConnectOnion 智能体使用它。"
heading: "面向企业内部系统的无头智能体"
lead: "看前线部署工程师（FDE）怎样把 Sage ERP 的发票查询做成一条只读 CLI 命令，再让 ConnectOnion 智能体使用它。"
source: "40843f825e38"
anchors: ["choose-how-the-agent-will-reach-the-system","design-the-command-around-one-question","wrap-a-sage-erp-invoice-lookup","test-the-command-as-the-deployment-user","give-a-connectonion-agent-the-lookup","connect-the-customers-data-and-verify-access","faq","what-are-headless-agents","what-does-headless-mean-in-software","headless-agents-and-salesforce","do-headless-agents-need-mcp","headless-agents-vs-cli","related"]
---

无头软件（headless software）不需要有人操作图形界面，就能对外提供自己的功能。无头智能体使用这些功能完成任务，不用人在屏幕上一步步点击。比如，智能体运行一条返回付款状态的命令，就能回答“发票 INV-42 付款了吗？”。

## 1. 选择智能体访问系统的方式

同样是查发票，应用可以用三种方式提供。用 **API** 时，你的代码发送带身份验证的请求来获取发票。用 [Model Context Protocol（MCP）工具](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)时，客户端在服务器上发现这个工具，再带着发票 ID 调用它。用**命令行界面（CLI）**时，智能体运行一个程序并读取输出。这条命令底层可以调用同一个 API。

[Salesforce 介绍 Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) 时说，它让 Salesforce 的每项主要能力都能以“an API, Model Context Protocol (MCP) tool, or CLI command”（API、MCP 工具或 CLI 命令）的形式使用。你也可以把这个思路用在内部系统的某一项操作上，哪怕系统的其余部分仍然离不开桌面应用。

## 2. 围绕一个问题设计命令

对于有 shell 权限的智能体，CLI 是我们的黄金标准。**原子化**的命令只做一件事：查询付款状态的命令，不可能顺带发出催款提醒。它可以做到**极省 token**，因为智能体只需要相关的帮助信息和一段简短的结果。只要讲清楚该传什么，并给出能运行的示例，**`--help` 就是提示词**。**CLI 本身就是可执行的代码**，人可以重新运行，脚本可以测试。

技能可以说明什么时候该查发票、异常情况由谁审核，查询则由命令来完成。如果客户已经通过 MCP 提供了这项查询，就保留现有的集成。参见 [CLI 与 MCP 对比](/guides/cli-vs-mcp)。

## 3. 封装 Sage ERP 的发票查询

先看 [Sage ERP CLI 改写需求说明](https://github.com/wu-changxing/connectonion-docs-site/issues/388)。前线部署工程师（FDE）和客户的财务团队坐在一起，问清楚他们催款之前会看哪个字段。这个例子采用 [Sage 发票状态文档](https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/artefact-statuses)里未付款、部分付款和已付款的区分。

把下面这个独立的示例保存为 `invoice_status.py`。它使用示例数据，不发起任何网络请求。这个脚本归客户所有。ConnectOnion 没有自带 Sage 命令。

```python
import argparse

parser = argparse.ArgumentParser(
    description="Read the payment status of one invoice.",
    epilog="Example: python invoice_status.py INV-42",
)
parser.add_argument("invoice_id", help="Invoice ID, such as INV-42")
args = parser.parse_args()

def lookup(invoice_id):
    return {"INV-42": "part paid"}.get(invoice_id)

status = lookup(args.invoice_id)
if status is None:
    parser.error("Invoice unavailable")
print(status)
```

## 4. 用部署账号测试命令

在脚本所在的目录里运行下面的命令。第一条打印用法，第二条打印 `part paid`，最后一条报错退出。查不到的发票，绝不能当作未付款处理。

```bash
python invoice_status.py --help
python invoice_status.py INV-42
python invoice_status.py INV-99
```

## 5. 让 ConnectOnion 智能体使用这项查询

[设置好 ConnectOnion](/quickstart) 之后，把下面的代码保存为 `finance.py`，和命令放在同一目录，然后运行 `python finance.py`。这个 [Agent](/agent) 只得到一个 Python [工具](/tools)。工具把 ID 作为单独的参数传入，只返回状态或明确的失败信息。智能体可以查发票，但没有通用的 shell 权限。

```python
import subprocess
import sys
from pathlib import Path
from connectonion import Agent

command = Path(__file__).with_name("invoice_status.py")

def invoice_status(invoice_id: str) -> str:
    """Check one invoice before deciding whether to follow up."""
    result = subprocess.run(
        [sys.executable, str(command), "--", invoice_id],
        capture_output=True, text=True,
    )
    if result.returncode:
        return "Status unknown. Ask finance to check."
    return result.stdout.strip()

agent = Agent("finance", tools=[invoice_status])
print(agent.input("Check INV-42. Has it been paid in full?"))
```

## 6. 接入客户数据并核对权限

正式部署时，把 `lookup` 换成从客户批准的服务或经授权的 ERP 导出文件里读取。如果系统只有图形界面，先和系统负责人商定导出方式。使用导出文件时，要带上数据的截止日期，让财务能判断最近的付款是否还没包含在内。

请 FDE 和财务团队一起，用已知的发票核对结果，其中要包括一张部分付款的发票，以及一条部署账号无权查看的记录。账号保持只读，并在没有人在场批准提示的情况下测试。发送提醒要当作另一项操作，需要单独批准。参见 [Headless 不等于不用配置](/blog/headless-does-not-mean-unconfigured)。

## 常见问题

### 什么是无头智能体？

无头智能体通过软件接口完成工作，不需要有人操作图形界面的应用。比如，定时运行的智能体可以检查有争议的发票，并为财务标出缺失的记录。

### 软件里的 headless（无头）是什么意思？

意思是某项功能不依赖平时的界面也能工作。人可以继续用发票界面，脚本和智能体则直接调用同一项查询。

### 无头智能体与 Salesforce

[Salesforce Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) 通过 API、MCP 工具和 CLI 命令提供各项能力。只要运行环境支持，而且智能体的身份有权调用，用哪种接口都可以。

### 无头智能体需要 MCP 吗？

不需要。智能体可以直接使用 API 或运行 CLI。如果服务器已经提供了这项操作，智能体也有兼容的客户端，MCP 就很有用。

### 无头智能体和 CLI 有什么区别？

智能体决定查什么，并解读结果。CLI 执行操作。财务分析师可以自己运行同一条命令来核实结果。

## 相关页面

- [CLI 与 MCP 对比](/guides/cli-vs-mcp)
- [什么是智能体的 CLI 工具集（agent CLI harness）？](/guides/what-is-an-agent-cli-harness)
- [Headless 不等于不用配置](/blog/headless-does-not-mean-unconfigured)

更新于 2026-12-23。智能体示例基于 ConnectOnion 1.9.8 文档。发票数据仅作示例。
