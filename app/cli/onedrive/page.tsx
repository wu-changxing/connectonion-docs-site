import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "OneDrive and SharePoint CLI for shared folders (co onedrive) | ConnectOnion",
  "description": "List, download and upload files in a OneDrive or SharePoint folder that someone shared with you by link. In the 1.9.9 preview.",
  "alternates": {
    "canonical": "/cli/onedrive"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="onedrive" preview />
}
