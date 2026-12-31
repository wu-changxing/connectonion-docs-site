import fs from 'node:fs'
import path from 'node:path'
import { ContentNavigation } from '../../components/ContentNavigation'
import { CopyMarkdownButton } from '../../components/CopyMarkdownButton'
import { renderBlogMarkdown } from '../../lib/blog-content.mjs'
import { STABLE_VERSION } from '../../lib/version'

/** The framework's own page. A second copy written here told readers we could not
    delete mail or open OneDrive, long after the sign-in began asking for both. */
export default function MicrosoftIntegrationPage() {
  const markdown = fs.readFileSync(path.join(process.cwd(), 'public', 'integrations', 'microsoft.md'), 'utf8')
    .replaceAll('](google.md)', '](/google-integration)')
    .replaceAll('](../cli/auth.md)', '](/cli/auth)')
    .replaceAll('](../cli/outlook.md)', '](/cli/outlook)')
    .replaceAll('](../co-directory-structure.md)', '](https://github.com/openonion/connectonion/blob/main/docs/co-directory-structure.md)')
  return (
    <div className="px-4 md:px-8 py-16 md:py-24">
      <article className="max-w-4xl mx-auto min-w-0">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <p className="text-sm text-gray-700">
            This page follows the preview. ConnectOnion {STABLE_VERSION} has no <code>--transcripts</code> yet, and its Outlook
            attachments stop at about 3 MB.
          </p>
          <CopyMarkdownButton markdownPath="/integrations/microsoft.md" filename="microsoft.md" />
        </div>
        <div className="blog-prose break-words [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:mb-8" dangerouslySetInnerHTML={{ __html: renderBlogMarkdown(markdown) }} />
        <ContentNavigation />
      </article>
    </div>
  )
}
