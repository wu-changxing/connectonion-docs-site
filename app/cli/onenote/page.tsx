import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: "OneNote CLI: read and create pages (co onenote) | ConnectOnion",
  description: "A OneNote CLI to list notebooks, read a page as text and create new pages from the terminal, for you or for an AI agent.",
  alternates: { canonical: '/cli/onenote' },
}

export default function Page() {
  return <ReleaseCliGuide name="onenote" preview />
}
