import fs from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import { makeMetadata } from '../../metadata'
import { renderBlogMarkdown } from '../../../lib/blog-content.mjs'
import { PRERELEASE_ROBOTS } from '../../../lib/prerelease'
import { InstallCommand } from '../ReleasesClient'

export const metadata = {
  ...makeMetadata(
  'ConnectOnion 1.9.8a4 release notes',
  'REM’s Porcelain skin shows one principle per row, links each principle to its supporting decisions, and restores your place when you return.',
  '/releases/1.9.8a4',
  ),
  robots: PRERELEASE_ROBOTS,
}

export default function PorcelainPreview() {
  const note = fs.readFileSync(path.join(process.cwd(), 'public/releases/1.9.8a4.md'), 'utf8')
  const install = /^## Install this preview\n\n```bash\n([^\n]+)\n```$/m.exec(note)
  if (!install) throw new Error('The 1.9.8a4 release note must include its pinned install command')
  const intro = note.slice(0, install.index)
  const changes = note.slice(install.index + install[0].length)

  return (
    <div className="px-4 py-12 md:px-8 md:py-20">
      <article className="mx-auto max-w-3xl min-w-0">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-gray-600">
          <Link href="/releases" className="inline-flex min-h-11 items-center font-semibold text-green-800 underline underline-offset-4">Release channels</Link>
          <span className="mx-2" aria-hidden="true">/</span> 1.9.8a4
        </nav>
        <div className="blog-prose break-words [&_h1]:mb-8 [&_h1]:text-3xl [&_h1]:font-bold md:[&_h1]:text-4xl" dangerouslySetInnerHTML={{ __html: renderBlogMarkdown(intro) }} />
        <h2 id="install-this-preview" className="mt-6 mb-3 text-xl font-bold">Install this preview</h2>
        <InstallCommand command={install[1]} />
        <div className="blog-prose break-words" dangerouslySetInnerHTML={{ __html: renderBlogMarkdown(changes) }} />
        <p className="mt-12 border-t border-gray-200 pt-6 text-sm text-gray-600">
          <a href="/releases/1.9.8a4.md" className="inline-flex min-h-11 items-center underline underline-offset-4">View Markdown source</a>
        </p>
      </article>
    </div>
  )
}
