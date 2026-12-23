/**
 * Should this visit move to the reader's language? One pure function, put as it
 * is into an inline script at the top of <body> (app/layout.tsx), so it must
 * not use anything from outside itself. scripts/i18n/check-redirect.mjs tests it.
 *
 * The page's own hreflang links say which languages it has, so the answer is
 * always a page that exists. The server always answers with the address that
 * was asked for: crawlers and readers without JavaScript see every address.
 *
 * @param {{
 *   path: string,
 *   alternates: Record<string, string>,
 *   languages: readonly string[],
 *   choice?: string | null,
 *   seen?: boolean,
 *   fromThisSite?: boolean,
 * }} visit path: the address opened. alternates: hreflang → path. languages: what the
 *   browser asks for, best first. choice: the language picked in the menu before.
 *   seen: this browser was already looked at once. fromThisSite: the reader followed
 *   a link on this site.
 * @returns {{ to: string | null, seen: boolean }} to: where to go, or null to stay.
 *   seen: remember that this browser has had its one look.
 */
export function localeRedirect({ path, alternates, languages, choice, seen, fromThisSite }) {
  const stay = { to: null, seen: false }
  const clean = path.replace(/\/+$/, '') || '/'
  // Only the default address moves. /ja/… already names its language.
  if (alternates['x-default'] !== clean) return stay
  if (fromThisSite) return stay
  const byPrimary = {}
  for (const tag of Object.keys(alternates)) if (tag !== 'x-default') byPrimary[tag.toLowerCase().split('-')[0]] = alternates[tag]
  if (choice) {
    // Their own pick wins over the browser. It opens the site in that language;
    // a link to one English page still shows that page.
    const to = byPrimary[choice.toLowerCase().split('-')[0]]
    return { to: clean === '/' && to && to !== clean ? to : null, seen: false }
  }
  if (seen) return stay
  const site = ['en', 'zh', 'ja', 'ko', 'es', 'fr', 'de', 'pt']
  const stated = languages.filter((tag) => /^[a-z]{2,3}(-|$)/i.test(tag))
  if (!stated.length) return stay
  const first = stated.map((tag) => tag.toLowerCase().split('-')[0]).find((tag) => site.includes(tag))
  if (!first || first === 'en') return { to: null, seen: true }
  // Their language is on the site but not on this page: stay, and look again next time.
  return byPrimary[first] ? { to: byPrimary[first], seen: true } : stay
}
