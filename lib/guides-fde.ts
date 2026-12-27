import type { Guide } from './guides'

const invoice = 'python invoice_status.py --help\npython invoice_status.py INV-42\npython invoice_status.py INV-99'

export const fdeGuide: Guide = {
  slug: 'fde-agent-framework',
  title: 'Choosing an agent framework for forward deployed engineers',
  seoTitle: 'Agent Framework for Forward Deployed Engineers (FDE)',
  description: 'Choose an FDE AI agent framework for enterprise internal tools. Compare CLI and MCP for deploying AI agents on legacy ERP with a read-only Sage invoice lookup.',
  answer: 'When finance asks whether to chase an invoice, start with a command that returns its payment status. A forward deployed engineer (FDE) can test that command with finance before wiring it into an agent. If the customer already runs an agent, keep it. Use ConnectOnion for the apps it supports and give the agent a narrow tool for the customer’s own ERP command.',
  steps: [
    {
      name: 'Reproduce the Sage invoice lookup',
      text: 'In the [Sage ERP rewrite](https://github.com/wu-changxing/connectonion-docs-site/issues/388), browser automation used screenshots to decide where to click. Moving a field could break the lookup. The customer replaced those clicks with a CLI and owns the wrapper. ConnectOnion ships no Sage command.\n\nSave the [read-only sample from Headless agents](/guides/headless-agents) as `invoice_status.py` and run these commands in its directory. The sample uses local data. Expect usage instructions, then `part paid` for `INV-42`. The last command should fail with `Invoice unavailable`. An agent that calls that invoice unpaid fails the test.',
      code: invoice,
    },
    {
      name: 'Design the command finance will test',
      text: '- **Atomic.** Read the status of one invoice. Give reminders their own approval and command.\n- **Ultra token-efficient.** Load only the relevant help and return a short status. For this lookup the CLI is the skill. It needs no separate skill layer.\n- **`--help` is the prompt.** Include the required ID, an example and the meaning of an unavailable record.\n- **The CLI itself is executable code.** Run the same test cases in a terminal and in the deployment pipeline.',
    },
    {
      name: 'Choose how to reach the ERP',
      text: `| Approach | When to use it | What to check before handoff |
| --- | --- | --- |
| CLI-first | An approved export or read interface exists and the deadline is tight. | Who maintains the wrapper and checks data freshness? |
| MCP-heavy | The client supports MCP and an existing server exposes the lookup. | Which servers need access, and which tool definitions reach the model? |
| Browser screenshots | The screen is the only approved way in. | Can the agent stop safely when a field moves or a dialog appears? |
| Heavy orchestration | Work pauses for approval and must resume after a restart. | Who stores workflow state and prevents duplicate actions on retry? |`,
    },
    {
      name: 'Test under the deployment identity',
      text: 'If a legacy ERP lacks a clean API, ask finance for an approved export and agree how old it may be. Have the customer replace the sample lookup with a reader that rejects stale data. Pass the invoice ID as a separate argument to a fixed command through a ConnectOnion Python tool, as in the [agent example](/guides/headless-agents).\n\nRecord the caller, wrapper version, permitted invoice reference, source timestamp and exit status in the customer’s audit log. If the agent reports a missing invoice, rerun the command against the same export with the same permissions. If it succeeds, inspect how the agent handled the result. If it fails, check the export and access rules first.',
    },
  ],
  faq: [
    ['Who takes over the CLI after an FDE leaves?', 'Ask the customer’s operator to rerun the lookup with a stale export and show where the failure appears in the log. Record who refreshes the export and who maintains the wrapper. Keep the expected output with the command so a future release can repeat the check.'],
    ['What is the best AI agent framework for enterprise internal tools?', 'For an existing agent with permission to run commands, try the ConnectOnion CLI for supported apps. For a new Python agent, expose the customer’s lookup as a tool. A LangChain-style orchestration layer adds setup for a single read. Consider a stateful workflow such as LangGraph when approvals span sessions.'],
    ['What belongs in a forward deployed engineer AI stack?', 'Start with the customer’s approved data source, a scoped identity, a tested command and an agent that can report failures. Hand over the test cases and audit log location with the wrapper.'],
    ['How do I compare a CLI agent vs MCP for enterprise deployment?', 'Reuse a compatible MCP server that already offers the permitted operation. When a command exists locally, reading its help on demand can avoid loading a large tool catalog. Compare what your client actually loads, since clients can discover tools on demand too.'],
  ],
  related: [
    ['Forward deployed engineering', '/guides/forward-deployed-engineer'],
    ['Headless agents and the invoice sample', '/guides/headless-agents'],
    ['CLI vs MCP', '/guides/cli-vs-mcp'],
    ['What is an agent CLI harness?', '/guides/what-is-an-agent-cli-harness'],
    ['Hand off a session between Claude Code and Codex', '/guides/claude-code-codex-handoff'],
  ],
  keywords: ['agent framework for forward deployed engineers', 'FDE AI agent framework', 'forward deployed engineer AI stack', 'best AI agent framework for enterprise internal tools', 'deploying AI agents on legacy ERP', 'CLI agent vs MCP for enterprise deployment'],
  updated: '2026-12-25',
  checked: 'The invoice example runs locally with sample data.',
}

export const fdeGuideZh: Guide = {
  slug: fdeGuide.slug,
  title: '前线部署工程师（FDE）到客户现场怎么选 Agent 框架？',
  seoTitle: 'FDE 适合的 Agent 框架｜前线部署工程师的企业交付指南',
  description: '企业内部交付用什么 AI Agent 框架？从 Sage 发票查款入手，比较老旧 ERP 接入 AI Agent 方案，看看客户已有的 MCP 服务何时能直接用，何时值得写一条只读命令。',
  answer: '财务把一张发票交给驻场工程师，想知道这笔款还要不要催。交付时间紧，客户又有现成的智能体，只要现场允许执行命令，就可以先把查款写成一条只读命令，请财务拿几张已知收款情况的发票当场核对，等双方认准了账上哪个字段算数，再把命令交给智能体调用。',
  steps: [
    {
      name: '拿两张样票试查收款状态',
      text: '[Sage ERP 项目](https://github.com/wu-changxing/connectonion-docs-site/issues/388)原先靠浏览器截图找字段，页面一改版，脚本就可能点错地方。客户后来把查款改成了命令行操作，接入自家账套的程序由客户维护，ConnectOnion 安装包里没有 Sage 命令。准备验收时，请财务先挑出一张只收了部分款的发票，再给一个账套里查不到的票号，拿下面的样例试一遍两种情况。\n\n把[无界面智能体指南里的只读示例](/zh/guides/headless-agents)存成 `invoice_status.py`，在文件所在目录依次运行下面的命令。脚本只读本地样例，查看用法后，查 `INV-42` 应当得到 `part paid`，表示已收部分款项，查 `INV-99` 则应报错。验收时留意智能体有没有把查不到的发票当成未付款，错把这张票列进催款单就得返工。',
      code: invoice,
    },
    {
      name: '和财务约定命令的用法',
      text: '- 查款这一步要保持原子性，每次只查一张票，至于要不要发催款函，另走审批。\n- 想尽量省下上下文里的 token，按需读这条命令的用法，查完只回传收款状态即可，命令本身就能充当技能，省去单独维护技能文件的工夫。\n- 把 `--help` 当作给智能体的提示词，写清票号填在哪儿，附上能照着跑的例子，注明查不到记录时该怎么处理。\n- 命令行工具是一段可执行的代码，财务复核时用过的命令，工程师可以原样放进回归测试。',
    },
    {
      name: '按客户现有条件选接入方式',
      text: `| 接入方式 | 适用场合 | 交接前要核实的事 |
| --- | --- | --- |
| 命令行优先 | 客户准许读取导出表，交付期限紧 | 谁维护脚本，账表多久更新一次 |
| 接入多台 MCP 服务器 | 现有服务能查款，客户端支持调用 | 哪些服务需要授权，模型实际读了哪些工具说明 |
| 浏览器截图操作 | 客户只允许从页面查账 | 字段挪位或弹窗挡住金额时，程序能否停下来等人核对 |
| 用框架编排多步流程 | 催款要跨部门审批，隔天还得接着办 | 谁保存审批进度，出错重试时怎样避免重复发函 |`,
    },
    {
      name: '用上线账号排查账目差异',
      text: '老系统缺少可用的接口，若财务同意用导出表查账，就请经办人定下账表的有效期，由客户把示例里的查询函数换成读取报表的程序，过期便停止查询。照着[智能体示例](/zh/guides/headless-agents)给 ConnectOnion 智能体配一个 Python 工具，固定要运行的脚本，把票号作为单独的参数传进去。\n\n假如财务在账上看得到一笔回款，智能体却说查不到，你可以先从客户的审计日志里调出调用账号、脚本版本、允许留存的发票标识、报表导出时间和退出状态，找出当时那份报表，用上线账号重跑原命令，若仍然查不到，就请经办人核对这笔款入账时当天的报表是否已经导出，再查账号能读哪些账套，若命令返回了部分收款，则沿着工具返回的原文去查智能体在哪一步误读了结果。',
    },
  ],
  faq: [
    ['前线部署工程师离场后，谁来接手查款？', '前线部署工程师（FDE）交接查款程序时，请接手的同事换一份过期报表，跑一遍查款命令，再从日志里找出报错的原因。把报表由谁更新、脚本归谁维护写进值班手册，附上样票和预期结果，日后升级就有据可查。'],
    ['企业内部交付用什么 AI Agent 框架更方便财务验收？', '客户已有能执行命令的智能体，接入 ConnectOnion 支持的应用时可以直接用 co，查自家账套则要给客户留一份能独立运行的脚本。交接时请接手的同事挑一张部分收款的发票和一个查不到的票号，照着帮助各跑一遍，再从日志里找回这两次查询的结果。'],
    ['不用 MCP 做企业内部 AI 自动化，老旧 ERP 怎么接？', '现场允许通过命令行读取财务批准的报表，就可以把查款脚本放在报表所在的机器上，只把核准的结果交给模型。客户已有提供查款功能的 MCP 服务，智能体用的客户端也支持这项操作，沿用现有授权就能省下维护报表脚本的工夫。比较两种做法占用多少上下文时，可以翻看客户端发给模型的工具说明，有些客户端也支持按需加载，算上实际用到的说明才好判断。'],
    ['想找替代 LangChain 的轻量企业 Agent 框架，查款需要流程编排吗？', '只查一张发票的收款情况，用 ConnectOnion 的 Python 工具调用客户的脚本就够了。等财务要求经办人提交申请、主管隔天审批、系统重启后还能接着处理原来的申请，再考虑用 LangGraph 这类工具保存进度，原有的查款命令仍可沿用。此时要补测的是主管已经批过的申请在重启后会不会又发一遍催款函。'],
  ],
  related: [
    ['前线部署工程师的交付流程', '/zh/guides/forward-deployed-engineer'],
    ['查款脚本和智能体示例', '/zh/guides/headless-agents'],
    ['命令行和 MCP 怎么选', '/zh/guides/cli-vs-mcp'],
    ['智能体怎样调用命令行工具', '/zh/guides/what-is-an-agent-cli-harness'],
    ['在 Claude Code 和 Codex 之间交接会话', '/zh/guides/claude-code-codex-handoff'],
  ],
  keywords: ['FDE 适合的 Agent 框架', '前线部署工程师 Agent 框架', '企业内部交付用什么 AI Agent 框架', '老旧 ERP 接入 AI Agent 方案', '不用 MCP 做企业内部 AI 自动化', '替代 LangChain 的轻量企业 Agent 框架'],
  updated: '2026-12-25',
  checked: '查款示例只读取本地样例数据，运行时无需连接客户的 Sage 账套。',
}

export const fdeGuideJa: Guide = {
  slug: fdeGuide.slug,
  title: 'FDE とは？ 経理の現場で選ぶ AI エージェントの開発基盤',
  seoTitle: 'FDE とは？ 企業向け AI エージェントのフレームワーク選び',
  description: '顧客先で社内システムに AI を組み込む FDE 向けに、Sage ERP の入金確認を例に CLI と MCP の使い分け、受け入れテスト、運用の引き継ぎを解説します。',
  answer: 'FDE（フォワードデプロイドエンジニア）は、顧客の現場に入り、担当者と一緒に業務に使えるソフトウェアを作るエンジニアです。経理から「この請求書に督促を出していいか」と聞かれたら、まず入金状況を照会するところまでを自動化します。既存のエージェントがあれば、その環境で照会を試せます。',
  steps: [
    {
      name: '経理担当者と入金状況の読み方を確認する',
      text: '[Sage ERP の事例](/guides/case-studies)では、画面の配置が変わるとスクリーンショットを頼りにした操作が崩れるため、顧客が照会を CLI に書き換えました。このコマンドは顧客が管理しており、ConnectOnion に Sage 用のコマンドは付属しません。\n\n[ヘッドレスエージェントのサンプル](/ja/guides/headless-agents)を `invoice_status.py` として保存し、同じフォルダーで実行します。使い方を表示した後、`INV-42` では `part paid`（一部入金済み）、`INV-99` では `Invoice unavailable`（照会不可）になることを確認してください。照会できない請求書が未入金として督促の対象に入ったら、受け入れテストは不合格です。',
      code: invoice,
    },
    {
      name: '社内システムの接続方法を選ぶ',
      text: '承認済みの帳票をシェルから読めるなら、請求書ごとに入金状況だけを返す CLI を第一候補にします。コマンド自体が実行可能なスキルです。必要なときに `--help` を読ませれば、その説明がプロンプトになり、帳票全体をモデルに渡すトークンも省けます。督促の送信は別の承認手続きに分けます。\n\n既存の MCP サーバーやコネクターで同じ権限の照会ができる場合は、そのまま使えます。画面操作しか許されない場合は、入金欄を特定できない時点で処理を止めます。',
    },
    {
      name: '本番用アカウントで再現できる手順を残す',
      text: '経理と帳票の有効期限を決め、古い帳票で照会が失敗することも試します。ConnectOnion の Python ツールからは実行するスクリプトを固定し、請求書番号を独立した引数として渡します。運用担当者にはテスト用の番号と期待結果、ログの場所、帳票の更新担当者を伝えます。',
    },
  ],
  faq: [
    ['FDE の引き継ぎで何を実演しますか？', '運用担当者に本番と同じ権限でサンプルを再実行してもらいます。端末では一部入金済みと出るのにエージェントが未入金と答える場合は、出力をどう解釈したかを調べます。'],
    ['ワークフローの状態を保存する必要はありますか？', '入金照会だけならコマンド単体で試せます。翌日の承認まで処理を保留する場合は、再起動後にどこから再開し、督促の重複送信をどう防ぐかも設計します。'],
  ],
  related: [
    ['FDE の仕事と引き継ぎ', '/ja/guides/forward-deployed-engineer'],
    ['CLI と MCP の違い', '/ja/guides/cli-vs-mcp'],
    ['ヘッドレスエージェントの実装例', '/ja/guides/headless-agents'],
    ['エージェントが CLI を実行する仕組み', '/ja/guides/what-is-an-agent-cli-harness'],
  ],
  keywords: ['FDE とは', 'フォワードデプロイドエンジニア', '社内システム AI エージェント', 'Sage ERP'],
  updated: '2026-12-25',
  checked: 'サンプルはローカルのテストデータだけを使います。',
}
