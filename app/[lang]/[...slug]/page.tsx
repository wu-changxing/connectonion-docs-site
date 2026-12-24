/**
 * Every translated doc: /ja/quickstart shows content/ja/quickstart.md. To add a
 * page or a language, add the file; content/README.md has the steps.
 */
import type { Metadata } from 'next'
import { TranslatedDoc } from '../../../components/i18n/TranslatedDoc'
import { contentPages, readDoc } from '../../../lib/i18n-content.mjs'
import { translatedDocFromPath, translatedGuideMetadata } from '../../../lib/translated-docs'

type Props = { params: Promise<{ lang: string; slug: string[] }> }

export const dynamicParams = false

export function generateStaticParams() {
  return contentPages().map(({ locale, route }) => ({ lang: locale, slug: route.slice(1).split('/') }))
}

const docOf = async (params: Props['params']) => {
  const { lang, slug } = await params
  return translatedDocFromPath(`/${lang}/${slug.join('/')}`)!
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = await docOf(params)
  const { title, description } = readDoc(doc.locale, doc.englishPath)
  return translatedGuideMetadata(doc, title, description)
}

export default async function Page({ params }: Props) {
  return <TranslatedDoc doc={await docOf(params)} />
}
