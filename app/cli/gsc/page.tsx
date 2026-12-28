import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Google Search Console CLI: queries, rank, indexing (co gsc) | ConnectOnion",
  "description": "A Google Search Console CLI. See which searches bring clicks, your average position and whether Google indexed a page, as JSON for a terminal or an AI agent. In the 1.9.9 preview.",
  "alternates": {
    "canonical": "/cli/gsc"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="gsc" preview />
}
