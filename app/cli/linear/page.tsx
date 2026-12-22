import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: "Linear CLI: list, create and update issues (co linear) | ConnectOnion",
  description: "A Linear CLI for the terminal and AI agents. Search, read, create, update and comment on issues. Writes show a preview until you add --yes.",
  alternates: { canonical: '/cli/linear' },
}

export default function Page() {
  return <ReleaseCliGuide name="linear" />
}
