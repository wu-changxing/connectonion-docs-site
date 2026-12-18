import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Google Sheets rows from the terminal (co gsheet) | ConnectOnion",
  "description": "List your Google Sheets, read rows as JSON with a filter, append a row and update a row by its header names.",
  "alternates": {
    "canonical": "/cli/gsheet"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="gsheet" preview />
}
