import type { Guide } from './guides'

const invoice = 'python invoice_status.py --help\npython invoice_status.py INV-42\npython invoice_status.py INV-99'

export const fdeEn: Guide = {
  slug: 'forward-deployed-engineer',
  title: 'What is a forward deployed engineer? From the finance desk to production',
  seoTitle: 'Forward Deployed Engineer (FDE) | AI Deployment Workflow',
  description: 'Follow a forward deployed engineer from a Sage ERP payment question to a tested CLI, an AI agent and a handoff the customer can run without the original engineer.',
  answer: 'A forward deployed engineer (FDE) works alongside a customer’s staff to build and deploy software inside the customer’s systems. On an enterprise AI project, the job might start with a clerk asking whether to chase an invoice. It ends when the customer can check the answer, investigate a failed lookup and maintain the code after the engineer leaves.',
  steps: [
    {
      name: 'Watch the decision that follows the lookup',
      text: 'Ask someone in accounts receivable to walk you through a reminder they decided to hold. Where did the invoice reference come from? Which record convinced them to wait? Ask to see a similar case where they went ahead. The difference between the cases tells you which evidence the software needs to return.\n\nSuppose the clerk checks a payment screen, then looks at an email about a disputed charge. A screen recording might suggest that sending the reminder is the last step of the lookup. The email tells you why that would be a risky assumption. A payment status alone cannot resolve a dispute. Agree with finance that the first release will answer only the payment question.\n\nWrite down an example of a useful answer in the clerk’s words. “Part paid as of the last export. Check the remaining balance with finance before contacting the customer.” Underline the claims the data can support. If the export lacks a timestamp, even the phrase “as of” needs work before deployment.',
    },
    {
      name: 'Agree on what the FDE will deliver',
      text: 'In an FDE vs AI consultant discussion, ask who will be on the hook when a real invoice fails. A consultant typically delivers advice, a report or an implementation plan. An FDE ships working code in the customer’s environment and hands it over. Titles vary and consulting teams can also build software. Put the acceptance test and the maintenance owner in the scope of work.\n\nFor an invoice lookup, the scope might include a read-only command, a tool that exposes it to the agent, test records approved by finance and instructions for disabling the tool. Have an internal engineer review the proposed interface before you choose an [agent framework](/guides/fde-agent-framework). They may already operate a service that checks permissions and records access.\n\nIf you are scoping an engagement, use the [forward deployed engineering service](https://openonion.ai/services/forward-deployed-engineers) to discuss who will work with the operators and where the code will live. Bring a redacted example of a difficult decision and the name of the person who can accept the result.',
    },
    {
      name: 'Rehearse the Sage ERP case without customer data',
      text: 'In the [Sage ERP case study](/guides/case-studies), browser automation used screenshots to locate fields. Moving a field could break the sequence of clicks. The customer rewrote the workflow as a CLI and owns the wrapper. ConnectOnion ships no Sage command. The following exercise uses a separate local sample so that finance and engineering can agree on failure behavior before requesting any live access.\n\nSave the Python example from [Headless agents](/guides/headless-agents) as `invoice_status.py`. Run the lines below separately from the directory containing the file. Read the help as if it were the only instruction the agent would see. Then compare what the terminal prints with what a clerk would be willing to say to a customer.',
      code: invoice,
    },
    {
      name: 'Turn the terminal session into an acceptance test',
      text: 'The sample returns `part paid` for `INV-42`. Ask the agent how much remains due. A good answer says that the status does not contain an amount. A plausible balance would be an error even if the lookup itself succeeded. Keep the question alongside the expected result so future maintainers understand why this test exists.\n\nFor `INV-99` the sample reports `Invoice unavailable` and fails. Check that the agent leaves the payment state unknown and sends nothing. Then ask again in the same conversation after a successful lookup. If the agent repeats the previous invoice’s status, inspect how the tool associates each result with its request.\n\nIn the customer’s test environment, have the operator repeat the exercise under the deployment identity. Include a record outside its permitted scope. Agree with the data owner on what the caller may learn about that record. Detailed diagnostics can stay in a restricted log even when the caller sees only a generic failure.',
    },
    {
      name: 'Design a command that teaches the agent how to use it',
      text: 'ConnectOnion treats the CLI as the gold standard for agents. An **atomic command** does one job. Looking up a payment should never mark a reminder as sent. For an **ultra token-efficient** lookup, filter at the source and return just the facts needed for the decision. The CLI is the skill. The agent can discover the relevant operation without carrying the entire ERP manual into each request.\n\n**`--help` is the prompt.** Ask a colleague unfamiliar with the project to find the required argument, try an example and explain a failure from help alone. Fix any ambiguity in the command’s help where the next caller will find it. **The CLI itself is executable code.** Run the same cases from a terminal and from the customer’s release tests. A change to the help can be reviewed with the behavior it describes.\n\nConnectOnion moved away from screenshot-driven automation and MCP as defaults for these internal builds. An existing MCP server may already expose exactly the authorized read. Inspect what the client actually loads and how it reports errors before replacing it. Where only the screen is approved, keep a person in the loop for unexpected dialogs. See [CLI vs MCP](/guides/cli-vs-mcp) for the integration choices.',
    },
    {
      name: 'Give the customer a way to diagnose a wrong answer',
      text: 'Wire the approved command into a narrow tool. Pass the reference as a separate argument to a fixed executable. Have the [agent CLI harness](/guides/what-is-an-agent-cli-harness) preserve the exit status and associate the result with the current request. Keep the ERP credentials under the customer’s control.\n\nDuring handoff, ask the on-call engineer to investigate a stale result while you watch. Start with the source timestamp. Compare the command output with the approved source at that same point in time. If the command is correct, inspect the tool response and the agent’s wording. If the command is wrong, the wrapper maintainer has a reproducible case outside the chat.\n\nFinish by having the customer disable the agent path, complete the check manually and restore the tested version. Leave the source, release instructions, sample failures and escalation contacts in the customer’s repository. For expanding beyond finance, see [AI-native enterprise transformation](/guides/ai-native-enterprise-transformation) and [OpenOnion’s transformation service](https://openonion.ai/services/ai-transformation).',
    },
  ],
  faq: [
    ['What is a forward deployed engineer responsible for after a demo?', 'The FDE works through the gap between a demonstration and a supported deployment. That includes access reviews, testing with the actual operating identity and showing the customer how to recover from a failure. Agree who will support the integration once the engagement ends.'],
    ['What does a CLI-based FDE workflow look like with an existing AI agent?', 'Keep the agent if it can invoke the approved tool safely. Install ConnectOnion for supported applications and test the customer’s own ERP wrapper independently. Compare the raw result with the agent’s answer before expanding the tool’s permissions.'],
    ['What is FDE Last Exam?', 'FDE Last Exam is a benchmark ConnectOnion is building. For a deployment decision today, ask your own operators to demonstrate how they would detect and recover from a wrong answer using the code you plan to ship.'],
  ],
  related: [
    ['AI-native enterprise transformation', '/guides/ai-native-enterprise-transformation'],
    ['Choosing an agent framework for FDEs', '/guides/fde-agent-framework'],
    ['CLI vs MCP', '/guides/cli-vs-mcp'],
  ],
  keywords: ['Forward Deployed Engineer AI', 'what is a forward deployed engineer', 'FDE workflow CLI', 'FDE vs AI consultant', 'FDE Last Exam'],
  updated: '2026-12-27',
  checked: 'The invoice exercise uses local sample data.',
}

export const fdeZh: Guide = {
  slug: 'forward-deployed-engineer',
  title: 'FDE 是什么？前线部署工程师怎样把查款工具交给财务',
  seoTitle: 'FDE 是什么？前线部署工程师的企业 AI 驻场实务',
  description: '从 Sage ERP 查款说起，看前线部署工程师怎样跟财务核对业务口径，把查询写成命令，带着客户的工程师排查错账，最后交接代码和运维手册。',
  answer: '前线部署工程师（Forward Deployed Engineer，简称 FDE）跟客户的业务人员一起干活，把他们手头的难题写成能在客户环境里运行的软件，再教会接手的人怎样维护。譬如财务问一张发票该不该催款，工程师得弄清楚账上能查到什么，哪些情形还得经办人拿主意，交付时还要让客户自己查得出哪一步出了错。',
  steps: [
    {
      name: '跟着应收会计看一笔暂缓催收的账',
      text: '去财务部看人查款，挑一笔经办人已经写好催款邮件却迟迟没发的账，请他从收到发票号那一步讲起，查到哪一栏时停了手，后来找谁核对过。再翻一笔照常催收的账，两张发票在系统里或许都标着部分到账，前一笔却因买方对货款有异议，得等销售把退货单找出来才好定夺。倘若工程师只录下会计在屏幕上的操作，照着点击顺序把查账和发信连起来，买方提过异议的那封邮件就漏掉了。把经办人据以判断的材料逐件写下来，请他划出能从账套里直接读到的几项，余下的仍归人工核实，头一版工具便只回答这张发票在账上记着什么收款状态。\n\n把预备给经办人看的答复写在纸上，请他圈出每句话的凭据。比如写了截至今天上午已收部分款项，就得查明导出文件里的时间究竟指财务结账的时刻，还是同事把旧文件拷到共享盘的时刻，后者拿来作准，昨天的账也能被说成今天的。',
    },
    {
      name: '和客户约定交付到哪一步',
      text: '企业找 AI 驻场工程师时，常把前线部署工程师和 AI 顾问放在一起问价，比较起来可以先看合同里由谁把代码装到客户环境，财务查错了账又由谁带人排查。顾问通常交付调研报告和实施建议，前线部署工程师还要把程序上线，陪客户验收，交出日后维护所需的源码和操作说明，具体分工以双方约定为准。拿查款来说，可把只读命令、供智能体调用的工具和财务认可的测试账目一并列进交付清单，让接手的开发人员在[挑选智能体框架](/zh/guides/fde-agent-framework)前先过目。客户内部若已有按账套核验权限的查询服务，直接沿用这道检查，省得再让财务逐项核对两套权限表。',
    },
    {
      name: '在本机重演 Sage ERP 查款',
      text: '[Sage ERP 案例](/zh/guides/case-studies)里，原先的自动化程序靠浏览器截图找字段，页面一改位置，程序就可能点错地方。客户把这段操作改写成命令行工具（CLI），封装代码归客户所有，ConnectOnion 不提供 Sage 命令。下边的练习另用本机样例，财务可以先拿它商定查不到记录时该怎么答复。从[无界面智能体指南](/zh/guides/headless-agents)复制查款示例，存为 `invoice_status.py`，在文件所在目录逐行运行下列命令。请同事只看帮助说明试着查一张发票，把屏幕上的原文和准备转告买方的话抄在一起，看看转述时有没有添上原始记录里找不到的金额或日期。',
      code: invoice,
    },
    {
      name: '把容易说错的话写进验收用例',
      text: '样例里查 `INV-42` 得到 `part paid`，表明已收部分款项，此时继续追问还差多少钱，便能看出智能体会不会把收款状态当成余额来用。把这个追问连同预期答复留在测试目录，接手的人日后换了模型，照样能查出它有没有凭空报数。紧接着在同一段对话里查 `INV-99`，程序报 `Invoice unavailable` 并以失败状态退出，请经办人看看答复里有没有沿用上一张发票的结论。查不到记录的缘由得另行追查，倘若智能体径直把它列入未付款名单，哪怕终端里每次查询的结果都对，这项验收也过不了。\n\n换到客户的测试环境，再请管理员挑一笔部署账号按规定看不到的记录，让经办人用平时的入口查询。哪些细节可以告诉来查账的人，哪些只能由管理员到受限日志里查阅，须由账套负责人事先划定，免得一句报错就把别的分公司的往来账透露出去。',
    },
    {
      name: '让命令自己讲清用法',
      text: 'ConnectOnion 把 CLI 视为智能体调用企业工具的金标准，查款命令只读一张发票，催款另走审批，这样的原子命令反复执行也不会给买方多发邮件。要把词元用量压到很低，可以在客户系统里先筛出所需字段，让智能体按需查看用法，只带回本次查询的结果，对智能体而言，这条命令本身便是查款的技能。把 `--help` 当作给智能体的提示词，请刚接手的同事照着说明找出发票号该填在哪儿，遇到查无结果又该找谁核实。凡是还得原作者在旁补充的地方，都补进帮助文本，命令行工具本身便是可执行的代码，同一批样例既能在终端里重跑，也能随客户的发布流程自动检查。\n\n做这类内部系统时，ConnectOnion 已逐渐放下靠截图点击和默认接入 MCP 的做法。客户若有现成的 MCP 服务，权限恰好合用，先看看客户端按需加载哪些工具、怎样报告查询失败，再决定是否改动，具体可参看 [CLI 和 MCP 怎么选](/zh/guides/cli-vs-mcp)。若公司只准从网页查账，遇到没见过的弹窗就交给经办人处理。',
    },
    {
      name: '请接手的人独自排查一笔旧账',
      text: '接入智能体时，把可执行文件固定下来，发票号作为单独的参数传入，让[命令行执行工具](/zh/guides/what-is-an-agent-cli-harness)把退出状态和本次请求记在一处。交接那天，请值班工程师挑一笔明明到账却仍显示欠款的测试记录，从财务认可的数据快照查起，沿途核对命令输出和智能体的答复。若值班同事发现发票对应的款项是在导出之后才入账的，想知道这次过期的答复还影响了哪些待催收的账目，便得凭日志里记下的文件版本和查询时间找出用过同一份快照的请求，再请财务按权限调出相应的发票逐笔复核，把确需暂缓的邮件从待发清单里撤下来，直到负责导出账目的同事送来新文件，经办人逐一确认这些发票的收款状态已跟账套里的最新记录相符，才好恢复自动查询。\n\n交接前把停用工具和恢复人工查账的办法也演练一遍，源代码和回退说明留在客户仓库里。要把这套做法推广到其他部门，可读[传统企业怎样改造内部系统](/zh/guides/ai-native-enterprise-transformation)，也可向 OpenOnion 了解[前线部署工程师服务](https://openonion.ai/services/forward-deployed-engineers)和[企业 AI 转型服务](https://openonion.ai/services/ai-transformation)各自负责的工作。',
    },
  ],
  faq: [
    ['企业已有开发团队，前线部署工程师还做什么？', '内部开发人员熟悉账套和发布规程，前线部署工程师可以跟着财务把散落在邮件、表格和口头交代里的判断依据理清，挑出适合写成程序的部分，与内部同事一道交付。验收时让接手的人独立修正一项字段映射，往往能发现交接材料里还欠什么。'],
    ['已经在用智能体，怎样接上查款命令？', '先在客户批准的环境里单独跑通只读命令，再给已有的智能体开放这一项调用，拿同一张测试发票比对终端原文和最终答复。其他应用若在 ConnectOnion 的支持范围内，可以安装后按需接入，账套的访问权限仍由客户管理。'],
    ['FDE Last Exam 是什么？', 'FDE Last Exam 是 ConnectOnion 正在建设的前线部署工程师评测基准。企业眼下要验收自己的项目，可以请财务挑一笔容易误判的旧账，交给接手团队演示怎样从原始记录查到答复，再把出错的查询停下来，照常办完这笔业务。'],
  ],
  related: [
    ['传统企业的 AI 原生转型', '/zh/guides/ai-native-enterprise-transformation'],
    ['前线部署工程师怎样选框架', '/zh/guides/fde-agent-framework'],
    ['CLI 和 MCP 怎么选', '/zh/guides/cli-vs-mcp'],
  ],
  keywords: ['FDE 是什么', '前线部署工程师', '企业 AI 驻场工程师', 'FDE 工作流程', 'FDE Last Exam'],
  updated: '2026-12-27',
  checked: '查款练习使用本机样例数据，运行时无需连接客户的账套。',
}

export const fdeJa: Guide = {
  slug: 'forward-deployed-engineer',
  title: 'FDE とは？ 顧客の現場で AI を実装し、運用を引き継ぐまで',
  seoTitle: 'FDE とは？ フォワードデプロイドエンジニアの仕事と AI 導入',
  description: 'Sage ERP の入金照会を題材に、FDE が経理担当者から業務を聞き取り、CLI を実装し、顧客が障害を切り分けられるまでの手順を紹介します。',
  answer: 'フォワードデプロイドエンジニア（Forward Deployed Engineer、FDE）は顧客の担当者と一緒に業務を調べ、顧客のシステムで動くソフトウェアを開発して運用を引き渡すエンジニアです。経理から「この請求書、督促してもいいですか」と相談されたら、入金記録からどこまで判断できるかを確かめるところから仕事が始まります。',
  steps: [
    {
      name: '督促を見送った請求書を見せてもらう',
      text: '売掛金の担当者に、督促メールを下書きまで用意して送らなかった例を挙げてもらいます。請求書番号をどこから転記し、どの画面で手を止め、誰に確認を取ったのか。普段どおり送った案件も隣に並べると、画面を眺めているだけでは分からない判断の根拠が見えてきます。\n\nたとえば、どちらの請求書にも一部入金の表示があり、片方だけ返品について営業から連絡が来ていたとします。操作を録画してクリックの順序を再現しても、担当者がそのメールを思い出して督促を保留した経緯は残りません。最初の機能は帳簿上の入金状況の照会に絞り、取引先への連絡は担当者に任せます。\n\n回答の文案を経理の言葉で書いてみましょう。「今朝の時点で一部入金済み」と書くには、いつまでの入金を反映した帳簿かが必要です。共有フォルダーに今朝置かれたファイルが前日の締め処理で作られたものなら、文案の日付を直す必要があります。',
    },
    {
      name: 'AI コンサルタントとの違いを検収条件で確かめる',
      text: 'AI コンサルタントの成果物は一般に調査報告や導入計画、改善案です。FDE は顧客の環境で使えるコードをリリースして保守を引き継ぎます。実装も請け負うコンサルタントはいます。発注時には、本番用の権限で照会が失敗したとき、誰が原因を調べて修正を出すのかまで確認しておくと安心です。\n\n照会コマンド、エージェントから呼ぶツール、経理が確認したテストデータ、機能を止める手順を検収の対象にします。[フレームワークを選ぶ](/ja/guides/fde-agent-framework)前に社内の保守担当者に設計を見てもらいましょう。部署ごとの閲覧権限をチェックする社内サービスがすでにあれば、その仕組みを利用できます。\n\n[OpenOnion の FDE サービス](https://openonion.ai/services/forward-deployed-engineers)に相談する際は、固有名詞や金額を伏せた判断の難しい例を用意します。業務上の正解を決める人と、納品後にリリースを担当する人の双方に打ち合わせに参加してもらいます。',
    },
    {
      name: 'Sage ERP の事例を手元のデータで追う',
      text: '[Sage ERP の事例](/guides/case-studies)ではブラウザーのスクリーンショットを頼りに項目を探していたため、配置が変わるとクリック先がずれるおそれがありました。顧客はこの操作を CLI に書き直しました。ラッパーは顧客が所有し、ConnectOnion に Sage 用のコマンドは含まれません。\n\nここでは別の教材を使います。[ヘッドレスエージェントのサンプル](/ja/guides/headless-agents)を `invoice_status.py` として保存し、同じディレクトリで次のコマンドを順に実行してください。ヘルプだけで請求書番号の渡し方が分かるかを確かめ、出力をそのまま経理に見せます。実際の帳簿に接続する必要はありません。',
      code: invoice,
    },
    {
      name: '担当者が困る誤答をテストに残す',
      text: '`INV-42` の結果は `part paid` です。続けて「残金はいくらですか」と尋ねます。この出力で分かるのは一部入金があったことまでです。もっともらしい金額を補ったら、コマンドの処理が正しくてもテストは失敗です。質問と期待する答えを対にして保存します。\n\n同じ会話の中で今度は `INV-99` を照会します。サンプルは `Invoice unavailable` と表示して異常終了します。前の請求書の入金状況を引き継いだり、未入金と解釈して督促の候補に加えたりしていないかを確認します。誤答があれば、ツールが要求と結果をどのように対応付けたかを調べます。\n\n顧客の検証環境では運用時のアカウントを使い、閲覧を許されていない別部門の伝票でも試します。伝票の存在を利用者に知らせてよいかはデータの管理者に判断してもらい、詳しいエラーは権限のある人だけが読めるログに残します。',
    },
    {
      name: '引き継いだ人が使い方を調べられる CLI を作る',
      text: 'ConnectOnion がエージェントの操作手段として最も重視するのが CLI です。コマンドを一つの操作に絞ると、照会をやり直してもメールが送られる心配がありません。必要な項目だけを手元で抽出すれば、モデルに渡すトークンを極力抑えられます。使い方を自分で調べられる CLI がそのままスキルになります。\n\n**`--help` がプロンプトです。** 参加したばかりの同僚にヘルプを読んでもらい、入力例と失敗時の対応を説明してもらいます。説明が足りなかった箇所はヘルプに書き足します。CLI 自体が実行可能なコードなので、端末で試した手順をそのままリリース時の自動テストに組み込めます。\n\nConnectOnion はこうした社内開発で、画面の画像を使った自動操作や MCP を前提にする方針から CLI 中心の設計に移りました。既存の MCP サーバーに必要な照会がある場合は、クライアントが実際に読み込む定義とエラーの返し方を[CLI と比較](/ja/guides/cli-vs-mcp)します。画面操作だけが認められている場合は、見慣れないダイアログが出たら担当者に渡します。',
    },
    {
      name: '運用担当者に古い回答の原因を調べてもらう',
      text: '実行するプログラムを固定して請求書番号を独立した引数で渡し、[CLI ハーネス](/ja/guides/what-is-an-agent-cli-harness)で終了ステータスと要求を対応付けます。認証情報は顧客側で管理します。引き継ぎでは、入金済みのはずの伝票が未入金と表示されるテストケースを渡して、担当者の調査を見守ります。\n\nまず照会元の基準時刻を調べ、同じ時点の伝票とコマンド出力を比較します。一致していればツールの応答と回答文を調べます。違っていればラッパーの保守担当者が会話を開かずに再現できます。出力後に入金があった場合は、新しいデータで再照会する手順を経理と確認します。\n\n最後に機能を止め、手作業で照会を済ませてから検証済みの版を戻します。ソースと復旧手順は顧客のリポジトリに残します。他部署への展開は[企業の AI ネイティブ化](/ja/guides/ai-native-enterprise-transformation)と[業務変革の支援内容](https://openonion.ai/services/ai-transformation)を参照してください。',
    },
  ],
  faq: [
    ['FDE は客先に常駐する仕事ですか？', '働く場所は契約やデータの扱いによります。業務の例外を担当者に直接確かめられ、顧客が承認した環境で修正と検証を繰り返せる体制を整えます。現地でしか閲覧できない伝票があれば、その確認の日程も決めます。'],
    ['社内に AI エージェントがある場合も作り直しますか？', '許可されたコマンドを安全に呼び出せるなら、手元のエージェントから始められます。ConnectOnion は対応アプリに使い、顧客独自の ERP の照会は単独でテストしてから接続します。'],
    ['FDE Last Exam とは何ですか？', 'ConnectOnion が開発中のベンチマークです。個別案件の検収には顧客の業務に即した課題を用意し、引き継ぐ人が誤答を見つけて復旧するところまで確かめてください。'],
  ],
  related: [
    ['企業の AI ネイティブ化', '/ja/guides/ai-native-enterprise-transformation'],
    ['FDE のフレームワーク選び', '/ja/guides/fde-agent-framework'],
    ['CLI と MCP の比較', '/ja/guides/cli-vs-mcp'],
  ],
  keywords: ['FDE とは', 'フォワードデプロイドエンジニア', 'AI コンサルとの違い', 'FDE の業務フロー', 'FDE Last Exam'],
  updated: '2026-12-27',
  checked: '入金照会の練習にはローカルのサンプルデータを使います。',
}

export const fdeKo: Guide = {
  slug: 'forward-deployed-engineer',
  title: 'FDE란 무엇인가요? 고객사에서 AI를 개발하고 운영을 넘기는 일',
  seoTitle: 'FDE란? 포워드 디플로이드 엔지니어의 기업 AI 구축 실무',
  description: 'Sage ERP 입금 조회 사례로 포워드 디플로이드 엔지니어가 현업의 판단 기준을 파악하고 CLI를 구현해 고객사에 운영을 인계하는 과정을 살펴봅니다.',
  answer: '포워드 디플로이드 엔지니어(Forward Deployed Engineer, FDE)는 고객사 실무자와 함께 업무를 살펴보고 고객사 시스템에서 실제로 쓸 소프트웨어를 개발해 운영을 넘기는 엔지니어입니다. 재무팀에서 “이 거래처에 미수금 안내를 보내도 될까요?”라고 물으면 장부에서 확인할 수 있는 사실과 담당자가 따로 판단할 부분부터 가려냅니다.',
  steps: [
    {
      name: '독촉 메일을 보내지 않은 건부터 살펴보기',
      text: '매출채권 담당자에게 메일을 다 써 놓고도 발송을 보류한 건을 보여 달라고 합니다. 청구서 번호는 어디서 가져왔는지, 어느 항목에서 손을 멈췄는지, 마지막에 누구에게 확인했는지 따라갑니다. 평소대로 메일을 보낸 건을 옆에 놓고 비교하면 화면을 보는 것만으로는 알기 어려운 차이가 드러납니다.\n\n가령 장부에는 두 건 모두 일부 입금으로 표시되어 있지만 한 거래처에서 반품 요청을 해 영업팀이 확인 중이라고 가정해 봅시다. 담당자가 메일을 기억하고 발송을 보류한 과정은 화면 녹화에 남지 않습니다. 클릭 순서를 그대로 옮기면 조회 직후에 독촉 메일이 나갈 수 있습니다. 우선 장부에 기록된 입금 상태까지만 조회하고 발송은 담당자에게 맡기기로 합의합니다.\n\n담당자가 실제로 보고 싶은 답변을 적어 봅니다. “오늘 아침 기준으로 일부 입금됐습니다”라는 문장을 쓰려면 어느 시점까지의 입금이 반영됐는지 알아야 합니다. 공유 폴더에 파일을 올린 시각이 오늘 아침이어도 전날 마감한 장부라면 답변에 표시할 기준 시각은 달라집니다.',
    },
    {
      name: 'AI 컨설턴트와 FDE의 차이를 검수 항목으로 확인하기',
      text: 'AI 컨설턴트는 일반적으로 진단 보고서나 도입 계획, 개선 방안을 제공합니다. FDE는 고객사 환경에 작동하는 코드를 배포하고 유지보수를 인계합니다. 컨설팅 팀이 구현까지 맡기도 하므로 계약 전에 운영 계정으로 조회가 실패했을 때 원인을 찾아 수정본을 배포할 사람이 누구인지 확인하는 편이 좋습니다.\n\n조회 전용 명령, 에이전트가 호출할 도구, 재무팀이 검토한 테스트 자료와 기능을 끄는 절차를 납품 범위에 넣습니다. [에이전트 프레임워크를 고르기](/guides/fde-agent-framework) 전에 사내 개발자와 인터페이스를 검토합니다. 부서별 열람 권한을 검사하고 접속 기록까지 남기는 사내 서비스가 이미 있을 수 있습니다.\n\n[OpenOnion의 FDE 서비스](https://openonion.ai/services/forward-deployed-engineers)를 검토한다면 거래처와 금액을 가린 예외 사례를 준비합니다. 무엇을 정답으로 인정할지 결정할 현업 담당자와 인수 후 배포를 맡을 개발자가 함께 검수 방법과 소스 코드를 보관할 위치를 정합니다.',
    },
    {
      name: '고객사 데이터 없이 Sage ERP 사례 실습하기',
      text: '[Sage ERP 사례](/guides/case-studies)에서는 브라우저 화면을 캡처해 항목을 찾았기 때문에 항목 위치가 바뀌면 엉뚱한 곳을 클릭할 수 있었습니다. 고객사가 이 업무를 CLI로 다시 구현했고 래퍼의 소유권도 고객사에 있습니다. ConnectOnion은 Sage 명령을 제공하지 않습니다.\n\n여기서는 별도의 로컬 예제를 씁니다. [헤드리스 에이전트 가이드](/ko/guides/headless-agents)의 파이썬 예제를 `invoice_status.py`로 저장하고 같은 디렉터리에서 아래 명령을 한 줄씩 실행합니다. 처음 보는 사람에게 도움말만 읽고 청구서 번호를 넣어 보라고 한 뒤 터미널에 나온 문구와 거래처에 설명할 내용을 나란히 적어 봅니다.',
      code: invoice,
    },
    {
      name: '그럴듯한 오답도 잡아내는 인수 테스트 만들기',
      text: '`INV-42`를 조회하면 `part paid`가 나옵니다. 이어서 얼마가 남았는지 물어보세요. 일부 입금됐다는 사실만으로 잔액을 계산할 수는 없습니다. 에이전트가 임의로 금액을 채웠다면 명령 실행에 성공했더라도 검수를 통과시켜서는 안 됩니다. 후속 질문과 기대하는 답변을 테스트 자료에 함께 남깁니다.\n\n이번에는 같은 대화에서 `INV-99`를 조회합니다. 예제는 `Invoice unavailable`을 출력하고 오류로 종료합니다. 에이전트가 직전 청구서의 결과를 그대로 인용하거나 조회 실패를 미입금으로 기록하지 않는지 살펴봅니다. 앞선 결과가 섞였다면 도구가 요청과 응답을 어떤 기준으로 연결했는지 확인합니다.\n\n고객사 검증 환경에서는 실제 배포에 쓸 계정으로 다른 부서의 열람 제한 자료를 조회해 봅니다. 해당 전표가 존재한다는 사실까지 알려도 되는지 데이터 책임자에게 확인합니다. 자세한 진단 정보는 권한이 있는 사람만 읽을 수 있는 로그에 남겨야 합니다.',
    },
    {
      name: '명령 자체에서 사용법을 찾을 수 있게 설계하기',
      text: 'ConnectOnion은 에이전트용 도구의 모범 기준으로 CLI를 꼽습니다. 원자적 명령 하나에 입금 조회만 맡기면 같은 명령을 다시 실행해도 독촉 메일이 나가지 않습니다. 원본에서 필요한 항목만 추려 돌려주면 모델이 소비하는 토큰을 극도로 아낄 수 있습니다. 필요한 사용법을 그때그때 찾아볼 수 있는 CLI 자체가 스킬입니다.\n\n**`--help`가 프롬프트입니다.** 처음 합류한 동료에게 도움말을 보고 입력 형식과 실패 시 조치 방법을 설명해 달라고 합니다. 옆에서 개발자가 덧붙여야 했던 설명은 도움말에 반영합니다. CLI 자체가 실행 가능한 코드이므로 터미널에서 확인한 절차를 고객사의 배포 테스트에서도 그대로 실행할 수 있습니다.\n\nConnectOnion은 사내 시스템을 연동할 때 MCP와 브라우저 스크린샷 자동화를 기본으로 삼던 방식에서 CLI 중심으로 옮겨 왔습니다. 기존 MCP 서버가 필요한 권한으로 조회를 제공한다면 실제 클라이언트가 읽는 도구 정의와 오류 전달 방식을 [CLI와 비교](/ko/guides/cli-vs-mcp)해 보세요. 웹 화면만 허용된 환경에서는 낯선 대화상자가 뜰 때 담당자가 확인하도록 합니다.',
    },
    {
      name: '고객사 당직자가 직접 오답의 원인 찾기',
      text: '실행 파일을 고정하고 청구서 번호를 별도 인수로 넘깁니다. [CLI 하네스](/ko/guides/what-is-an-agent-cli-harness)가 종료 상태를 해당 요청에 연결하도록 구성하고 인증 정보는 고객사가 관리합니다. 인계할 때는 이미 입금된 건이 미입금으로 보이는 테스트 자료를 주고 운영 담당자가 어떻게 조사하는지 지켜봅니다.\n\n먼저 원본의 기준 시각을 확인하고 같은 시점의 장부와 명령 출력을 비교합니다. 일치하면 도구 응답과 에이전트의 문장을 살펴봅니다. 서로 다르면 래퍼 관리자가 대화 내역을 열지 않고도 오류를 재현할 수 있습니다. 파일을 만든 뒤 입금됐다면 같은 파일을 참조한 다른 요청을 찾아 재검토할 범위를 정합니다.\n\n마지막으로 에이전트 조회를 끄고 수동으로 업무를 마친 뒤 검증한 버전을 복원합니다. 소스와 복구 절차, 문의할 부서는 고객사 저장소에 기록합니다. 다른 부서로 적용 범위를 넓힐 때는 [기업 AI 네이티브 전환 가이드](/ko/guides/ai-native-enterprise-transformation)와 [업무 전환 지원 서비스](https://openonion.ai/services/ai-transformation)를 참고하세요.',
    },
  ],
  faq: [
    ['FDE는 고객사에 계속 상주해야 하나요?', '근무 방식은 고객사의 자료 반출 규정과 계약에 따라 달라집니다. 현업 담당자에게 예외 상황을 직접 확인하고 승인된 환경에서 수정과 검증을 반복할 수 있어야 합니다. 현장에서만 볼 수 있는 자료가 있다면 검수 일정에 반영합니다.'],
    ['이미 쓰는 AI 에이전트에도 CLI를 연결할 수 있나요?', '승인된 명령을 안전하게 호출할 수 있다면 기존 에이전트로 시작합니다. 지원하는 앱은 ConnectOnion으로 연결하고 사내 ERP 래퍼는 따로 검증합니다. 같은 요청의 원문과 최종 답변을 비교한 뒤 권한을 늘릴지 결정합니다.'],
    ['FDE Last Exam이란 무엇인가요?', 'ConnectOnion이 개발 중인 벤치마크입니다. 지금 프로젝트를 검수한다면 인수할 팀이 잘못된 답을 발견하고 복구하는 과정을 고객사 업무 사례로 직접 확인하세요.'],
  ],
  related: [
    ['기업 AI 네이티브 전환', '/ko/guides/ai-native-enterprise-transformation'],
    ['FDE 프레임워크 선택 가이드(영어)', '/guides/fde-agent-framework'],
    ['CLI와 MCP 비교', '/ko/guides/cli-vs-mcp'],
  ],
  keywords: ['FDE란', '포워드 디플로이드 엔지니어', '고객사 상주 개발', 'AI 컨설턴트 차이', 'FDE Last Exam'],
  updated: '2026-12-27',
  checked: '입금 조회 실습은 로컬 예제 데이터를 사용합니다.',
}
