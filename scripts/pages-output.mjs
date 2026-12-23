import { readFileSync, writeFileSync } from 'node:fs'
import { localeHomes } from './locale-homes.mjs'
import { translatedDocs } from './translated-docs.mjs'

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
const kept = new Set(translatedDocs().map((doc) => doc.path))
for (const path of Object.keys(localeHomes())) {
  if (path === '/') continue
  for (const doc of kept) {
    if (doc.startsWith(path + '/')) {
      redirects.push([doc, doc, '200'], [doc + '.md', doc + '.md', '200'])
    }
  }
  redirects.push([path + '/*', '/:splat'])
}
writeFileSync('out/_redirects', redirects.map(([from, to, status]) => from + ' ' + to + ' ' + (status || '301') + '\n').join(''))
writeFileSync('out/_headers', '/blog/og/*\n  Content-Type: image/png\n/blog/feed.xml\n  Content-Type: application/rss+xml; charset=utf-8\n')
for (const file of ['robots.txt','sitemap.xml','llms.txt','docs-index.txt','blog/feed.xml','index.html','404.html']) {
  if (!readFileSync('out/' + file).length) throw new Error('Empty ' + file)
}
