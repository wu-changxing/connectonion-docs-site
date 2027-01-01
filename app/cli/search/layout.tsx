import { makeMetadata } from '../../metadata'

export const metadata = makeMetadata(
  "Web Search CLI for AI Agents with JSON Output | ConnectOnion",
  "Search the web from the terminal and read pages as Markdown. Get Gemini answers grounded in Google Search or free DuckDuckGo results, as text or JSON.",
  "/cli/search",
)

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
