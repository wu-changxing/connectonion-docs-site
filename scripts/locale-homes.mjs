// Locale home paths and html lang codes, read from lib/i18n.ts so the
// prerender stamp and the SEO gate cannot drift from the switcher.
import { readFileSync } from 'node:fs'

export function localeHomes() {
  const src = readFileSync(new URL('../lib/i18n.ts', import.meta.url), 'utf8')
  const homes = {}
  const re = /^\s*(?:'([^']+)'|([A-Za-z]+)):\s*\{\s*path:\s*'([^']+)',\s*hreflang:\s*'([^']+)'/gm
  for (const match of src.matchAll(re)) {
    homes[match[3]] = match[4]
  }
  if (homes['/'] !== 'en' || homes['/zh'] !== 'zh-CN' || homes['/ja'] !== 'ja' || homes['/pt-br'] !== 'pt-BR') {
    throw new Error('Could not parse translated homes from lib/i18n.ts: ' + JSON.stringify(homes))
  }
  return homes
}
