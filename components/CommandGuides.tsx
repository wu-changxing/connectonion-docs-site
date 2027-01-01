import Link from 'next/link'
import { guidesForCommand } from '../lib/command-guides'
import { guideTitle } from '../lib/guide-files'
import type { Locale } from '../lib/i18n'
import { localizeHref } from '../lib/translated-docs'
import { ui } from '../lib/ui'

/** Under a command's reference: the guides that use it. A translated page lists only guides in its language. */
export function CommandGuides({ name, locale = 'en' }: { name: string; locale?: Locale }) {
  const limit = locale === 'en' && name === 'whatsapp' ? 12 : 8
  const guides = guidesForCommand(name, locale === 'en' ? limit : 100)
    .map(({ slug, title }) => ({ slug, title, href: localizeHref(`/guides/${slug}`, locale) }))
    .filter(({ slug, href }) => locale === 'en' || href !== `/guides/${slug}`)
    .slice(0, limit)
    .map(({ slug, title, href }) => ({ href, title: locale === 'en' ? title : guideTitle(slug, locale) }))
  if (!guides.length) return null
  return (
    <section aria-labelledby="command-guides" className="mt-12 mb-10">
      {/* Same size as the other section headings on the page, which .blog-prose sets. */}
      <h2 id="command-guides" className="heading-2" style={{ fontSize: 'var(--oo-text-2xl)' }}>{ui(locale).guides}</h2>
      <ul className="mt-4 list-disc space-y-2 pl-6">
        {guides.map(({ href, title }) => (
          <li key={href}><Link href={href} className="underline underline-offset-4">{title}</Link></li>
        ))}
      </ul>
    </section>
  )
}
