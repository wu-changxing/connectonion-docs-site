import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: "Canny CLI: feedback, votes and changelog (co canny) | ConnectOnion",
  description: "A Canny CLI to find top-voted requests, read comments, change a status, reply and write changelog entries. Writes preview first.",
  alternates: { canonical: '/cli/canny' },
}

export default function Page() {
  return <ReleaseCliGuide name="canny" />
}
