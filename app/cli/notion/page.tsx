import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Notion CLI: pages and databases (co notion) | ConnectOnion",
  "description": "A Notion CLI to search pages, read them and query databases from the terminal. Reading changes nothing, and writes show a preview first.",
  "alternates": {
    "canonical": "/cli/notion"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="notion" preview />
}
