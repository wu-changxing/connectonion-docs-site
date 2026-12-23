/**
 * The words around an article (menus, sidebar, buttons) in the page's language.
 * They live in content/<locale>/ui.json and nav.json; scripts/i18n/sync.mjs
 * puts them together. A missing word falls back to English.
 */
import type { Locale } from './i18n'
import strings from './i18n-strings.json'

export type UiStrings = typeof strings.en.ui
type Nav = { sections?: Record<string, string>; titles?: Record<string, string> }
const STRINGS = strings as unknown as Record<Locale, { ui: Partial<UiStrings>; nav: Nav }>

export const ui = (locale: Locale): UiStrings => ({ ...strings.en.ui, ...STRINGS[locale].ui })
export const navTitle = (locale: Locale, href: string, english: string) => STRINGS[locale].nav.titles?.[href] ?? english
export const navSection = (locale: Locale, english: string) => STRINGS[locale].nav.sections?.[english] ?? english
/** fill('{n} results', { n: 3 }) → '3 results' */
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => String(values[k] ?? m))
