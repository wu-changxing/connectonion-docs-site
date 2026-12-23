// The browser-language redirect, case by case. No browser needed.
import { localeRedirect } from '../../lib/locale-redirect.mjs'

const home = { en: '/', 'zh-CN': '/zh', ja: '/ja', 'pt-BR': '/pt-br', 'x-default': '/' }
const doc = { en: '/quickstart', 'zh-CN': '/zh/quickstart', ja: '/ja/quickstart', 'x-default': '/quickstart' }
const failures = []
const check = (name, visit, to, seen) => {
  const got = localeRedirect(visit)
  if (got.to !== to || got.seen !== seen) failures.push(`${name}: got ${JSON.stringify(got)}, expected ${JSON.stringify({ to, seen })}`)
}

check('first visit to the home, Japanese browser', { path: '/', alternates: home, languages: ['ja', 'en-US'] }, '/ja', true)
check('first visit to a doc, Chinese browser', { path: '/quickstart', alternates: doc, languages: ['zh-CN', 'zh'] }, '/zh/quickstart', true)
check('a trailing slash is the same address', { path: '/quickstart/', alternates: doc, languages: ['ja'] }, '/ja/quickstart', true)
check('Portuguese from Portugal gets Portuguese', { path: '/', alternates: home, languages: ['pt-PT'] }, '/pt-br', true)
check('second visit stays', { path: '/', alternates: home, languages: ['ja'], seen: true }, null, false)
check('English first stays', { path: '/', alternates: home, languages: ['en-US', 'ja'] }, null, true)
check('Googlebot (en-US) stays', { path: '/quickstart', alternates: doc, languages: ['en-US'] }, null, true)
check('no language stated stays, and nothing is remembered', { path: '/', alternates: home, languages: [] }, null, false)
check('an empty language stays', { path: '/', alternates: home, languages: ['', '*'] }, null, false)
check('a language the site does not have stays', { path: '/', alternates: home, languages: ['nl'] }, null, true)
check('Dutch first, German second: the first one the site has', { path: '/', alternates: { ...home, de: '/de' }, languages: ['nl', 'de'] }, '/de', true)
check('an address that names a language never moves', { path: '/ja/quickstart', alternates: doc, languages: ['zh-CN'] }, null, false)
check('nor for its own language', { path: '/ja', alternates: home, languages: ['ja'] }, null, false)
check('a page without translations stays', { path: '/blog', alternates: {}, languages: ['ja'] }, null, false)
check('a page without this translation stays, and may look again', { path: '/quickstart', alternates: doc, languages: ['ko', 'ja'] }, null, false)
check('a link inside the site is respected', { path: '/quickstart', alternates: doc, languages: ['ja'], fromThisSite: true }, null, false)
check('picked English: the home stays English', { path: '/', alternates: home, languages: ['ja'], choice: 'en' }, null, false)
check('picked Chinese: the home opens in Chinese', { path: '/', alternates: home, languages: ['ja'], choice: 'zh', seen: true }, '/zh', false)
check('picked pt-br: the home opens in Portuguese', { path: '/', alternates: home, languages: ['en'], choice: 'pt-br' }, '/pt-br', false)
check('picked Chinese: a link to an English doc still shows it', { path: '/quickstart', alternates: doc, languages: ['zh-CN'], choice: 'zh' }, null, false)

// The layout inlines the function's source, so it has to work on its own.
const alone = new Function(`return (${localeRedirect.toString()})`)()
if (alone({ path: '/', alternates: home, languages: ['ja'] }).to !== '/ja') failures.push('the inlined function does not work on its own')

// With --built: run the script that is really in the built pages (npm run build:pages first).
if (process.argv.includes('--built')) {
  const { readFileSync } = await import('node:fs')
  const { runInNewContext } = await import('node:vm')
  const translated = JSON.parse(readFileSync('lib/translated-docs.json', 'utf8'))
  const [route, locales] = Object.entries(translated)[0]
  const visit = (path, { languages, referrer = '', stored = {} }) => {
    const html = readFileSync(`out${path === '/' ? '/index' : path}.html`, 'utf8')
    const script = [...html.matchAll(/<script>([^]*?)<\/script>/g)].map((m) => m[1]).find((c) => c.includes('var decide='))
    if (!script) throw new Error(path + ': the redirect script is not in the page')
    const links = [...html.split('</head>')[0].matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map(([, lang, href]) => ({ href, getAttribute: () => lang }))
    let went = null
    let onClick
    const localStorage = { getItem: (k) => stored[k] ?? null, setItem: (k, v) => { stored[k] = String(v) } }
    runInNewContext(script, {
      URL, localStorage, navigator: { languages },
      location: { pathname: path, search: '?x=1', hash: '#h', origin: 'https://docs.connectonion.com', replace: (to) => { went = to } },
      document: { referrer, querySelectorAll: () => links, addEventListener: (_, f) => { onClick = f } },
    })
    return { went, stored, click: (hreflang) => onClick({ target: { closest: () => ({ getAttribute: () => hreflang }) } }) }
  }
  const is = (name, got, want) => { if (got !== want) failures.push(`built, ${name}: got ${got}, expected ${want}`) }
  const locale = locales[0]
  const first = visit(route, { languages: [locale] })
  is('first visit', first.went, `/${locale}${route}?x=1#h`)
  is('second visit', visit(route, { languages: [locale], stored: first.stored }).went, null)
  is('from this site', visit(route, { languages: [locale], referrer: 'https://docs.connectonion.com/ja' }).went, null)
  is('the translated page', visit(`/${locale}${route}`, { languages: ['de'] }).went, null)
  is('no language', visit('/', { languages: [] }).went, null)
  is('the home', visit('/', { languages: ['fr-CA'] }).went, '/fr?x=1#h')
  is('a page only in English', visit('/roadmap', { languages: ['ja'] }).went, null)
  const menu = visit('/ja', { languages: ['ja'] })
  menu.click('zh-CN')
  is('the menu remembers', menu.stored['co-docs-locale'], 'zh')
  is('the pick opens the home', visit('/', { languages: ['ja'], stored: menu.stored }).went, '/zh?x=1#h')
  menu.click('en')
  is('picking English keeps the home English', visit('/', { languages: ['ja'], stored: menu.stored }).went, null)
}

if (failures.length) { console.error(failures.join('\n')); process.exit(1) }
console.log('Browser-language redirect: all cases pass')
