import { ContentNavigation } from '../ContentNavigation'
import { CliGuideBody } from '../CliGuideBody'
import { CommandGuides } from '../CommandGuides'
import { InstallConnectOnion } from '../InstallConnectOnion'
import { DocHeader } from './DocHeader'
import { LanguageLinks } from './LanguageLinks'
import { renderBlogMarkdown } from '../../lib/blog-content.mjs'
import { BASE_URL, LOCALE_INFO } from '../../lib/i18n'
import { readDoc } from '../../lib/i18n-content.mjs'
import { localizeLinks } from '../../lib/localize-html'
import { getPageByHref } from '../../lib/navigation'
import { localizeHref, type TranslatedDoc as Doc } from '../../lib/translated-docs'
import { navSection, navTitle, ui } from '../../lib/ui'

const FAQ = /FAQ|常见问题|よくある質問|자주 묻는 질문|Preguntas frecuentes|Questions fréquentes|Foire aux questions|Häufig(e| gestellte) Fragen|Perguntas frequentes/i

/** Plain text for JSON-LD: no code blocks, no marks, links as their words. */
const plain = (md: string) =>
  md.replace(/^ *```[^]*?^ *```$/gm, ' ').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').replace(/\s+/g, ' ').trim()

/** The questions under the FAQ heading, as [question, answer]. */
function faqOf(body: string): [string, string][] {
  const lines = body.split('\n')
  const start = lines.findIndex((l) => /^#+ /.test(l) && FAQ.test(l))
  if (start < 0) return []
  const level = lines[start].match(/^#+/)![0].length
  const out: [string, string[]][] = []
  let fenced = false
  for (const line of lines.slice(start + 1)) {
    if (/^ *```/.test(line)) fenced = !fenced
    const heading = !fenced && line.match(/^(#+) (.+)/)
    if (heading && heading[1].length <= level) break
    if (heading) out.push([plain(heading[2]), []])
    else out.at(-1)?.[1].push(line)
  }
  return out.map(([q, a]) => [q, plain(a.join('\n'))] as [string, string]).filter(([, a]) => a)
}

/** One translated doc: the header, the article from content/<locale>/<path>.md, and
 *  the same frame as every other docs page. */
export function TranslatedDoc({ doc }: { doc: Doc }) {
  const { locale, path, englishPath, hreflang } = doc
  const page = readDoc(locale, englishPath)
  const t = ui(locale)
  const url = BASE_URL + path
  const nav = getPageByHref(englishPath)
  const home = LOCALE_INFO[locale].path
  const synology = englishPath.includes('synology')
  const installFirst = synology || englishPath === '/quickstart'
  const isGuide = englishPath.startsWith('/guides/')
  const middle = isGuide ? { label: t.guides, href: localizeHref('/guides', locale) } : nav && { label: navSection(locale, nav.section) }
  const crumbs = [{ label: t.docs, href: home }, ...(middle ? [middle] : []), { label: isGuide || !nav ? page.heading : navTitle(locale, englishPath, page.heading) }]
  const faq = faqOf(page.body)
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${url}#article`,
        headline: page.heading,
        description: page.description,
        url,
        inLanguage: hreflang,
        translationOfWork: { '@type': 'TechArticle', '@id': `${BASE_URL}${englishPath}#article`, url: BASE_URL + englishPath },
        about: { '@type': 'SoftwareApplication', name: 'ConnectOnion', url: 'https://www.connectonion.com' },
        publisher: { '@type': 'Organization', name: 'OpenOnion', url: 'https://openonion.ai' },
      },
      ...(faq.length ? [{ '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: hreflang, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : []),
      {
        '@type': 'BreadcrumbList',
        // A crumb needs an address; the sidebar's sections have none.
        itemListElement: crumbs.filter((c, i) => 'href' in c || i === crumbs.length - 1).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: 'href' in c ? BASE_URL + c.href : url })),
      },
    ],
  }
  const html = localizeLinks(renderBlogMarkdown(page.body, { anchors: page.anchors, unicodeIds: true }), locale, path)
  return (
    <div className="px-4 md:px-8 py-16 md:py-24" lang={hreflang}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }} />
      <div className="max-w-4xl mx-auto min-w-0">
        <DocHeader
          breadcrumbs={crumbs}
          title={page.heading}
          description={page.lead ? plain(page.lead) : page.description}
          markdownContent={`# ${page.heading}\n\n${page.lead ? page.lead + '\n\n' : ''}${page.body}`}
          markdownFilename={`${englishPath.slice(1).replaceAll('/', '-')}.${locale}.md`}
        />
        <LanguageLinks englishPath={englishPath} current={locale} label={t.alsoIn} />
        {installFirst && <InstallConnectOnion lang={locale} synology={synology} />}
        <CliGuideBody html={html} />
        {englishPath.startsWith('/cli/') && <CommandGuides name={englishPath.slice('/cli/'.length)} locale={locale} />}
        {isGuide && !installFirst && !page.body.includes('pip install --pre connectonion') && <InstallConnectOnion lang={locale} />}
        <ContentNavigation installShown={installFirst} />
      </div>
    </div>
  )
}
