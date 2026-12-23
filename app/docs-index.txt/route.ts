import { existsSync, readdirSync } from 'node:fs'
import { getPageMetadata } from '../../lib/seo'
import { getMarkdownPath, isGuideRoute } from '../../lib/markdownMapping'
import { contentPages, readDoc } from '../../lib/i18n-content.mjs'
import { translatedPathsFor } from '../../lib/translated-docs'

export const dynamic = 'force-static'

export function GET() {
  // Translations kept as files (content/<locale>) have no page.tsx of their own.
  const files = contentPages().map(({ locale, route }) => ({ locale, route, path: `/${locale}${route}` }))
  const filePaths = new Set([...files.map(({ path }) => path), ...translatedPathsFor('/guides').map(({ path }) => path)])
  const routes = (readdirSync('app', { recursive: true }) as string[])
    .filter((file) => file.endsWith('page.tsx') && !file.includes('[') && !file.startsWith('blog/') && !file.startsWith('evidence/') && !file.startsWith('design-evidence/'))
    .map((file) => '/' + file.replace(/\/?page\.tsx$/, ''))
    .sort()
  const lines = [
    '# ConnectOnion documentation catalog',
    '',
    'Official documentation for ConnectOnion, the open-source Agent CLI harness and Python AI agent framework maintained by OpenOnion (Apache-2.0, Python >= 3.11).',
    'Source: https://github.com/openonion/connectonion',
    'Package: https://pypi.org/project/connectonion/',
    'Engineering articles: https://docs.connectonion.com/blog/llms.txt',
    '',
  ]
  for (const route of routes) {
    const page = getPageMetadata(route)
    const markdown = getMarkdownPath(route)
    lines.push('## ' + page.title, 'https://docs.connectonion.com' + route, page.description)
    if (markdown && (isGuideRoute(route) || existsSync('public' + markdown))) lines.push('Markdown: https://docs.connectonion.com' + markdown)
    const translations = translatedPathsFor(route).filter(({ path }) => filePaths.has(path)).map(({ path }) => 'https://docs.connectonion.com' + path)
    if (translations.length) lines.push('Translations: ' + translations.join(' '))
    lines.push('')
  }
  for (const { locale, route, path } of files.filter(({ path }) => isGuideRoute(path))) {
    const page = readDoc(locale, route)
    lines.push('## ' + page.title, 'https://docs.connectonion.com' + path, page.description, 'Markdown: https://docs.connectonion.com' + path + '.md', '')
  }
  if (translatedPathsFor('/guides').some(({ locale }) => locale === 'ko')) lines.push('Markdown: https://docs.connectonion.com/ko/guides.md', '')
  // Stable release pages come from [slug], so the page file scan skips them.
  lines.push('## Release archive', 'https://docs.connectonion.com/releases/archive', '')
  for (const file of readdirSync('public/releases').sort()) {
    if (!/^\d+\.\d+\.\d+\.md$/.test(file)) continue
    const version = file.slice(0, -3)
    const url = 'https://docs.connectonion.com/releases/' + version
    lines.push('## ConnectOnion ' + version, url, 'Markdown: ' + url + '.md', '')
  }
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
