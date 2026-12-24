import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { englishOnlySections, missingTranslationRedirects } from './translated-docs.mjs'

const redirects = [
  ['/cli/wiki', '/cli/rem'],
  ['/cli/wiki.md', '/cli/rem.md'],
  ['/cli/browser', '/cli/browser-command'],
  ['/concepts/models', '/models'],
  ['/concepts/agent', '/agent'],
  ['/blog/one-mailbox-two-limits', '/blog/a-page-should-not-become-a-wall'],
  ['/guides/connectonion-vs-mcp', '/guides/cli-vs-mcp'],
  ['/vs/mcp', '/guides/cli-vs-mcp'],
]
// Cloudflare Pages follows a redirect even when a file is at the address, so
// only addresses without a translation are listed. Its limits: 2,000 plain
// rules and 100 with a *.
for (const [from, to] of missingTranslationRedirects()) redirects.push([from, to, '302'])
if (redirects.length > 2000) throw new Error(redirects.length + ' redirects: Cloudflare Pages takes 2,000')
for (const [from, to] of englishOnlySections()) redirects.push([from + '/*', to + '/:splat', '302'])
for (const [from] of redirects) {
  if (existsSync('out' + from + '.html')) throw new Error('A redirect would hide a real page: ' + from)
}
writeFileSync('out/_redirects', redirects.map(([from, to, status]) => from + ' ' + to + ' ' + (status || '301') + '\n').join(''))
writeFileSync('out/_headers', '/blog/og/*\n  Content-Type: image/png\n/blog/feed.xml\n  Content-Type: application/rss+xml; charset=utf-8\n')
for (const file of ['robots.txt','sitemap.xml','llms.txt','docs-index.txt','blog/feed.xml','index.html','404.html']) {
  if (!readFileSync('out/' + file).length) throw new Error('Empty ' + file)
}
