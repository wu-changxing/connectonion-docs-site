import { TranslatedBlogIndex, translatedIndexMetadata } from '../../../components/blog/pages'

export const metadata = translatedIndexMetadata('ja')

export default function Page() {
  return <TranslatedBlogIndex lang="ja" />
}
