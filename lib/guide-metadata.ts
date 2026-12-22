import type { Metadata } from 'next'
import { getGuide } from './guides'
import { twitterMeta } from './social'
import { comparisonLanguages } from './translated-docs'

export function guideMetadata(slug: string): Metadata {
  const g = getGuide(slug)
  const url = `https://docs.connectonion.com/guides/${slug}`
  const image = 'https://docs.connectonion.com/og-image.png'
  return {
    title: { absolute: g.seoTitle },
    description: g.description,
    keywords: g.keywords,
    alternates: slug === 'cli-vs-mcp' ? { canonical: url, languages: comparisonLanguages() } : { canonical: url },
    openGraph: {
      title: g.seoTitle,
      description: g.description,
      url,
      siteName: 'ConnectOnion Docs',
      locale: 'en_US',
      type: 'article',
      images: [{ url: image, width: 1200, height: 630, alt: g.title }],
    },
    twitter: twitterMeta({
      title: g.seoTitle,
      description: g.description,
      images: [image],
    }),
  }
}
