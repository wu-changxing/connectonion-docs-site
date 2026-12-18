import type { CSSProperties } from 'react'

/**
 * Prism theme for react-syntax-highlighter on the OpenOnion ink slab.
 *
 * Design system rule for code (openonion/design SKILL.md "Docs"): strings in
 * the success colour, keywords bold, comments muted italic, everything else
 * plain. Code sits on --oo-ink, so the colours are the on-ink values. No
 * token sets a background, so nothing paints boxes behind identifiers (the
 * reason the docs used to insist on okaidia).
 */
const text: CSSProperties = { color: 'var(--oo-on-ink)' }
const muted: CSSProperties = { color: 'var(--oo-on-ink-muted)' }
const comment: CSSProperties = { color: 'var(--oo-on-ink-muted)', fontStyle: 'italic' }
const str: CSSProperties = { color: 'var(--oo-green)' }
const keyword: CSSProperties = { color: 'var(--oo-on-ink)', fontWeight: 700 }

const block: CSSProperties = {
  color: 'var(--oo-on-ink)',
  background: 'none',
  fontFamily: 'var(--oo-font-mono)',
  fontSize: '0.875rem',
  textAlign: 'left',
  whiteSpace: 'pre',
  wordSpacing: 'normal',
  wordBreak: 'normal',
  wordWrap: 'normal',
  lineHeight: 1.65,
  tabSize: 4,
  hyphens: 'none',
}

export const ooPrism: Record<string, CSSProperties> = {
  'code[class*="language-"]': block,
  'pre[class*="language-"]': {
    ...block,
    background: 'var(--oo-ink)',
    padding: '1em',
    margin: '0.5em 0',
    overflow: 'auto',
    borderRadius: 'var(--oo-radius-md)',
  },
  ':not(pre) > code[class*="language-"]': {
    background: 'var(--oo-ink)',
    padding: '0.1em 0.3em',
    borderRadius: 'var(--oo-radius-sm)',
    whiteSpace: 'normal',
  },
  comment,
  prolog: comment,
  doctype: comment,
  cdata: comment,
  punctuation: muted,
  namespace: { opacity: 0.8 },
  property: text,
  tag: keyword,
  constant: text,
  symbol: text,
  deleted: { color: 'var(--oo-on-ink-danger)' },
  boolean: keyword,
  number: text,
  selector: keyword,
  'attr-name': text,
  string: str,
  char: str,
  builtin: text,
  inserted: str,
  operator: muted,
  entity: { ...text, cursor: 'help' },
  url: text,
  '.language-css .token.string': str,
  '.style .token.string': str,
  variable: text,
  atrule: keyword,
  'attr-value': str,
  function: text,
  'class-name': text,
  keyword,
  regex: str,
  important: keyword,
  bold: { fontWeight: 700 },
  italic: { fontStyle: 'italic' },
  decorator: keyword,
  'triple-quoted-string': str,
  'template-string': str,
}
