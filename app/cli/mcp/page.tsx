import { ReleaseCliGuide } from '../../../components/ReleaseCliGuide'

export const metadata = {
  "title": "MCP CLI: call MCP server tools from the terminal (co mcp) | ConnectOnion",
  "description": "An experimental MCP CLI. List and call the MCP servers you already have in Codex from any shell, with no second login and no model turn.",
  "alternates": {
    "canonical": "/cli/mcp"
  }
}

export default function Page() {
  return <ReleaseCliGuide name="mcp" preview />
}
