import { readFileSync } from 'node:fs'

export function translatedDocs() {
  return JSON.parse(readFileSync(new URL('../lib/translated-docs.json', import.meta.url), 'utf8'))
}

export function translatedLangs() {
  const langs = {}
  for (const doc of translatedDocs()) langs[doc.path] = doc.hreflang
  return langs
}
