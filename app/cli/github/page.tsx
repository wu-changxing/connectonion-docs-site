import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "GitHub inbox for AI agents: issues, PRs, reviews (co github) | ConnectOnion",
  "description": "Turn new GitHub issues, pull requests, comments and reviews into a read-only local inbox for an AI agent. Uses your gh sign-in. Experimental, in the 1.9.9 preview.",
  "alternates": {
    "canonical": "/cli/github"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="github" preview />
}
