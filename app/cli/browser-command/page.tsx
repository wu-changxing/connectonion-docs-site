import Link from 'next/link'
import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export default function CliBrowserCommandPage() {
  return (
    <ReleaseCliGuide
      name="browser"
      preview
      intro={
        <p className="mb-6 leading-7">
          When you only need search results or a page as Markdown, use the{' '}
          <Link href="/cli/search">web search CLI for AI agents</Link> instead of opening a browser.
        </p>
      }
    />
  )
}
