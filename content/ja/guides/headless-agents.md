---
title: "ヘッドレスエージェントとヘッドレスソフトウェア | ConnectOnion"
description: "Sage ERP の請求書照会を読み取り専用の CLI コマンドにし、ConnectOnion エージェントから使えるようにする手順を、フォワードデプロイドエンジニア（FDE）の例で紹介します。"
heading: "社内業務システムのためのヘッドレスエージェント"
lead: "Sage ERP の請求書照会を読み取り専用の CLI コマンドにし、ConnectOnion エージェントから使えるようにする手順を、フォワードデプロイドエンジニア（FDE）の例で紹介します。"
source: "40843f825e38"
anchors: ["choose-how-the-agent-will-reach-the-system","design-the-command-around-one-question","wrap-a-sage-erp-invoice-lookup","test-the-command-as-the-deployment-user","give-a-connectonion-agent-the-lookup","connect-the-customers-data-and-verify-access","faq","what-are-headless-agents","what-does-headless-mean-in-software","headless-agents-and-salesforce","do-headless-agents-need-mcp","headless-agents-vs-cli","related"]
---

ヘッドレスソフトウェアは、グラフィカルな画面を誰かが操作しなくても、その機能を使えるようにします。ヘッドレスエージェントは、そうした機能を使って、人が画面をクリックしていかなくても仕事を終わらせます。たとえばエージェントは、支払い状況を返すコマンドを実行して「請求書 INV-42 は支払い済みですか？」に答えられます。

## 1. エージェントがシステムに届く方法を選ぶ

同じ請求書の照会でも、アプリケーションは 3 つの方法で提供できます。**API** では、自分のコードが認証付きのリクエストを送り、請求書を取得します。[Model Context Protocol（MCP）のツール](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)では、クライアントがサーバー上のツールを見つけ、請求書 ID を渡して呼び出します。**コマンドラインインターフェース（CLI）** では、エージェントがプログラムを実行し、その出力を読みます。コマンドの内部で同じ API を呼び出すこともできます。

[Salesforce は Headless 360 について](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers)、Salesforce の主要な機能をすべて「an API, Model Context Protocol (MCP) tool, or CLI command」（API、MCP ツール、または CLI コマンド）として使えるようにするものだと説明しています。社内システムの残りの部分にまだデスクトップアプリが必要でも、1 つの操作にだけこの考え方を取り入れることができます。

## 2. 1 つの質問に合わせてコマンドを設計する

シェルを使えるエージェントにとって、CLI は私たちのゴールドスタンダードです。**アトミック**なコマンドは、1 つの仕事だけをします。支払い状況を調べるコマンドが、ついでに督促を送ることはありません。エージェントに必要なのは関係するヘルプと短い結果だけなので、**トークンの消費をごくわずか**にできます。何を渡せばよいかを伝え、動く例を示していれば、**`--help` がそのままプロンプト**になります。**CLI そのものが実行可能なコード**なので、人が再実行することも、スクリプトでテストすることもできます。

いつ請求書を確認するか、例外を誰が確認するかは、スキルで説明できます。照会を実行するのはコマンドです。顧客がすでに MCP で照会を提供しているなら、その連携を残してください。[CLI と MCP の比較](/guides/cli-vs-mcp)をご覧ください。

## 3. Sage ERP の請求書照会をコマンドにする

まず [Sage ERP CLI の書き直しに関する概要](https://github.com/wu-changxing/connectonion-docs-site/issues/388)を読みます。フォワードデプロイドエンジニア（FDE）は、顧客の経理チームと一緒に座り、支払いを催促する前にどの項目を確認しているかを尋ねます。この例では、[Sage の請求書ステータスのドキュメント](https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/artefact-statuses)にある、未払い、一部支払い済み、支払い済みの区別を使います。

次の単独で動く例を `invoice_status.py` として保存します。サンプルデータを使い、ネットワークには接続しません。このスクリプトは顧客のものです。ConnectOnion に Sage 用のコマンドは含まれていません。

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

## 4. デプロイ用のユーザーでコマンドを試す

スクリプトのあるディレクトリで実行します。1 つ目は使い方を表示し、2 つ目は `part paid` と表示し、最後はエラーで終了します。取得できない請求書を、未払いとして扱ってはいけません。

```bash
python invoice_status.py --help
python invoice_status.py INV-42
python invoice_status.py INV-99
```

## 5. ConnectOnion エージェントに照会を渡す

[ConnectOnion を設定](/quickstart)したら、次のコードを `finance.py` としてコマンドと同じ場所に保存し、`python finance.py` を実行します。この [Agent](/agent) が受け取る Python の[ツール](/tools)は 1 つだけです。ツールは ID を独立した引数として渡し、ステータスか、失敗したことがはっきりわかる結果だけを返します。エージェントは、汎用のシェルを使えなくても請求書を確認できます。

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

## 6. 顧客のデータにつなぎ、アクセス権を確かめる

本番では、`lookup` を、顧客が承認したサービスか、許可を得た ERP の書き出しデータから読み取る処理に置き換えます。グラフィカルな画面しかない場合は、先にシステムの責任者と書き出しの方法を決めてください。書き出しデータを使うなら、いつの時点のデータかを含めます。直近の支払いが反映されていない可能性を、経理が判断できるようにするためです。

FDE と経理チームで、内容がわかっている請求書と結果を照らし合わせます。一部支払い済みのものと、デプロイ用アカウントの権限では見られない記録も含めてください。アカウントは読み取り専用のままにし、確認プロンプトを承認する人がいない状態でテストします。督促の送信は、承認が必要な別の操作として扱います。[ヘッドレスは「設定なし」という意味ではない](/blog/headless-does-not-mean-unconfigured)をご覧ください。

## FAQ

### ヘッドレスエージェントとは何ですか？

誰かがグラフィカルなアプリを操作しなくても、ソフトウェアのインターフェースを通じて仕事をするエージェントです。たとえば、定期実行のエージェントが、争いのある請求書を確認し、足りない記録を経理に知らせることができます。

### ソフトウェアの「ヘッドレス」とはどういう意味ですか？

いつもの画面がなくても機能が動くことです。人は請求書の画面を使い続け、スクリプトやエージェントは同じ照会を直接呼び出せます。

### ヘッドレスエージェントと Salesforce の関係は？

[Salesforce Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) は、API、MCP ツール、CLI コマンドを通じて機能を提供します。エージェントは、実行環境が対応していて、自分の ID に呼び出す権限があるインターフェースなら、どれでも使えます。

### ヘッドレスエージェントに MCP は必要ですか？

いいえ。エージェントは API を使うことも、CLI を直接実行することもできます。MCP が役立つのは、サーバーがすでにその操作を提供していて、エージェントに対応するクライアントがある場合です。

### ヘッドレスエージェントと CLI の違いは？

何を確認するかを決め、答えを解釈するのがエージェントです。操作を実行するのが CLI です。経理の担当者が同じコマンドを自分で実行し、結果を確かめることもできます。

## 関連ページ

- [CLI と MCP の比較](/guides/cli-vs-mcp)
- [エージェント CLI ハーネスとは？](/guides/what-is-an-agent-cli-harness)
- [ヘッドレスは「設定なし」という意味ではない](/blog/headless-does-not-mean-unconfigured)

更新日 2026-12-23。エージェントの例は ConnectOnion 1.9.8 のドキュメントに基づいています。請求書のデータは説明用の例です。
