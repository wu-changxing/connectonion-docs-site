// The docs share one root layout, so Next prerenders every page as
// <html lang="en">. Translated homes are only /zh, /ja, /ko, /es, /fr,
// /de and /pt-br. Rewrite those static files so crawlers that read the
// HTML (and the React flight data used for hydration) see the locale.
// headers() in the root layout would make the site dynamic and drop the
// .html files the SEO gate requires.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { localeHomes } from './locale-homes.mjs'

const ROOT = '.next/server/app'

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

const homes = localeHomes()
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
  console.log(`html lang ${hreflang} → ${routePath}`)
}
console.log(`Stamped html lang on ${stamped} translated homes`)
