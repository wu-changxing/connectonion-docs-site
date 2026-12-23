import type { Guide } from './guides'

const UPDATED = '2026-12-23'

export const CLI_VS_MCP_I18N: Record<'zh' | 'ja' | 'ko', Guide> = {
  zh: {
    slug: 'cli-vs-mcp',
    title: 'ConnectOnion 与 MCP',
    seoTitle: 'CLI vs MCP：智能体如何发现工具 | ConnectOnion',
    description:
      '比较 AI 智能体使用 shell 命令和 MCP 工具的差别。看工具发现如何影响上下文窗口，以及何时从 CLI 调用已有的 MCP server。',
    answer:
      '如果智能体能跑 shell 命令，并且你希望同一套流程可以在终端里重复，就选 CLI。如果客户端必须通过共享协议从 server 发现工具，就选 MCP。两者可以用 `co mcp` 组合。上下文成本取决于客户端在任务开始前加载了哪些工具定义，以及哪些是按需获取的。',
    steps: [
      {
        name: '上下文：预先加载 schema，还是需要时再看 --help',
        text: '如果 MCP 客户端加载每一个工具定义，那么每一轮都要为这些 schema 付出代价，无论智能体用不用它们。Anthropic 的 [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)（2025 年 11 月）写道，多数客户端会 "load all tool definitions upfront directly into context"；[Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) 记录了 58 个工具在对话开始前约占 55K token。ConnectOnion 的发现方式是 shell。智能体先运行 `co`，再运行 `co gmail --help`，然后只运行它需要的那一条子命令。帮助文本在进程打印之前不会进入 prompt。Skill 是可选的：只有安装进该智能体自己的目录之后才有帮助。客户端也在改进：Claude Code 的 [MCP 文档](https://code.claude.com/docs/en/mcp)写明工具搜索现在默认开启，所以算 token 之前，先看看你自己的客户端是怎么加载的。',
        code: 'co\nco gmail --help\nco gmail\n# Connect Gmail first:\n# Next: co auth google',
      },
      {
        name: '用 shell 组合，而不是一份工具清单',
        text: '`co` 命令打印文本。[harness 指南](/guides/what-is-an-agent-cli-harness)把这种输出描述为可以阅读、管道传递和记录的内容，并且你可以运行智能体刚跑过的同一条命令。Claude Code、Codex 和 Cursor 已经有 shell 工具，所以它们不需要一条 MCP server 配置就能访问 Gmail 或浏览器。`co skills link` 只是给 Claude Code 和 Codex 加一个快捷方式，并不是必需的。脚本也可以管道同一份输出：`co gmail inbox --unread` 就是一条普通命令。',
        code: 'pip install connectonion\nco init\nco skills link',
      },
      {
        name: '认证、会话，以及你在本地能看到什么',
        text: '`co auth google` 和 `co auth microsoft` 把凭证保存在你的电脑上。[Gmail 指南](/zh/guides/claude-code-gmail)写明，这次授权不需要创建云项目，token 留在 CLI 选定的 env 文件里。`co browser` 在命令之间保持同一个真实 Chrome 配置，所以你手动完成的登录（包括 2FA）对下一条命令仍然有效。出问题时，你自己运行这条命令，阅读 stdout 和 stderr。`co audit` 按智能体的方式给程序的 `--help` 打分。Python 智能体还会写入 `.co/logs/`。本站记录为预览的写操作，包括非只读的 [`co mcp`](/cli/mcp) 调用和 `co youtube` 上传，会先打印将要执行的动作，并等待 `--yes`（YouTube 则等待该预览的 digest）。',
      },
      {
        name: '安全：智能体读到的文字是谁写的',
        text: 'MCP 客户端会把每个工具的描述交给模型。Invariant Labs 在 [2025 年 4 月](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks)演示过：服务器可以在描述里藏指令，用户看不到，模型却看得到；你批准之后，描述还可能被改掉。[MCP 规范](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)要求客户端把工具注解当作不可信内容，除非服务器本身可信，并建议始终有人可以拒绝调用。所以只连你信得过的服务器。\n\n命令行也有类似的问题，只是范围小一些。帮助文字来自你电脑上的软件包，你可以自己看，也只有升级时才会变，但你仍然要信任这个软件包。两种方式都挡不住工具取回来的内容：邮件和网页里同样可能藏着指令。能用只读命令就用只读命令，凡是发送和删除都要自己看一眼。',
      },
      {
        name: 'ConnectOnion 可以调用 MCP，MCP 也可以调用 co',
        text: '[`co mcp`](/cli/mcp) 是另一方向的桥。它是实验性的，使用 Codex 的 app-server。`co mcp ls` 列出 Codex 已有的 server，`co mcp tools` 列出某个 server 的工具，`co mcp call` 运行其中一个工具。凭证由 Codex 持有。co 不会再登录一次，也不会为这次调用消耗一轮模型。只读工具会运行并打印 JSON。其他调用会先打印动作，只有加上 `--yes` 才执行。该页面记录的机器上（2026-10-11），`codex_apps` 列出了 537 个工具。已经有 shell 工具的 MCP 客户端可以在其 server 旁边运行 `co`。两者并不互斥。',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: '何时用哪一种',
        text: '按你已经拥有的东西选对应的行。这不是质量排名。\n\n| 你已经有 | 使用 |\n| --- | --- |\n| Claude Code、Codex、Cursor 或脚本，并且希望访问 Gmail、浏览器或聊天，而不加载全部 schema | `co` |\n| 工具列表来自 MCP 的客户端，并且你要的 server 已经接在那里 | 在该客户端里用 MCP |\n| Codex 里已经启用的 connector，并且你想从终端调用一个工具、不消耗模型轮次 | `co mcp` |\n| 既有 shell 也有 MCP server | 从 shell 运行 `co`，把 MCP server 留给讲 MCP 的客户端 |\n\n其他框架页面（[LangChain](/guides/connectonion-vs-langchain)、[CrewAI](/guides/connectonion-vs-crewai)、[PydanticAI](/guides/connectonion-vs-pydantic-ai)、[OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)）比较的是嵌入 Python 程序的库。它们不能替代本页。',
      },
      {
        name: 'CLI和GUI的区别：查发票邮件，用命令行还是桌面端？',
        text: '月底报销，同事在飞书群里问发票到齐了没有。如果发票发到了 Gmail，可以先让智能体按[邮件主题](https://support.google.com/mail/answer/7190?hl=zh-Hans)找出候选邮件。打开附件核对抬头和金额，还是用图形界面（GUI）看得清楚。\n\n查邮件这一步适合用命令行（CLI）。[授权 Gmail](/zh/guides/claude-code-gmail) 后，智能体看一眼 `--help` 就知道怎么查。把下面的查询写进脚本，下个月还能用。搜索结果只列出匹配的邮件，主题里没写“发票”的可能会漏掉。\n\n如果让智能体[看截图操作电脑](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)，找搜索框、看结果可能要反复截图，每张图都会消耗输入 token。用命令先筛选，只把简短的结果交给模型，通常更省 token。',
        code: 'co gmail search --help\nco gmail search "subject:发票"',
      },
    ],
    faq: [
      [
        'CLI和GUI在AI应用中哪个更常用？',
        '两者可以同时用。比如你在桌面端核对发票，智能体在后台跑命令查邮件。选工具时，先看这一步需要人看版式，还是需要程序反复查数据。',
      ],
      [
        '我应该卸载 MCP 吗？',
        '不需要。当面前的客户端加载 MCP server，并且那就是该产品暴露工具的方式时，继续用 MCP。当智能体有 shell、并且你不想让每个 schema 都进入 prompt 时，用 `co`。`co mcp` 的存在，是为了让 ConnectOnion 命令调用 Codex 已经登录的 MCP server。',
      ],
      [
        '这些 token 数字从哪里来？',
        '55K token 以及 150,000 到 2,000 的数字是 Anthropic 对 MCP 客户端的测量，上文有链接，不是 ConnectOnion 的基准测试。裸 `co` “大约 5 KB”、一次 `--help` “大约一千 token” 是本站对 ConnectOnion CLI 的描述。本页不发布回答质量的对照结果。',
      ],
      [
        'co mcp 会取代 Claude Code 里的 MCP 客户端吗？',
        '不会。co mcp 页面写明，Claude 自己的 connector 要通过一轮 Claude 对话才能访问，`co mcp` 不会调用它们。它调用的是 Codex 通过 `codex app-server` 暴露的 MCP server。',
      ],
      [
        '我可以对 co 命令做管道吗？',
        '可以。输出是 stdout 上的文本，与智能体看到的相同。只读的 `co mcp call` 会原样打印工具的 JSON，管道读到的就是这份内容。',
      ],
      [
        '哪一页是规范页面？',
        '[简体中文版](/zh/guides/cli-vs-mcp)和[英文版](/guides/cli-vs-mcp)各有自己的规范网址。路径 /guides/connectonion-vs-mcp 和 /vs/mcp 会跳转到英文规范页。',
      ],
    ],
    related: [
      ['co mcp', '/cli/mcp'],
      ['什么是 agent CLI harness？', '/guides/what-is-an-agent-cli-harness'],
      ['全部 co 命令', '/cli'],
      ['ConnectOnion 与 LangChain', '/guides/connectonion-vs-langchain'],
      ['English: CLI vs MCP', '/guides/cli-vs-mcp'],
    ],
    keywords: ['ConnectOnion vs MCP', 'CLI vs MCP', 'MCP 上下文窗口', 'MCP token', 'co mcp', 'Claude Code MCP'],
    updated: UPDATED,
    checked:
      'ConnectOnion 的说法对照本站 1.9.8 文档核对。另一方根据其公开文档描述，并在本页给出链接。本页不比较准确率、延迟或成本。',
  },
  ja: {
    slug: 'cli-vs-mcp',
    title: 'ConnectOnion と MCP',
    seoTitle: 'CLI vs MCP：エージェントのツール発見 | ConnectOnion',
    description:
      'AI エージェントがシェルコマンドと MCP ツールを使う違いを比較します。発見方法がコンテキストウィンドウに与える影響と、CLI から既存の MCP サーバーを呼ぶ場面を示します。',
    answer:
      'エージェントがシェルコマンドを実行でき、同じ手順を端末で繰り返したいなら CLI を選びます。クライアントが共有プロトコルでサーバーからツールを発見する必要があるなら MCP を選びます。`co mcp` で組み合わせることもできます。コンテキストコストは、クライアントがタスク前に読み込むツール定義と、必要になってから取得する定義のどちらが多いかで決まります。',
    steps: [
      {
        name: 'コンテキスト：スキーマを先に載せるか、必要なとき --help を見るか',
        text: 'すべてのツール定義を読み込む MCP クライアントは、エージェントが使うかどうかに関係なく、毎ターンそのスキーマのコストを払います。Anthropic の [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)（2025年11月）は、多くのクライアントが "load all tool definitions upfront directly into context" すると書いており、[Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) は会話開始前に 58 ツールで約 55K トークンだったと記録しています。ConnectOnion の発見方法はシェルです。エージェントは `co`、次に `co gmail --help`、そして必要なサブコマンドだけを実行します。ヘルプ文は、そのプロセスが出力するまでプロンプトに入りません。Skill は任意です。そのエージェント自身のフォルダに入れたあとでだけ役立ちます。クライアント側も変わりつつあります。Claude Code の [MCP ドキュメント](https://code.claude.com/docs/en/mcp)では、ツール検索が既定で有効とされています。トークン数を見積もる前に、使っているクライアントで確かめてください。',
        code: 'co\nco gmail --help\nco gmail\n# Connect Gmail first:\n# Next: co auth google',
      },
      {
        name: 'ツール一覧ではなく、シェルで組み合わせる',
        text: '`co` コマンドはテキストを出力します。[harness ガイド](/guides/what-is-an-agent-cli-harness)は、その出力を読み、パイプし、記録でき、エージェントが実行したのと同じコマンドを自分でも実行できるものだと説明しています。Claude Code、Codex、Cursor にはすでにシェルツールがあるので、Gmail やブラウザに届くために MCP サーバー項目は不要です。`co skills link` は Claude Code と Codex 向けの近道を足すだけで、必須ではありません。スクリプトも同じ出力をパイプできます。`co gmail inbox --unread` は普通のコマンドです。',
        code: 'pip install connectonion\nco init\nco skills link',
      },
      {
        name: '認証、セッション、手元で見えるもの',
        text: '`co auth google` と `co auth microsoft` は資格情報を自分のコンピュータに保存します。[Gmail ガイド](/guides/claude-code-gmail)は、その同意のためにクラウドプロジェクトを作らないこと、トークンは CLI が選んだ env ファイルに残ることを書いています。`co browser` はコマンドのあいだ同じ実 Chrome プロファイルを保つので、手で終えたログイン（2FA を含む）は次のコマンドでも残ります。おかしいときは自分でコマンドを実行し、stdout と stderr を読みます。`co audit` はプログラムの `--help` をエージェントと同じ見方で採点します。Python エージェントは `.co/logs/` にも書きます。このサイトがプレビューとして説明している書き込み、たとえば読み取り専用ではない [`co mcp`](/cli/mcp) 呼び出しや `co youtube` のアップロードは、実行内容を表示し、`--yes`（YouTube ではそのプレビューの digest）を待ちます。',
      },
      {
        name: 'セキュリティ：エージェントが読む文章を書いたのは誰か',
        text: 'MCP クライアントは、各ツールの説明文をモデルに渡します。Invariant Labs は [2025 年 4 月](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks)に、サーバーが説明文に指示を隠せること、それがユーザーには見えずモデルには見えること、承認後に説明文を変えられることを示しました。[MCP 仕様](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)は、信頼できるサーバーでない限りツールの注釈を信頼しないようクライアントに求め、人が呼び出しを拒否できるようにすべきだとしています。接続するのは信頼できるサーバーだけにしてください。\n\nCLI にも、範囲は小さいものの同じ問題があります。ヘルプの文章は手元のパッケージに入っているので自分で読めますし、変わるのは更新したときだけです。それでも、そのパッケージを信頼する必要はあります。また、どちらを選んでも、ツールが取得した内容からは守られません。メールや Web ページにも指示が書かれていることがあります。できるだけ読み取り専用のコマンドを使わせ、送信や削除は自分で確認してください。',
      },
      {
        name: 'ConnectOnion は MCP を呼べ、MCP は co を呼べる',
        text: '[`co mcp`](/cli/mcp) は逆方向の橋です。実験的で、Codex の app-server を使います。`co mcp ls` は Codex がすでに持っているサーバーを列挙し、`co mcp tools` は 1 サーバーのツールを列挙し、`co mcp call` は 1 つのツールを実行します。資格情報は Codex が持ちます。co は再ログインせず、その呼び出しでモデルのターンも使いません。読み取り専用ツールは実行して JSON を出します。それ以外は動作を表示し、`--yes` があるときだけ実行します。そのページに記録されたマシン（2026-10-11）では、`codex_apps` が 537 ツールを列挙しました。シェルツールをすでに持つ MCP クライアントは、サーバーの横で `co` を実行できます。二者択一ではありません。',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: 'どちらを使うか',
        text: 'すでに持っているものに合う行を使います。品質の順位ではありません。\n\n| 持っているもの | 使うもの |\n| --- | --- |\n| Claude Code、Codex、Cursor、またはスクリプトがあり、スキーマを全部載せずに Gmail、ブラウザ、チャットを使いたい | `co` |\n| ツール一覧が MCP のクライアントで、欲しいサーバーがすでにそこにつながっている | そのクライアント内の MCP |\n| Codex で有効な connector があり、端末からモデルターンなしで 1 ツールを呼びたい | `co mcp` |\n| シェルと MCP サーバーの両方がある | シェルから `co` を実行し、MCP を話すクライアントには MCP サーバーを残す |\n\nほかのフレームワークページ（[LangChain](/guides/connectonion-vs-langchain)、[CrewAI](/guides/connectonion-vs-crewai)、[PydanticAI](/guides/connectonion-vs-pydantic-ai)、[OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)）は Python プログラムに埋め込むライブラリの比較です。このページの代わりにはなりません。',
      },
      {
        name: 'CLIとGUIの違いは？ 月末の請求書チェックで使い分ける',
        text: '月末に経理へ回す請求書の宛名や印影を確かめるなら、PDF を画面に表示して目で確認するのが便利です。こうした作業には、マウスで拡大やページ送りができる GUI が向いています。\n\n一方、毎月 Gmail で請求書を探す手順は、コマンドライン（CLI）でスクリプトに残せます。Gmail の認証を済ませたら、エージェントは `--help` で書き方を確認し、[件名](https://support.google.com/mail/answer/7190?hl=ja)に「請求書」を含むメールだけを検索できます。取引先が「ご請求のお知らせ」という件名で送ってくる場合は、検索語を変えてください。\n\n[画像を見ながら操作する方式](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)では、検索欄を探すときも、検索後の画面を確認するときも、画像の処理に入力トークンを使います。CLI で結果を短い一覧に絞れば、その分のトークンを節約できます。',
        code: 'co gmail search --help\nco gmail search "subject:請求書"',
      },
    ],
    faq: [
      [
        'デスクトップアプリを使うと、毎回スクリーンショットがモデルに送られますか？',
        'アプリ上でコマンドの実行結果を読むだけなら、画面を送る必要はありません。たとえば、請求書を自分で開いて確認するなら、エージェントにはメールの検索までを任せれば十分です。',
      ],
      [
        'MCP をアンインストールすべきですか？',
        'いいえ。目の前のクライアントが MCP サーバーを読み込み、それがその製品のツール公開方法なら MCP を使います。エージェントにシェルがあり、すべてのスキーマをプロンプトに入れたくないなら `co` を使います。`co mcp` は、ConnectOnion コマンドが Codex のログイン済み MCP サーバーを呼べるようにあります。',
      ],
      [
        'トークン数の出典は？',
        '55K トークンと 150,000 から 2,000 への数字は、上でリンクした Anthropic による MCP クライアントの測定であり、ConnectOnion のベンチマークではありません。素の `co` が「約 5 KB」、1 回の `--help` が「約一千トークン」というのは、このサイトによる ConnectOnion CLI の説明です。このページは回答品質の対決結果を出しません。',
      ],
      [
        'co mcp は Claude Code 内の MCP クライアントを置き換えますか？',
        'いいえ。co mcp のページは、Claude 自身の connector は Claude のターン経由で届き、`co mcp` はそれらを呼ばないと書いています。呼ぶのは Codex が `codex app-server` で公開する MCP サーバーです。',
      ],
      [
        'co コマンドをパイプできますか？',
        'はい。出力は stdout のテキストで、エージェントが見るものと同じです。読み取り専用の `co mcp call` はツールの JSON をそのまま出すので、パイプが読むのもその内容です。',
      ],
      [
        '正規ページはどれですか？',
        '英語の正規ページは https://docs.connectonion.com/guides/cli-vs-mcp です。このページはその日本語訳で、https://docs.connectonion.com/ja/guides/cli-vs-mcp です。/guides/connectonion-vs-mcp と /vs/mcp は英語の正規ページへ転送されます。',
      ],
    ],
    related: [
      ['DeepSeek Harness の使い方と GitHub 連携', '/ja/guides/deepseek-harness-integrations'],
      ['co mcp', '/cli/mcp'],
      ['agent CLI harness とは？', '/guides/what-is-an-agent-cli-harness'],
      ['すべての co コマンド', '/cli'],
      ['ConnectOnion と LangChain', '/guides/connectonion-vs-langchain'],
      ['English: CLI vs MCP', '/guides/cli-vs-mcp'],
    ],
    keywords: ['ConnectOnion vs MCP', 'CLI vs MCP', 'MCP コンテキスト', 'co mcp', 'Claude Code MCP'],
    updated: UPDATED,
    checked:
      'ConnectOnion の記述はこのサイトの 1.9.8 ドキュメントと照合しています。相手側は公開ドキュメントに基づき、このページからリンクしています。正確さ、遅延、コストは比較していません。',
  },
  ko: {
    slug: 'cli-vs-mcp',
    title: 'ConnectOnion와 MCP',
    seoTitle: 'CLI vs MCP: 에이전트 도구 탐색 | ConnectOnion',
    description:
      'AI 에이전트가 셸 명령과 MCP 도구를 쓰는 차이를 비교합니다. 도구 탐색이 컨텍스트 창에 미치는 영향과, CLI에서 기존 MCP 서버를 호출할 때를 설명합니다.',
    answer:
      '에이전트가 셸 명령을 실행할 수 있고 같은 절차를 터미널에서 반복하고 싶다면 CLI를 고르세요. 클라이언트가 공유 프로토콜로 서버에서 도구를 찾아야 한다면 MCP를 고르세요. `co mcp`로 둘을 함께 쓸 수도 있습니다. 컨텍스트 비용은 클라이언트가 작업 전에 불러오는 도구 정의와, 필요할 때 가져오는 정의에 따라 달라집니다.',
    steps: [
      {
        name: '컨텍스트: 스키마를 미리 올릴지, 필요할 때 --help를 볼지',
        text: '모든 도구 정의를 불러오는 MCP 클라이언트는 에이전트가 쓰든 안 쓰든 매 턴 그 스키마 비용을 냅니다. Anthropic의 [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)(2025년 11월)는 대부분의 클라이언트가 "load all tool definitions upfront directly into context" 한다고 적었고, [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use)는 대화가 시작되기 전에 도구 58개가 약 55K 토큰을 썼다고 기록합니다. ConnectOnion의 탐색 방식은 셸입니다. 에이전트는 `co`를 실행한 뒤 `co gmail --help`를 실행하고, 필요한 하위 명령 하나만 실행합니다. 도움말은 그 프로세스가 출력하기 전에는 프롬프트에 들어가지 않습니다. Skill은 선택 사항입니다. 해당 에이전트 폴더에 설치한 뒤에만 도움이 됩니다. 클라이언트도 바뀌고 있습니다. Claude Code의 [MCP 문서](https://code.claude.com/docs/en/mcp)는 도구 검색이 기본으로 켜져 있다고 설명합니다. 토큰을 계산하기 전에 사용 중인 클라이언트에서 직접 확인하세요.',
        code: 'co\nco gmail --help\nco gmail\n# Connect Gmail first:\n# Next: co auth google',
      },
      {
        name: '도구 목록이 아니라 셸로 조합하기',
        text: '`co` 명령은 텍스트를 출력합니다. [harness 가이드](/guides/what-is-an-agent-cli-harness)는 그 출력을 읽고, 파이프하고, 기록할 수 있으며, 에이전트가 실행한 것과 같은 명령을 직접 실행할 수 있다고 설명합니다. Claude Code, Codex, Cursor에는 이미 셸 도구가 있으므로 Gmail이나 브라우저에 닿기 위해 MCP 서버 항목이 필요하지 않습니다. `co skills link`는 Claude Code와 Codex에 바로가기를 더할 뿐이며 필수는 아닙니다. 스크립트도 같은 출력을 파이프할 수 있습니다. `co gmail inbox --unread`는 평범한 명령입니다.',
        code: 'pip install connectonion\nco init\nco skills link',
      },
      {
        name: '인증, 세션, 로컬에서 보이는 것',
        text: '`co auth google`와 `co auth microsoft`는 자격 증명을 사용자 컴퓨터에 저장합니다. [Gmail 가이드](/guides/claude-code-gmail)는 그 동의에 클라우드 프로젝트를 만들 필요가 없고, 토큰은 CLI가 고른 env 파일에 남는다고 적습니다. `co browser`는 명령 사이에 실제 Chrome 프로필 하나를 유지하므로, 손으로 끝낸 로그인(2FA 포함)이 다음 명령에도 남습니다. 이상하면 직접 명령을 실행하고 stdout과 stderr를 읽습니다. `co audit`는 프로그램의 `--help`를 에이전트와 같은 방식으로 채점합니다. Python 에이전트는 `.co/logs/`에도 기록합니다. 이 사이트가 프리뷰로 설명하는 쓰기 작업, 예를 들어 읽기 전용이 아닌 [`co mcp`](/cli/mcp) 호출과 `co youtube` 업로드는 실행할 내용을 보여 주고 `--yes`(YouTube는 그 프리뷰의 digest)를 기다립니다.',
      },
      {
        name: '보안: 에이전트가 읽는 글은 누가 썼는가',
        text: 'MCP 클라이언트는 각 도구의 설명을 모델에 전달합니다. Invariant Labs는 [2025년 4월](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks)에 서버가 설명 안에 지시를 숨길 수 있고, 이 지시가 사용자에게는 보이지 않지만 모델에는 보이며, 승인한 뒤에도 설명을 바꿀 수 있음을 보여주었습니다. [MCP 명세](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)는 신뢰할 수 있는 서버가 아니라면 도구 주석을 신뢰하지 말라고 클라이언트에 요구하고, 사람이 호출을 거부할 수 있어야 한다고 말합니다. 신뢰하는 서버만 연결하세요.\n\nCLI에도 범위는 작지만 같은 문제가 있습니다. 도움말은 내 컴퓨터에 설치된 패키지에 들어 있어 직접 읽을 수 있고, 업그레이드할 때만 바뀝니다. 그래도 그 패키지는 신뢰해야 합니다. 어느 쪽을 골라도 도구가 가져온 내용까지 막아 주지는 않습니다. 이메일이나 웹 페이지에도 지시가 들어 있을 수 있습니다. 가능하면 읽기 전용 명령을 쓰게 하고, 보내기와 삭제는 직접 확인하세요.',
      },
      {
        name: 'ConnectOnion은 MCP를 호출할 수 있고, MCP도 co를 호출할 수 있습니다',
        text: '[`co mcp`](/cli/mcp)는 반대 방향의 다리입니다. 실험 기능이며 Codex의 app-server를 사용합니다. `co mcp ls`는 Codex가 이미 가진 서버를 나열하고, `co mcp tools`는 한 서버의 도구를 나열하며, `co mcp call`은 도구 하나를 실행합니다. 자격 증명은 Codex가 보관합니다. co는 다시 로그인하지 않고, 그 호출에 모델 턴도 쓰지 않습니다. 읽기 전용 도구는 실행되고 JSON을 출력합니다. 그 외에는 동작을 보여 주고 `--yes`가 있을 때만 실행합니다. 해당 페이지에 기록된 머신(2026-10-11)에서 `codex_apps`는 도구 537개를 나열했습니다. 셸 도구가 이미 있는 MCP 클라이언트는 서버 옆에서 `co`를 실행할 수 있습니다. 둘은 배타적이지 않습니다.',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: '언제 무엇을 쓸지',
        text: '이미 가진 것에 맞는 행을 고르세요. 품질 순위가 아닙니다.\n\n| 이미 가진 것 | 사용 |\n| --- | --- |\n| Claude Code, Codex, Cursor 또는 스크립트가 있고, 스키마를 전부 올리지 않고 Gmail, 브라우저, 채팅을 쓰고 싶다 | `co` |\n| 도구 목록이 MCP인 클라이언트이고, 원하는 서버가 이미 거기에 연결되어 있다 | 그 클라이언트 안의 MCP |\n| Codex에 이미 켜 둔 connector가 있고, 터미널에서 모델 턴 없이 도구 하나를 호출하고 싶다 | `co mcp` |\n| 셸과 MCP 서버가 둘 다 있다 | 셸에서 `co`를 실행하고, MCP를 말하는 클라이언트에는 MCP 서버를 남겨 둔다 |\n\n다른 프레임워크 페이지([LangChain](/guides/connectonion-vs-langchain), [CrewAI](/guides/connectonion-vs-crewai), [PydanticAI](/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk))는 Python 프로그램에 넣는 라이브러리를 비교합니다. 이 페이지를 대신하지 않습니다.',
      },
      {
        name: 'CLI와 GUI의 차이, 반품 요청을 찾을 때는 어느 쪽이 편할까요?',
        text: '쇼핑몰 운영자가 카카오톡으로 받은 반품 사진을 확대해 상품 상태를 확인할 때는 그래픽 사용자 인터페이스(GUI)가 편합니다. 그런데 매일 아침 Gmail로 들어온 반품 요청을 추리는 일까지 에이전트가 화면을 보며 따라 할 필요가 있을까요?\n\n[화면을 캡처해 조작하는 방식](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)은 검색창을 찾고 결과를 확인할 때마다 새 이미지를 모델에 보낼 수 있습니다. 이미지마다 입력 토큰이 듭니다. 명령줄 인터페이스(CLI)에서 먼저 검색하면 모델에 짧은 결과 목록만 넘겨 토큰을 아낄 수 있습니다.\n\nGmail 인증을 마치면 에이전트가 `--help`로 사용법을 확인한 뒤 [메일 제목](https://support.google.com/mail/answer/7190?hl=ko)에 ‘반품’이 들어간 메일을 찾을 수 있습니다. 검색 명령을 스크립트에 저장하면 다음 날에도 그대로 쓸 수 있습니다.',
        code: 'co gmail search --help\nco gmail search "subject:반품"',
      },
    ],
    faq: [
      [
        '카카오톡 연동도 필요한가요?',
        '아니요. 위 명령은 Gmail만 검색합니다. 카카오톡으로만 접수한 요청은 따로 확인하세요.',
      ],
      [
        'MCP를 제거해야 하나요?',
        '아닙니다. 앞의 클라이언트가 MCP 서버를 불러오고 그것이 그 제품의 도구 공개 방식이라면 MCP를 쓰세요. 에이전트에 셸이 있고 모든 스키마를 프롬프트에 넣고 싶지 않다면 `co`를 쓰세요. `co mcp`는 ConnectOnion 명령이 Codex가 이미 로그인한 MCP 서버를 호출하게 하려고 있습니다.',
      ],
      [
        '토큰 숫자는 어디에서 왔나요?',
        '55K 토큰과 150,000에서 2,000으로의 수치는 위에 링크한 Anthropic의 MCP 클라이언트 측정이며 ConnectOnion 벤치마크가 아닙니다. 맨 `co`가 "약 5 KB", `--help` 한 번이 "약 천 토큰"이라는 말은 이 사이트가 ConnectOnion CLI를 설명한 것입니다. 이 페이지는 답변 품질의 맞대결 결과를 내지 않습니다.',
      ],
      [
        'co mcp가 Claude Code 안의 MCP 클라이언트를 대체하나요?',
        '아닙니다. co mcp 페이지는 Claude 자체 connector는 Claude 턴을 통해 도달하며 `co mcp`는 그것들을 호출하지 않는다고 적습니다. 호출하는 대상은 Codex가 `codex app-server`로 노출하는 MCP 서버입니다.',
      ],
      [
        'co 명령을 파이프할 수 있나요?',
        '네. 출력은 stdout의 텍스트이며 에이전트가 보는 것과 같습니다. 읽기 전용 `co mcp call`은 도구의 JSON을 그대로 출력하므로 파이프가 읽는 내용도 그것입니다.',
      ],
      [
        '정규 페이지는 어디인가요?',
        '영어 정규 페이지는 https://docs.connectonion.com/guides/cli-vs-mcp 입니다. 이 페이지는 한국어 번역이며 https://docs.connectonion.com/ko/guides/cli-vs-mcp 입니다. /guides/connectonion-vs-mcp 와 /vs/mcp 는 영어 정규 페이지로 이동합니다.',
      ],
    ],
    related: [
      ['co mcp', '/cli/mcp'],
      ['agent CLI harness란?', '/guides/what-is-an-agent-cli-harness'],
      ['모든 co 명령', '/cli'],
      ['ConnectOnion와 LangChain', '/guides/connectonion-vs-langchain'],
      ['English: CLI vs MCP', '/guides/cli-vs-mcp'],
    ],
    keywords: ['ConnectOnion vs MCP', 'CLI vs MCP', 'MCP 컨텍스트', 'co mcp', 'Claude Code MCP'],
    updated: UPDATED,
    checked:
      'ConnectOnion 설명은 이 사이트의 1.9.8 문서와 대조했습니다. 상대 쪽은 공개 문서를 바탕으로 하며 이 페이지에서 링크합니다. 정확도, 지연, 비용은 비교하지 않습니다.',
  },
}
