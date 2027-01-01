import { InstallConnectOnion } from './InstallConnectOnion'
import fs from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import { CopyMarkdownButton } from './CopyMarkdownButton'
import { CliGuideBody } from './CliGuideBody'
import { CommandGuides } from './CommandGuides'
import { renderBlogMarkdown } from '../lib/blog-content.mjs'
import { PREVIEW_VERSION, STABLE_VERSION } from '../lib/version'

/** Render the reviewed, repository-owned CLI guide used by the installed package. */
export type CliGuideName = 'browser' | 'env' | 'environment' | 'init' | 'setup' | 'skills' | 'create' | 'gmail' | 'email' | 'gdrive' | 'synology' | 'outlook' | 'onenote' | 'whatsapp' | 'schedule' | 'gcalendar' | 'telegram' | 'feishu' | 'sms' | 'proxy' | 'server' | 'youtube' | 'commands' | 'discord' | 'wiki-help' | 'rem' | 'benchmark' | 'tiktok' | 'audit' | 'search' | 'slack' | 'mcp' | 'notion' | 'jira' | 'gsheet' | 'onedrive' | 'linear' | 'asana' | 'obsidian' | 'teams' | 'wechat' | 'granola' | 'canny' | 'gsc' | 'github' | 'imessage' | 'experimental-integrations'

/** A guide for a command that ships only in the current preview says so, with the exact pin. */
export function ReleaseCliGuide({ name, preview = false, intro, reviewUrl, transformMarkdown }: {
  name: CliGuideName
  preview?: boolean
  intro?: React.ReactNode
  reviewUrl?: string
  transformMarkdown?: (source: string) => string
}) {
  const source = fs.readFileSync(path.join(process.cwd(), 'public', 'cli', `${name}.md`), 'utf8')
  const markdown = transformMarkdown ? transformMarkdown(source) : source
  const copyable = ['init', 'setup', 'create', 'skills', 'email'].includes(name)
  const siteMarkdown = ((reviewUrl || preview) ? markdown.replace(/^> \*\*(?:Unreleased change\.|Preview [^*]+)\*\*.*\n\n/, '') : markdown)
    .replaceAll('](auth.md)', '](/cli/auth)')
    .replace(/\]\((init|setup|skills|create|copy)\.md(?=[)#])/g, '](/cli/$1')
    .replaceAll('](README.md)', '](/cli)')
    .replace(/^(# Experimental integrations) \(#\d+\)/, '$1')
    .replace(/\]\((whatsapp|telegram)\.md(?=[)#])/g, '](/cli/$1')
    .replace(/\]\(\.\.\/integrations\/microsoft\.md(?=[)#])/g, '](/integrations/microsoft')
    .replaceAll('](../features/skills.md)', '](/features/skills)')
    .replaceAll('](../useful_plugins/skills.md)', '](/useful-plugins/skills)')
    .replaceAll('](../useful_tools/browser_tools.md)', '](/useful-tools/browser-tools)')
    .replaceAll('](../templates/README.md)', '](/tutorials/templates)')
    .replaceAll(
      '](../useful_tools/web_search.md#web_searchquery-engineauto-count10)',
      '](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md)',
    )
  return (
    <div className="px-4 md:px-8 py-16 md:py-24">
      <article className="max-w-4xl mx-auto min-w-0">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          {/* Read from the channel constant, not typed in: this label sat at
              1.8.4 across two stable releases because it was a literal. */}
          {reviewUrl ? (
            <a href={reviewUrl} className="text-amber-800 underline">Unreleased · under review</a>
          ) : preview && PREVIEW_VERSION ? (
            <Link href={`/releases/${PREVIEW_VERSION}`} className="text-amber-800 underline">
              Preview {PREVIEW_VERSION}
            </Link>
          ) : (
            <Link href="/releases" className="text-green-700 underline">ConnectOnion {STABLE_VERSION}</Link>
          )}
          <CopyMarkdownButton
            {...(transformMarkdown ? { content: markdown } : { markdownPath: `/cli/${name}.md` })}
            filename={`${name}.md`}
            floatingMobile={false}
            showMobileLabel={name === 'rem' || copyable}
          />
        </div>
        {/* A site-owned note above the synced guide: the guide text is copied
            verbatim from the CLI, so anything the site adds goes here, not into it. */}
        {intro}
        {name === 'synology' && <InstallConnectOnion synology />}
        {copyable ? <CliGuideBody html={renderBlogMarkdown(siteMarkdown)} /> : <div className="blog-prose break-words [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:mb-8" dangerouslySetInnerHTML={{ __html: renderBlogMarkdown(siteMarkdown) }} />}
        <CommandGuides name={name} />
        {name !== 'synology' && name !== 'gsheet' && <InstallConnectOnion />}
      </article>
    </div>
  )
}
