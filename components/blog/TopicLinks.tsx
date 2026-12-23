import Link from 'next/link'

export type BlogLang = 'en' | 'zh' | 'ja'
type TopicText = { name: string; title: string; description: string; intro: string }
export type BlogTopic = { slug: string; guides: string[]; posts: string[] } & Record<BlogLang, TopicText>

export const blogPath = (lang: BlogLang) => (lang === 'en' ? '/blog' : `/${lang}/blog`)

/** Topic pills, each a crawlable link to its own page. */
export function TopicLinks({ topics, lang }: { topics: BlogTopic[]; lang: BlogLang }) {
  if (!topics.length) return null
  return (
    <ul className="mt-6 flex flex-wrap gap-2">
      {topics.map((topic) => (
        <li key={topic.slug}>
          <Link href={`${blogPath(lang)}/topics/${topic.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-gray-100 px-4 text-sm font-medium text-gray-700 hover:bg-gray-200">
            {topic[lang].name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
