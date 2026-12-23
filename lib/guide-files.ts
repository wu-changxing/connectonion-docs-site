import { GUIDES, guideMarkdown } from './guides'
import { CLI_VS_MCP_I18N } from './guides-cli-vs-mcp-i18n'
import { GUIDES_ZH } from './guides-zh'

const guides = {
  en: GUIDES,
  zh: [...Object.values(GUIDES_ZH), CLI_VS_MCP_I18N.zh],
  ja: [CLI_VS_MCP_I18N.ja],
  ko: [CLI_VS_MCP_I18N.ko],
}
type Language = keyof typeof guides

function markdown(text: string) {
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}

export function guideFiles(lang: Language) {
  return guides[lang].map(({ slug }) => ({ file: slug + '.md' }))
}

export function serveGuide(lang: Language, file: string) {
  const guide = guides[lang].find(({ slug }) => slug + '.md' === file)
  return guide ? markdown(guideMarkdown(guide, lang)) : new Response(null, { status: 404 })
}

export function guideIndex(lang: 'en' | 'zh') {
  const title = lang === 'en' ? 'Connect your AI agent to your apps' : '把 AI 智能体接入你的应用'
  const prefix = lang === 'en' ? '' : '/zh'
  const links = guides[lang].map(({ title, slug, description }) =>
    `- [${title}](https://docs.connectonion.com${prefix}/guides/${slug}.md) — ${description}`
  )
  return markdown([`# ${title}`, '', ...links, ''].join('\n'))
}
