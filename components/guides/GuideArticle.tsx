import { withSkillAnswers } from '../../lib/guide-skills'
import { InstallConnectOnion } from '../InstallConnectOnion'
import { GuideHeader } from './GuideHeader'
import { ContentNavigation } from '../ContentNavigation'
import { renderBlogMarkdown } from '../../lib/blog-content.mjs'
import { getGuide, guideMarkdownParts, GUIDES_UPDATED, type Guide } from '../../lib/guides'
import { docLanguages, translatedPathsFor } from '../../lib/translated-docs'

const BASE = 'https://docs.connectonion.com'

const COPY = {
  en: { docs: 'Docs', guides: 'Guides', faq: 'FAQ', related: 'Related', updated: 'Updated', also: 'Also available in' },
  zh: { docs: '文档', guides: '指南', faq: '常见问题', related: '相关页面', updated: '更新于', also: '其他语言' },
  ja: { docs: 'ドキュメント', guides: 'ガイド', faq: 'FAQ', related: '関連ページ', updated: '更新日', also: '他の言語' },
  ko: { docs: '문서', guides: '가이드', faq: 'FAQ', related: '관련 페이지', updated: '업데이트', also: '다른 언어' },
} as const

const LANGUAGE_NAMES: Record<string, string> = { zh: '中文', ja: '日本語', ko: '한국어' }

type ArticleLang = keyof typeof COPY

/** One guide: the answer first, then numbered steps, FAQ and related pages,
 *  with JSON-LD built from the same object as the visible text. */
export function GuideArticle({
  slug,
  guide,
  lang = 'en',
  path,
}: {
  slug: string
  guide?: Guide
  lang?: ArticleLang
  path?: string
}) {
  const g = withSkillAnswers(guide ?? getGuide(slug), lang)
  const { body, related } = guideMarkdownParts(g, lang)
  const updated = g.updated ?? GUIDES_UPDATED
  const checked = g.checked ?? 'Commands checked against ConnectOnion 1.8.8.'
  const url = `${BASE}${path ?? `/guides/${g.slug}`}`
  const t = COPY[lang]
  const englishPath = `/guides/${g.slug}`
  const guidesPath = lang === 'zh' || lang === 'ja' ? `/${lang}/guides` : '/guides'
  const languages = docLanguages(englishPath) && [
    { href: englishPath, label: 'English' },
    ...translatedPathsFor(englishPath).map((doc) => ({ href: doc.path, label: LANGUAGE_NAMES[doc.locale] ?? doc.locale })),
  ]
  // Plain text for JSON-LD: no backticks, and [text](url) becomes "text (url)".
  const plain = (s: string) => s.replace(/`/g, '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: g.title,
        description: g.description,
        abstract: plain(g.answer),
        url,
        dateModified: updated,
        inLanguage: lang === 'zh' ? 'zh-CN' : lang,
        keywords: g.keywords.join(', '),
        about: { '@type': 'SoftwareApplication', name: 'ConnectOnion', url: 'https://www.connectonion.com' },
        publisher: { '@type': 'Organization', name: 'OpenOnion', url: 'https://openonion.ai' },
      },
      g.collection ? {
        '@type': 'ItemList',
        name: g.title,
        itemListElement: g.steps.map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: s.name,
        })),
      } : {
        '@type': 'HowTo',
        '@id': `${url}#howto`,
        name: g.title,
        description: plain(g.answer),
        tool: [{ '@type': 'HowToTool', name: 'ConnectOnion (pip install connectonion)' }],
        step: g.steps.map((s, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          name: s.name,
          ...(s.image ? { image: BASE + s.image.src } : {}),
          text: plain(s.text) + (s.code ? ' ' + s.code.split('\n').filter((l) => !l.startsWith('#')).join('; ') : ''),
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.docs, item: lang === 'en' ? BASE : `${BASE}/${lang === 'zh' ? 'zh' : lang}` },
          { '@type': 'ListItem', position: 2, name: t.guides, item: BASE + guidesPath },
          { '@type': 'ListItem', position: 3, name: g.title, item: url },
        ],
      },
    ],
  }
  return (
    <div className="px-4 md:px-8 py-16 md:py-24" lang={lang === 'zh' ? 'zh-CN' : lang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />
      <div className="max-w-4xl mx-auto min-w-0">
        <GuideHeader
          title={g.title}
          description={g.description}
          markdown={body + related}
          docsLabel={t.docs}
          guidesLabel={t.guides}
          homeHref={lang === 'en' ? '/' : `/${lang}`}
          guidesHref={guidesPath}
        />
        {languages && (
          <p className="mb-8 text-sm text-gray-600">
            {t.also}:{' '}
            {languages.map((l, i) => (
              <span key={l.href}>{i > 0 && ' · '}<a href={l.href}>{l.label}</a></span>
            ))}
          </p>
        )}
        <div className="blog-prose break-words" dangerouslySetInnerHTML={{ __html: renderBlogMarkdown(body.replace(/^# .*\n/, '').replaceAll(`](${BASE}/guides-img/`, '](/guides-img/')) }} />
        <InstallConnectOnion lang={lang} />
        <div className="blog-prose break-words" dangerouslySetInnerHTML={{ __html: renderBlogMarkdown(related) }} />
        <p className="mt-10 text-sm text-gray-500">{t.updated} {updated}. {checked}</p>
        {/* Japanese guides link to local articles in the related section. */}
        {lang !== 'ja' && <ContentNavigation />}
      </div>
    </div>
  )
}
