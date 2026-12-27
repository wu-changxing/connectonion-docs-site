import Link from 'next/link'
import { LOCALE_INFO, type Locale } from '../../lib/i18n'
import { contentGuides, koreanGuides } from '../../lib/guide-files'
import { GUIDES } from '../../lib/guides'
import { SEARCH_GUIDES } from '../../lib/guides-search'
import { CLI_VS_MCP_I18N } from '../../lib/guides-cli-vs-mcp-i18n'
import { ui } from '../../lib/ui'
import { InstallConnectOnion } from '../InstallConnectOnion'
import { LanguageLinks } from './LanguageLinks'

type Card = { slug: string; title: string; description: string }

/** One card per guide that exists in this language, in the English list's order. */
export function GuideList({ locale, title, lead }: { locale: Exclude<Locale, 'en'>; title: string; lead: string }) {
  const comparison = (CLI_VS_MCP_I18N as Partial<Record<Locale, Card>>)[locale]
  const articles = locale === 'ko' ? koreanGuides : comparison ? [comparison] : []
  const translated = new Map<string, Card>([...contentGuides(locale), ...articles].map((g) => [g.slug, g]))
  const cards = [...GUIDES, ...SEARCH_GUIDES].flatMap(({ slug }) => translated.get(slug) ?? [])
  return (
    <div lang={LOCALE_INFO[locale].hreflang} className="px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-4xl mx-auto min-w-0">
        <h1 className="heading-1 mb-4">{title}</h1>
        <p className="mb-6 text-lg text-gray-600">{lead}</p>
        <LanguageLinks englishPath="/guides" current={locale} label={ui(locale).alsoIn} />
        <div className="space-y-4">
          {cards.map((g) => (
            <Link key={g.slug} href={`/${locale}/guides/${g.slug}`} className="block rounded-xl border border-gray-200 p-5 hover:border-gray-400 hover:bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">{g.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600">{g.description}</p>
            </Link>
          ))}
        </div>
        <InstallConnectOnion lang={locale} />
      </div>
    </div>
  )
}
