import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Google Sheets CLI (gsheet CLI): Read, Append, Update Rows",
  "description": "List spreadsheets and read JSON rows keyed by column name. Filter with --where, append a row or update named cells from a terminal or AI agent. 1.9.9 preview only.",
  "alternates": {
    "canonical": "/cli/gsheet"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="gsheet" preview />
}
