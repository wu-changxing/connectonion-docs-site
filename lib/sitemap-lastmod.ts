import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { GUIDES } from './guides'
import { SEARCH_GUIDES } from './guides-search'

const guideUpdated = new Map<string, string>()
for (const guide of [...GUIDES, ...SEARCH_GUIDES]) {
  if (guide.updated) guideUpdated.set(`/guides/${guide.slug}`, guide.updated)
}

function gitDate(file: string): string | undefined {
  if (!existsSync(file)) return undefined
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined
  } catch {
    return undefined
  }
}

function newest(dates: (string | undefined)[]): string | undefined {
  return dates.filter((date): date is string => Boolean(date)).sort().at(-1)
}

/** Real lastmod when a guide date or git history is available. */
export function sitemapLastModified(path: string): string | undefined {
  const english = path.replace(/^\/(?:zh|ja|ko|es|fr|de|pt-br)(?=\/|$)/, '') || '/'
  if (guideUpdated.has(english)) return guideUpdated.get(english)

  const locale = path === english ? undefined : path.split('/')[1]
  const files = [
    english === '/' ? 'app/page.tsx' : `app${english}/page.tsx`,
    english.startsWith('/cli/') ? `public${english}.md` : '',
    english === '/cli' ? 'public/cli/commands.md' : '',
    english === '/quickstart' ? 'public/quickstart/quickstart.md' : '',
    locale && english !== '/' ? `content/${locale}${english}.md` : '',
  ].filter(Boolean)

  return newest(files.map(gitDate))
}
