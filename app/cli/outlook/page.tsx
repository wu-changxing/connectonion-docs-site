import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Outlook CLI: mail, calendar and Teams (co outlook) | ConnectOnion",
  "description": "An Outlook CLI with no Azure app to register. Read, search, draft, schedule and send mail, and manage your calendar and Teams meetings.",
  "alternates": {
    "canonical": "/cli/outlook"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="outlook" />
}
