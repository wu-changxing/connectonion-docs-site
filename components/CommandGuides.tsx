import Link from 'next/link'
import { guidesForCommand } from '../lib/command-guides'
import type { Locale } from '../lib/i18n'
import { localizeHref } from '../lib/translated-docs'
import { navTitle, ui } from '../lib/ui'

/** Under a command's reference: the guides that use it. A translated page lists only guides in its language. */
export function CommandGuides({ name, locale = 'en' }: { name: string; locale?: Locale }) {
  const guides = guidesForCommand(name, locale === 'en' ? 8 : 100)
    .map(({ slug, title }) => ({ path: `/guides/${slug}`, title }))
    .map(({ path, title }) => ({ href: localizeHref(path, locale), title: navTitle(locale, path, title), path }))
    .filter(({ href, path }) => locale === 'en' || href !== path)
    .slice(0, 8)
  if (!guides.length) return null
  return (
    <section aria-labelledby="command-guides" className="mt-12 mb-10">
      <h2 id="command-guides" className="heading-2">{ui(locale).guides}</h2>
      <ul className="mt-4 list-disc space-y-2 pl-6">
        {guides.map(({ href, title }) => (
          <li key={href}><Link href={href} className="underline underline-offset-4">{title}</Link></li>
        ))}
      </ul>
    </section>
  )
}
