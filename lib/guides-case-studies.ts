import type { Guide } from './guides'

const invoice = 'python invoice_status.py --help\npython invoice_status.py INV-42\npython invoice_status.py INV-99'
const wechat = 'co wechat doctor\nco wechat\nco wechat read 1 --limit 50'

export const caseStudies: Guide = {
  slug: 'case-studies',
  collection: true,
  title: 'ConnectOnion Case Studies',
  seoTitle: 'ConnectOnion Case Studies | Sage ERP, WeChat and Handoff',
  description: 'See how agents check Sage invoice status, summarize a WeChat group on macOS and hand a Claude Code session to a teammate using Codex.',
  updated: '2026-12-23',
  checked: 'Commands checked against local co help and the Headless agents sample.',
  answer: 'Pick the task you want to try. Each case shows what the agent can read, what it returns and where you need to intervene.\n\n- [Check a payment without navigating the ERP](#sage-erp-invoice-lookup)\n- [Find open questions in a busy group](#wechat-group-brief)\n- [Pass an investigation to a teammate](#claude-code-to-codex)',
  steps: [
    {
      name: 'Sage ERP invoice lookup',
      text: 'In the [Sage ERP rewrite](https://github.com/wu-changxing/connectonion-docs-site/issues/388), browser automation relied on screenshots. A moved field could break the sequence of clicks. The customer replaced that workflow with a CLI the agent could call directly.\n\n**Try a read-only lookup.** Save the sample from [Headless agents](/guides/headless-agents) as `invoice_status.py`. The agent reads `--help`, passes one invoice ID and gets text back. A finance analyst can rerun the same command, and a test can check the result. The sample returns `part paid` for `INV-42` and an error for `INV-99`. An unavailable invoice tells you nothing about whether to chase payment.\n\nThe example uses local sample data. The customer owns the wrapper and controls access to live records. ConnectOnion ships no Sage command.',
      code: invoice,
    },
    {
      name: 'WeChat group brief',
      text: 'After a long discussion, which decisions still need an owner? [co wechat](/cli/wechat) runs only on macOS and reads your own local WeChat history. Ask the agent to list decisions, owners and unresolved questions with message timestamps. Leave the owner blank when nobody volunteered. The command is read-only and cannot post the brief.\n\n**Check coverage first.** The first run may request folder access and start key capture, which can quit WeChat and open a re-signed copy. Review the [setup risks](/guides/claude-code-wechat) before proceeding. The coverage line names databases without keys. Flag any gaps in the brief. Replace `1` below with the group number from the list and share only messages your model is allowed to process.',
      code: wechat,
    },
    {
      name: 'Claude Code to Codex',
      text: 'A teammate picking up a failing test needs the attempts that already failed. From the project directory, use the experimental [co handoff](/cli/handoff) to prepare the Claude Code session for their Codex. Replace `corin` with their contact. The task description focuses the draft, but the draft can include the entire conversation.\n\n**Preview before sending.** `send` saves a local draft and previews it by default. Check the recipient, messages and code. Only after approval, use `co handoff send corin --draft DRAFT_ID --yes` with the ID you reviewed. The handoff is encrypted on your machine. Your teammate opens the prompt in Codex and accepts it to continue.',
      code: 'co handoff send corin "Investigate the failing login test" --agent claude',
    },
  ],
  faq: [
    ['Can the invoice check send a reminder?', 'No. The sample only reads status. Keep any reminder in a separate operation with its own approval.'],
    ['How do I share less than a full session?', 'Write the relevant findings in a file and preview with `co handoff send corin --from-file notes.md --no-code`. Review the notes for sensitive details.'],
  ],
  related: [
    ['Build the sample invoice command', '/guides/headless-agents'],
    ['Read WeChat with Codex', '/guides/codex-wechat'],
    ['WeChat commands and coverage', '/cli/wechat'],
    ['Move a session between Claude Code and Codex', '/guides/claude-code-codex-handoff'],
    ['Handoff encryption and acceptance', '/cli/handoff'],
  ],
  keywords: ['ConnectOnion case studies', 'Sage ERP', 'co wechat', 'co handoff', 'Claude Code', 'Codex'],
}

export const caseStudiesZh: Guide = {
  slug: 'case-studies',
  collection: true,
  title: 'ConnectOnion 实战案例',
  seoTitle: 'ConnectOnion 实战案例｜Sage ERP 查账、微信群摘要与编程会话交接',
  description: '用命令行查 Sage ERP 发票的收款状态，在 Mac 上整理微信群里还没敲定的事，把 Claude Code 的排查记录加密交给用 Codex 的同事。',
  updated: '2026-12-23',
  checked: '命令已对照本机 co 帮助和英文指南中的发票查询示例核对。',
  answer: '催款前要核对到账情况，在项目群里得弄清谁来跟进，换人排查故障时还要交代试过哪些办法。你可以按手头的任务，直接跳到对应的案例。\n\n- [这张发票还差款吗？](#sage-erp)\n- [群里定了什么，谁来跟进？](#mac)\n- [同事接手后，怎么接着查？](#claude-code-codex)',
  steps: [
    {
      name: '在 Sage ERP 里查收款状态',
      text: '一家企业原先靠浏览器截图定位字段，页面布局一变，自动化程序就可能点错地方。为此，客户把这套 [Sage ERP 流程](https://github.com/wu-changxing/connectonion-docs-site/issues/388)改写成智能体可以直接调用的命令。ConnectOnion 没有内置 Sage 命令，这层接口由客户自行维护，并由客户决定谁能查账。\n\n把[无头智能体指南里的脚本](/guides/headless-agents)保存为 `invoice_status.py`，就能用**样例数据**查询发票。智能体先读 `--help` 了解参数，每次传入一张发票的编号，得到的文本结果便于财务人员复查，也方便工程师编写测试。查询 `INV-42` 会返回 `part paid`（已收部分款项），最后一条命令则故意用一个不存在的编号演示报错。遇到查无记录的情况，先核实原因，别据此催款。',
      code: invoice,
    },
    {
      name: '在 Mac 上整理微信群待办',
      text: '项目群里有人提议下周上线，大家讨论了半天。要查清上线日期是否已经敲定，可以让智能体把「已定事项」「负责人」「还要确认的问题」分开列出，每条附上原消息的时间，还没人接手的事标为「待认领」。\n\n[co wechat](/cli/wechat) 仅支持 macOS，只读这台 Mac 上你自己的微信记录，不能往群里发消息。首次运行时，程序可能需要你授权访问文件夹并获取数据库密钥。请先阅读[操作风险](/zh/guides/claude-code-wechat)，因为获取密钥时，程序可能会退出微信并打开重新签名的副本。\n\n列表末尾的**覆盖情况**会逐一列出缺少密钥的数据库，如果记录不全，请在摘要里注明缺口。把最后一行的 `1` 换成目标群的序号，只让模型处理你有权分享的消息。',
      code: wechat,
    },
    {
      name: '把 Claude Code 的排查记录交给用 Codex 的同事',
      text: '登录测试一直没通过，交班时得让接手的同事知道你已经试过哪些办法，排查卡在了哪一步。在项目目录里运行实验性命令 [co handoff](/cli/handoff)，把 `corin` 换成同事的联系人名称。\n\n即使指定了任务名，草稿里仍可能包含整段对话，因此发送前务必**核对草稿**。`send` 默认只在本机生成并预览草稿，请逐项检查收件人、原话和代码，确认可以分享后，把预览里的编号填到 `DRAFT_ID`，再执行 `co handoff send corin --draft DRAFT_ID --yes`。交接内容在本机加密后才会发出，同事在 Codex 里打开并接受交接提示，便能接着排查。',
      code: 'co handoff send corin "排查登录测试失败的原因" --agent claude',
    },
  ],
  faq: [
    ['只想交接排查结论，怎么避免带上整段对话？', '把结论写进 `notes.md`，用 `co handoff send corin --from-file notes.md --no-code` 预览，发送前再检查一遍文件中是否含有敏感信息。'],
    ['群摘要里没提到某件事，就说明没人讨论过吗？', '示例只读取最近 50 条可读消息，单凭摘要无法判断群里是否讨论过这件事，还得核对群号、消息时间和数据库覆盖情况。'],
  ],
  related: [
    ['Sage 发票查询脚本', '/guides/headless-agents'],
    ['让 Codex 读取微信聊天记录', '/zh/guides/codex-wechat'],
    ['微信命令与数据覆盖范围', '/cli/wechat'],
    ['在 Claude Code 和 Codex 之间交接会话', '/zh/guides/claude-code-codex-handoff'],
    ['会话交接与加密说明', '/cli/handoff'],
  ],
  keywords: ['ConnectOnion 实战案例', 'Sage ERP', '微信群摘要', 'co wechat', '会话交接', 'co handoff', 'Claude Code', 'Codex'],
}
