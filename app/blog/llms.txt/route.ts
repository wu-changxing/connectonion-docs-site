import { BLOG_BASE_URL, BLOG_TOPICS, getAllBlogPosts, getTranslatedPosts } from '../../../lib/blog-content.mjs'

export const dynamic = 'force-static'

export function GET() {
  const posts = getAllBlogPosts()
  const catalog = posts.map((post) => `- [${post.title}](${BLOG_BASE_URL}${post.href}): ${post.description} Topics: ${post.tags.join(', ')}.`).join('\n')
  const topics = BLOG_TOPICS.map(({ slug, en }) => `- [${en.title}](${BLOG_BASE_URL}/blog/topics/${slug}): ${en.description}`).join('\n')
  const localized = (['zh', 'ja'] as const).map((lang) => [
    lang === 'zh' ? '## 中文博客' : '## 日本語ブログ',
    '',
    ...BLOG_TOPICS.map((topic) => `- [${topic[lang].title}](${BLOG_BASE_URL}/${lang}/blog/topics/${topic.slug}): ${topic[lang].description}`),
    ...getTranslatedPosts(lang).map((post) => `- [${post.title}](${BLOG_BASE_URL}${post.href}): ${post.description}`),
  ].join('\n')).join('\n\n')
  const text = `# ConnectOnion Engineering Blog

> Citation-ready design decisions and implementation lessons from the team building ConnectOnion, an open-source Python toolkit for AI agents.

Canonical blog: ${BLOG_BASE_URL}/blog
RSS feed: ${BLOG_BASE_URL}/blog/feed.xml
Project: ${BLOG_BASE_URL}

## Topics

${topics}

## Articles

${catalog}

${localized}
`
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } })
}
