// After `npm run build`: write the English text of every page to .i18n/en, one
// Markdown file per page, with code blocks as {{code:N}}. Translate those files.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pageToMarkdown } from './html-to-markdown.mjs'
import { formatDoc, isTranslatable, sourceHash, withoutCode } from '../../lib/i18n-content.mjs'

/** Pages whose list only appears after a click; their Markdown twin has all of it. */
const FROM_MARKDOWN = { '/threat-model': 'public/threat-model.md' }

/** The id of every heading in the Markdown, in order: the page's own, else the
 *  one components/OnThisPage.tsx gives it in the browser. */
function headingIds(body, known) {
  const left = [...known]
  const used = new Map()
  return withoutCode(body).split('\n').filter((l) => /^#{2,6} /.test(l)).map((line) => {
    const title = line.replace(/^#+ /, '')
    const at = left.findIndex(([t]) => t === title)
    const own = at < 0 ? '' : left.splice(0, at + 1).at(-1)[1]
    const slug = own || title.replace(/[`*]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, '-').slice(0, 60) || 'section'
    const n = used.get(slug) ?? 0
    used.set(slug, n + 1)
    return n ? `${slug}-${n + 1}` : slug
  })
}

export function englishPages(root = '.next/server/app') {
  const pages = new Map()
  for (const file of readdirSync(root, { recursive: true })) {
    if (!String(file).endsWith('.html') || String(file).startsWith('_')) continue
    const route = '/' + String(file).slice(0, -5)
    if (!isTranslatable(route)) continue
    const html = readFileSync(join(root, String(file)), 'utf8')
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue
    const { title, description, heading, lead, body, anchors } = pageToMarkdown(html)
    const twin = FROM_MARKDOWN[route] && readFileSync(FROM_MARKDOWN[route], 'utf8').replace(/^# .*\n+/, '')
    const doc = { title, description, heading, lead, body: twin || body }
    pages.set(route, { ...doc, source: sourceHash(doc), anchors: headingIds(doc.body, anchors) })
  }
  return pages
}

if (process.argv[1]?.endsWith('extract.mjs')) {
  const out = process.argv[2] ?? '.i18n/en'
  const pages = englishPages()
  for (const [route, doc] of pages) {
    const file = join(out, route.slice(1) + '.md')
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, formatDoc({ ...doc, anchors: undefined, body: withoutCode(doc.body) }))
  }
  console.log(`${pages.size} English pages → ${out}`)
}
