// Runs at the start of every build. Finds the translated pages and strings and
// writes the two files the site reads:
//   lib/translated-docs.json  { "/quickstart": ["zh", "ja"], … }
//   lib/i18n-strings.json     menu, sidebar and button text per language
// Do not edit those by hand: add content/<locale>/<path>.md and build.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { BLOG_TOPICS, getTranslatedPosts } from '../../lib/blog-content.mjs'
import { contentPages, englishRoutes, handWrittenPages, isTranslatable, LOCALES, translatedFiles } from '../../lib/i18n-content.mjs'

const json = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined)

const strings = Object.fromEntries(['en', ...LOCALES].map((l) => [l, { ui: json(`content/${l}/ui.json`) ?? {}, nav: json(`content/${l}/nav.json`) ?? {} }]))

const english = new Set(englishRoutes())
// Pages written for one language, with no English page: { "/guides/wechat-group-summary": "zh" }.
const localOnly = json('lib/local-only-docs.json') ?? {}
const pages = new Map()
const add = ({ locale, route }) => pages.set(route, (pages.get(route) ?? new Set()).add(locale))
for (const page of handWrittenPages()) {
  if (!english.has(page.route) && localOnly[page.route] !== page.locale) throw new Error(`app/${page.locale}${page.route} translates a page that does not exist: ${page.route}`)
  add(page)
}
// One [slug] page serves every blog topic and post of a language.
for (const locale of LOCALES.filter((l) => existsSync(`app/${l}/blog/[slug]/page.tsx`))) {
  for (const topic of BLOG_TOPICS) add({ locale, route: `/blog/topics/${topic.slug}` })
  for (const post of getTranslatedPosts(locale)) add({ locale, route: `/blog/${post.slug}` })
}
const files = contentPages()
files.forEach(add)
for (const { locale, route } of translatedFiles()) {
  if (!isTranslatable(route) || !english.has(route)) console.warn(`content/${locale}${route}.md is not used: there is no English page at ${route}`)
}
// The list of guides builds itself once a language has a guide and the list's own words.
for (const locale of LOCALES) {
  if (!pages.get('/guides')?.has(locale) && strings[locale].ui.guidesTitle && files.some((p) => p.locale === locale && p.route.startsWith('/guides/'))) add({ locale, route: '/guides' })
}

const lines = [...pages].sort(([a], [b]) => (a < b ? -1 : 1)).map(([route, set]) => `  ${JSON.stringify(route)}: ${JSON.stringify(LOCALES.filter((l) => set.has(l)))}`)
const save = (file, text) => { if (!existsSync(file) || readFileSync(file, 'utf8') !== text) writeFileSync(file, text) }
save('lib/translated-docs.json', `{\n${lines.join(',\n')}\n}\n`)
save('lib/i18n-strings.json', JSON.stringify(strings, null, 1) + '\n')
console.log(`Translated docs: ${lines.length} pages, ${LOCALES.map((l) => `${l} ${[...pages.values()].filter((s) => s.has(l)).length}`).join(', ')}`)
