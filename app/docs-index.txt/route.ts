import { existsSync, readdirSync } from 'node:fs'
import { getPageMetadata } from '../../lib/seo'
import { getMarkdownPath, isGuideRoute } from '../../lib/markdownMapping'

export const dynamic = 'force-static'

export function GET() {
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
    lines.push('')
  }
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
