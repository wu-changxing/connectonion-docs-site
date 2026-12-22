import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  title: "Asana CLI: tasks, due dates and comments (co asana) | ConnectOnion",
  description: "An Asana CLI to read projects and tasks, change a due date, complete a task or comment. Writes show a preview until you confirm.",
  alternates: { canonical: '/cli/asana' },
}

export default function Page() {
  return <ReleaseCliGuide name="asana" />
}
