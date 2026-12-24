---
title: "헤드리스 에이전트와 헤드리스 소프트웨어 | ConnectOnion"
description: "FDE(Forward Deployed Engineer)가 Sage ERP의 청구서 조회를 읽기 전용 CLI 명령으로 만들고 ConnectOnion 에이전트가 쓰게 하는 방법을 살펴보세요."
heading: "기업 내부 시스템을 위한 헤드리스 에이전트"
lead: "FDE(Forward Deployed Engineer)가 Sage ERP의 청구서 조회를 읽기 전용 CLI 명령으로 만들고 ConnectOnion 에이전트가 쓰게 하는 방법을 살펴보세요."
source: "40843f825e38"
anchors: ["choose-how-the-agent-will-reach-the-system","design-the-command-around-one-question","wrap-a-sage-erp-invoice-lookup","test-the-command-as-the-deployment-user","give-a-connectonion-agent-the-lookup","connect-the-customers-data-and-verify-access","faq","what-are-headless-agents","what-does-headless-mean-in-software","headless-agents-and-salesforce","do-headless-agents-need-mcp","headless-agents-vs-cli","related"]
---

헤드리스 소프트웨어는 누군가 그래픽 인터페이스를 조작하지 않아도 기능을 쓸 수 있게 합니다. 헤드리스 에이전트는 사람이 화면을 클릭하지 않아도 그 기능으로 작업을 끝냅니다. 예를 들어 에이전트는 결제 상태를 돌려주는 명령을 실행해 “청구서 INV-42가 결제되었나요?”라는 질문에 답할 수 있습니다.

## 1. 에이전트가 시스템에 접근할 방법 고르기

애플리케이션은 같은 청구서 조회를 세 가지 방식으로 제공할 수 있습니다. **API**에서는 내 코드가 청구서를 달라고 인증된 요청을 보냅니다. [Model Context Protocol(MCP) 도구](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)에서는 클라이언트가 서버에서 도구를 찾고 청구서 ID로 호출합니다. **명령줄 인터페이스**(CLI)에서는 에이전트가 프로그램을 실행하고 출력을 읽습니다. 그 명령이 내부에서 같은 API를 호출할 수도 있습니다.

[Salesforce의 설명](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers)에 따르면 Headless 360은 주요 Salesforce 기능을 모두 “API, Model Context Protocol(MCP) 도구 또는 CLI 명령”으로 쓸 수 있게 합니다. 나머지 기능에 여전히 데스크톱 앱이 필요하더라도, 이 아이디어를 내부 시스템의 작업 하나에 적용할 수 있습니다.

## 2. 질문 하나를 중심으로 명령 설계하기

셸을 쓸 수 있는 에이전트에게는 CLI가 가장 좋은 기준이라고 봅니다. **원자적인** 명령은 한 가지 일만 합니다. 결제 상태를 조회하는 명령이 독촉 알림까지 보낼 수는 없습니다. 에이전트에게 필요한 것은 관련 도움말과 짧은 결과뿐이므로 **토큰 효율이 매우 높을** 수 있습니다. 무엇을 넘겨야 하는지 알려 주고 동작하는 예시를 보여 준다면 **`--help`가 곧 프롬프트입니다**. **CLI 자체가 실행 가능한 코드**이므로 사람이 다시 실행할 수 있고 스크립트로 테스트할 수 있습니다.

스킬은 언제 청구서를 확인해야 하는지, 예외를 누가 검토해야 하는지 설명할 수 있습니다. 조회는 명령이 합니다. 고객이 이미 MCP로 조회 기능을 제공하고 있다면 그 연동을 그대로 쓰세요. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

## 3. Sage ERP 청구서 조회를 명령으로 감싸기

[Sage ERP CLI 재작성 개요](https://github.com/wu-changxing/connectonion-docs-site/issues/388)에서 시작하세요. FDE(Forward Deployed Engineer)는 고객의 재무팀과 함께 앉아, 결제를 독촉하기 전에 어떤 필드를 확인하는지 묻습니다. 이 예시에서는 [Sage의 청구서 상태 문서](https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/artefact-statuses)에 나온 미결제, 부분 결제, 결제 완료의 구분을 씁니다.

독립적으로 실행되는 이 예시를 `invoice_status.py`로 저장하세요. 샘플 데이터를 쓰며 네트워크를 호출하지 않습니다. 이 스크립트는 고객의 것입니다. ConnectOnion에는 Sage 명령이 들어 있지 않습니다.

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

## 4. 배포 사용자로 명령 테스트하기

스크립트가 있는 디렉터리에서 실행하세요. 첫 번째는 사용법을 출력하고, 두 번째는 `part paid`를 출력하고, 마지막은 오류와 함께 종료됩니다. 조회할 수 없는 청구서를 미결제로 취급하면 절대 안 됩니다.

```bash
python invoice_status.py --help
python invoice_status.py INV-42
python invoice_status.py INV-99
```

## 5. ConnectOnion 에이전트에게 조회 기능 주기

[ConnectOnion을 설정](/quickstart)한 뒤 이 코드를 명령과 같은 위치에 `finance.py`로 저장하고 `python finance.py`를 실행하세요. [Agent](/agent)는 Python [도구](/tools) 하나를 받습니다. 이 도구는 ID를 별도의 인자로 넘기고, 상태나 명시적인 실패만 돌려줍니다. 에이전트는 범용 셸에 접근하지 않고도 청구서를 확인할 수 있습니다.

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

## 6. 고객 데이터를 연결하고 접근 권한 검증하기

실제로 배포할 때는 `lookup`을 고객이 승인한 서비스나 허가받은 ERP 내보내기 파일에서 읽는 코드로 바꾸세요. 그래픽 인터페이스만 있다면 먼저 시스템 담당자와 내보내기 방법을 마련하세요. 내보내기 파일을 쓴다면 최근 결제가 빠졌을 수 있는지 재무팀이 알 수 있도록 기준일을 포함하세요.

FDE와 재무팀이 이미 알고 있는 청구서와 결과를 비교하게 하세요. 부분 결제된 청구서와 배포 계정의 권한 밖에 있는 기록도 포함하세요. 계정은 읽기 전용으로 유지하고, 프롬프트를 승인할 사람이 없는 상태로 테스트하세요. 독촉 알림 보내기는 승인이 필요한 별도의 동작으로 다루세요. [헤드리스라고 설정이 필요 없는 것은 아닙니다](/blog/headless-does-not-mean-unconfigured)를 참고하세요.

## 자주 묻는 질문

### 헤드리스 에이전트란 무엇인가요?

누군가 그래픽 앱을 조작하지 않아도 소프트웨어 인터페이스로 일을 처리하는 에이전트입니다. 예약 실행되는 에이전트가 분쟁 중인 청구서를 확인하고 빠진 기록을 재무팀에 알려 줄 수 있습니다.

### 소프트웨어에서 헤드리스란 무슨 뜻인가요?

평소에 쓰던 화면 없이도 기능이 동작한다는 뜻입니다. 사람들은 계속 청구서 화면을 쓰고, 스크립트와 에이전트는 같은 조회 기능을 직접 호출할 수 있습니다.

### 헤드리스 에이전트와 Salesforce는 어떤 관계인가요?

[Salesforce Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers)은 API, MCP 도구, CLI 명령으로 기능을 제공합니다. 에이전트는 자신의 환경이 지원하고 자신의 ID로 호출할 권한이 있는 인터페이스라면 무엇이든 쓸 수 있습니다.

### 헤드리스 에이전트에 MCP가 필요한가요?

아니요. 에이전트는 API를 쓰거나 CLI를 직접 실행할 수 있습니다. MCP는 서버가 이미 그 작업을 제공하고 에이전트에 호환되는 클라이언트가 있을 때 유용합니다.

### 헤드리스 에이전트와 CLI는 어떻게 다른가요?

에이전트는 무엇을 확인할지 정하고 답을 해석합니다. CLI는 작업을 수행합니다. 재무 분석가는 같은 명령을 따로 실행해 결과를 검증할 수 있습니다.

## 관련 문서

- [CLI와 MCP 비교](/guides/cli-vs-mcp)
- [에이전트 CLI 하네스란?](/guides/what-is-an-agent-cli-harness)
- [헤드리스라고 설정이 필요 없는 것은 아닙니다](/blog/headless-does-not-mean-unconfigured)

2026-12-23 업데이트. 에이전트 예시는 ConnectOnion 1.9.8 문서를 바탕으로 합니다. 청구서 데이터는 설명용 예시입니다.
