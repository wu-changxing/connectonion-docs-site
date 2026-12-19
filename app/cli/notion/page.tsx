import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Notion pages and databases from the terminal (co notion) | ConnectOnion",
  "description": "List, search and read the Notion pages your key can read, query a database, list recent changes for REM, and create, append, add or update with a preview first.",
  "alternates": {
    "canonical": "/cli/notion"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="notion" preview />
}
