import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Google Sheets CLI: read and update rows (co gsheet) | ConnectOnion",
  "description": "A Google Sheets CLI for scripts and AI agents: read rows as JSON, append a row, or update one by its column names. In the 1.9.9 preview.",
  "alternates": {
    "canonical": "/cli/gsheet"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="gsheet" preview />
}
