// Translated docs live in content/<locale>/<path>.md: front matter, then the
// article in Markdown. One file is one page. Nothing else has to be registered:
// scripts/i18n/sync.mjs finds the files at the start of every build.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const LOCALES = ['zh', 'ja', 'ko', 'es', 'fr', 'de', 'pt-br']
export const HREFLANG = { zh: 'zh-CN', ja: 'ja', ko: 'ko', es: 'es', fr: 'fr', de: 'de', 'pt-br': 'pt-BR' }

/** Not translated: release notes, the journal, internal and review pages. */
const ENGLISH_ONLY = /^\/(blog|releases\/|evidence|design-evidence|website-maintenance|dashboard|cli\/rem$|rem\/demo|roadmap$)/
const hasPrefix = (route) => LOCALES.some((l) => route === `/${l}` || route.startsWith(`/${l}/`))
export const isTranslatable = (route) => route !== '/' && route !== '/index' && !ENGLISH_ONLY.test(route) && !hasPrefix(route)

const FIELDS = ['title', 'description', 'heading', 'lead']

/** @returns {{ title: string, description: string, heading: string, lead?: string, source?: string, anchors?: string[], body: string }} */
export function parseDoc(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n+([\s\S]*)$/)
  if (!m) throw new Error('missing front matter')
  /** @type {any} */
  const doc = { body: m[2] }
  for (const line of m[1].split('\n')) {
    const at = line.indexOf(': ')
    if (at > 0) doc[line.slice(0, at)] = JSON.parse(line.slice(at + 2))
  }
  return doc
}
export function formatDoc(doc) {
  const keys = [...FIELDS, 'source', 'anchors'].filter((k) => doc[k] !== undefined && doc[k] !== '')
  return `---\n${keys.map((k) => `${k}: ${JSON.stringify(doc[k])}`).join(/*turbopackIgnore: true*/ '\n')}\n---\n\n${doc.body.trim()}\n`
}

/** Changes when the English page changes, so a stale translation can be found. */
export const sourceHash = (doc) => createHash('sha1').update(JSON.stringify([...FIELDS.map((k) => doc[k] ?? ''), doc.body.trim()])).digest('hex').slice(0, 12)

const FENCE = /^( *)```[^\n]*\n[\s\S]*?\n\1```$/gm
export const codeBlocks = (body) => body.match(FENCE) ?? []
export function withoutCode(body) {
  let i = 0
  return body.replace(FENCE, (_, indent) => `${indent}{{code:${++i}}}`)
}

/** Every translation file on disk: [{ locale, route }]. */
export function translatedFiles(root = 'content') {
  const out = []
  for (const locale of LOCALES) {
    const dir = join(/*turbopackIgnore: true*/ root, locale)
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir, { recursive: true })) {
      if (String(file).endsWith('.md')) out.push({ locale, route: '/' + String(file).slice(0, -3).replaceAll('\\', '/') })
    }
  }
  return out.sort((a, b) => (a.route + a.locale < b.route + b.locale ? -1 : 1))
}
export function readDoc(locale, route, root = 'content') {
  const doc = parseDoc(readFileSync(join(/*turbopackIgnore: true*/ root, locale, route.slice(1) + '.md'), 'utf8'))
  // Titles are shown as plain text, so the backticks of `co gmail` would show too.
  for (const k of FIELDS) if (k !== 'body' && doc[k]) doc[k] = doc[k].replaceAll('`', '')
  return doc
}

const pageFile = (route) => join(/*turbopackIgnore: true*/ 'app', route.slice(1), 'page.tsx')
/** English pages with a file of their own, as routes. */
export const englishRoutes = () =>
  readdirSync(/*turbopackIgnore: true*/ 'app', { recursive: true })
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => f.endsWith('/page.tsx') && !f.includes('[') && !f.includes('('))
    .map((f) => '/' + f.slice(0, -'/page.tsx'.length))
    .filter((route) => !hasPrefix(route) && !/^\/(evidence|design-evidence)/.test(route))
    .sort()
/** Hand-written translated pages, app/<locale>/<path>/page.tsx: [{ locale, route }]. */
export const handWrittenPages = () =>
  LOCALES.flatMap((locale) =>
    !existsSync(join(/*turbopackIgnore: true*/ 'app', locale)) ? [] : readdirSync(join(/*turbopackIgnore: true*/ 'app', locale), { recursive: true })
      .map((f) => String(f).replaceAll('\\', '/'))
      .filter((f) => f.endsWith('/page.tsx') && !f.includes('['))
      .map((f) => ({ locale, route: '/' + f.slice(0, -'/page.tsx'.length) })))
/** Translation files that become pages: the English page exists, and no page in app/ is already at that address. */
export function contentPages() {
  return translatedFiles().filter(({ locale, route }) => isTranslatable(route) && existsSync(pageFile(route)) && !existsSync(pageFile(`/${locale}${route}`)))
}
