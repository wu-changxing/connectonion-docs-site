// Check translated drafts against the English source, put the code blocks back
// and save them as content/<locale>/<path>.md.
//   node scripts/i18n/import.mjs <locale> <drafts dir> [<English dir>] [--check]
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { codeBlocks, formatDoc, parseDoc } from '../../lib/i18n-content.mjs'
import { englishPages } from './extract.mjs'

const [locale, drafts, english = '.i18n/en'] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const checkOnly = process.argv.includes('--check')
const count = (list) => list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map())
const diff = (a, b) => {
  const [x, y] = [count(a), count(b)]
  return [...[...x].filter(([k, n]) => (y.get(k) ?? 0) < n).map(([k]) => '-' + k), ...[...y].filter(([k, n]) => (x.get(k) ?? 0) < n).map(([k]) => '+' + k)]
}
const parts = (body) => ({
  headings: body.split('\n').filter((l) => /^#{2,6} /.test(l)).map((l) => l.match(/^#+/)[0]),
  code: body.match(/\{\{code:\d+\}\}/g) ?? [],
  links: [...body.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]),
  // Placeholders such as <listing-id> may be put in the reader's language.
  inline: [...body.replace(/\{\{code:\d+\}\}/g, '').matchAll(/`([^`\n]+)`/g)].map((m) => m[1]).filter((t) => !/[<"“'‘「]/.test(t)),
  rows: body.split('\n').filter((l) => l.startsWith('|')).length,
})

const pages = checkOnly ? null : englishPages()
let bad = 0
let saved = 0
const files = readdirSync(drafts, { recursive: true }).map(String).filter((f) => f.endsWith('.md')).sort()
for (const file of files) {
  const problems = []
  let doc
  try { doc = parseDoc(readFileSync(join(drafts, file), 'utf8')) } catch (e) { console.log(`${file}: ${e.message}`); bad++; continue }
  if (!existsSync(join(english, file))) { console.log(`${file}: no English page`); bad++; continue }
  const source = parseDoc(readFileSync(join(english, file), 'utf8'))
  for (const k of ['title', 'description', 'heading', 'lead']) if (source[k] && !doc[k]) problems.push(`${k} is missing`)
  const [a, b] = [parts(source.body), parts(doc.body)]
  // A draft that carries its own code was rewritten for its readers, not translated line by line.
  const adapted = /^ *```/m.test(doc.body)
  if (!adapted) {
  if (a.headings.join() !== b.headings.join()) problems.push(`headings differ: ${a.headings.join(' ')} → ${b.headings.join(' ')}`)
  if (a.code.join() !== b.code.join()) problems.push(`code placeholders differ: ${diff(a.code, b.code).join(' ')}`)
  if (a.rows !== b.rows) problems.push(`table rows ${a.rows} → ${b.rows}`)
  for (const k of ['links', 'inline']) { const d = diff(a[k], b[k]); if (d.length) problems.push(`${k}: ${d.slice(0, 6).join('  ')}`) }
  }
  const same = doc.body.split('\n').filter((l) => /[a-z]{3,} [a-z]{3,} [a-z]{3,} [a-z]{3,}/i.test(l.replace(/`[^`]*`|\([^)]*\)/g, '')) && source.body.includes(l))
  if (same.length) problems.push(`left in English: ${same[0].slice(0, 80)}`)
  if (problems.length) { bad++; console.log(`${file}\n  ${problems.join('\n  ')}`) }
  if (checkOnly || problems.some((p) => /missing|headings|placeholders/.test(p))) continue
  const page = pages.get('/' + file.slice(0, -3))
  if (!page) { console.log(`${file}\n  no English page in the build`); bad++; continue }
  const code = codeBlocks(page.body)
  // The page moved on after the draft was made: keep the old hash, so i18n:status lists it.
  const changed = source.source && source.source !== page.source
  if (changed) console.log(`${file}\n  English has changed since this draft was made`)
  if (changed && !adapted && code.length !== b.code.length) { bad++; continue }
  const body = doc.body.replace(/^( *)\{\{code:(\d+)\}\}/gm, (_, indent, n) => code[n - 1].replace(/^/gm, (_m, at, s) => (at === 0 && !s.startsWith(indent) ? indent : '')))
  const out = join('content', locale, file)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, formatDoc({ ...doc, body, source: changed ? source.source : page.source, anchors: !adapted && page.anchors.length ? page.anchors : undefined }))
  saved++
}
console.log(`${locale}: ${files.length} drafts, ${bad} with problems${checkOnly ? '' : `, ${saved} saved`}`)
process.exit(bad && checkOnly ? 1 : 0)
