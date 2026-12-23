// Put the translated menu and button text in place:
//   node scripts/i18n/import-strings.mjs <dir>
// reads ui-<locale>.json and nav-<locale>.json there (and ui-extra-…, nav-extra-…) and
// writes content/<locale>/ui.json and nav.json. Files that are not there yet are left alone.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { LOCALES } from '../../lib/i18n-content.mjs'

const dir = process.argv[2]
const read = (name) => (existsSync(join(dir, name)) ? JSON.parse(readFileSync(join(dir, name), 'utf8')) : {})
const english = { ...read('ui-en.json'), ...read('ui-extra-en.json') }
for (const locale of ['en', ...LOCALES]) {
  const ui = { ...read(`ui-${locale}.json`), ...read(`ui-extra-${locale}.json`) }
  const [main, extra] = [read(`nav-${locale}.json`), read(`nav-extra-${locale}.json`)]
  const nav = locale === 'en' || !main.titles ? {} : { sections: main.sections, titles: { ...main.titles, ...extra.titles } }
  for (const key of Object.keys(ui)) if (!(key in english)) throw new Error(`ui-${locale}.json has a key English does not: ${key}`)
  mkdirSync(`content/${locale}`, { recursive: true })
  if (Object.keys(ui).length) writeFileSync(`content/${locale}/ui.json`, JSON.stringify(ui, null, 1) + '\n')
  if (Object.keys(nav).length) writeFileSync(`content/${locale}/nav.json`, JSON.stringify(nav, null, 1) + '\n')
  console.log(`${locale}: ${Object.keys(ui).length}/${Object.keys(english).length} strings, ${Object.keys(nav.titles ?? {}).length} menu titles`)
}
