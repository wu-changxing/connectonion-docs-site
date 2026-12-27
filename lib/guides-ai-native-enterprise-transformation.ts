import type { Guide } from './guides'

const invoice = 'python invoice_status.py --help\npython invoice_status.py INV-42\npython invoice_status.py INV-99'

export const transformationEn: Guide = {
  slug: 'ai-native-enterprise-transformation',
  title: 'AI-native enterprise transformation for teams running legacy ERP',
  seoTitle: 'AI-Native Enterprise Transformation | Legacy ERP to CLI',
  description: 'Design an AI-native workflow around a legacy ERP. Learn how to expose a trusted read through a CLI, keep approvals separate and roll back an internal agent safely.',
  answer: 'AI-native enterprise transformation means designing the way work gets done so an agent can use approved business operations directly. A finance team can keep its ERP as the authority on payments while giving an agent a command to check an invoice. The team decides which answers are safe to use, who can act on them and how work continues when the agent is unavailable.',
  steps: [
    {
      name: 'Pick a queue where people can check the answer',
      text: 'Start with a work queue that already has a reviewer. In accounts receivable, a clerk may open an invoice, look for a payment and decide whether a reminder needs attention. Follow a case that came back for correction. A late bank posting, a disputed balance and an incorrect invoice reference each call for a different response. Find out which of those differences the ERP can actually show.\n\nGive the project a narrow outcome. For example, let a clerk ask for the recorded payment status while reviewing a reminder. Keep the decision to contact the buyer with the clerk. That boundary gives the team a useful way to evaluate a pilot. Can the reviewer identify the source and tell when the answer is too old to use?\n\nAsk the business owner to bring examples that are safe for testing. Have an internal developer and a [forward deployed engineer](/guides/forward-deployed-engineer) follow the same case independently. If they choose different sources, resolve that disagreement with finance before spending time on the model.',
    },
    {
      name: 'Map the route from legacy ERP to an AI CLI',
      text: 'The [Sage ERP case](/guides/case-studies) illustrates what to replace. An automation relied on browser screenshots to find fields, so a change in screen layout could break the lookup. The customer rewrote the workflow as a CLI. The customer owns that wrapper and ConnectOnion ships no Sage command. The design below is a proposal for an internal build. The actual read interface depends on what your ERP owner approves.\n\nIf an internal service already returns payment status with the right access checks, call it from the wrapper. If finance can supply only an export, agree who publishes it and what makes it valid. Ask whether the timestamp describes when the file was copied or when the accounts were current. A fresh copy of yesterday’s ledger can look reassuringly recent.\n\nKeep the translation of ERP fields into business terms in customer-owned code. For example, have finance review how the wrapper treats a blank payment field. If a new export introduces a code the wrapper has never seen, stop and flag it for review. Guessing “unpaid” could put a settled account back into the reminder queue.',
    },
    {
      name: 'Draw the AI-native workflow architecture in terms of access',
      text: 'Trace a request from the clerk to the ledger and back. The agent extracts the invoice reference and asks a permitted tool for the status. The [CLI harness](/guides/what-is-an-agent-cli-harness) runs a fixed command with that reference. The wrapper checks the caller’s scope against the approved source. On success it returns a status and enough context to tell which invoice and snapshot it describes.\n\nDecide where each check can be enforced. If the same invoice reference can occur in separate business units, derive the permitted unit from the signed-in user or a scoped service identity. Ask for clarification when several permitted records match. Giving the model a list of every unit and asking it to choose would disclose information before the check.\n\nOn the way back, show the source time beside the answer. Keep a restricted record linking the request to the wrapper version, the source used and the outcome. An operator investigating a disagreement should be able to tell whether a payment arrived after the snapshot without pasting a ledger into the conversation.',
    },
    {
      name: 'Use the command as the integration contract',
      text: 'For ConnectOnion the CLI is the gold standard for agents. Keep commands **atomic** so a read can run again without sending a message. Make the exchange **ultra token-efficient** by selecting the relevant fields before the result reaches the model. The CLI is the skill. An agent can ask for the operation it needs and read a compact answer.\n\n**`--help` is the prompt.** Describe accepted references, the meaning of the source time and what to do when status is unknown. Put an example failure next to a successful lookup. **The CLI itself is executable code** that an operator can run during an incident and a build can run against approved fixtures. Keep those fixtures in the same review as changes to the field mapping.\n\nConnectOnion moved away from MCP and screenshot-based browser automation as the default route into internal systems. A maintained MCP server with the required permissions can still be a good fit. Some clients discover tools on demand. Compare [CLI and MCP](/guides/cli-vs-mcp) using the actual client. If the screen is the only permitted interface, document where automation must pause for an operator to verify a changed screen.',
    },
    {
      name: 'Run alongside the manual process',
      text: 'Use the local [headless invoice sample](/guides/headless-agents) to rehearse an exception. Save it as `invoice_status.py` and run the commands separately. The sample has no connection to Sage. The successful lookup reports a partial payment and the unavailable record gives an error. Ask the reviewer which of these results would authorize sending a reminder. Neither result establishes that a reminder is appropriate.',
      code: invoice,
    },
    {
      name: 'Make disagreements useful before expanding access',
      text: 'During a read-only trial, keep the operator’s original decision alongside the agent’s proposed answer. When they disagree, compare evidence from the same point in time. A clerk may have seen a payment posted after the export. Refreshing the source or displaying its age more clearly may solve that disagreement without a model change.\n\nRecord why each exception occurred and who resolved it. Watch for cases where reviewers repeatedly have to reopen the ERP to discover missing context. If the missing information is a dispute flag, assess whether the caller may see it and whether the source can supply it reliably. Review that change as a new permission and add an example to the acceptance tests.\n\nBefore enabling any write, design a separate approval path. Bind the approval to the recipient, invoice and exact proposed message. Recheck the payment before sending. If a send times out, look for evidence of delivery before retrying. Until the team can resolve an uncertain send, leave that step with the operator.',
    },
    {
      name: 'Hand ownership to the team that will run it',
      text: 'Have the customer rehearse a broken export. Disable the agent lookup, return the queue to manual review and restore the last working reader against a compatible source. Ask the on-call engineer how to identify cases affected by the failure. Keep that procedure next to the release instructions.\n\nFor the next department, reuse the command conventions and the release tests where they fit. Revisit the data owner and access rules for each new operation. A procurement team checking a purchase order may need a different definition of “complete” from finance. Use the [FDE framework guide](/guides/fde-agent-framework) to choose how to integrate with an existing agent. OpenOnion offers [AI transformation planning](https://openonion.ai/services/ai-transformation) and [forward deployed engineering](https://openonion.ai/services/forward-deployed-engineers) for implementation.',
    },
  ],
  faq: [
    ['Does AI-native enterprise transformation require replacing the ERP?', 'Keep the ERP if it remains the trusted source. Start by making an approved read available to an agent. If no source can show a reliable payment state, work with finance on the underlying records before automating follow-up.'],
    ['How do we evaluate a legacy ERP to AI CLI pilot?', 'Review correct answers, cases the agent declined and mistakes that reached a reviewer. Include the time operators spend verifying answers and recovering from failures. Compare with the same work done manually using cases of similar difficulty.'],
    ['Where does FDE Last Exam fit?', 'ConnectOnion is building a benchmark called FDE Last Exam. Your release criteria still depend on the customer’s access policy, the meaning of its data and the ability of its staff to resume work when the agent stops.'],
  ],
  related: [
    ['Forward deployed engineering', '/guides/forward-deployed-engineer'],
    ['Choosing an agent framework for FDEs', '/guides/fde-agent-framework'],
    ['CLI vs MCP', '/guides/cli-vs-mcp'],
  ],
  keywords: ['AI native enterprise transformation', 'legacy ERP to AI CLI', 'AI native workflow architecture', 'enterprise internal builds', 'Sage ERP'],
  updated: '2026-12-27',
  checked: 'The invoice exercise uses local sample data.',
}

export const transformationZh: Guide = {
  slug: 'ai-native-enterprise-transformation',
  title: '传统企业怎样做 AI 原生转型？从 ERP 查款到内部系统 CLI 化',
  seoTitle: '传统企业 AI 原生转型指南｜企业内部系统 CLI 化改造',
  description: '老 ERP 还能用，财务却得来回翻账。看企业怎样把查款改成智能体能调用的命令，核对账目时效，保留催款审批，并在数据出错时切回人工处理。',
  answer: '传统企业做 AI 原生转型，可以从员工每天都得打开系统核对的一笔账入手。财务照旧在 ERP 里记账，把获准查询的收款状态做成智能体可以直接调用的命令，经办人审阅催款清单时随手就能查明账上记到哪一天，遇到有争议的款项仍按原来的规矩找人核实。',
  steps: [
    {
      name: '从财务退回的一张催款单选项目',
      text: '开项目会时请应收会计带一张退回来重办的催款单，沿着单子查清同事当时看到了哪些凭据。买方已经汇款而银行回单还没入账，跟录入时抄错发票号，在清单上都可能表现为款项未收齐，前一种要等出纳核账，后一种得回去查原始单据。据此给试点划个范围，经办人打开待办事项就能查看发票在指定账套里的收款状态，至于是否催款仍由他签字。验收时请他当场指出答复依据哪一份账，账上最后记到何时，凭手头这些材料能否答复买方，若还得去翻别的文件，把文件名和缘由一并记下来。\n\n请内部开发人员和[前线部署工程师](/zh/guides/forward-deployed-engineer)各自拿同一笔脱敏的旧账走一遍，看看两人查的是总账、应收明细还是销售手里的对账表。若是同一张发票查出两种余额，先请财务定下哪份记录作准，再决定智能体从哪里取数。',
    },
    {
      name: '老 ERP 怎样接入命令行',
      text: '[Sage ERP 的改造案例](/zh/guides/case-studies)里，自动化程序原来凭浏览器截图找字段，页面布局一变就可能点偏。客户把这段操作改写成命令行工具，封装程序归客户所有，ConnectOnion 不提供 Sage 命令。企业自建类似工具时，可以请系统负责人从现有的查询服务和获准导出的文件里挑一个适合的取数办法。内部若已有按岗位核验权限的服务，命令可以直接调用，财务若只准定期导表，就得约好由谁导出、送到哪里、多久之后须停用旧表。尤其要查清文件上的日期从何而来，昨晚结好的账今早重新拷贝一遍，文件时间更新了，今早收到的款项却还在表外。\n\n把账套里的字段译成财务日常用语时，请经办人亲自过目空白值和冲销记录的处理办法。日后升级的报表若多出一种未见过的收款标记，程序应当把这笔账留给人核实，免得已经结清的发票因一个陌生代号又进了催款名单。',
    },
    {
      name: '画出 AI 原生工作流里每一步的权限',
      text: '从经办人输入发票号开始画，智能体把号码交给获准使用的工具，[命令行执行工具](/zh/guides/what-is-an-agent-cli-harness)用它调用指定程序，程序再按当前账号获准查看的账套去查。返回时把发票号、收款状态和账目截止时间放在一处，方便经办人看出答复究竟说的是哪一笔账。假如两家分公司恰巧编出了相同的发票号，系统应当从登录身份查明经办人有权访问哪家公司的账套，只在获准查看的范围内列出重号的记录请他挑选。若把所有分公司的同号发票都发给模型帮忙辨认，等它选定一家再做权限检查，别家的交易资料早已传了出去。\n\n排查时要用的记录另存到受限日志里，凭一次查询的编号就能找到当时用的程序版本和数据快照。经办人若对答复存疑，值班同事照着编号调出记录，查明款项是否在导表之后才入账，便可把核查结果告诉财务，整本账簿仍留在客户自己的系统里。',
    },
    {
      name: '企业内部系统 CLI 化改造要改到什么程度',
      text: 'ConnectOnion 把 CLI 视为智能体使用工具的金标准，一条原子命令只管查款，即使网络中断后重查也不会触发催收。要尽量少用词元，程序在本地就把无关行列滤掉，只交回作判断所需的几项，智能体读过命令的用法就掌握了这项技能，省去每次随请求附上整本操作手册的开销。把 `--help` 写成智能体可以照着办的提示词，说明发票号怎样填写，账目截止时间按什么口径算，再配上一笔查不到记录的例子。命令行工具本身便是可执行的代码，值班人员在终端里用来复核的命令，开发人员也能原样放进发布前的测试里，每回改动字段含义都拿旧例子重验。\n\nConnectOnion 做企业内部项目时已逐渐从 MCP 和浏览器截图操作转向命令行。现成的 MCP 服务若已把访问范围管得妥当，值得查清客户端实际加载了什么再做取舍，详见 [CLI 和 MCP 怎么选](/zh/guides/cli-vs-mcp)。遇到只准看网页的老系统，须约好画面变样时由谁接手核对。',
    },
    {
      name: '让新旧办法各查一遍',
      text: '先从[无界面智能体指南](/zh/guides/headless-agents)取出本机样例，存成 `invoice_status.py`，逐行运行下列命令，练习怎样处置查款失败的情形。样例用的是本地数据，查第一张发票只知道已收部分款项，第二张则查不到，两次查询都还缺少能据以催款的凭据。',
      code: invoice,
    },
    {
      name: '追查分歧，再决定能否放开写入',
      text: '试用期间保留经办人照旧查账时写下的意见，待智能体给出答复后，再把两边据以判断的材料按时间排开。假如会计看到的是刚入账的回款，程序拿到的却是上一班导出的明细，改动导出安排或把账目截止时间放到显眼处，往往更能帮上经办人的忙。若经办人每回都得另开一个窗口查买方是否提出过异议，可以考虑多给查询结果添一栏，先问清谁有权看这项记录，资料由谁更新，撤销异议后多久能反映到账上。等业务负责人签字认可，再把新增权限和相应的测试账目放在一起审查。\n\n将来若要让程序代发催款邮件，审批人签字时得看见收件人、发票号和准备发出的全文，临发前还得重查这笔钱是否到账，万一邮件交给服务器后网络恰好中断，发件箱里又迟迟查不到回执，值班同事须能凭发送记录向邮件系统查明上一封信究竟有没有寄出，待确认未曾寄出且原先批准的内容依然适用才可重试，否则便将这笔待办留给经办人核实，以免买方接连收到催款信。',
    },
    {
      name: '下一批接入的部门能沿用什么',
      text: '交接时请运维同事拿一份缺了字段的测试报表演练停用查询，看看财务能否按旧办法接着办事，开发人员能否找出受影响的待办事项，换回与数据格式相符的程序版本。把恢复步骤和发布说明放在客户仓库里，往后改动报表的人也查得到。采购部要查订单时，可以沿用命令的写法和测试办法，但采购所说的办结可能指货已验收，财务却要等款项结清才销账。新部门接入前仍得重新核定口径和权限，技术选型可参考[前线部署工程师怎样选框架](/zh/guides/fde-agent-framework)，项目分工可查阅 OpenOnion 的[企业 AI 转型服务](https://openonion.ai/services/ai-transformation)及[前线部署工程师服务](https://openonion.ai/services/forward-deployed-engineers)。',
    },
  ],
  faq: [
    ['传统企业做 AI 原生转型要换掉 ERP 吗？', '只要财务仍以现有账套为准，就可以保留原系统，先开放获准读取的那部分资料。若是账上连某笔回款对应哪张发票都分辨不清，财务得先把核销办法理顺，否则接上智能体也难给经办人一个可靠的答复。'],
    ['老系统改成命令行以后，怎样评估试用效果？', '挑难度相近的业务，分别看人工查账和使用智能体时经办人花了多少工夫，把核实答复、纠正误判和恢复故障的时间都算进去。那些工具主动停下来请人核实的账尤其值得复查，看看究竟是资料残缺，还是程序漏读了已有的字段。'],
    ['FDE Last Exam 能代替企业自己的项目验收吗？', 'ConnectOnion 正在建设名为 FDE Last Exam 的评测基准。企业验收内部项目时，仍须按自家的账务口径和权限规定挑选用例，请值班人员演示怎样停用有误的查询，并由经办人接手办完当天余下的业务。'],
  ],
  related: [
    ['前线部署工程师的交付流程', '/zh/guides/forward-deployed-engineer'],
    ['前线部署工程师怎样选框架', '/zh/guides/fde-agent-framework'],
    ['CLI 和 MCP 怎么选', '/zh/guides/cli-vs-mcp'],
  ],
  keywords: ['传统企业 AI native 转型', '企业内部系统 CLI 化改造', 'AI 原生工作流架构', '老旧 ERP 接入智能体', 'Sage ERP'],
  updated: '2026-12-27',
  checked: '查款练习使用本机样例数据，运行时无需连接客户的账套。',
}

export const transformationJa: Guide = {
  slug: 'ai-native-enterprise-transformation',
  title: '企業の AI ネイティブ化をどう進めるか。既存 ERP の入金照会から始める',
  seoTitle: '企業の AI ネイティブ化と業務改革 | 既存 ERP の CLI 化',
  description: '基幹システムを使い続けながら、AI エージェントに入金照会を任せるには。データの鮮度、権限、承認、手作業に戻す手順を経理の例で解説します。',
  answer: '企業の AI ネイティブ化では、担当者が日々使う業務機能を、許可された範囲で AI エージェントから直接呼び出せるように仕事の手順を設計します。売掛金の管理なら、入金の記録は従来の ERP に残し、照会をコマンドにします。経理はどの回答なら判断に使えるか、障害時に誰が作業を続けるかを決めます。',
  steps: [
    {
      name: '差し戻された案件から対象業務を選ぶ',
      text: '経理で督促の一覧を確認している人に、一度差し戻された案件をたどってもらいましょう。入金の反映が遅れた場合と、単に請求書番号を取り違えた場合では、同じ未入金の表示でも次に連絡する相手が違います。返品の協議中であれば、営業の持つ情報も必要です。\n\n試行の範囲を「督促の候補を見ながら、指定した請求書の記帳状況を調べる」と決めます。メールを出す判断は経理に残します。回答を受け取った担当者が参照元を示し、どの時点の帳簿まで反映されているかを読み取れれば、古い情報で取引先に連絡するのを防げます。\n\n許可を得た検証用の伝票を社内開発者と [FDE](/ja/guides/forward-deployed-engineer) に渡し、別々に調べてもらいます。片方が売掛金の補助元帳、もう片方が営業の管理表を参照したら、何を正とするのかを経理と確認します。ここで判断が割れた案件は後の受け入れテストに使えます。',
    },
    {
      name: 'レガシー ERP に CLI の入口を設ける',
      text: '[Sage ERP の導入事例](/guides/case-studies)では、画面のスクリーンショットを見て項目を特定していたため、配置の変更で自動操作が失敗するおそれがありました。顧客はこの業務を CLI に書き直し、ラッパーを所有しています。ConnectOnion は Sage コマンドを提供していません。以下は自社で同種の機能を設計する場合の例です。\n\n社内に閲覧権限を確認できる照会サービスがあれば、ラッパーから利用します。ファイルの受け渡しだけが許可されている場合は、出力する人と有効期限を決めます。更新日時がファイルのコピー時刻を指す場合、今朝届いたファイルにも昨日の締め時点までしか入っていないことがあります。\n\nERP の項目を業務用語に置き換える処理は社内で保守するコードにまとめます。空欄をどう扱うか、取消伝票はどの項目で判別するかを経理に確認します。帳票の更新で見慣れない区分が増えたら、処理を保留し、担当者が意味を確認してから変換規則を更新します。',
    },
    {
      name: '権限の確認場所を業務フローに書き込む',
      text: '利用者が入力した請求書番号をエージェントが照会ツールに渡し、[CLI ハーネス](/ja/guides/what-is-an-agent-cli-harness)が決められたプログラムを実行します。ラッパーは許可された範囲でデータを参照し、照会した番号、入金状況、データの基準時刻を返します。回答だけを見た人にも対象の伝票が分かる形にします。\n\n支社ごとに請求書番号を採番する会社なら、同じ番号が複数の支社に存在し得ます。ログイン中の利用者や権限を限定したサービスアカウントから検索範囲を確定します。その中で候補が重なった場合に限り、利用者に選んでもらいます。全支社の候補を先にモデルへ渡すと、閲覧を許可していない伝票まで開示してしまいます。\n\n問い合わせを追跡するため、要求とプログラムの版、参照したデータ、処理結果を結び付けてアクセス制限付きのログに残します。担当者は要求の識別子を使って照会時点を調べられます。調査のために帳簿全体をチャットに貼る必要はありません。',
    },
    {
      name: 'コマンドの仕様を開発と運用で共有する',
      text: 'ConnectOnion がエージェント向けの手本とするのは CLI です。一つの操作で完結する原子的なコマンドに分ければ、照会を再実行しても督促状は発送されません。必要な項目を出力前に絞り込むとトークン消費を最小限にできます。使うコマンドの説明をその場で読めるので、CLI がそのままスキルになります。\n\n**`--help` はプロンプトです。** 番号の形式や基準時刻の意味、照会できなかった場合の扱いを記載し、成功例の隣に失敗例を載せます。CLI 自体が実行できるコードです。障害調査で担当者が使うコマンドをテスト環境でも実行し、変換規則の変更とテスト用の伝票を一緒にレビューします。\n\nConnectOnion は社内連携の標準を MCP やスクリーンショットによるブラウザー操作から CLI へ移しました。必要な権限を備えた MCP サーバーが運用中なら、再利用も検討します。ツールを必要に応じて読み込むクライアントもあるため、[CLI と MCP](/ja/guides/cli-vs-mcp)の比較には実際に使う環境を用意します。画面しか使えない場合は表示変更時に人が確認する手順を残します。',
    },
    {
      name: '手作業と並行して試す',
      text: '[ヘッドレスエージェントの教材](/ja/guides/headless-agents)を `invoice_status.py` に保存し、次のコマンドを順に試します。Sage には接続しません。一部入金と表示された伝票と、照会に失敗した伝票を見て、担当者にそれぞれ何を追加で確認するか尋ねます。どちらもこの結果だけで督促を決めることはできません。',
      code: invoice,
    },
    {
      name: '判断が食い違った理由を記録する',
      text: '試行中は担当者が従来の手順で判断した結果を残し、エージェントの回答と照合します。両者が違う場合は資料の時点をそろえます。出力後に記帳された入金を担当者が見ていたなら、出力時刻を見直すか、回答に基準時刻を目立つように表示する方法を試せます。\n\n担当者が毎回別の画面を開いて異議申し立ての有無を確認しているなら、その情報を回答に含める権限があるかを調べます。更新の責任者と反映時期を決め、新しい閲覧範囲を承認してからテストに加えます。\n\n送信まで任せる段階では、宛先、伝票、本文を特定して承認を受けます。送る直前に入金を再確認し、送信後にタイムアウトしたら配信記録を調べます。すでに送られた可能性がある間は再送を保留し、確認できる人に渡します。',
    },
    {
      name: '他部署に広げる前に復旧を試す',
      text: '検証環境で項目が欠けたファイルを渡し、照会を停止して手作業に切り替えます。影響のあった伝票を調べ、データ形式に対応する版を戻すところまで顧客に実施してもらいます。復旧手順はリリース手順と一緒に管理します。\n\n購買部門の発注照会にもコマンドの形式やテストの仕組みは使えます。ただし検収をもって完了とする購買と、決済まで追う経理では意味が異なります。部門ごとに権限と用語を確認します。[開発基盤の選び方](/ja/guides/fde-agent-framework)、OpenOnion の[業務改革支援](https://openonion.ai/services/ai-transformation)と[FDE による導入支援](https://openonion.ai/services/forward-deployed-engineers)も参考にしてください。',
    },
  ],
  faq: [
    ['AI ネイティブ化には基幹システムの刷新が必要ですか？', '経理が既存 ERP を信頼できるなら残せます。消し込みが追い付かず入金状況が分からない場合は、記帳の手順を見直してから照会を自動化します。'],
    ['CLI 化の効果をどう検証しますか？', '難易度が近い案件で、確認作業や誤答の訂正、障害からの復旧を含めて手作業と比較します。保留された案件も読み返し、安全に停止できたのか、必要な情報が欠けていたのかを分類します。'],
    ['FDE Last Exam はどのような位置付けですか？', 'ConnectOnion が開発を進めているベンチマークです。自社の運用に移す際は、実際の権限規程に沿ってテストし、現場で業務を再開できるかを確かめます。'],
  ],
  related: [
    ['FDE の仕事と引き継ぎ', '/ja/guides/forward-deployed-engineer'],
    ['FDE のフレームワーク選び', '/ja/guides/fde-agent-framework'],
    ['CLI と MCP の比較', '/ja/guides/cli-vs-mcp'],
  ],
  keywords: ['企業の AI ネイティブ化', 'レガシー ERP の CLI 化', 'AI エージェントの業務設計', '社内システムの内製', 'Sage ERP'],
  updated: '2026-12-27',
  checked: '入金照会の練習にはローカルのサンプルデータを使います。',
}

export const transformationKo: Guide = {
  slug: 'ai-native-enterprise-transformation',
  title: '기업의 AI 네이티브 전환, 기존 ERP 입금 조회부터 시작하기',
  seoTitle: '기업 AI 네이티브 전환 가이드 | 레거시 ERP의 CLI 전환',
  description: '사내 ERP를 유지하면서 AI 에이전트가 입금 내역을 조회하도록 설계합니다. 접근 권한, 데이터 기준 시각, 승인 절차와 장애 시 수동 복구까지 다룹니다.',
  answer: '기업의 AI 네이티브 전환은 에이전트가 허용된 업무 기능을 직접 호출할 수 있게 일하는 절차를 설계하는 일입니다. 재무팀이라면 입금 기록은 기존 ERP에서 관리하고 에이전트에는 청구서 조회 명령을 제공합니다. 담당자는 어떤 답변을 판단에 써도 되는지, 누가 발송을 승인할지, 조회가 멈추면 어떻게 일을 이어 갈지 정합니다.',
  steps: [
    {
      name: '반려된 업무에서 첫 적용 대상 찾기',
      text: '매출채권 담당자와 함께 독촉 대상 목록에서 반려된 건을 살펴봅니다. 은행 입금이 장부에 늦게 반영된 경우와 청구서 번호가 잘못 입력된 경우는 화면에 똑같이 미입금으로 표시될 수 있습니다. 전자는 입금 내역을 대조해야 하고 후자는 원본 증빙에서 번호를 찾아야 합니다. 반품 협의 중이라면 영업팀 자료까지 필요합니다.\n\n첫 적용 범위를 담당자가 목록을 검토하는 동안 지정한 청구서의 장부상 입금 상태를 확인하는 일로 잡습니다. 거래처에 연락할지는 담당자가 결정합니다. 검수 때는 답변이 어느 자료에 근거했는지, 언제까지 입금된 내역을 반영했는지 담당자가 직접 짚을 수 있는지 확인합니다.\n\n고객사가 승인한 테스트 자료를 사내 개발자와 [FDE](/ko/guides/forward-deployed-engineer)에게 주고 각자 같은 건을 조회하게 합니다. 한 사람은 매출채권 원장을, 다른 사람은 영업팀이 관리하는 표를 봤다면 재무팀과 기준 자료부터 정합니다. 의견이 갈린 사례는 인수 테스트에 남겨 두면 다음에 같은 문제가 생겼을 때 유용합니다.',
    },
    {
      name: '레거시 ERP를 AI가 쓸 수 있는 CLI로 연결하기',
      text: '[Sage ERP 사례](/guides/case-studies)에서는 브라우저 스크린샷으로 입력 항목의 위치를 찾다 보니 화면 배치가 바뀌면 자동화가 실패할 수 있었습니다. 고객사는 이 업무를 CLI로 다시 구현했습니다. 래퍼는 고객사 소유이며 ConnectOnion은 Sage 명령을 제공하지 않습니다. 아래는 사내에서 비슷한 기능을 직접 설계할 때 검토할 사항입니다.\n\n열람 권한을 확인하는 사내 조회 서비스가 있으면 래퍼에서 호출합니다. ERP 관리자가 파일 반출만 승인했다면 누가 파일을 만들고 언제까지 사용할 수 있는지 정합니다. 파일의 수정 시각이 복사한 시각인지 장부의 마감 시각인지도 구분해야 합니다. 오늘 아침에 복사한 어제 장부에는 오늘 들어온 돈이 빠져 있기 때문입니다.\n\nERP 항목을 현업 용어로 바꾸는 규칙은 고객사가 유지보수하는 코드에 둡니다. 빈칸을 어떻게 해석할지, 취소 전표를 어떤 값으로 구분할지 재무팀과 확인합니다. 양식 변경으로 처음 보는 코드가 들어오면 담당자에게 검토를 요청합니다. 임의로 미입금 처리하면 이미 정산한 거래처가 독촉 목록에 다시 오를 수 있습니다.',
    },
    {
      name: 'AI 업무 흐름에 권한 확인 지점 표시하기',
      text: '담당자가 입력한 청구서 번호를 에이전트가 조회 도구에 넘기면 [CLI 하네스](/ko/guides/what-is-an-agent-cli-harness)가 지정된 프로그램을 실행합니다. 래퍼는 호출자의 접근 범위 안에서 원본을 읽습니다. 답변에는 청구서 번호와 입금 상태, 자료 기준 시각을 함께 표시해 담당자가 어느 건에 대한 답인지 알 수 있게 합니다.\n\n지사별로 번호를 매기는 회사라면 서로 다른 지사에 같은 번호의 청구서가 있을 수 있습니다. 로그인한 직원이나 범위가 제한된 서비스 계정의 권한으로 조회할 지사를 먼저 정합니다. 허용 범위에서 후보가 여럿일 때만 담당자에게 선택을 요청합니다. 전체 지사 목록을 모델에 넘기고 나중에 권한을 확인하면 이미 다른 지사의 거래 정보가 노출됩니다.\n\n요청 식별자로 프로그램 버전과 원본 파일, 처리 결과를 추적할 수 있게 제한된 로그를 둡니다. 답변에 이의가 들어오면 운영 담당자가 그 기록을 보고 파일 작성 이후에 입금됐는지 확인할 수 있습니다. 확인 과정에서 장부 전체를 대화창에 붙여 넣을 필요가 없습니다.',
    },
    {
      name: '운영팀과 개발팀이 같은 명령으로 검증하기',
      text: 'ConnectOnion은 에이전트 인터페이스의 모범 기준으로 CLI를 사용합니다. 한 가지 작업만 수행하는 원자적 명령으로 나누면 입금 조회를 재시도해도 메일이 발송되지 않습니다. 모델에 보내기 전에 필요한 필드만 골라 토큰 사용량을 최소화합니다. 에이전트가 필요한 기능의 도움말을 직접 읽고 실행할 수 있으므로 CLI 자체가 스킬입니다.\n\n**`--help`가 프롬프트입니다.** 청구서 번호 형식과 자료 기준 시각의 의미를 적고 정상 조회 옆에 실패한 예와 대응 방법을 넣습니다. CLI 자체가 실행 가능한 코드입니다. 운영자가 장애를 조사할 때 쓰는 명령을 배포 전에도 실행할 수 있도록 항목 변환 규칙을 바꿀 때 해당 테스트 자료를 같이 검토합니다.\n\nConnectOnion은 사내 업무를 연결할 때 MCP와 스크린샷 기반 브라우저 자동화에서 CLI 중심으로 방향을 옮겼습니다. 이미 필요한 권한을 갖춘 MCP 서버가 있다면 그대로 활용할 수 있습니다. 도구를 필요할 때만 불러오는 클라이언트도 있으므로 [CLI와 MCP 비교](/ko/guides/cli-vs-mcp)는 실제 사용 환경에서 진행합니다. 화면 접근만 허용된다면 화면이 바뀌었을 때 사람이 확인할 절차를 둡니다.',
    },
    {
      name: '기존 절차와 나란히 시험하기',
      text: '[헤드리스 에이전트 예제](/ko/guides/headless-agents)를 `invoice_status.py`로 저장하고 아래 명령을 차례로 실행해 보세요. Sage에 접속하지 않고 로컬 자료를 읽습니다. 일부 입금이라는 답이 나온 청구서와 조회가 실패한 청구서를 담당자에게 보여 주고 다음에 어떤 자료가 더 필요한지 물어봅니다. 두 결과 모두 그것만으로 독촉 여부를 정하기는 어렵습니다.',
      code: invoice,
    },
    {
      name: '판단이 달랐던 이유를 확인한 뒤 쓰기 권한 검토하기',
      text: '시범 운영 중에는 담당자가 평소 절차에 따라 내린 판단을 기록한 뒤 에이전트의 답변과 비교합니다. 결과가 다르면 같은 시점의 자료를 놓고 다시 대조합니다. 담당자가 파일 생성 후에 들어온 입금을 확인했다면 파일 제공 시각을 조정하거나 답변에서 기준 시각이 더 잘 보이게 만드는 방법을 시험합니다.\n\n담당자가 매번 다른 창에서 이의 신청 여부를 확인한다면 그 정보까지 보여 줄 권한이 있는지 검토합니다. 누가 기록을 갱신하는지, 신청이 취소된 뒤 언제 반영되는지도 확인합니다. 추가로 공개할 항목은 새 권한으로 심사하고 승인된 사례를 테스트에 넣습니다.\n\n발송까지 맡길 때는 수신자, 청구서와 실제 보낼 본문을 묶어 승인받습니다. 전송 직전에 입금 여부를 다시 조회합니다. 메일 시스템이 응답하지 않으면 발송 기록부터 찾아봅니다. 이미 전송됐을 가능성이 남아 있는 동안은 재시도를 보류하고 확인할 수 있는 사람에게 넘깁니다.',
    },
    {
      name: '부서 확대 전에 수동 복구 연습하기',
      text: '검증 환경에서 필수 항목이 빠진 파일로 장애를 재현합니다. 고객사 운영 담당자가 조회 기능을 끄고 수동 검토로 돌아간 뒤 영향을 받은 건을 찾고 자료 형식과 호환되는 버전을 복원하도록 합니다. 복구 방법은 배포 절차와 같은 저장소에 둡니다.\n\n구매팀이 발주 상태를 조회할 때 명령 형식과 배포 테스트는 재사용할 수 있습니다. 다만 구매팀에서 검수 완료로 끝나는 일이 재무팀에서는 대금 정산까지 이어질 수 있습니다. 부서별로 용어와 접근 권한을 새로 확인합니다. [FDE 프레임워크 선택 가이드](/guides/fde-agent-framework)와 OpenOnion의 [AI 전환 지원](https://openonion.ai/services/ai-transformation), [FDE 구축 서비스](https://openonion.ai/services/forward-deployed-engineers)를 참고하세요.',
    },
  ],
  faq: [
    ['기업 AI 네이티브 전환에 ERP 교체가 필수인가요?', '기존 ERP가 신뢰할 수 있는 원장이면 유지해도 됩니다. 입금과 청구서가 제대로 연결되지 않는다면 먼저 재무팀과 대사 절차를 정비해야 자동 조회에서도 믿을 만한 결과를 얻을 수 있습니다.'],
    ['사내 시스템을 CLI로 바꾼 효과는 어떻게 평가하나요?', '난이도가 비슷한 업무를 골라 답변 검증과 오류 수정, 장애 복구에 쓴 시간을 포함해 수작업과 비교합니다. 보류한 건도 다시 살펴보고 안전하게 멈춘 경우와 필요한 정보를 놓친 경우를 구분합니다.'],
    ['FDE Last Exam을 검수에 쓸 수 있나요?', 'FDE Last Exam은 ConnectOnion이 개발 중인 벤치마크입니다. 개별 기업의 운영 여부는 해당 기업의 접근 정책과 장부 기준에 따라 시험하고 현업 담당자가 직접 업무를 재개할 수 있는지 확인해 결정하세요.'],
  ],
  related: [
    ['FDE의 업무와 인수인계', '/ko/guides/forward-deployed-engineer'],
    ['FDE 프레임워크 선택 가이드(영어)', '/guides/fde-agent-framework'],
    ['CLI와 MCP 비교', '/ko/guides/cli-vs-mcp'],
  ],
  keywords: ['기업 AI 네이티브 전환', '레거시 ERP CLI 전환', 'AI 업무 아키텍처', '사내 시스템 구축', 'Sage ERP'],
  updated: '2026-12-27',
  checked: '입금 조회 실습은 로컬 예제 데이터를 사용합니다.',
}
