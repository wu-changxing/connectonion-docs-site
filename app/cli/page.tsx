import Link from 'next/link'
import { ReleaseCliGuide } from '../../components/ReleaseCliGuide'
import { makeMetadata } from '../metadata'
import { pageSEO } from '../../lib/seo'

const seo = pageSEO['/cli']
export const metadata = makeMetadata(seo.title, seo.description, seo.path)

/**
 * Every co command, generated from `co commands` into public/cli/commands.md.
 * This page used to be 1,200 hand-written lines covering ten commands and a
 * template list that no longer shipped; the CLI has 42. Regenerate the
 * Markdown when the CLI changes rather than editing it by hand.
 */
export default function Page() {
  return (
    <ReleaseCliGuide
      name="commands"
      intro={
        <p className="mb-6 leading-7">
          To search the web or read a page as Markdown from a script or an agent, use the{' '}
          <Link href="/cli/search">web search CLI for AI agents</Link>.
        </p>
      }
    />
  )
}
