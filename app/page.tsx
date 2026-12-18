import type { Metadata } from 'next'
import { DocsHome } from '../components/home/DocsHome'

const BASE_URL = 'https://docs.connectonion.com'

export const metadata: Metadata = {
  alternates: {
    canonical: BASE_URL,
    languages: { en: BASE_URL, 'zh-CN': `${BASE_URL}/zh`, 'x-default': BASE_URL },
  },
}

export default function HomePage() {
  return <DocsHome lang="en" />
}
