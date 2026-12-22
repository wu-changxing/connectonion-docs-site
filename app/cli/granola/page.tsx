import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: "Granola CLI: read meeting summaries (co granola) | ConnectOnion",
  description: "A read-only Granola CLI. List your personal folders and notes, and read a meeting summary as Markdown or JSON from the terminal.",
  alternates: { canonical: '/cli/granola' },
}

export default function Page() {
  return <ReleaseCliGuide name="granola" />
}
