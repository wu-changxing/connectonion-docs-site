import { readFileSync, writeFileSync } from 'node:fs'
import { localeHomes } from './locale-homes.mjs'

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
for (const path of Object.keys(localeHomes())) {
  if (path !== '/') redirects.push([path + '/*', '/:splat'])
}
writeFileSync('out/_redirects', redirects.map(([from, to]) => from + ' ' + to + ' 301\n').join(''))
writeFileSync('out/_headers', '/blog/og/*\n  Content-Type: image/png\n/blog/feed.xml\n  Content-Type: application/rss+xml; charset=utf-8\n')
for (const file of ['robots.txt','sitemap.xml','llms.txt','docs-index.txt','blog/feed.xml','index.html','404.html']) {
  if (!readFileSync('out/' + file).length) throw new Error('Empty ' + file)
}
