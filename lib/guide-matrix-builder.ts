import type { Guide, GuideStep } from './guides'

const agents = {
  codex: ['Codex', 'codex exec'],
  'hermes-agent': ['Hermes Agent', 'hermes chat --oneshot -q'],
  opencode: ['OpenCode', 'opencode run'],
} as const

// Each probe runs without a write, a user-supplied ID or a message to consume.
const apps = {
  wechat: ['WeChat', '', 'wechat doctor'],
  feishu: ['Feishu / Lark', 'co auth feishu', 'feishu groups'],
  whatsapp: ['WhatsApp', 'co whatsapp listen', 'whatsapp check'],
  gmail: ['Gmail', 'co auth google', 'gmail inbox'],
  'google-drive': ['Google Drive', 'co auth google', 'gdrive search roadmap'],
  outlook: ['Outlook', 'co auth microsoft', 'outlook inbox'],
  slack: ['Slack', 'co auth slack', 'slack channels'],
  telegram: ['Telegram', '', 'telegram check'],
  notion: ['Notion', 'co auth notion', 'notion pages'],
  'google-calendar': ['Google Calendar', 'co auth google', 'gcalendar today'],
  youtube: ['YouTube', 'co auth google', 'youtube list @YouTube'],
} as const

type Agent = keyof typeof agents
type App = keyof typeof apps
export type AppCopy = Record<App, {
  name?: string
  setup: string
  output: string
  limit: [string, string]
  tasks: Record<Agent, string>
}>
export type Instructions = {
  install: string
  skills: string
  configure: string
  test: string
  ask: string
  only: string
  codex: string
  verify: string
  expected: string
  tested: string
  hermes: string
  discover: string
  opencode: string
  list: string
  hub: string
  whatsapp: string
  wechat: string
  checked: string
}

function setup(agent: Agent, probe: string, t: Instructions): GuideStep[] {
  switch (agent) {
    case 'codex':
      return [
        { name: t.configure, text: t.codex, lang: 'python',
          code: `prefix_rule(pattern=${JSON.stringify(probe.split(' '))}, decision="prompt")` },
        { name: t.verify, text: t.expected,
          code: `codex execpolicy check --rules ~/.codex/rules/default.rules -- ${probe}` },
      ]
    case 'hermes-agent':
      return [
        { name: t.configure, text: t.hermes, lang: 'yaml', code: 'skills:\n  external_dirs:\n    - ~/.claude/skills' },
        { name: t.verify, text: t.discover, code: 'hermes skills list | grep co-' },
      ]
    case 'opencode':
      return [{ name: t.configure, text: t.opencode, code: `opencode run "${t.list}"` }]
  }
}

export function buildMatrix(lang: 'en' | 'zh' | 'ja', copy: AppCopy, t: Instructions): Guide[] {
  const links = lang === 'zh' ? '/zh/guides' : '/guides'
  const comparison = (lang === 'en' ? '' : '/' + lang) + '/guides/cli-vs-mcp'
  return (Object.keys(agents) as Agent[]).flatMap(agent =>
    (Object.keys(apps) as App[]).map((app): Guide => {
      const [name, run] = agents[agent]
      const [defaultName, auth, command] = apps[app]
      const { name: label = defaultName, setup: connect, output, limit, tasks } = copy[app]
      const cli = command.split(' ')[0]
      const probe = 'co ' + command
      const task = tasks[agent]
      const whatsappEn = lang === 'en' && app === 'whatsapp'
      const title = whatsappEn
        ? `How to connect ${name} to WhatsApp`
        : {
            en: `How do I connect ${name} to ${label}?`,
            zh: `${name} 接入 ${label} 怎么做？`,
            ja: `${name} ${label} 連携の手順は？`,
          }[lang]
      const example = `${run} "${t.only} [${probe}] ${task}"`
      const equivalent = app === 'whatsapp' ? 'ai-agent-whatsapp' : 'claude-code-' + app
      const install = app === 'whatsapp' ? "pip install 'connectonion[whatsapp]'" : 'pip install connectonion'
      const first = auth || probe
      const answer = {
        en: `To connect ${name} to ${label}, run \`${first}\` after setup. Then try this read-only request with \`${run}\`. “${task}”`,
        zh: `让 ${name} 接入 ${label}，配置好后先在终端运行 \`${first}\`。接着用 \`${run}\` 试试这个只读任务：“${task}”`,
        ja: `${name} と ${label} を連携するには、設定後に \`${first}\` を実行します。次に \`${run}\` で読み取り専用の依頼を試します。「${task}」`,
      }[lang]
      const faqAnswer = {
        en: `Run \`co skills link\`, then verify \`${probe}\` in a terminal before asking ${name} to run it. ${output}`,
        zh: `运行 \`co skills link\`，再到终端试一下 \`${probe}\`，确认结果后再交给 ${name}。${output}`,
        ja: `\`co skills link\` を実行し、ターミナルで \`${probe}\` の結果を確認してから ${name} に任せます。${output}`,
      }[lang]
      const related: Guide['related'] = [
        [`${name} — ${t.hub}`, `${links}/connect-${agent}-to-apps`],
        [app === 'whatsapp' ? t.whatsapp : 'Claude Code × ' + label, `${links}/${equivalent}`],
        ['CLI vs MCP', comparison],
        [whatsappEn ? 'WhatsApp command-line reference' : 'co ' + cli, '/cli/' + cli],
      ]
      if (app === 'wechat') related.push([t.wechat, `${links}/wechat-ai-agent`])
      return {
        slug: agent + '-' + app,
        title,
        seoTitle: whatsappEn ? `Connect ${name} to WhatsApp | ConnectOnion` : title + ' | ConnectOnion',
        description: whatsappEn
          ? `Connect ${name} to WhatsApp with co whatsapp. Link a dedicated number, read unread messages and require approval before sending.`
          : answer.replaceAll('`', ''),
        answer: whatsappEn
          ? `See the [WhatsApp CLI](/cli/whatsapp) for the command reference. ${answer}`
          : answer,
        steps: [
          { name: `${name} × ${label} — CLI, MCP, Skills`, text: t.skills + ' ' + t.install,
            code: `${install}\nco init\nco skills link` },
          { name: label, text: connect, code: auth || undefined },
          { name: t.test, text: output, code: probe },
          ...setup(agent, probe, t),
          { name: `${t.ask} ${name}`, text: task, code: example },
        ],
        faq: [[title, faqAnswer], limit],
        related,
        keywords: [title, `${name} ${label} MCP`, `${name} ${label} skills`, probe],
        updated: whatsappEn ? '2027-01-01' : '2026-12-23',
        checked: agent === 'codex' ? t.checked + ' ' + t.tested : t.checked,
      }
    }),
  )
}
