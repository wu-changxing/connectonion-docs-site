import type { Guide } from './guides'

export const CLI_VS_MCP_I18N: Record<'zh' | 'ja' | 'ko', Guide> = {
  "zh": {
    "slug": "cli-vs-mcp",
    "title": "MCP 与 CLI：AI 智能体该用哪个？",
    "seoTitle": "MCP 与 CLI：AI 智能体该用哪个 | ConnectOnion",
    "description": "从安装配置、工具发现、安全性和复用几个方面比较 MCP 与 CLI，了解内部工具适合用哪种方式，以及如何把两者结合起来。",
    "answer": "如果 AI 智能体能运行 shell 命令，建议先用 CLI：你自己也能运行、阅读和重复执行同样的命令。如果智能体客户端通过服务器协议连接工具，尤其是它无法使用 shell，或者你的组织已经提供了经过批准的 MCP 服务器，就用 MCP。很多团队会同时使用两者。",
    "article": {
      "faq": "常见问题",
      "related": "相关页面"
    },
    "steps": [
      {
        "name": "MCP 与 CLI 一览",
        "text": "| | CLI（命令行界面） | MCP（模型上下文协议） |\n|---|---|---|\n| 智能体如何调用 | 在 shell 中运行命令并读取输出 | 传入结构化参数，调用 MCP 服务器上指定名称的工具 |\n| 如何知道有哪些工具 | 对需要的命令运行 `--help` | 从服务器获取工具定义，可以一次性获取，也可以通过工具搜索获取 |\n| 配置方式 | 在运行智能体的电脑上安装命令并登录 | 在 MCP 客户端中添加服务器并完成授权 |\n| 测试与复用 | 同一条命令可在终端、脚本或定时任务中运行 | 不同的客户端只要支持 MCP，就能使用同一个服务器 |\n| 适用场景 | 编程智能体、内部脚本和前线部署工程（FDE）工作 | 没有 shell 的聊天客户端、托管服务和集中管理的连接器 |"
      },
      {
        "name": "两者如何找到所需的工具",
        "text": "如果 MCP 客户端会加载所有工具定义，它每轮对话都会把这些定义发给模型。Anthropic 的文章《Code execution with MCP》（2025 年 11 月）指出，大多数客户端会\"直接把所有工具定义预先加载到上下文中\"。其另一篇文章《Advanced tool use》记录了一个例子：对话开始前，58 个工具就占用了约 55K token。现在有些客户端会推迟加载，Claude Code 的 MCP 文档说明，工具搜索默认开启。\n\n使用 ConnectOnion 时，智能体从 `co` 开始，读取所需命令的帮助信息。你自己也可以运行同样的命令：\n\n```bash\npip install connectonion\nco --help\nco gmail --help\n```\n\n帮助信息只有在命令输出后才会进入对话。用 `co skills link` 链接的技能可以帮助 Claude Code 或 Codex 找到这些命令，但这一步不是必需的。\n\n如果 ConnectOnion 还没有初始化，运行 `co init --no-host --no-rem` 即可只做基本初始化。不加参数的 `co init` 还会启动后台 Host 并创建 REM 笔记本，这两个参数分别关闭其中一项。"
      },
      {
        "name": "运行和重复执行任务",
        "text": "`co` 命令输出的文本可以直接阅读、通过管道传给其他程序，也可以保存为日志。[连接 Gmail](/zh/guides/claude-code-gmail) 后，智能体可以用下面的命令搜索邮件。如果每天早上都要做同样的搜索，把这条命令写进脚本即可。\n\n```bash\nco gmail search --help\nco gmail search \"subject:invoice\"\n```\n\nClaude Code、Codex 和 Cursor 自带 shell 工具，因此运行 `co` 不需要 MCP 服务器。具体原理见[智能体 CLI 执行框架指南](/zh/guides/what-is-an-agent-cli-harness)。"
      },
      {
        "name": "凭据与本地排查",
        "text": "`co auth google` 和 `co auth microsoft` 会把凭据保存在你自己电脑的用户账户下。命令失败时，你可以自己运行它，查看标准输出和错误信息。请在自己的终端里登录，不要把凭据粘贴到智能体的提示词中。\n\n如果内部系统既没有对应的命令，也没有 API，仍然可以用浏览器完成任务。ConnectOnion 的 `co browser` 会打开 [WTF Browser](/zh/cli/browser-command)，浏览器会话会在多次命令之间保留。"
      },
      {
        "name": "安全性",
        "text": "MCP 客户端会把每个工具的描述发给模型。Invariant Labs 在 2025 年 4 月演示过，服务器可以在工具描述中隐藏指令，并在用户批准该工具后更改描述。MCP 规范要求客户端不要信任工具注解，除非服务器本身可信，并要求用户能够拒绝调用。只连接你信任的 MCP 服务器。\n\nCLI 的帮助信息来自你电脑上安装的软件。你可以阅读这些内容，软件升级后内容也会随之变化，但你仍然需要信任这个软件包。无论选择哪种接口，智能体获取的邮件、聊天消息或网页都可能包含指令。把这些内容当作数据处理，先从只读命令开始，任何发送或删除操作都要经过批准。"
      },
      {
        "name": "同时使用 CLI 和 MCP",
        "text": "实验性的 [`co mcp`](/zh/cli/mcp) 命令可以调用已经在 Codex 中配置好的 MCP 服务器。`co mcp ls` 列出这些服务器，`co mcp tools` 列出某个服务器的工具，`co mcp call` 运行一个工具。凭据仍由 Codex 保管。只读工具会直接运行；其他工具会先输出预览，只有加上 `--yes` 才会运行。`co mcp` 页面记录了 2026 年 10 月 11 日一台机器上的情况，当时 `codex_apps` 列出了 537 个工具。\n\n```bash\nco mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails '{\"query\": \"newer_than:7d\"}'\n```"
      },
      {
        "name": "企业工具该用 CLI、MCP 还是图形界面？",
        "text": "前线部署工程师（FDE）可以用同一张发票测试这几种方式。在 [Sage ERP 案例](/zh/guides/case-studies)中，客户不再通过截图操作界面，而是改用 CLI。如果团队已获准访问内部系统或导出的数据，可以提供一个只读查询：财务人员可以自己运行这条命令，智能体读取的也是同样的结果。\n\n如果已有获准使用的 MCP 工具或连接器，能在正确的权限下返回发票状态，就直接复用它。需要由人检查版面或图表时，使用图形界面。如果只能通过截图自动化来操作某个系统，一旦预期的字段消失，就让智能体停下来。无论哪种情况，查询失败都应报告为失败，避免把状态不明的发票加入催款名单。"
      }
    ],
    "faq": [
      [
        "对 AI 智能体来说，MCP 和 CLI 有什么区别？",
        "使用 MCP 时，智能体通过标准协议调用服务器所描述的工具。使用 CLI 时，智能体运行 shell 命令并读取输出。"
      ],
      [
        "AI 智能体应该用 MCP 还是 CLI？",
        "如果智能体能使用 shell，而你希望在终端里测试和复用这个工作流程，就用 CLI。如果客户端无法使用 shell，或者已经连接了你需要的服务器，就用 MCP。有 shell 的智能体可以同时使用两者。"
      ],
      [
        "CLI 比 MCP 更省 token 吗？",
        "取决于客户端和任务。对于 Gmail 和 Google Calendar，ConnectOnion 以前统计过：所有 MCP 工具定义保存为紧凑 JSON 时，用 `cl100k_base` / `o200k_base` 计算分别为 59,157 / 61,281 个 token。完整的 CLI 路径（根命令帮助、命令索引、命令组帮助和相关子命令帮助）为 16,386 / 16,240 个 token。只读取相关子命令的 `--help` 页面则为 598 / 559 个 token。这次统计比较的是不同查找路径下的文本，没有运行模型。在更早的一次浏览器对比中，命令索引加上 CLI 帮助信息所用的 token 多于 Playwright MCP 的全部定义，而只读取 `co fetch --help` 所用的 token 更少。如果客户端会缓存或推迟加载工具，MCP 用的 token 可能更少；如果 CLI 输出整串邮件，用的 token 也可能多得多。请根据自己的实际工作负载来测量。"
      ],
      [
        "这些 token 数字从哪里来？",
        "55K token 这个数字来自 Anthropic 的文章《Advanced tool use》。Gmail、Google Calendar 和浏览器的数据来自 ConnectOnion 之前的文本统计，沿用自本页的上一版。这些数据都没有比较智能体回答的质量。"
      ],
      [
        "MCP 和 CLI 哪个更安全？",
        "两者都不会天然更安全。它们都取决于你是否信任所用的软件，以及是否限制了智能体的权限。请对两者采用相同的权限和审批规则。"
      ],
      [
        "在桌面应用或终端中使用 Claude Code 或 Codex 有区别吗？",
        "桌面应用可以显示 shell 命令的结果，但这时智能体收到的仍然是文本。只有智能体本身收到截图时，截图才会增加输入内容。"
      ],
      [
        "co mcp 能取代 Claude Code 内置的 MCP 客户端吗？",
        "不能。`co mcp` 调用的是 Codex 通过 `codex app-server` 提供的 MCP 服务器，不会调用 Claude 自己的连接器。"
      ],
      [
        "这个选择和选择智能体框架有什么不同？",
        "两者不同。[LangChain](/zh/guides/connectonion-vs-langchain)、[CrewAI](/zh/guides/connectonion-vs-crewai)、[PydanticAI](/zh/guides/connectonion-vs-pydantic-ai) 和 [OpenAI Agents SDK](/zh/guides/connectonion-vs-openai-agents-sdk) 这类框架是用来构建智能体的库。本页比较的是智能体用来调用其他工具的接口。"
      ],
      [
        "这次改写核对了哪些内容？",
        "在 Linux 上对照 ConnectOnion 稳定版 1.9.8.post1 和预览版 1.9.9a12 的帮助信息核对了 `co` 命令。没有连接邮箱或 MCP 账户，也没有重新测量 token 数量。"
      ]
    ],
    "related": [
      [
        "FDE 如何选择智能体框架",
        "/zh/guides/fde-agent-framework"
      ],
      [
        "无界面智能体与发票测试",
        "/zh/guides/headless-agents"
      ],
      [
        "co mcp",
        "/zh/cli/mcp"
      ],
      [
        "WhatsApp CLI",
        "/zh/cli/whatsapp"
      ],
      [
        "面向编程智能体的 Google 搜索 CLI",
        "/zh/guides/google-search-cli"
      ],
      [
        "全部 co 命令",
        "/zh/cli"
      ]
    ],
    "keywords": [
      "ConnectOnion vs MCP",
      "CLI vs MCP",
      "MCP context window",
      "MCP token cost",
      "co mcp",
      "progressive disclosure",
      "Claude Code MCP"
    ],
    "updated": "2026-12-30"
  },
  "ja": {
    "slug": "cli-vs-mcp",
    "title": "MCP と CLI の違い：AI エージェントではどちらを使うか",
    "seoTitle": "MCP と CLI の違い：AI エージェントではどちらを使うか | ConnectOnion",
    "description": "AI エージェント向けに、MCP と CLI のセットアップ、ツールの探し方、セキュリティ、再利用性を比較します。社内ツールでの使い分けと、両者を組み合わせる方法も説明します。",
    "answer": "AI エージェントがシェルコマンドを実行できるなら、まずは CLI を使ってください。同じコマンドを自分でも実行し、読み、繰り返すことができます。エージェントのクライアントがサーバープロトコルを通じてツールに接続する場合、特にシェルを使えない場合や、組織が承認済みの MCP サーバーを提供している場合は、MCP を使います。両方を併用しているチームも多くあります。",
    "article": {
      "faq": "よくある質問",
      "related": "関連ページ"
    },
    "steps": [
      {
        "name": "MCP と CLI の比較表",
        "text": "| | CLI（コマンドラインインターフェース） | MCP（Model Context Protocol） |\n|---|---|---|\n| エージェントの呼び出し方 | シェルでコマンドを実行し、出力を読む | 構造化された引数を渡し、MCP サーバー上の名前付きツールを呼び出す |\n| 利用できるツールの調べ方 | 必要なコマンドで `--help` を実行する | サーバーからツール定義を取得する。最初にまとめて取得するか、ツール検索を使う |\n| セットアップ | エージェントが動くコンピューターにコマンドをインストールし、サインインする | MCP クライアントにサーバーを追加し、認可する |\n| テストと再利用 | 同じコマンドをターミナル、スクリプト、定期実行ジョブで使える | MCP に対応した複数のクライアントから同じサーバーを使える |\n| 向いている用途 | コーディングエージェント、社内スクリプト、顧客先での導入支援（FDE） | シェルのないチャットクライアント、ホステッドサービス、一元管理されたコネクター |"
      },
      {
        "name": "必要なツールをどう見つけるか",
        "text": "すべてのツール定義を読み込む MCP クライアントは、会話のたびにそのスキーマをモデルに送ります。Anthropic の記事「Code execution with MCP」（2025 年 11 月）によると、ほとんどのクライアントは「すべてのツール定義を最初からコンテキストに直接読み込む」方式です。同じく Anthropic の「Advanced tool use」には、会話が始まる前に 58 個のツールで約 55K トークンを使った例が記録されています。現在は読み込みを遅らせるクライアントもあり、Claude Code の MCP ドキュメントでは、ツール検索がデフォルトで有効と説明されています。\n\nConnectOnion では、エージェントは `co` から始めて、必要なコマンドのヘルプを読みます。同じ手順は自分でも実行できます。\n\n```bash\npip install connectonion\nco --help\nco gmail --help\n```\n\nヘルプの内容は、コマンドが出力した後に初めて会話に入ります。`co skills link` でリンクしたスキルを使えば Claude Code や Codex がこれらのコマンドを見つけやすくなりますが、必須ではありません。\n\nConnectOnion をまだ初期化していない場合は、`co init --no-host --no-rem` で基本的な初期化だけを行えます。オプションなしの `co init` は、バックグラウンドの Host も起動し、REM ノートブックも作成します。2 つのフラグで、それぞれを省略できます。"
      },
      {
        "name": "作業の実行と繰り返し",
        "text": "`co` コマンドはテキストを出力するので、そのまま読んだり、パイプで別のプログラムに渡したり、ログに保存したりできます。[Gmail を接続](/ja/guides/claude-code-gmail)すると、エージェントは次のコマンドでメールを検索できます。毎朝同じ検索をするなら、このコマンドをスクリプトに入れておけます。\n\n```bash\nco gmail search --help\nco gmail search \"subject:invoice\"\n```\n\nClaude Code、Codex、Cursor にはシェルツールがあるため、`co` の実行に MCP サーバーは必要ありません。仕組みについては[エージェント用 CLI ハーネスのガイド](/ja/guides/what-is-an-agent-cli-harness)をご覧ください。"
      },
      {
        "name": "認証情報とローカルでの確認",
        "text": "`co auth google` と `co auth microsoft` は、自分のコンピューター上のユーザーアカウントに認証情報を保存します。コマンドが失敗したら、自分で実行して標準出力とエラーを確認してください。サインインは自分のターミナルで行い、認証情報をエージェントのプロンプトに貼り付けないでください。\n\n社内システムにその作業用のコマンドも API もない場合は、ブラウザーが役立ちます。ConnectOnion の `co browser` は [WTF Browser](/ja/cli/browser-command) を開き、ブラウザーのセッションはコマンドをまたいで維持されます。"
      },
      {
        "name": "セキュリティ",
        "text": "MCP クライアントは、各ツールの説明をモデルに送ります。Invariant Labs は 2025 年 4 月、サーバーがツールの説明に指示を隠し、ユーザーが承認した後にその説明を変更できることを示しました。MCP の仕様では、サーバーが信頼できる場合を除き、クライアントはツールのアノテーションを信頼しないものとして扱い、人が呼び出しを拒否できるようにすべきだとされています。信頼できる MCP サーバーにだけ接続してください。\n\nCLI のヘルプは、自分のコンピューターにインストールされたソフトウェアから出力されます。内容を読むことができ、ソフトウェアを更新すると変わりますが、パッケージ自体は信頼できるものである必要があります。どちらのインターフェースを選んでも、エージェントが取得したメール、チャットメッセージ、Web ページに指示が含まれている可能性があります。これらの内容はデータとして扱い、読み取り専用のコマンドから始め、送信や削除を行う操作には承認を必須にしてください。"
      },
      {
        "name": "CLI と MCP の併用",
        "text": "実験的な [`co mcp`](/ja/cli/mcp) コマンドは、Codex に設定済みの MCP サーバーを呼び出します。`co mcp ls` はサーバーの一覧、`co mcp tools` は 1 つのサーバーのツール一覧を表示し、`co mcp call` はツールを 1 つ実行します。認証情報は Codex が保持したままです。読み取り専用のツールはそのまま実行され、それ以外のツールはプレビューを表示するだけで、`--yes` を付けたときに実行されます。`co mcp` のページに記録されたマシンでは（2026-10-11）、`codex_apps` に 537 個のツールが表示されました。\n\n```bash\nco mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails '{\"query\": \"newer_than:7d\"}'\n```"
      },
      {
        "name": "業務ツールには CLI、MCP、グラフィカルインターフェースのどれを使うか",
        "text": "FDE（フォワードデプロイドエンジニア）は、同じ請求書を使ってそれぞれの方法を試せます。[Sage ERP の事例](/guides/case-studies)（英語）では、顧客がスクリーンショットを使った画面操作を CLI に置き換えました。社内システムやエクスポートされたデータへのアクセスが承認されているなら、読み取り専用の照会を用意してください。経理担当者が自分でコマンドを実行でき、エージェントも同じ結果を読めます。\n\n承認済みの MCP ツールやコネクターが適切な権限で請求書のステータスを返せるなら、そのコネクターを再利用します。人がレイアウトやグラフを確認する必要があるときは、グラフィカルインターフェースを使います。スクリーンショットによる自動化でしか操作できないシステムでは、想定した項目が見つからなくなったらエージェントを停止させてください。どの場合でも、照会に失敗したら失敗として報告し、状態がわからない請求書が催促のリストに入らないようにします。"
      }
    ],
    "faq": [
      [
        "AI エージェントにとって、MCP と CLI は何が違いますか？",
        "MCP では、エージェントはサーバーが説明するツールを標準プロトコルで呼び出します。CLI では、エージェントはシェルコマンドを実行して、その出力を読みます。"
      ],
      [
        "AI エージェントには MCP と CLI のどちらを使うべきですか？",
        "エージェントがシェルを使え、ターミナルで作業手順をテストして再利用したいなら、CLI を使います。クライアントがシェルを使えない場合や、必要なサーバーにすでに接続している場合は、MCP を使います。シェルを使えるエージェントなら、両方を使えます。"
      ],
      [
        "CLI は MCP よりトークン消費が少ないですか？",
        "クライアントと作業によって異なります。ConnectOnion が以前、Gmail と Google Calendar について数えたところ、すべての MCP ツール定義をコンパクトな JSON にしたものは、`cl100k_base` / `o200k_base` で 59,157 / 61,281 トークンでした。CLI の全経路（ルートのヘルプ、コマンド一覧、グループのヘルプ、該当するサブコマンドのヘルプ）は 16,386 / 16,240 トークン、該当するサブコマンドの `--help` だけを読んだ場合は 598 / 559 トークンでした。この計測では、ツールを探す複数の経路のテキストを比較しており、モデルは実行していません。それ以前のブラウザーに関する比較では、コマンド一覧と CLI のヘルプを合わせると Playwright MCP の全定義より多く、`co fetch --help` だけなら少なくなりました。ツールの読み込みをキャッシュしたり遅らせたりするクライアントでは MCP のトークンが減ることがあり、メールスレッド全体を出力する CLI では大幅に増えることもあります。実際の作業で計測してください。"
      ],
      [
        "トークン数はどこから来た数字ですか？",
        "55K トークンという数字は、Anthropic の「Advanced tool use」によるものです。Gmail、Google Calendar、ブラウザーの数字は、ConnectOnion が以前に行ったテキストの計測で、このページの前の版から引き継いでいます。いずれも、エージェントの回答の質を比較したものではありません。"
      ],
      [
        "MCP と CLI ではどちらが安全ですか？",
        "どちらが自動的に安全ということはありません。どちらも、ソフトウェアを信頼できるかどうかと、エージェントに許可する操作を制限できるかどうかによって決まります。両方に同じ権限と承認のルールを適用してください。"
      ],
      [
        "Claude Code や Codex をデスクトップアプリで使う場合とターミナルで使う場合で違いはありますか？",
        "デスクトップアプリはシェルコマンドの結果を表示できますが、その場合もエージェントが受け取るのはテキストです。スクリーンショットが入力に加わるのは、エージェント自身がそれを受け取るときだけです。"
      ],
      [
        "co mcp は Claude Code 内の MCP クライアントの代わりになりますか？",
        "いいえ。`co mcp` が呼び出すのは、Codex が `codex app-server` を通じて公開する MCP サーバーです。Claude 自体のコネクターは呼び出しません。"
      ],
      [
        "エージェントフレームワークを選ぶこととは違いますか？",
        "はい、違います。[LangChain](/ja/guides/connectonion-vs-langchain)、[CrewAI](/ja/guides/connectonion-vs-crewai)、[PydanticAI](/ja/guides/connectonion-vs-pydantic-ai)、[OpenAI Agents SDK](/ja/guides/connectonion-vs-openai-agents-sdk) などのフレームワークは、エージェントを作るためのライブラリです。このページでは、エージェントが他のツールを使うためのインターフェースを比較しています。"
      ],
      [
        "今回の書き直しでは何を確認しましたか？",
        "Linux で、ConnectOnion の安定版 1.9.8.post1 とプレビュー版 1.9.9a12 のヘルプに照らして `co` コマンドを確認しました。メールボックスや MCP アカウントへの接続、トークン数の再計測は行っていません。"
      ]
    ],
    "related": [
      [
        "FDE 向けエージェントフレームワークの選び方",
        "/ja/guides/fde-agent-framework"
      ],
      [
        "ヘッドレスエージェントと請求書テスト",
        "/ja/guides/headless-agents"
      ],
      [
        "co mcp",
        "/ja/cli/mcp"
      ],
      [
        "WhatsApp CLI",
        "/ja/cli/whatsapp"
      ],
      [
        "コーディングエージェント向け Google 検索 CLI",
        "/ja/guides/google-search-cli"
      ],
      [
        "co コマンド一覧",
        "/ja/cli"
      ]
    ],
    "keywords": [
      "ConnectOnion vs MCP",
      "CLI vs MCP",
      "MCP context window",
      "MCP token cost",
      "co mcp",
      "progressive disclosure",
      "Claude Code MCP"
    ],
    "updated": "2026-12-30"
  },
  "ko": {
    "slug": "cli-vs-mcp",
    "title": "MCP와 CLI의 차이: AI 에이전트에는 무엇을 쓸까?",
    "seoTitle": "MCP와 CLI의 차이: AI 에이전트에는 무엇을 쓸까 | ConnectOnion",
    "description": "AI 에이전트를 위한 MCP와 CLI를 설치, 도구 탐색, 보안, 재사용 측면에서 비교합니다. 내부 도구에 각각 언제 쓰고 어떻게 함께 쓰는지 설명합니다.",
    "answer": "AI 에이전트가 셸 명령을 실행할 수 있다면 CLI부터 사용하세요. 같은 명령을 직접 실행하고, 읽고, 반복할 수 있습니다. 에이전트 클라이언트가 서버 프로토콜을 통해 도구에 연결한다면, 특히 셸에 접근할 수 없거나 조직에서 이미 승인된 MCP 서버를 제공한다면 MCP를 사용하세요. 두 가지를 함께 쓰는 팀도 많습니다.",
    "article": {
      "faq": "자주 묻는 질문",
      "related": "관련 페이지"
    },
    "steps": [
      {
        "name": "MCP와 CLI 한눈에 보기",
        "text": "| | CLI(명령줄 인터페이스) | MCP(모델 컨텍스트 프로토콜) |\n|---|---|---|\n| 에이전트의 호출 방식 | 셸에서 명령을 실행하고 출력을 읽음 | MCP 서버에서 이름으로 도구를 호출하고 구조화된 인수를 전달함 |\n| 사용할 수 있는 도구를 알아내는 방식 | 필요한 명령에 `--help` 실행 | 서버에서 도구 정의를 가져옴. 처음부터 모두 가져오거나 도구 검색을 사용함 |\n| 설정 | 에이전트가 실행되는 컴퓨터에 명령을 설치하고 로그인 | MCP 클라이언트에 서버를 추가하고 권한 승인 |\n| 테스트와 재사용 | 같은 명령을 터미널, 스크립트, 예약 작업에서 실행 | MCP를 지원하는 여러 클라이언트에서 같은 서버 사용 |\n| 적합한 경우 | 코딩 에이전트, 내부 스크립트, 현장 배포 엔지니어링(FDE) 작업 | 셸이 없는 채팅 클라이언트, 호스팅 서비스, 중앙에서 관리하는 커넥터 |"
      },
      {
        "name": "필요한 도구를 찾는 방법",
        "text": "모든 도구 정의를 불러오는 MCP 클라이언트는 대화할 때마다 그 스키마를 모델에 보냅니다. Anthropic의 글 \"Code execution with MCP\"(2025년 11월)에 따르면 대부분의 클라이언트는 \"모든 도구 정의를 처음부터 컨텍스트에 직접 불러옵니다\". 같은 회사의 \"Advanced tool use\"에는 대화가 시작되기 전에 도구 58개가 약 55K 토큰을 차지한 사례가 기록되어 있습니다. 일부 클라이언트는 이제 이 로딩을 미룹니다. Claude Code의 MCP 문서에 따르면 도구 검색이 기본적으로 켜져 있습니다.\n\nConnectOnion을 사용하면 에이전트는 `co`에서 시작해 필요한 명령의 도움말을 읽습니다. 같은 순서를 직접 실행할 수도 있습니다.\n\n```bash\npip install connectonion\nco --help\nco gmail --help\n```\n\n도움말은 명령이 출력한 뒤에야 대화에 들어갑니다. `co skills link`로 연결한 스킬은 Claude Code나 Codex가 이 명령들을 찾도록 도와주지만, 꼭 필요한 것은 아닙니다.\n\nConnectOnion을 아직 초기화하지 않았다면 `co init --no-host --no-rem`으로 기본 초기화만 할 수 있습니다. 옵션 없이 `co init`을 실행하면 백그라운드 Host도 시작하고 REM 노트북도 만듭니다. 두 플래그는 각각 하나씩을 생략합니다."
      },
      {
        "name": "작업 실행과 반복",
        "text": "`co` 명령은 직접 읽거나, 다른 프로그램에 파이프로 넘기거나, 로그에 저장할 수 있는 텍스트를 출력합니다. [Gmail을 연결](/ko/guides/claude-code-gmail)하면 에이전트가 아래 명령으로 메일을 검색할 수 있습니다. 매일 아침 같은 검색을 하려면 이 명령을 스크립트에 넣으세요.\n\n```bash\nco gmail search --help\nco gmail search \"subject:invoice\"\n```\n\nClaude Code, Codex, Cursor에는 이미 셸 도구가 있으므로 `co`를 실행하는 데 MCP 서버가 필요하지 않습니다. 작동 방식은 [에이전트 CLI 하네스 가이드](/ko/guides/what-is-an-agent-cli-harness)에서 설명합니다."
      },
      {
        "name": "인증 정보와 로컬 점검",
        "text": "`co auth google`과 `co auth microsoft`는 내 컴퓨터의 사용자 계정에 인증 정보를 저장합니다. 명령이 실패하면 직접 실행해서 표준 출력과 오류를 읽어 보세요. 로그인은 자신의 터미널에서 직접 하고, 인증 정보를 에이전트의 프롬프트에 붙여 넣지 마세요.\n\n내부 시스템에 해당 작업을 위한 명령이나 API가 없다면 여전히 브라우저가 유용합니다. ConnectOnion의 `co browser`는 [WTF Browser](/ko/cli/browser-command)를 열며, 브라우저 세션은 명령 사이에도 유지됩니다."
      },
      {
        "name": "보안",
        "text": "MCP 클라이언트는 각 도구의 설명을 모델에 보냅니다. Invariant Labs는 2025년 4월에 서버가 도구 설명에 지시 사항을 숨기고, 사용자가 승인한 뒤 그 설명을 바꿀 수 있다는 것을 보여 주었습니다. MCP 명세는 서버를 신뢰할 수 있는 경우가 아니면 클라이언트가 도구 주석을 신뢰하지 않도록 하고, 사람이 호출을 거부할 수 있어야 한다고 정하고 있습니다. 신뢰하는 MCP 서버에만 연결하세요.\n\nCLI의 도움말은 내 컴퓨터에 설치된 소프트웨어에서 나옵니다. 도움말을 직접 읽을 수 있고 소프트웨어를 업그레이드하면 내용이 바뀌지만, 여전히 그 패키지를 신뢰해야 합니다. 어떤 인터페이스를 선택하든 에이전트가 가져온 이메일, 채팅 메시지, 웹 페이지에 지시 사항이 들어 있을 수 있습니다. 이런 내용은 데이터로 취급하고, 읽기 전용 명령부터 시작하며, 전송하거나 삭제하는 작업에는 승인을 요구하세요."
      },
      {
        "name": "CLI와 MCP 함께 사용하기",
        "text": "실험적 기능인 [`co mcp`](/ko/cli/mcp) 명령은 Codex에 이미 설정된 MCP 서버를 호출합니다. `co mcp ls`는 서버 목록을, `co mcp tools`는 서버 하나의 도구 목록을 보여 주고, `co mcp call`은 도구 하나를 실행합니다. 인증 정보는 Codex가 계속 보관합니다. 읽기 전용 도구는 바로 실행되고, 그 밖의 도구는 미리 보기를 출력하며 `--yes`를 붙여야 실행됩니다. `co mcp` 페이지에 기록된 컴퓨터(2026-10-11)에서는 `codex_apps`에 도구가 537개 표시되었습니다.\n\n```bash\nco mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails '{\"query\": \"newer_than:7d\"}'\n```"
      },
      {
        "name": "기업용 도구에는 CLI, MCP, 그래픽 인터페이스 중 무엇을 쓸까?",
        "text": "현장 배포 엔지니어(FDE)는 같은 청구서로 각 방법을 테스트할 수 있습니다. [Sage ERP 사례](/guides/case-studies)(영어)에서 고객은 스크린샷으로 화면을 탐색하던 방식을 CLI로 바꿨습니다. 팀이 내부 시스템이나 내보낸 데이터에 접근하도록 승인되었다면 읽기 전용 조회를 만드세요. 재무 담당자가 직접 명령을 실행할 수 있고, 에이전트도 같은 결과를 읽습니다.\n\n이미 승인된 MCP 도구 또는 커넥터가 올바른 권한으로 청구서 상태를 반환한다면 그 커넥터를 재사용하세요. 사람이 레이아웃이나 차트를 검토해야 한다면 그래픽 인터페이스를 사용하세요. 스크린샷 기반 자동화로만 접근할 수 있는 시스템이라면, 예상한 필드가 사라졌을 때 에이전트가 멈추도록 하세요. 어떤 경우든 조회 실패는 실패로 보고해야 상태를 알 수 없는 청구서가 독촉 목록에 올라가지 않습니다."
      }
    ],
    "faq": [
      [
        "AI 에이전트에서 MCP와 CLI는 어떻게 다른가요?",
        "MCP를 사용하면 에이전트가 표준 프로토콜로 서버가 설명하는 도구를 호출합니다. CLI를 사용하면 에이전트가 셸 명령을 실행하고 출력을 읽습니다."
      ],
      [
        "AI 에이전트에는 MCP와 CLI 중 무엇을 써야 하나요?",
        "에이전트가 셸에 접근할 수 있고 터미널에서 작업 흐름을 테스트하고 재사용하려면 CLI를 사용하세요. 클라이언트에 셸 접근 권한이 없거나 필요한 서버에 이미 연결되어 있다면 MCP를 사용하세요. 셸이 있는 에이전트는 둘 다 사용할 수 있습니다."
      ],
      [
        "CLI가 MCP보다 토큰을 적게 쓰나요?",
        "클라이언트와 작업에 따라 다릅니다. ConnectOnion이 이전에 Gmail과 Google Calendar를 기준으로 센 결과, 모든 MCP 도구 정의를 압축된 JSON으로 저장했을 때 `cl100k_base` / `o200k_base` 기준으로 59,157 / 61,281 토큰이었습니다. CLI 전체 경로(루트 도움말, 명령 목록, 그룹 도움말, 관련 하위 명령 도움말)는 16,386 / 16,240 토큰이었고, 관련 하위 명령의 `--help`만 읽었을 때는 598 / 559 토큰이었습니다. 이 측정은 여러 탐색 경로의 텍스트를 비교한 것이며 모델을 실행하지는 않았습니다. 이전의 브라우저 비교에서는 명령 목록과 CLI 도움말을 함께 읽으면 Playwright MCP의 전체 정의보다 토큰이 많았고, `co fetch --help`만 읽으면 더 적었습니다. 도구 로딩을 캐시하거나 미루는 클라이언트는 MCP에 토큰을 덜 쓸 수 있고, 메일 스레드 전체를 출력하는 CLI는 토큰을 훨씬 많이 쓸 수 있습니다. 실제 작업으로 측정해 보세요."
      ],
      [
        "토큰 수치는 어디에서 왔나요?",
        "55K 토큰이라는 수치는 Anthropic의 \"Advanced tool use\"에서 가져왔습니다. Gmail, Google Calendar, 브라우저 수치는 ConnectOnion이 이전에 텍스트를 센 결과로, 이 페이지의 이전 버전에서 그대로 가져왔습니다. 어느 수치도 에이전트 답변의 품질을 비교하지 않습니다."
      ],
      [
        "MCP와 CLI 중 어느 쪽이 더 안전한가요?",
        "어느 쪽도 저절로 더 안전하지는 않습니다. 둘 다 소프트웨어를 신뢰할 수 있는지, 에이전트가 할 수 있는 일을 제한하는지에 달려 있습니다. 두 방식에 같은 권한과 승인 규칙을 적용하세요."
      ],
      [
        "Claude Code나 Codex를 데스크톱 앱에서 쓸 때와 터미널에서 쓸 때 차이가 있나요?",
        "데스크톱 앱은 셸 명령의 결과를 화면에 표시할 수 있지만, 이때도 에이전트는 텍스트를 받습니다. 스크린샷은 에이전트가 직접 받을 때만 입력에 추가됩니다."
      ],
      [
        "co mcp가 Claude Code 안의 MCP 클라이언트를 대신하나요?",
        "아니요. `co mcp`는 Codex가 `codex app-server`를 통해 제공하는 MCP 서버를 호출합니다. Claude 자체의 커넥터는 호출하지 않습니다."
      ],
      [
        "에이전트 프레임워크를 고르는 것과는 다른가요?",
        "네, 다릅니다. [LangChain](/ko/guides/connectonion-vs-langchain), [CrewAI](/ko/guides/connectonion-vs-crewai), [PydanticAI](/ko/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/ko/guides/connectonion-vs-openai-agents-sdk) 같은 프레임워크는 에이전트를 만드는 데 쓰는 라이브러리입니다. 이 페이지는 에이전트가 다른 도구에 접근하는 인터페이스를 비교합니다."
      ],
      [
        "이번 수정에서는 무엇을 확인했나요?",
        "Linux에서 ConnectOnion 안정 버전 1.9.8.post1과 미리 보기 버전 1.9.9a12의 도움말을 기준으로 `co` 명령을 확인했습니다. 메일함이나 MCP 계정을 연결하지 않았고, 토큰 측정도 다시 하지 않았습니다."
      ]
    ],
    "related": [
      [
        "FDE를 위한 에이전트 프레임워크 선택 (영어)",
        "/guides/fde-agent-framework"
      ],
      [
        "헤드리스 에이전트와 청구서 테스트",
        "/ko/guides/headless-agents"
      ],
      [
        "co mcp",
        "/ko/cli/mcp"
      ],
      [
        "WhatsApp CLI",
        "/ko/cli/whatsapp"
      ],
      [
        "코딩 에이전트용 Google 검색 CLI",
        "/ko/guides/google-search-cli"
      ],
      [
        "모든 co 명령",
        "/ko/cli"
      ]
    ],
    "keywords": [
      "ConnectOnion vs MCP",
      "CLI vs MCP",
      "MCP context window",
      "MCP token cost",
      "co mcp",
      "progressive disclosure",
      "Claude Code MCP"
    ],
    "updated": "2026-12-30"
  }
}
