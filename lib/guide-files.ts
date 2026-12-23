import { SEARCH_GUIDES } from './guides-search'
import { GUIDES_ZH_SEARCH } from './guides-zh-search'
import { deepSeekJa } from './guides-deepseek'
import { MATRIX_JA } from './guides-matrix-ja'
import { MUSE_GUIDES_JA } from './guides-muse'
import { GUIDES_JA } from './guides-ja'
import { GUIDES, guideMarkdown } from './guides'
import { CLI_VS_MCP_I18N } from './guides-cli-vs-mcp-i18n'
import { GUIDES_ZH } from './guides-zh'

export const japaneseGuides = [...Object.values(GUIDES_JA), ...Object.values(MATRIX_JA), ...Object.values(MUSE_GUIDES_JA), CLI_VS_MCP_I18N.ja, deepSeekJa]

const guides = {
  en: [...GUIDES, ...SEARCH_GUIDES],
  zh: [...Object.values(GUIDES_ZH), ...Object.values(GUIDES_ZH_SEARCH), CLI_VS_MCP_I18N.zh],
  ja: japaneseGuides,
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

export function guideIndex(lang: 'en' | 'zh' | 'ja') {
  const title = lang === 'en' ? 'Connect your AI agent to your apps' : lang === 'ja' ? 'アプリ連携と CLI の使い方' : '把 AI 智能体接入你的应用'
  const prefix = lang === 'en' ? '' : '/' + lang
  const links = guides[lang].map(({ title, slug, description }) =>
    `- [${title}](https://docs.connectonion.com${prefix}/guides/${slug}.md) — ${description}`
  )
  return markdown([`# ${title}`, '', ...links, ''].join('\n'))
}
