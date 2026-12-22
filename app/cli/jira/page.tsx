import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Jira CLI, read-only: issues and comments (co jira) | ConnectOnion",
  "description": "A read-only Jira Cloud CLI. List projects, read issues with their comments, and see what changed since a date. In the 1.9.9 preview.",
  "alternates": {
    "canonical": "/cli/jira"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="jira" preview />
}
