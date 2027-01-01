// The docs share one root layout, so Next prerenders every page as
// <html lang="en">. Rewrite the pages under a language prefix (/zh, /ja, …)
// so crawlers that read the HTML (and the React flight data used for
// hydration) see the locale.
// headers() in the root layout would make the site dynamic and drop the
// .html files the SEO gate requires.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { localeHomes } from './locale-homes.mjs'
import { isLocalOnly, translatedDocs, translatedLangs } from './translated-docs.mjs'

const X_HANDLE = '@Aaron_OpenOnion'

// Locate prerendered pages for non-Pages builds.
function findRoot() {
  const candidates = ['.next/server/app']
  for (const name of readdirSync('.', { withFileTypes: true })) {
    if (!name.isDirectory() || name.name === 'node_modules' || name.name === '.git') continue
    candidates.push(join(name.name, 'server', 'app'))
  }
  return candidates.find((dir) => existsSync(join(dir, 'zh.html')))
}

const ROOT = process.env.CF_PAGES === '1' ? 'out' : findRoot()
if (!ROOT) {
  throw new Error('No prerendered translated homes (zh.html) under any build directory')
}
if (ROOT !== '.next/server/app') console.log(`Prerendered pages found under ${ROOT}`)

function stamp(text, hreflang) {
  const pairs = [
    ['<html lang="en"', `<html lang="${hreflang}"`],
    ['{"lang":"en","data-scroll-behavior"', `{"lang":"${hreflang}","data-scroll-behavior"`],
    ['{\\"lang\\":\\"en\\",\\"data-scroll-behavior\\"', `{\\"lang\\":\\"${hreflang}\\",\\"data-scroll-behavior\\"`],
  ]
  let count = 0
  for (const [from, to] of pairs) {
    if (!text.includes(from)) continue
    count += text.split(from).length - 1
    text = text.split(from).join(to)
  }
  return { text, count }
}

function filesFor(routePath) {
  const base = join(ROOT, routePath.slice(1))
  const found = []
  if (existsSync(base + '.html')) found.push(base + '.html')
  if (existsSync(base + '.rsc')) found.push(base + '.rsc')
  if (existsSync(base) && statSync(base).isDirectory()) {
    for (const name of readdirSync(base, { recursive: true })) {
      const file = join(base, name)
      if (statSync(file).isFile() && /\.(html|rsc|js|json)$/.test(file)) found.push(file)
    }
  }
  return found
}

const homes = { ...localeHomes(), ...translatedLangs() }
let stamped = 0
for (const [routePath, hreflang] of Object.entries(homes)) {
  if (routePath === '/') continue
  const files = filesFor(routePath)
  const html = join(ROOT, routePath.slice(1) + '.html')
  if (!files.includes(html)) {
    throw new Error(`Missing prerendered HTML for ${routePath}: ${html}`)
  }
  let htmlHits = 0
  for (const file of files) {
    const original = readFileSync(file, 'utf8')
    const { text, count } = stamp(original, hreflang)
    const already = original.includes(`<html lang="${hreflang}"`) || original.includes(`"lang":"${hreflang}","data-scroll-behavior"`)
    if (count === 0 && !already) continue
    if (text !== original) writeFileSync(file, text)
    if (file === html) htmlHits = count || (already ? 1 : 0)
  }
  if (!htmlHits) {
    throw new Error(`No <html lang> marker to stamp in ${html}`)
  }
  const check = readFileSync(html, 'utf8')
  if (!check.includes(`<html lang="${hreflang}"`)) {
    throw new Error(`${routePath} HTML lang is not ${hreflang}`)
  }
  if (check.includes('<html lang="en"')) {
    throw new Error(`${routePath} still contains <html lang="en">`)
  }
  stamped += 1
}
console.log(`Stamped html lang on ${stamped} translated homes and docs`)

// Every translated English page names its translations (hreflang). The guides say
// so in their metadata; the other pages each write their own metadata, so the
// links are added here and a new page needs nothing.
const BASE_URL = 'https://docs.connectonion.com'
const byEnglish = new Map()
for (const doc of translatedDocs().filter((d) => !isLocalOnly(d.englishPath))) byEnglish.set(doc.englishPath, [...(byEnglish.get(doc.englishPath) ?? []), doc])
let linked = 0
for (const [englishPath, docs] of byEnglish) {
  const file = join(ROOT, englishPath.slice(1) + '.html')
  const text = readFileSync(file, 'utf8')
  if (/<link rel="alternate" hrefLang=/i.test(text)) continue
  const link = (lang, path) => `<link rel="alternate" hrefLang="${lang}" href="${BASE_URL}${path}"/>`
  const links = [link('en', englishPath), ...docs.map((d) => link(d.hreflang, d.path)), link('x-default', englishPath)].join('')
  const next = text.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, (tag) => tag + links)
  if (next === text) throw new Error(`No canonical link to put hreflang after in ${file}`)
  writeFileSync(file, next)
  linked += 1
}
console.log(`Added hreflang to ${linked} English pages`)

// Pages that export their own twitter object replace the root card, so site
// and creator would otherwise be missing from the HTML X's crawler reads.
function walkHtml(dir, out = []) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, name.name)
    if (name.isDirectory()) walkHtml(file, out)
    else if (name.name.endsWith('.html')) out.push(file)
  }
  return out
}

const siteTag = `<meta name="twitter:site" content="${X_HANDLE}"/>`
const creatorTag = `<meta name="twitter:creator" content="${X_HANDLE}"/>`
let cards = 0
for (const file of walkHtml(ROOT)) {
  let text = readFileSync(file, 'utf8')
  if (text.includes('name="twitter:site"') && text.includes('name="twitter:creator"')) continue
  const next = text.replace(
    /<meta name="twitter:card" content="[^"]*"\s*\/?>/,
    (tag) => `${tag}${siteTag}${creatorTag}`,
  )
  if (next === text) continue
  writeFileSync(file, next)
  cards += 1
}
console.log(`Stamped twitter:site and twitter:creator on ${cards} pages`)

// Unsetting the /cli layout og:url stopped every child from advertising /cli,
// but pages that do not set their own openGraph then shipped with no og:url.
// Copy the canonical, which is already the page's own address.
let ogUrls = 0
for (const file of walkHtml(ROOT)) {
  let text = readFileSync(file, 'utf8')
  if (text.includes('property="og:url"')) continue
  const canonical = text.match(/<link rel="canonical" href="([^"]+)"/)
  if (!canonical) continue
  const tag = `<meta property="og:url" content="${canonical[1]}"/>`
  const next = text.includes('property="og:description"')
    ? text.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, (found) => found + tag)
    : text.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, (found) => found + tag)
  if (next === text) continue
  writeFileSync(file, next)
  ogUrls += 1
}
console.log(`Stamped og:url from canonical on ${ogUrls} pages`)
