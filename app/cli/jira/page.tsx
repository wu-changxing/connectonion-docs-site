import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "Your Jira issues and comments from the terminal (co jira) | ConnectOnion",
  "description": "Read the Jira Cloud issues you are assignee, reporter or watcher on, one issue with its status and comments, and what changed since a time, as text or JSON.",
  "alternates": {
    "canonical": "/cli/jira"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="jira" preview />
}
