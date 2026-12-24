// After a build: which pages and strings still need a translation, and which
// translations are older than the English page.
//   npm run i18n:status [-- <locale>] [-- --strict]   (--strict: exit 1 when something is missing or stale)
import { readFileSync } from 'node:fs'
import { contentPages, handWrittenPages, LOCALES, readDoc } from '../../lib/i18n-content.mjs'
import { englishPages } from './extract.mjs'

const strict = process.argv.includes('--strict')
const only = process.argv.slice(2).find((a) => LOCALES.includes(a))
const pages = [...englishPages()].filter(([route]) => route !== '/guides') // the list of guides builds itself
const strings = JSON.parse(readFileSync('lib/i18n-strings.json', 'utf8'))
const nav = [...readFileSync('lib/navigation.ts', 'utf8').matchAll(/^\s+title: (['"])(.+?)\1,\n\s+href: '([^']+)'[\s\S]*?section: '([^']+)'/gm)].map((m) => ({ title: m[2], href: m[3], section: m[4] })).filter((n) => n.section !== 'Blog' && n.section !== 'Admin')
let open = 0
for (const locale of only ? [only] : LOCALES) {
  const hand = new Set(handWrittenPages().filter((p) => p.locale === locale).map((p) => p.route))
  const files = new Set(contentPages().filter((p) => p.locale === locale).map((p) => p.route))
  const missing = pages.filter(([route]) => !hand.has(route) && !files.has(route)).map(([route]) => route)
  const stale = pages.filter(([route, page]) => files.has(route) && readDoc(locale, route).source !== page.source).map(([route]) => route)
  const ui = Object.keys(strings.en.ui).filter((k) => !strings[locale].ui[k])
  const titles = nav.filter((n) => !strings[locale].nav.titles?.[n.href]).map((n) => n.href)
  const sections = [...new Set(nav.map((n) => n.section))].filter((s) => !strings[locale].nav.sections?.[s])
  open += missing.length + stale.length + ui.length + titles.length + sections.length
  console.log(`${locale}: ${pages.length - missing.length}/${pages.length} pages (${pages.filter(([route]) => hand.has(route)).length} written by hand), ${stale.length} out of date, ${ui.length} button texts, ${titles.length} menu titles and ${sections.length} menu sections missing`)
  const show = (name, list) => list.length && console.log(`  ${name}: ${only ? '\n    ' + list.join('\n    ') : list.slice(0, 5).join(', ') + (list.length > 5 ? `, … ${list.length - 5} more` : '')}`)
  show('missing', missing); show('out of date', stale); show('menu titles', titles); show('menu sections', sections); show('button texts', ui)
}
if (strict && open) process.exit(1)
