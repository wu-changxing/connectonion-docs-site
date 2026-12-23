// Validate emitted pages and discovery surfaces, including static parameters.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { localeHomes } from './locale-homes.mjs'
import { translatedDocs, translatedLangs } from './translated-docs.mjs'

const BASE_URL = 'https://docs.connectonion.com'
const homes = { ...localeHomes(), ...translatedLangs() }
const allowedPrefixed = new Set(translatedDocs().map((doc) => doc.path))
const pageFile = (route) => (route === '/' ? 'app/page.tsx' : `app${route}/page.tsx`)
const manifest = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8'))
const files = process.argv.includes('--all')
  ? readdirSync('app', { recursive: true })
      .filter((file) => file.endsWith('page.tsx') && !file.startsWith('evidence/') && !file.startsWith('design-evidence/'))
      .map((file) => 'app/' + file)
  : process.argv.slice(2)
const routes = new Set()
for (const file of files) {
  const match = file.match(/^app\/(.*?)(?:page|layout)\.tsx$/)
  if (!match) continue
  const route = '/' + match[1].replace(/\/$/, '')
  if (route.includes('[')) {
    for (const [path, data] of Object.entries(manifest.routes)) {
      if (data.srcRoute === route) routes.add(path)
    }
  } else {
    routes.add(route)
  }
}
let failed = false
const fail = (message) => { console.error('::error::' + message); failed = true }
const releaseIndex = readFileSync('.next/server/app/releases.html', 'utf8')
for (const [, route] of releaseIndex.matchAll(/href="(\/releases\/[^"#?]+)"/g)) {
  if (!manifest.routes[route]) fail(route + ': release channel link has no generated page')
}
const checked = []
const sitemap = readFileSync('.next/server/app/sitemap.xml.body', 'utf8')
for (const match of sitemap.matchAll(/hreflang="[^"]+" href="([^"]+)"/g)) {
  const route = new URL(match[1]).pathname.replace(/\/$/, '') || '/'
  if (!existsSync(pageFile(route))) fail('sitemap hreflang points at a missing page: ' + match[1])
}
const blogIndex = readFileSync('.next/server/app/blog.html', 'utf8')
const blogCatalog = readFileSync('.next/server/app/blog/llms.txt.body', 'utf8')
for (const route of routes) {
  const path = (process.env.CF_PAGES === '1' ? 'out' : '.next/server/app') + (route === '/' ? '/index' : route) + '.html'
  if (!existsSync(path)) { fail(route + ': static HTML missing'); continue }
  const html = readFileSync(path, 'utf8')
  const head = html.split('</head>')[0]
  const htmlLang = head.match(/<html[^>]*\blang="([^"]+)"/)?.[1]
  const expectedLang = homes[route] || 'en'
  if (htmlLang !== expectedLang) fail(route + ': html lang "' + htmlLang + '", expected "' + expectedLang + '"')
  for (const match of html.matchAll(/href="(\/(?:zh|ja|ko|es|fr|de|pt-br)\/[^"#?]+)/g)) {
    if (!allowedPrefixed.has(match[1].replace(/\/$/, ''))) {
      fail(route + ': links to a locale-prefixed doc that is not a page: ' + match[1])
    }
  }
  for (const alt of head.matchAll(/hrefLang="[^"]+" href="([^"]+)"/g)) {
    const altRoute = new URL(alt[1], BASE_URL).pathname.replace(/\/$/, '') || '/'
    if (!existsSync(pageFile(altRoute))) fail(route + ': hreflang points at a missing page: ' + alt[1])
  }
  const englishPath = translatedDocs().find((doc) => doc.path === route)?.englishPath ?? route
  for (const doc of translatedDocs().filter((doc) => doc.englishPath === englishPath)) {
    for (const target of [doc.path, englishPath]) {
      if (!html.includes(`<a href="${target}" hrefLang=`)) fail(route + ': the language menu does not link to ' + target)
    }
  }
  const title = head.match(/<title[^>]*>([^<]+)<\/title>/)?.[1]
  const description = head.match(/<meta name="description" content="([^"]+)"/)?.[1]
  const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  const expected = BASE_URL + (route === '/' ? '' : route)
  if (!title || (route !== '/' && title.includes('Python AI Agents from a Working Template'))) fail(route + ': missing or inherited title')
  if (!description) fail(route + ': missing description')
  if (canonical?.replace(/\/$/, '') !== expected) fail(route + ': canonical ' + canonical + ', expected ' + expected)
  const prerelease = /^\/releases\/\d+\.\d+\.\d+(?:a|b|rc)\d+$/.test(route)
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(head)
  if (route.startsWith('/releases') && noindex !== prerelease) fail(route + (prerelease ? ': prerelease notes must be noindex' : ': must stay indexed'))
  if (prerelease && sitemap.includes('<loc>' + expected + '</loc>')) fail(route + ': prerelease notes must stay out of the sitemap')
  if (!prerelease && !route.startsWith('/evidence/') && !route.startsWith('/design-evidence/') && !sitemap.includes('<loc>' + BASE_URL + route + '</loc>') && !sitemap.includes('<loc>' + expected + '</loc>')) fail(route + ': absent from built sitemap')
  if (route.startsWith('/blog/')) {
    if (!blogIndex.includes('href="' + route + '"')) fail(route + ': absent from server-rendered blog index')
    if (!blogCatalog.includes(expected)) fail(route + ': absent from AI blog catalog')
  }
  checked.push(path)
}
writeFileSync('.next/seo-gate-pages.txt', checked.join('\n') + (checked.length ? '\n' : ''))
console.log('SEO checks: ' + checked.length + ' emitted pages, ' + (failed ? 'FAILED' : 'passed'))
process.exit(failed ? 1 : 0)
