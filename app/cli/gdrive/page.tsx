import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Google Drive CLI: search, download, upload (co gdrive) | ConnectOnion",
  "description": "A Google Drive CLI with no Google Cloud project to set up. Search, download and upload files; Google Docs arrive as Markdown and Sheets as CSV.",
  "alternates": {
    "canonical": "/cli/gdrive"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="gdrive" />
}
