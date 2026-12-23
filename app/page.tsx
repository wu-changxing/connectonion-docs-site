import type { Metadata } from 'next'
import { DocsHome } from '../components/home/DocsHome'
import { homeAlternates } from '../lib/i18n'

export const metadata: Metadata = {
  alternates: homeAlternates('en'),
}

export default function HomePage() {
  return <DocsHome lang="en" />
}
