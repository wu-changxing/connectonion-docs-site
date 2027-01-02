/**
 * @purpose Route-to-markdown file path mapping for copy-to-clipboard functionality
 * @llm-note
 *   Dependencies: imports from [] | imported by [hooks/useCopyMarkdown.ts, components/DocsSidebar.tsx]
 *   Data flow: pathname string → routeToMarkdownMap lookup → returns /tutorials/*.md path or null
 *   State/Effects: pure data module | no side effects | ~50 route mappings
 *   Integration: exposes getMarkdownPath(pathname), hasMarkdownContent(pathname)
 *   Usage: enables per-page markdown copying for AI context sharing
 */

const routeToMarkdownMap: Record<string, string> = {
  // Getting Started
  '/': '/tutorials/getting-started.md',
  '/quickstart': '/quickstart/quickstart.md',
  '/vibe-coding': '/tutorials/vibe-coding.md',
  '/features/skills': '/skills.md',
  '/cli': '/cli/commands.md',
  '/cli/ai': '/cli/ai.md',
  '/cli/auth': '/cli/auth.md',
  '/cli/call': '/cli/call.md',
  '/cli/copy': '/cli/copy.md',
  '/cli/create': '/cli/create.md',
  '/cli/email': '/cli/email.md',
  '/cli/gdrive': '/cli/gdrive.md',
  '/cli/gmail': '/cli/gmail.md',
  '/cli/handoff': '/cli/handoff.md',
  '/cli/host': '/cli/host.md',
  '/cli/init': '/cli/init.md',
  '/cli/mcp': '/cli/mcp.md',
  '/cli/schedule': '/cli/schedule.md',
  '/cli/setup': '/cli/setup.md',
  '/cli/skills': '/cli/skills.md',
  '/cli/sub': '/cli/sub.md',
  '/cli/browser-command': '/cli/browser.md',
  
  '/cli/env': '/cli/env.md',
  '/cli/environment': '/cli/environment.md',
  '/cli/synology': '/cli/synology.md',
  '/cli/outlook': '/cli/outlook.md',
  '/cli/onenote': '/cli/onenote.md',
  '/cli/notion': '/cli/notion.md',
  '/cli/jira': '/cli/jira.md',
  '/cli/linear': '/cli/linear.md',
  '/cli/asana': '/cli/asana.md',
  '/cli/obsidian': '/cli/obsidian.md',
  '/cli/teams': '/cli/teams.md',
  '/cli/wechat': '/cli/wechat.md',
  '/cli/granola': '/cli/granola.md',
  '/cli/canny': '/cli/canny.md',
  '/cli/gsc': '/cli/gsc.md',
  '/cli/github': '/cli/github.md',
  '/cli/imessage': '/cli/imessage.md',
  '/cli/experimental-integrations': '/cli/experimental-integrations.md',
  '/cli/gsheet': '/cli/gsheet.md',
  '/cli/onedrive': '/cli/onedrive.md',
  '/cli/whatsapp': '/cli/whatsapp.md',
  '/cli/audit': '/cli/audit.md',
  '/cli/tiktok': '/cli/tiktok.md',
  '/cli/benchmark': '/cli/benchmark.md',
  '/cli/rem': '/cli/rem.md',
  '/rem': '/rem.md',
  '/cli/discord': '/cli/discord.md',
  '/cli/slack': '/cli/slack.md',
  '/cli/search': '/cli/search.md',
  '/cli/youtube': '/cli/youtube.md',
  '/cli/server': '/cli/server.md',
  '/cli/proxy': '/cli/proxy.md',
  '/cli/sms': '/cli/sms.md',
  '/cli/feishu': '/cli/feishu.md',
  '/cli/telegram': '/cli/telegram.md',
  '/cli/gcalendar': '/cli/gcalendar.md',

  // Core Concepts
  '/prompts': '/tutorials/prompts.md',
  '/tools': '/tutorials/tools.md',
  '/max-iterations': '/tutorials/max_iterations.md',
  '/llm_do': '/tutorials/llm_do.md',
  '/trust': '/tutorials/trust.md',
  '/xray': '/tutorials/xray.md',
  '/logging': '/tutorials/log.md',
  
  // Useful Tools
  '/agent-emails': '/agent-emails.md',
  '/agent-emails/send': '/send-email.md',
  '/agent-emails/receive': '/get-emails.md',
  '/gmail': '/gmail.md',
  '/web-fetch': '/web-fetch.md',
  '/memory': '/memory.md',
  '/google-integration': '/google-integration.md',
  '/useful-tools/codex': '/useful-tools/codex.md',
  
  // Advanced Features
  '/xray/trace': '/tutorials/xray.md', // Uses same xray.md for now
  '/prompts/formats': '/tutorials/prompts.md', // Uses prompts.md for now
  
  // Security
  '/threat-model': '/tutorials/threat-model.md',
  
  // Examples
  '/examples': '/tutorials/examples.md',
  '/examples/hello-world': '/tutorials/examples.md', // Part of examples.md
  '/examples/calculator': '/tutorials/examples.md', // Part of examples.md
  '/examples/weather-bot': '/tutorials/examples.md', // Part of examples.md
  
  // Blog posts
  '/blog/network-protocol-design': '/tutorials/network-protocol.md',
  '/blog/trust-keyword': '/tutorials/choosing-trust-keyword.md',
  '/blog/llm-do': '/tutorials/choosing-llm-function-name.md',
  '/blog/input-method': '/tutorials/choosing-input-method.md',
  '/blog/oip-native-coding-adapters': '/tutorials/oip-native-coding-adapters.md',
  '/blog/the-owner-needs-a-door': '/tutorials/the-owner-needs-a-door.md',
  '/blog/a-page-should-not-become-a-wall': '/tutorials/a-page-should-not-become-a-wall.md',
  
  // Contributing
  '/website-maintenance': '/tutorials/website-maintenance.md',
  
  // API Reference
  '/api': '/tutorials/api.md',
  
  // Note: Pages without markdown files return null
  // '/blog': null (index page)
  // '/roadmap': null (dynamic content)
}

// Guide Markdown is prerendered by route handlers alongside the HTML pages.
export function isGuideRoute(path: string): boolean {
  return path === '/guides' || path === '/zh/guides' || path === '/ja/guides' || path === '/ko/guides' ||
    /^\/(?:(?:zh|ja|ko)\/)?guides\/[a-z0-9-]+$/.test(path)
}

/**
 * Get the markdown file path for a given route
 * @param pathname - The route pathname (e.g., '/quickstart')
 * @returns The public Markdown URL, or null if not found
 */
export function getMarkdownPath(pathname: string): string | null {
  // Normalize pathname (remove trailing slash except for root)
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/$/, '')
  
  if (isGuideRoute(normalizedPath)) return normalizedPath + '.md'
  return routeToMarkdownMap[normalizedPath] || null
}

/**
 * Check if a route has an associated markdown file
 * @param pathname - The route pathname
 * @returns True if the route has a markdown file
 */
export function hasMarkdownContent(pathname: string): boolean {
  return getMarkdownPath(pathname) !== null
}
