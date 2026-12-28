/**
 * "Do I need an MCP server?" and "Is there a skill?" for every app guide, in three
 * languages. One entry per guide, so a new bundled skill is one edit here. `skill`
 * names the bundled skill that covers the command; leave it out when there is none.
 */
import type { Guide } from './guides'

type AppCommand = { app: string; command: string; skill?: string }

const APPS: Record<string, AppCommand> = {
  'claude-code-gmail': { app: 'Gmail', command: 'co gmail', skill: 'co-google' },
  'claude-code-google-drive': { app: 'Google Drive', command: 'co gdrive', skill: 'co-google' },
  'claude-code-google-calendar': { app: 'Google Calendar', command: 'co gcalendar', skill: 'co-google' },
  'claude-code-youtube': { app: 'YouTube', command: 'co youtube', skill: 'co-google' },
  'claude-code-google-sheets': { app: 'Google Sheets', command: 'co gsheet' },
  'claude-code-outlook': { app: 'Outlook', command: 'co outlook', skill: 'co-mail-and-drive' },
  'claude-code-microsoft-teams': { app: 'Microsoft Teams', command: 'co teams' },
  'claude-code-onedrive': { app: 'OneDrive', command: 'co onedrive' },
  'claude-code-onenote': { app: 'OneNote', command: 'co onenote' },
  'claude-code-slack': { app: 'Slack', command: 'co slack', skill: 'co-slack' },
  'claude-code-telegram': { app: 'Telegram', command: 'co telegram' },
  'claude-code-discord': { app: 'Discord', command: 'co discord', skill: 'co-discord' },
  'claude-code-feishu': { app: 'Feishu', command: 'co feishu', skill: 'co-inbox' },
  'ai-agent-whatsapp': { app: 'WhatsApp', command: 'co whatsapp' },
  'claude-code-wechat': { app: 'WeChat', command: 'co wechat' },
  'claude-code-notion': { app: 'Notion', command: 'co notion', skill: 'co-notion' },
  'claude-code-obsidian': { app: 'Obsidian', command: 'co obsidian', skill: 'co-obsidian' },
  'claude-code-synology': { app: 'Synology NAS', command: 'co syno', skill: 'co-synology' },
  'claude-code-linear': { app: 'Linear', command: 'co linear', skill: 'co-linear' },
  'claude-code-jira': { app: 'Jira', command: 'co jira', skill: 'co-jira' },
  'claude-code-asana': { app: 'Asana', command: 'co asana', skill: 'co-asana' },
  'claude-code-granola': { app: 'Granola', command: 'co granola', skill: 'co-granola' },
  'claude-code-canny': { app: 'Canny', command: 'co canny', skill: 'co-canny' },
  'claude-code-tiktok': { app: 'TikTok', command: 'co tiktok', skill: 'co-tiktok' },
  'claude-code-figma': { app: 'Figma', command: 'co figma' },
  'claude-code-hubspot': { app: 'HubSpot', command: 'co hubspot' },
  'claude-code-gitlab': { app: 'GitLab', command: 'co gitlab' },
  'claude-code-shopify': { app: 'Shopify', command: 'co shopify' },
  'claude-code-salesforce': { app: 'Salesforce', command: 'co salesforce' },
  'claude-code-stripe': { app: 'Stripe', command: 'co stripe' },
  'claude-code-confluence': { app: 'Confluence', command: 'co confluence' },
  'claude-code-trello': { app: 'Trello', command: 'co trello' },
  'claude-code-todoist': { app: 'Todoist', command: 'co todoist' },
  'claude-code-clickup': { app: 'ClickUp', command: 'co clickup' },
  'claude-code-airtable': { app: 'Airtable', command: 'co airtable' },
  'claude-code-zendesk': { app: 'Zendesk', command: 'co zendesk' },
  'claude-code-cloudflare': { app: 'Cloudflare', command: 'co cloudflare' },
  'claude-code-google-search-console': { app: 'Google Search Console', command: 'co gsc' },
  'claude-code-google-analytics': { app: 'Google Analytics', command: 'co ga4' },
  'claude-code-anki': { app: 'Anki', command: 'co anki' },
  'claude-code-imessage': { app: 'iMessage', command: 'co imessage' },
  'claude-code-linkedin': { app: 'LinkedIn', command: 'co linkedin' },
}

const ZH_NAMES: Record<string, string> = { Feishu: '飞书', WeChat: '微信', 'Synology NAS': '群晖 NAS ', 'Google Calendar': ' Google 日历' }
const JA_NAMES: Record<string, string> = { 'Google Calendar': 'Google カレンダー' }

const zhName = (app: string) => ZH_NAMES[app] ?? ` ${app} `

/** Reuse the guide's app for its CLI reference and agent-specific variants. */
export function installationApp(path: string, lang: string) {
  const [, section, slug] = path.split('/')
  if (!slug) return
  const key = section === 'cli'
    ? Object.keys(APPS).find((key) => APPS[key].command === 'co ' + slug)
    : section === 'guides'
      ? slug.replace(/^(codex|opencode|hermes-agent|grok-bot|muse|workbuddy|claude-duet)-/, 'claude-code-')
      : undefined
  if (!key || !Object.hasOwn(APPS, key)) return
  const { app, command } = APPS[key]
  const name = lang === 'zh' ? zhName(app).trimEnd() : lang === 'ja' ? JA_NAMES[app] ?? app : app
  return { app: name, command, guide: `/guides/${key}` }
}

function mcpAnswer({ app, command }: AppCommand, lang: string): [string, string] {
  if (lang === 'zh') {
    return [
      `需要装${zhName(app)}的 MCP 服务器吗？`,
      `不需要。\`${command}\` 是一条普通命令，用法写在 \`${command} --help\` 里，有 shell 的智能体都能运行。已经在用的 MCP 服务器可以留着，见 [CLI 与 MCP 对比](/zh/guides/cli-vs-mcp)。`,
    ]
  }
  if (lang === 'ja') {
    return [
      `${JA_NAMES[app] ?? app} の MCP サーバーは必要ですか？`,
      `いいえ。\`${command}\` は普通のコマンドです。使い方は \`${command} --help\` に書かれていて、シェルを使えるエージェントなら実行できます。すでに使っている MCP サーバーはそのままで構いません。[CLI と MCP の比較](/ja/guides/cli-vs-mcp)をご覧ください。`,
    ]
  }
  return [
    `Do I need a ${app} MCP server?`,
    `No. \`${command}\` is an ordinary command. \`${command} --help\` explains it, and any agent with a shell can run it. If you already use an MCP server, you can keep it. See [CLI vs MCP](/guides/cli-vs-mcp).`,
  ]
}

function skillAnswer({ app, command, skill }: AppCommand, lang: string): [string, string] {
  if (lang === 'zh') {
    return [
      `有${zhName(app)}的 skill 吗？`,
      skill
        ? `有，叫 \`${skill}\`。运行 \`co skills link\`，它就会装进 Claude Code 和 Codex，让它们知道什么时候该用 \`${command}\`。不装也能用，直接让智能体运行命令就行。`
        : `目前没有单独的 skill。让智能体先看 \`${command} --help\`，就知道怎么用了。`,
    ]
  }
  if (lang === 'ja') {
    return [
      `${JA_NAMES[app] ?? app} 用の Skill はありますか？`,
      skill
        ? `はい、\`${skill}\` です。\`co skills link\` を実行すると Claude Code と Codex に追加され、\`${command}\` を使う場面が伝わります。Skill がなくても、エージェントにコマンドの実行を頼めば使えます。`
        : `専用の Skill はまだありません。エージェントに \`${command} --help\` を読むよう頼めば、使い方が分かります。`,
    ]
  }
  return [
    `Is there a skill for ${app}?`,
    skill
      ? `Yes, \`${skill}\`. Run \`co skills link\` to add it to Claude Code and Codex, so they know when to use \`${command}\`. It is optional: an agent can also run the command when you ask.`
      : `Not yet. Ask your agent to read \`${command} --help\`, which explains every option.`,
  ]
}

/** The guide with those questions added to its FAQ. A page that already compares itself with MCP keeps its own answer. */
export function withSkillAnswers(guide: Guide, lang: string): Guide {
  const app = APPS[guide.slug]
  if (!app) return guide
  const comparesMcp = guide.faq.some(([question]) => question.includes('MCP'))
  return { ...guide, faq: [...guide.faq, ...(comparesMcp ? [] : [mcpAnswer(app, lang)]), skillAnswer(app, lang)] }
}
