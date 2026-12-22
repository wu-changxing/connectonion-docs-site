import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Web search CLI for AI agents (co search, co fetch) | ConnectOnion",
  "description": "A web search CLI: search from the terminal and read any page as Markdown. Use Google-grounded answers with credits, or DuckDuckGo for free.",
  "alternates": {
    "canonical": "/cli/search"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="search" />
}
