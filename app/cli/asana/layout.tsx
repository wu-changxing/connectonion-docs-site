import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Asana CLI: tasks, due dates and comments (co asana) | ConnectOnion",
  "An Asana CLI to read projects and tasks, change a due date, complete a task or comment. Writes show a preview until you confirm.",
  "/cli/asana",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
