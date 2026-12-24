import type { Metadata } from 'next'
import Link from 'next/link'
import { CopyMarkdownButton } from '../CopyMarkdownButton'
import { BLOG_BASE_URL, BLOG_TOPICS, getAllBlogPosts, getTopicsForPost, getTranslatedPosts, renderBlogMarkdown } from '../../lib/blog-content.mjs'
import docsCatalog from '../../lib/docs-catalog.json'
import { docLanguages, translatedPathsFor } from '../../lib/translated-docs'
import { TopicLinks, blogPath, type BlogLang, type BlogTopic } from './TopicLinks'

type TranslatedLang = Exclude<BlogLang, 'en'>
type ListedPost = { slug: string; title: string; description: string; date: string; href: string }

const COPY = {
  en: { docs: 'Docs', blog: 'Engineering blog', guides: 'Start with the guide', posts: 'Posts', english: 'In English', all: 'All posts' },
  zh: {
    docs: '文档', blog: '工程博客', guides: '先看指南', posts: '文章', english: '英文文章', all: '全部文章', original: '英文原文', topics: '主题',
    title: 'ConnectOnion 工程博客：AI 智能体开发笔记',
    description: '开发 AI 智能体时遇到的真实问题：远程浏览器、权限、邮件、记忆和测试，每篇都讲清楚出了什么问题、怎么改的。',
    heading: '开发 AI 智能体的真实记录',
  },
  ja: {
    docs: 'ドキュメント', blog: '開発ブログ', guides: 'まずはガイドから', posts: '記事', english: '英語の記事', all: 'すべての記事', original: '英語の原文', topics: 'トピック',
    title: 'ConnectOnion 開発ブログ：AI エージェント開発の記録',
    description: 'AI エージェントの開発で実際に起きた問題の記録です。リモートブラウザ、権限、メール、記憶、テストについて、何が起き、どう直したかを書いています。',
    heading: 'AI エージェント開発の、実際の記録',
  },
} as const

const topicBySlug = (slug: string) => BLOG_TOPICS.find((topic: BlogTopic) => topic.slug === slug) as BlogTopic

export const topicParams = () => BLOG_TOPICS.map((topic: BlogTopic) => ({ slug: topic.slug }))

function pageMetadata(englishPath: string, path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, languages: docLanguages(englishPath) ?? undefined },
    openGraph: { title, description, url: path, siteName: 'ConnectOnion Docs', images: [{ url: '/og-image.png', width: 1200, height: 630, alt: title }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
  }
}

export function topicMetadata(slug: string, lang: BlogLang): Metadata {
  const { title, description } = topicBySlug(slug)[lang]
  return pageMetadata(`/blog/topics/${slug}`, `${blogPath(lang)}/topics/${slug}`, `${title} | ConnectOnion`, description)
}

export function translatedIndexMetadata(lang: TranslatedLang): Metadata {
  return pageMetadata('/blog', blogPath(lang), COPY[lang].title, COPY[lang].description)
}

export function translatedPostMetadata(slug: string, lang: TranslatedLang): Metadata {
  const { title, description, href } = getTranslatedPosts(lang).find((post) => post.slug === slug)!
  return pageMetadata(`/blog/${slug}`, href, `${title} | ConnectOnion`, description)
}

function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

function Breadcrumb({ lang, title, path }: { lang: BlogLang; title: string; path: string }) {
  const crumbs = [
    [COPY[lang].docs, lang === 'en' ? '/' : `/${lang}`],
    [COPY[lang].blog, blogPath(lang)],
  ]
  return (
    <nav aria-label="Breadcrumb" className="mb-8 text-sm text-gray-500">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [...crumbs, [title, path]].map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item: `${BLOG_BASE_URL}${item}` })) }} />
      <ol className="flex flex-wrap items-center gap-2">
        {crumbs.map(([name, href]) => <li key={href}><Link href={href} className="hover:text-gray-900">{name}</Link> /</li>)}
      </ol>
    </nav>
  )
}

function PostList({ posts, lang }: { posts: ListedPost[]; lang?: string }) {
  return (
    <ol lang={lang} className="divide-y divide-gray-200 border-y border-gray-200">
      {posts.map((post) => (
        <li key={post.slug} className="py-6">
          <time dateTime={post.date} className="text-xs text-gray-500">{post.date}</time>
          <h3 className="mt-1 text-lg font-semibold leading-snug"><Link href={post.href} className="text-gray-950 hover:text-green-700">{post.title}</Link></h3>
          <p className="mt-2 text-sm leading-6 text-gray-600">{post.description}</p>
        </li>
      ))}
    </ol>
  )
}

const Heading = ({ children }: { children: string }) => <h2 className="mb-5 mt-12 text-2xl font-bold tracking-tight text-gray-950">{children}</h2>

/** The guide in the reader's language when it exists, otherwise in English. */
function GuideLink({ englishPath, lang }: { englishPath: string; lang: BlogLang }) {
  const href = translatedPathsFor(englishPath).find((doc) => doc.locale === lang)?.path ?? englishPath
  const { title, linkTitle } = (docsCatalog as Record<string, { title: string; linkTitle?: string }>)[href]
  return <Link href={href} className="font-medium text-green-700 underline underline-offset-4">{linkTitle ?? title.replace(' | ConnectOnion', '')}</Link>
}

/** One topic: what goes wrong, the guide to follow, then the posts. Translated posts come first, English ones stay marked as English. */
export function TopicPage({ slug, lang }: { slug: string; lang: BlogLang }) {
  const topic = topicBySlug(slug)
  const text = topic[lang]
  const translated: ListedPost[] = lang === 'en' ? [] : getTranslatedPosts(lang).filter((post) => topic.posts.includes(post.slug))
  const done = new Set(translated.map((post) => post.slug))
  const bySlug = new Map(getAllBlogPosts().map((post) => [post.slug, post]))
  const english = topic.posts.filter((post) => !done.has(post)).map((post) => bySlug.get(post) as ListedPost)
  return (
    <main lang={lang} className="px-5 py-12 sm:px-8 md:py-20">
      <div className="mx-auto max-w-3xl">
        <Breadcrumb lang={lang} title={text.name} path={`${blogPath(lang)}/topics/${slug}`} />
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-gray-950">{text.title}</h1>
        <p className="mt-6 text-lg leading-8 text-gray-600">{text.intro}</p>
        <Heading>{COPY[lang].guides}</Heading>
        <ul className="list-disc space-y-2 pl-5">
          {topic.guides.map((href) => <li key={href}><GuideLink englishPath={href} lang={lang} /></li>)}
        </ul>
        {translated.length > 0 && <><Heading>{COPY[lang].posts}</Heading><PostList posts={translated} /></>}
        <Heading>{lang === 'en' ? COPY.en.posts : COPY[lang].english}</Heading>
        <PostList posts={english} lang="en" />
      </div>
    </main>
  )
}

export function TranslatedBlogIndex({ lang }: { lang: TranslatedLang }) {
  const text = COPY[lang]
  return (
    <main lang={lang} className="px-5 py-12 sm:px-8 md:py-20">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-gray-950">{text.heading}</h1>
        <p className="mt-6 text-lg leading-8 text-gray-600">{text.description}</p>
        <Heading>{text.topics}</Heading>
        <TopicLinks topics={BLOG_TOPICS} lang={lang} />
        <Heading>{text.posts}</Heading>
        <PostList posts={getTranslatedPosts(lang)} />
        <Link href="/blog" className="mt-8 inline-flex min-h-11 items-center font-semibold text-green-700 underline underline-offset-4">{text.english}</Link>
      </div>
    </main>
  )
}

export function TranslatedPost({ slug, lang }: { slug: string; lang: TranslatedLang }) {
  const text = COPY[lang]
  const post = getTranslatedPosts(lang).find((candidate) => candidate.slug === slug)!
  const url = `${BLOG_BASE_URL}${post.href}`
  const organization = { '@type': 'Organization', '@id': `${BLOG_BASE_URL}/#organization`, name: 'ConnectOnion', url: BLOG_BASE_URL }
  return (
    <main lang={lang} className="px-5 py-12 sm:px-8 md:py-20">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': `${url}#article`, headline: post.title, description: post.description, url, mainEntityOfPage: url, datePublished: post.date, inLanguage: lang === 'zh' ? 'zh-CN' : 'ja', image: `${BLOG_BASE_URL}/blog/og/${slug}`, translationOfWork: { '@id': `${BLOG_BASE_URL}/blog/${slug}#article` }, author: organization, publisher: organization }} />
      <article className="mx-auto max-w-3xl">
        <Breadcrumb lang={lang} title={post.title} path={post.href} />
        <header className="border-b border-gray-200 pb-10">
          <time dateTime={post.date} className="text-sm text-gray-500">{post.date}</time>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-gray-950">{post.title}</h1>
          <p className="mt-6 text-lg leading-8 text-gray-600">{post.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <CopyMarkdownButton markdownPath={post.sourcePath} filename={post.filename} floatingMobile={false} />
            <Link href={`/blog/${slug}`} hrefLang="en" className="text-sm font-medium text-green-700 underline underline-offset-4">{text.original}</Link>
          </div>
          <TopicLinks topics={getTopicsForPost(slug)} lang={lang} />
        </header>
        <div className="blog-prose mt-10" dangerouslySetInnerHTML={{ __html: renderBlogMarkdown(post.body) }} />
        <Link href={blogPath(lang)} className="mt-12 inline-flex min-h-11 items-center font-semibold text-green-700 underline underline-offset-4">{text.all}</Link>
      </article>
    </main>
  )
}
