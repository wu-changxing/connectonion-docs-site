import { fdeKo } from './guides-forward-deployed-engineer'
import { transformationKo } from './guides-ai-native-enterprise-transformation'
import { SEARCH_GUIDES } from './guides-search'
import { GUIDES_ZH_SEARCH } from './guides-zh-search'
import { deepSeekJa } from './guides-deepseek'
import { MATRIX_JA } from './guides-matrix-ja'
import { MUSE_GUIDES_JA } from './guides-muse'
import { GUIDES_JA } from './guides-ja'
import { GUIDES, guideMarkdown } from './guides'
import { CLI_VS_MCP_I18N } from './guides-cli-vs-mcp-i18n'
import { GUIDES_ZH } from './guides-zh'
import { GUIDES_ZH_TERMS } from './guides-terms-zh'
import type { Locale } from './i18n'
import { contentPages, readDoc } from './i18n-content.mjs'
import { ui } from './ui'

export const japaneseGuides = [...Object.values(GUIDES_JA), ...Object.values(MATRIX_JA), ...Object.values(MUSE_GUIDES_JA), CLI_VS_MCP_I18N.ja, deepSeekJa]

export const koreanGuides = [CLI_VS_MCP_I18N.ko, fdeKo, transformationKo]

const guides = {
  en: [...GUIDES, ...SEARCH_GUIDES],
  zh: [...Object.values(GUIDES_ZH), ...Object.values(GUIDES_ZH_SEARCH), ...Object.values(GUIDES_ZH_TERMS), CLI_VS_MCP_I18N.zh],
  ja: japaneseGuides,
  ko: koreanGuides,
}
type Language = keyof typeof guides

/** Guides translated as a file, content/<locale>/guides/<slug>.md, as cards and as Markdown. */
export function contentGuides(lang: Locale) {
  return contentPages().filter(({ locale, route }) => locale === lang && route.startsWith('/guides/')).map(({ route }) => {
    const page = readDoc(lang, route)
    const lead = page.lead ? page.lead + '\n\n' : ''
    return { slug: route.slice('/guides/'.length), title: page.heading, description: page.description, markdown: `# ${page.heading}\n\n${lead}${page.body}` }
  })
}

/** The title of a guide that has a page in this language. */
export function guideTitle(slug: string, lang: Locale): string {
  const own = lang in guides ? guides[lang as Language].find((g) => g.slug === slug) : undefined
  return own ? own.title : readDoc(lang, `/guides/${slug}`).heading
}

function markdown(text: string) {
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}

export function guideFiles(lang: Language) {
  return [...guides[lang], ...contentGuides(lang)].map(({ slug }) => ({ file: slug + '.md' }))
}

export function serveGuide(lang: Language, file: string) {
  const guide = guides[lang].find(({ slug }) => slug + '.md' === file)
  if (guide) return markdown(guideMarkdown(guide, lang))
  const page = contentGuides(lang).find(({ slug }) => slug + '.md' === file)
  return page ? markdown(page.markdown) : new Response(null, { status: 404 })
}

export function guideIndex(lang: Language) {
  const title = lang === 'en' ? 'Connect your AI agent to your apps' : lang === 'ja' ? 'アプリ連携と CLI の使い方' : lang === 'ko' ? ui('ko').guidesTitle : '把 AI 智能体接入你的应用'
  const prefix = lang === 'en' ? '' : '/' + lang
  const links = [...guides[lang], ...contentGuides(lang)].map(({ title, slug, description }) =>
    `- [${title}](https://docs.connectonion.com${prefix}/guides/${slug}.md) — ${description}`
  )
  return markdown([`# ${title}`, '', ...links, ''].join('\n'))
}
