/** The list of guides in a language, built from the guides that exist in it. */
import { existsSync } from 'node:fs'
import type { Metadata } from 'next'
import { GuideList } from '../../../components/i18n/GuideList'
import type { Locale } from '../../../lib/i18n'
import { translatedDocFromPath, translatedGuideMetadata, translatedPathsFor } from '../../../lib/translated-docs'
import { ui } from '../../../lib/ui'

type Props = { params: Promise<{ lang: string }> }

export const dynamicParams = false

/** Chinese and Japanese have their own pages: app/zh/guides and app/ja/guides. */
export function generateStaticParams() {
  return translatedPathsFor('/guides').filter((doc) => !existsSync(`app/${doc.locale}/guides/page.tsx`)).map((doc) => ({ lang: doc.locale }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  const t = ui(lang as Locale)
  return translatedGuideMetadata(translatedDocFromPath(`/${lang}/guides`)!, t.guidesMetaTitle, t.guidesMetaDescription)
}

export default async function Page({ params }: Props) {
  const locale = (await params).lang as Exclude<Locale, 'en'>
  const t = ui(locale)
  return <GuideList locale={locale} title={t.guidesTitle} lead={t.guidesLead} />
}
