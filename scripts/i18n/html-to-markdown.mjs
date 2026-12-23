// Turn one prerendered docs page into Markdown: the title, the lead and the
// article body, as a reader sees them. Every docs page has a different source
// (TSX, a Markdown file, a guide object), but all of them end up as HTML, so
// this is the one place where the whole site has the same shape.
//
// React writes well-formed HTML, so a small parser is enough.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const RAW = new Set(['script', 'style'])
const SKIP = new Set(['script', 'style', 'svg', 'button', 'nav', 'template', 'noscript', 'textarea', 'select', 'input'])
const BLOCK = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'pre', 'table', 'blockquote', 'div', 'section', 'article', 'header', 'footer', 'main', 'aside', 'figure', 'figcaption', 'details', 'summary', 'dl', 'dt', 'dd', 'hr', 'thead', 'tbody', 'tr', 'td', 'th'])

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
export const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    return ENTITIES[e.toLowerCase()] ?? m
  })

export function parse(html) {
  const root = { tag: '#root', attrs: {}, children: [] }
  const stack = [root]
  const re = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g
  let last = 0
  let m
  while ((m = re.exec(html))) {
    if (m.index > last) stack.at(-1).children.push({ text: decode(html.slice(last, m.index)) })
    last = re.lastIndex
    if (!m[2]) continue
    const tag = m[2].toLowerCase()
    if (m[1]) {
      for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === tag) { stack.length = i; break }
      continue
    }
    const attrs = {}
    for (const a of m[3].matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? '')
    const node = { tag, attrs, children: [] }
    stack.at(-1).children.push(node)
    if (RAW.has(tag)) {
      const end = html.indexOf('</' + tag, last)
      last = html.indexOf('>', end) + 1
      re.lastIndex = last
    } else if (!VOID.has(tag) && !m[4]) stack.push(node)
  }
  return root
}

export function find(node, test) {
  if (!node.children) return null
  for (const child of node.children) {
    if (child.tag && test(child)) return child
    const hit = find(child, test)
    if (hit) return hit
  }
  return null
}

export const text = (n) => (n.text !== undefined ? n.text : SKIP.has(n.tag) ? '' : n.tag === 'br' ? '\n' : n.children.map(text).join(''))
const cls = (n) => n.attrs?.class ?? ''
const has = (n, re) => re.test(cls(n))
const hidden = (n) => n.attrs?.hidden !== undefined || n.attrs?.['aria-hidden'] === 'true' || has(n, /(^|\s)sr-only(\s|$)/)

function inline(nodes) {
  let out = ''
  for (const [i, n] of nodes.entries()) {
    // <code>x</code><span>text</span>: a gap in the layout, so a space in the text.
    if (n.tag && nodes[i - 1]?.tag && /[\w`*)]$/.test(out) && /^[\w`*(]/.test(text(n))) out += ' '
    if (n.text !== undefined) out += n.text.replace(/\s+/g, ' ').replace(/^\s*•\s*/, '')
    else if (SKIP.has(n.tag) || hidden(n)) continue
    else if (n.tag === 'br') out += ' '
    else if (n.tag === 'code' || n.tag === 'kbd') {
      const t = text(n).replace(/\s+/g, ' ').trim()
      if (t) out += t.includes('`') ? '`` ' + t + ' ``' : '`' + t + '`'
    } else if (n.tag === 'strong' || n.tag === 'b') out += wrap(inline(n.children), '**')
    else if (n.tag === 'em' || n.tag === 'i') out += wrap(inline(n.children), '*')
    else if (n.tag === 'a') {
      const t = inline(n.children).trim()
      const href = (n.attrs.href ?? '').replace(/^https:\/\/docs\.connectonion\.com(?=\/)/, '')
      if (t && !/^(Download|Markdown)$/i.test(t)) out += !href || (href.startsWith('#') && t === '#') ? '' : `[${t}](${href})`
    } else if (n.tag === 'img') out += n.attrs.src ? `![${n.attrs.alt ?? ''}](${imageSrc(n.attrs.src)})` : ''
    else {
      const t = inline(n.children)
      // Two boxes side by side are two things to a reader, even with no space in the HTML.
      out += BLOCK.has(n.tag) && out && !/\s$/.test(out) ? ' ' + t : t
    }
  }
  return out
}
const wrap = (s, mark) => (s.trim() ? s.replace(/^(\s*)([\s\S]*?)(\s*)$/, `$1${mark}$2${mark}$3`) : s)
const imageSrc = (src) => {
  const m = src.match(/[?&]url=([^&]+)/)
  return m ? decodeURIComponent(m[1]) : src
}

const isCode = (n) => n.tag === 'pre'
const containsBlock = (n) => n.children?.some((c) => c.tag && !SKIP.has(c.tag) && (BLOCK.has(c.tag) || containsBlock(c)))

function codeText(n) {
  // Drop line-number gutters.
  const walk = (x) => (x.text !== undefined ? x.text : SKIP.has(x.tag) || has(x, /linenumber/) ? '' : x.tag === 'br' ? '\n' : x.children.map(walk).join(''))
  return walk(n).replace(/\n+$/, '').replace(/^\n+/, '')
}
function codeLang(n) {
  const c = find({ children: [n] }, (x) => /language-(\w+)/.test(cls(x)))
  return c ? cls(c).match(/language-(\w+)/)[1] : ''
}

/** Terminal and code panels (components/CodeWithResult, CommandBlock) are divs, one per line. */
function lineText(n) {
  if (n.text !== undefined) return n.text
  if (SKIP.has(n.tag) || hidden(n)) return ''
  if (n.tag === 'br') return '\n'
  const inner = n.children.map(lineText).join('')
  return BLOCK.has(n.tag) && !n.children.some((c) => c.tag && BLOCK.has(c.tag)) ? inner + '\n' : inner
}
const isPanel = (n) => has(n, /(^|\s)code-block(\s|$)/) || (n.tag === 'div' && has(n, /bg-gray-9[05]0/) && has(n, /font-mono/))
/** A one-line command is a button that copies itself (components/CopyCommand). */
const command = (n) => (n.tag === 'button' && has(n, /font-mono/) ? n.attrs?.['aria-label']?.match(/^Copy: (.+)$/)?.[1] : undefined)
const isHighlighted = (n) => n.tag === 'code' && has(n, /language-/) && text(n).includes('\n')
const fence = (lang, code) => '```' + lang + '\n' + code.replace(/\u00a0/g, ' ').replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '') + '\n```'
function panel(n) {
  const out = []
  const walk = (x) => {
    if (!x.tag || SKIP.has(x.tag) || hidden(x)) return
    if (x.tag === 'code' && has(x, /language-/)) out.push(fence(cls(x).match(/language-(\w+)/)[1], codeText(x)))
    else if (x.tag === 'pre') { const c = codeText(x); if (c.trim()) out.push(fence(codeLang(x), c)) }
    else if (has(x, /overflow-(x-)?auto|custom-scrollbar|whitespace-pre/) && !find(x, (c) => c.tag === 'code' && has(c, /language-/)) && !find(x, (c) => c.tag === 'pre')) {
      const t = lineText(x)
      if (t.trim()) out.push(fence(find(x, (c) => has(c, /text-green-500/) && text({ children: c.children }).trim() === '$') ? 'bash' : 'text', t))
    } else x.children.forEach(walk)
  }
  walk(n)
  if (!out.length) { const t = lineText(n); if (t.trim()) out.push(fence('text', t)) }
  return out
}

function blocks(nodes, ctx) {
  const out = []
  let run = []
  const flush = () => {
    const t = inline(run).replace(/\s+/g, ' ').trim()
    if (t) out.push(t)
    run = []
  }
  for (const n of nodes) {
    if (n.text !== undefined) { run.push(n); continue }
    if (command(n)) { flush(); out.push(fence('bash', command(n))); continue }
    if (SKIP.has(n.tag) || hidden(n) || ctx.drop.has(n)) continue
    if (isPanel(n)) { flush(); out.push(...panel(n)); continue }
    if (isHighlighted(n)) { flush(); out.push(fence(codeLang({ tag: 'x', children: [n] }) || cls(n).match(/language-(\w+)/)[1], codeText(n))); continue }
    if (!BLOCK.has(n.tag) && !containsBlock(n)) { run.push(n); continue }
    flush()
    if (isCode(n)) {
      const code = codeText(n)
      if (code.trim()) out.push('```' + codeLang(n) + '\n' + code + '\n```')
    } else if (/^h[1-6]$/.test(n.tag)) {
      const t = inline(n.children).replace(/\s+/g, ' ').trim()
      if (t) out.push('#'.repeat(Math.max(2, Number(n.tag[1]))) + ' ' + t)
    } else if (n.tag === 'ul' || n.tag === 'ol') out.push(list(n, ctx))
    else if (n.tag === 'table') out.push(table(n))
    else if (n.tag === 'blockquote') out.push(blocks(n.children, ctx).join('\n\n').replace(/^/gm, '> '))
    else if (n.tag === 'summary' || n.tag === 'dt') out.push(wrap(inline(n.children).replace(/\s+/g, ' ').trim(), '**'))
    else if (n.tag === 'hr') continue
    else out.push(...(cards(n, ctx) ?? blocks(n.children, ctx)))
  }
  flush()
  return out.filter(Boolean)
}

/** A grid of small cards reads as a list. Null when the children are not alike. */
function cards(n, ctx) {
  const items = n.children.filter((c) => c.tag && !SKIP.has(c.tag) && !hidden(c) && !ctx.drop.has(c))
  if (items.length < 3 || n.children.some((c) => c.text?.trim())) return null
  if (new Set(items.map((c) => c.tag + cls(c).split(/\s+/).slice(0, 3).join())).size > 2) return null
  const parts = items.map((c) => blocks([c], ctx))
  if (parts.some((p) => !p.length || p.length > 4 || p.join('').length > 420 || p.some((b) => /^(```|[-#>|]|\d+\. )/.test(b)))) return null
  return [parts.map((p) => {
    const [first, ...rest] = p[0].length <= 3 && /^\d+$/.test(p[0]) ? p.slice(1) : p
    if (!first) return '- ' + p[0]
    return '- ' + (rest.length ? `**${first.replace(/^\*\*|\*\*$/g, '')}**: ${rest.join(' ')}` : first)
  }).join('\n')]
}

function list(n, ctx) {
  let i = Number(n.attrs.start ?? 1)
  return n.children
    .filter((c) => c.tag === 'li')
    .map((li) => {
      const mark = n.tag === 'ol' ? `${i++}. ` : '- '
      const parts = blocks(li.children, ctx)
      const tight = parts.every((p) => !p.startsWith('```'))
      return mark + parts.join(tight ? '\n' : '\n\n').replace(/\n(?!\n)/g, '\n' + ' '.repeat(mark.length))
    })
    .join('\n')
}

function table(n) {
  const rows = []
  const walk = (x) => { for (const c of x.children ?? []) if (c.tag === 'tr') rows.push(c); else walk(c) }
  walk(n)
  const cells = rows.map((r) => r.children.filter((c) => c.tag === 'td' || c.tag === 'th').map((c) => inline(c.children).replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|')))
  if (!cells.length) return ''
  const width = Math.max(...cells.map((c) => c.length))
  const line = (c) => '| ' + Array.from({ length: width }, (_, k) => c[k] ?? '').join(' | ') + ' |'
  return [line(cells[0]), '|' + ' --- |'.repeat(width), ...cells.slice(1).map(line)].join('\n')
}

/** { title, description, heading, lead, body } of a prerendered page. */
export function pageToMarkdown(html) {
  const root = parse(html)
  const title = text(find(root, (n) => n.tag === 'title') ?? { children: [] })
  const description = find(root, (n) => n.tag === 'meta' && n.attrs.name === 'description')?.attrs.content ?? ''
  const main = find(root, (n) => has(n, /(^|\s)doc-content(\s|$)/)) ?? find(root, (n) => n.tag === 'main')
  if (!main) return null
  const h1 = find(main, (n) => n.tag === 'h1')
  const lead = find(main, (n) => n.tag === 'p' && has(n, /oo-lead/))
  const drop = new Set([h1, lead])
  // Breadcrumbs sit before the h1; badges sit beside it; previous/next come last.
  const parents = new Map()
  const index = (n) => n.children?.forEach((c) => { parents.set(c, n); index(c) })
  index(main)
  if (h1) for (let n = h1; parents.has(n) && n !== main; n = parents.get(n)) {
    const siblings = parents.get(n).children
    for (const s of siblings.slice(0, siblings.indexOf(n))) if (s.tag) drop.add(s)
    if (n === h1) for (const s of siblings) if (s.tag === 'span') drop.add(s)
  }
  const mark = (n) => { if (n.attrs?.['data-i18n-skip'] !== undefined) drop.add(n); n.children?.forEach(mark) }
  mark(main)
  // The previous/next cards and the "Download" link belong to the page frame.
  const frame = (n) => {
    if (!n.tag) return
    if (n.tag === 'a' && /\.md$/.test(n.attrs.href ?? '') && /^\s*(Download|Markdown)/i.test(text(n))) drop.add(n)
    if (n.tag === 'div' && has(n, /mt-16 pt-10 border-t/) && /Previous|Next/.test(text(n))) drop.add(n)
    if (n.tag === 'p' && /^(Also available in|其他语言|他の言語|다른 언어):/.test(text(n).trim())) drop.add(n)
    n.children.forEach(frame)
  }
  frame(main)
  // Heading ids in order, so #links keep working on the translated page.
  const anchors = []
  let section = '' // <section id="start"><h2>…: the section's id is where its first heading is
  const collect = (n) => {
    if (!n.tag || SKIP.has(n.tag) || hidden(n) || drop.has(n)) return
    if (/^h[1-6]$/.test(n.tag)) { const own = n.attrs.id ?? ''; anchors.push([inline(n.children).replace(/\s+/g, ' ').trim(), section && (!own || html.includes(`href="#${section}"`)) ? section : own]); section = '' }
    else { if (n.attrs.id) section = n.attrs.id; n.children.forEach(collect) }
  }
  main.children.forEach(collect)
  return {
    anchors,
    title,
    description,
    heading: h1 ? inline(h1.children).replace(/\s+/g, ' ').trim() : title.split(' | ')[0],
    lead: lead ? inline(lead.children).replace(/\s+/g, ' ').trim() : '',
    body: blocks(main.children, { drop }).join('\n\n') + '\n',
  }
}
