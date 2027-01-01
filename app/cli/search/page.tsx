import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'
import { makeMetadata } from '../../metadata'

const TITLE = 'Web Search CLI for AI Agents with JSON Output | ConnectOnion'
const DESCRIPTION =
  'Search the web from the terminal and read pages as Markdown. Get Gemini answers grounded in Google Search or free DuckDuckGo results, as text or JSON.'

export const metadata = makeMetadata(TITLE, DESCRIPTION, '/cli/search')

const WEB_SEARCH_DOC =
  'https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md'

/** Site-only sections. The command reference below is copied from the release. */
const SITE_SECTIONS = `## Install and sign in

\`\`\`bash
pip install connectonion
co auth
\`\`\`

\`co search\` and \`co fetch\` ship with the stable ConnectOnion package. \`co auth\` signs in to OpenOnion. The \`co\` engine also accepts \`OPENONION_API_KEY\`.

## Search engines

| Engine | What it returns | Auth | Billing | Fallback |
| --- | --- | --- | --- | --- |
| \`auto\` (default) | Tries Serper, then Brave, when those keys are set; then \`co\`; then DuckDuckGo | Depends on the engine that answers | Depends on the engine that answers | This is the fallback chain. \`auto\` does not always return Google results. |
| \`co\` | A Gemini answer grounded in Google Search, plus cited pages (OpenOnion \`/api/v1/search\`) | \`co auth\` or \`OPENONION_API_KEY\` | ConnectOnion credits | None. Explicit engines do not fall back. |
| \`serper\` | Google organic results | \`SERPER_API_KEY\` | Your Serper key | None. Explicit engines do not fall back. |
| \`brave\` | Brave results | \`BRAVE_API_KEY\` | Your Brave key | None. Explicit engines do not fall back. |
| \`ddg\` | DuckDuckGo HTML results | None | Free, no key | None. Explicit engines do not fall back. |

\`auto\` stops at the first engine that answers, even with an empty result list, so it does not try the next engine.

\`--json\` prints \`{engine, answer, results:[{title,url,snippet}], notes}\`. \`co fetch URL\` reads a page as Markdown; \`--prompt\` / \`-p\` uses credits, \`--max-chars\` defaults to 20000, and \`--json\` is available. This is not an official Google tool.

For a walkthrough aimed at coding agents, see the [Google Search CLI for coding agents](/guides/google-search-cli).

`

function searchMarkdown(source: string) {
  const rewritten = source
    .replace(/^# co search and co fetch$/m, '# Web Search CLI for AI Agents: co search and co fetch')
    .replaceAll(
      '](../useful_tools/web_search.md#web_searchquery-engineauto-count10)',
      `](${WEB_SEARCH_DOC})`,
    )
  if (!rewritten.includes('## co search QUERY')) {
    throw new Error('cli/search.md is missing the co search QUERY section')
  }
  return rewritten.replace('## co search QUERY', `${SITE_SECTIONS}## co search QUERY`)
}

export default function Page() {
  return <ReleaseCliGuide name="search" transformMarkdown={searchMarkdown} />
}
