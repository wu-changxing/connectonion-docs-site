import { TranslatedBlogIndex, translatedIndexMetadata } from '../../../components/blog/pages'

export const metadata = translatedIndexMetadata('zh')

export default function Page() {
  return <TranslatedBlogIndex lang="zh" />
}
