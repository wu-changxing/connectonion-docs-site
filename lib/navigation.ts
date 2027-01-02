/**
 * @purpose Central navigation data structure defining all docs pages, sections, and routing
 * @llm-note
 *   Dependencies: imports from [react-icons/hi2, react-icons/vsc, react-icons/fa]
 *   Imported by: [DocsSidebar.tsx, MobileDocsNav.tsx, ContentNavigation.tsx, Footer.tsx, ClientLayout.tsx, app/quickstart/page.tsx]
 *   Data flow: exports navigation[] array → consumed by sidebar, content nav, and search components
 *   State/Effects: pure data module | no side effects | defines 70+ navigation items with prev/next links
 *   Integration: exposes navigation[], getPageByHref(), getPagesBySection(), getExamplePages()
 *   Structure: each item has {title, href, icon, section, keywords[], prev, next, difficulty?, parent?, hidden?}
 */
import {
  HiOutlineHome, HiOutlineCheckCircle, HiOutlineRocketLaunch, HiOutlineCommandLine, HiOutlineChatBubbleBottomCenterText, HiOutlineCodeBracket, HiOutlineChartBar, HiOutlineSparkles, HiOutlineShieldCheck, HiOutlineBugAnt,
  HiOutlineDocumentText, HiOutlineFolderOpen, HiOutlineBookOpen, HiOutlineArrowsRightLeft,
  HiOutlineUsers, HiOutlineCog, HiOutlineSquares2X2, HiOutlineCpuChip, HiOutlineGlobeAlt, HiOutlineCamera, HiOutlineLink, HiOutlineEnvelope, HiOutlineWifi, HiOutlineChartBarSquare, HiOutlinePuzzlePiece, HiOutlineCalendar, HiOutlineInbox, HiOutlineArrowUpTray, HiOutlineWrench, HiOutlinePhoto, HiOutlineCursorArrowRays, HiOutlineChevronDown, HiOutlinePresentationChartBar, HiOutlineSquare3Stack3D, HiOutlineMinus, HiOutlineMagnifyingGlass, HiOutlineRectangleGroup, HiOutlineCurrencyDollar, HiOutlineMicrophone, HiOutlineArrowPath, HiOutlineFolderPlus, HiOutlineKey, HiOutlineDocumentDuplicate, HiOutlineServerStack
} from 'react-icons/hi2'
import { VscComment, VscGitMerge, VscFileCode, VscKey, VscServerProcess } from 'react-icons/vsc'
import { FaChrome } from 'react-icons/fa'

// Simple, flat navigation structure with all metadata in one place
export const navigation = [
  // ─── Getting Started ─────────────────────────────────────────────
  {
    title: 'Introduction',
    href: '/',
    icon: HiOutlineHome,
    section: 'Getting Started',
    keywords: ['intro', 'overview', 'start', 'begin'],
    prev: null,
    next: { href: '/quickstart', title: 'Quick Start' }
  },
  {
    title: 'Quick Start',
    href: '/quickstart',
    icon: HiOutlineRocketLaunch,
    section: 'Getting Started',
    keywords: ['setup', 'install', 'begin', 'tutorial'],
    prev: { href: '/', title: 'Introduction' },
    next: { href: '/vibe-coding', title: 'Vibe Coding Guide' }
  },
  {
    title: 'Vibe Coding Guide',
    href: '/vibe-coding',
    icon: VscFileCode,
    section: 'Getting Started',
    keywords: ['cursor', 'ai', 'vibe', 'coding', 'drag', 'drop', 'docs'],
    prev: { href: '/quickstart', title: 'Quick Start' },
    next: { href: '/guides', title: 'All guides' }
  },
  // ─── Guides ──────────────────────────────────────────────────────
  {
    title: 'All guides',
    href: '/guides',
    icon: HiOutlineBookOpen,
    section: 'Guides',
    keywords: ['guides', 'how to', 'questions'],
    prev: { href: '/vibe-coding', title: 'Vibe Coding Guide' },
    next: { href: '/guides/cli-vs-mcp', title: 'MCP vs CLI' }
  },
  {
    title: 'MCP vs CLI',
    href: '/guides/cli-vs-mcp',
    icon: HiOutlineArrowsRightLeft,
    section: 'Guides',
    keywords: ['mcp', 'connectonion vs mcp', 'context', 'cli vs mcp', 'co mcp', 'tokens'],
    prev: { href: '/guides', title: 'All guides' },
    next: { href: '/guides/skydive-vs-cli', title: 'Skydive vs CLI' }
  },
  {
    title: 'Skydive vs CLI',
    href: '/guides/skydive-vs-cli',
    icon: HiOutlineArrowsRightLeft,
    section: 'Guides',
    keywords: ['skydive', 'computer use', 'token cost', 'command line'],
    prev: { href: '/guides/cli-vs-mcp', title: 'MCP vs CLI' },
    next: { href: '/guides/what-is-an-agent-cli-harness', title: 'What is an agent CLI harness?' }
  },
  {
    title: 'What is an agent CLI harness?',
    href: '/guides/what-is-an-agent-cli-harness',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['agent cli harness', 'what is', 'cli for agents'],
    prev: { href: '/guides/skydive-vs-cli', title: 'Skydive vs CLI' },
    next: { href: '/guides/headless-agents', title: 'Headless agents' }
  },
  {
    title: 'Headless agents',
    href: '/guides/headless-agents',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['headless software', 'enterprise', 'FDE', 'Sage ERP'],
    prev: { href: '/guides/what-is-an-agent-cli-harness', title: 'What is an agent CLI harness?' },
    next: { href: '/guides/case-studies', title: 'Case studies' }
  },
  {
    title: 'Case studies',
    href: '/guides/case-studies',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['Sage ERP', 'WeChat', 'handoff'],
    prev: { href: '/guides/headless-agents', title: 'Headless agents' },
    next: { href: '/guides/forward-deployed-engineer', title: 'Forward deployed engineers' }
  },
  {
    title: 'Forward deployed engineers',
    href: '/guides/forward-deployed-engineer',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['FDE', 'AI consultant', 'FDE Last Exam', 'Sage ERP'],
    prev: { href: '/guides/case-studies', title: 'Case studies' },
    next: { href: '/guides/ai-native-enterprise-transformation', title: 'AI-native enterprise transformation' }
  },
  {
    title: 'AI-native enterprise transformation',
    href: '/guides/ai-native-enterprise-transformation',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['legacy ERP', 'AI native workflow architecture', 'CLI', 'enterprise AI'],
    prev: { href: '/guides/forward-deployed-engineer', title: 'Forward deployed engineers' },
    next: { href: '/guides/fde-agent-framework', title: 'Agent frameworks for FDEs' }
  },
  {
    title: 'Agent frameworks for FDEs',
    href: '/guides/fde-agent-framework',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['forward deployed engineers', 'FDE', 'Sage ERP', 'enterprise internal tools'],
    prev: { href: '/guides/ai-native-enterprise-transformation', title: 'AI-native enterprise transformation' },
    next: { href: '/guides/connectonion-vs-langchain', title: 'ConnectOnion vs LangChain' }
  },
  {
    title: 'ConnectOnion vs LangChain',
    href: '/guides/connectonion-vs-langchain',
    icon: HiOutlineArrowsRightLeft,
    section: 'Guides',
    keywords: ['langchain', 'langgraph', 'comparison', 'alternative', 'framework'],
    prev: { href: '/guides/fde-agent-framework', title: 'Agent frameworks for FDEs' },
    next: { href: '/guides/connectonion-vs-crewai', title: 'ConnectOnion vs CrewAI' }
  },
  {
    title: 'ConnectOnion vs CrewAI',
    href: '/guides/connectonion-vs-crewai',
    icon: HiOutlineArrowsRightLeft,
    section: 'Guides',
    keywords: ['crewai', 'crew', 'multi-agent', 'comparison', 'roles'],
    prev: { href: '/guides/connectonion-vs-langchain', title: 'ConnectOnion vs LangChain' },
    next: { href: '/guides/connectonion-vs-pydantic-ai', title: 'ConnectOnion vs PydanticAI' }
  },
  {
    title: 'ConnectOnion vs PydanticAI',
    href: '/guides/connectonion-vs-pydantic-ai',
    icon: HiOutlineArrowsRightLeft,
    section: 'Guides',
    keywords: ['pydantic', 'pydantic ai', 'typed agent', 'comparison', 'structured output'],
    prev: { href: '/guides/connectonion-vs-crewai', title: 'ConnectOnion vs CrewAI' },
    next: { href: '/guides/connectonion-vs-openai-agents-sdk', title: 'ConnectOnion vs OpenAI Agents SDK' }
  },
  {
    title: 'ConnectOnion vs OpenAI Agents SDK',
    href: '/guides/connectonion-vs-openai-agents-sdk',
    icon: HiOutlineArrowsRightLeft,
    section: 'Guides',
    keywords: ['openai agents sdk', 'handoffs', 'guardrails', 'comparison'],
    prev: { href: '/guides/connectonion-vs-pydantic-ai', title: 'ConnectOnion vs PydanticAI' },
    next: { href: '/guides/claude-code-gmail', title: 'Claude Code or Codex + Gmail' }
  },
  {
    title: 'Claude Code or Codex + Gmail',
    href: '/guides/claude-code-gmail',
    icon: HiOutlineEnvelope,
    section: 'Guides',
    keywords: ['claude code', 'codex', 'gmail', 'skills'],
    prev: { href: '/guides/connectonion-vs-openai-agents-sdk', title: 'ConnectOnion vs OpenAI Agents SDK' },
    next: { href: '/guides/ai-agent-gmail', title: 'Gmail and Outlook for agents' }
  },
  {
    title: 'Gmail and Outlook for agents',
    href: '/guides/ai-agent-gmail',
    icon: HiOutlineEnvelope,
    section: 'Guides',
    keywords: ['gmail', 'outlook', 'agent email', 'oauth'],
    prev: { href: '/guides/claude-code-gmail', title: 'Claude Code or Codex + Gmail' },
    next: { href: '/guides/ai-agent-email-address', title: 'An email address for your agent' }
  },
  {
    title: 'An email address for your agent',
    href: '/guides/ai-agent-email-address',
    icon: HiOutlineInbox,
    section: 'Guides',
    keywords: ['email address', 'mailbox', 'dns'],
    prev: { href: '/guides/ai-agent-gmail', title: 'Gmail and Outlook for agents' },
    next: { href: '/guides/ai-agent-browser', title: 'A logged-in browser for your agent' }
  },
  {
    title: 'AI agent browser with a residential IP: a cloud browser on your home connection',
    href: '/guides/cloud-browser-home-ip',
    icon: HiOutlineGlobeAlt,
    section: 'Guides',
    keywords: ['co proxy', 'residential IP', 'home connection', 'cloud browser', 'WTF Browser'],
    prev: null,
    next: null
  },
  {
    title: 'A logged-in browser for your agent',
    href: '/guides/ai-agent-browser',
    icon: HiOutlineGlobeAlt,
    section: 'Guides',
    keywords: ['browser', 'login', '2fa', 'playwright'],
    prev: { href: '/guides/ai-agent-email-address', title: 'An email address for your agent' },
    next: { href: '/guides/playwright-detection', title: 'Playwright detection' }
  },
  {
    title: 'Playwright detection',
    href: '/guides/playwright-detection',
    icon: HiOutlineGlobeAlt,
    section: 'Guides',
    keywords: ['playwright', 'detection', 'blocked click', 'browser automation'],
    prev: { href: '/guides/ai-agent-browser', title: 'A logged-in browser for your agent' },
    next: { href: '/guides/ai-agent-whatsapp', title: 'WhatsApp for your agent' }
  },
  {
    title: 'WhatsApp for your agent',
    href: '/guides/ai-agent-whatsapp',
    icon: VscComment,
    section: 'Guides',
    keywords: ['whatsapp', 'qr', 'linked device'],
    prev: { href: '/guides/playwright-detection', title: 'Playwright detection' },
    next: { href: '/guides/ai-agent-chat-apps', title: 'Telegram, Discord, Feishu, SMS' }
  },
  {
    title: 'Telegram, Discord, Feishu, SMS',
    href: '/guides/ai-agent-chat-apps',
    icon: VscComment,
    section: 'Guides',
    keywords: ['telegram', 'discord', 'feishu', 'lark', 'sms'],
    prev: { href: '/guides/ai-agent-whatsapp', title: 'WhatsApp for your agent' },
    next: { href: '/guides/claude-code-outlook', title: 'Claude Code or Codex + Outlook' }
  },
  {
    title: 'Claude Code or Codex + Outlook',
    href: '/guides/claude-code-outlook',
    icon: HiOutlineEnvelope,
    section: 'Guides',
    keywords: ['outlook', 'claude code', 'codex', 'connect'],
    prev: { href: '/guides/ai-agent-chat-apps', title: 'Telegram, Discord, Feishu, SMS' },
    next: { href: '/guides/claude-code-slack', title: 'Slack without an MCP server' }
  },
  {
    title: 'Slack without an MCP server',
    href: '/guides/claude-code-slack',
    icon: VscComment,
    section: 'Guides',
    keywords: ['slack', 'claude code', 'codex', 'connect'],
    prev: { href: '/guides/claude-code-outlook', title: 'Claude Code or Codex + Outlook' },
    next: { href: '/guides/claude-code-telegram', title: 'Telegram bot for Claude Code and Codex' }
  },
  {
    title: 'Telegram bot for Claude Code and Codex',
    href: '/guides/claude-code-telegram',
    icon: VscComment,
    section: 'Guides',
    keywords: ['telegram', 'claude code', 'codex', 'connect'],
    prev: { href: '/guides/claude-code-slack', title: 'Slack without an MCP server' },
    next: { href: '/guides/claude-code-discord', title: 'Discord bot for Claude Code and Codex' }
  },
  {
    title: 'Discord bot for Claude Code and Codex',
    href: '/guides/claude-code-discord',
    icon: VscComment,
    section: 'Guides',
    keywords: ['discord', 'claude code', 'codex', 'connect'],
    prev: { href: '/guides/claude-code-telegram', title: 'Telegram bot for Claude Code and Codex' },
    next: { href: '/guides/claude-code-google-drive', title: 'Claude Code or Codex + Google Drive' }
  },
  {
    title: 'Claude Code or Codex + Google Drive',
    href: '/guides/claude-code-google-drive',
    icon: HiOutlineFolderOpen,
    section: 'Guides',
    keywords: ['google drive', 'claude code', 'codex', 'connect'],
    prev: { href: '/guides/claude-code-discord', title: 'Discord bot for Claude Code and Codex' },
    next: { href: '/guides/claude-code-synology', title: 'Synology NAS files' }
  },
  {
    title: 'Synology NAS files',
    href: '/guides/claude-code-synology',
    icon: HiOutlineServerStack,
    section: 'Guides',
    keywords: ['synology nas', 'claude code', 'codex', 'connect'],
    prev: { href: '/guides/claude-code-google-drive', title: 'Claude Code or Codex + Google Drive' },
    next: { href: '/guides/synology-mcp', title: 'Synology MCP vs CLI' }
  },
  {
    title: 'Synology MCP vs CLI',
    href: '/guides/synology-mcp',
    icon: HiOutlineServerStack,
    section: 'Guides',
    keywords: ['synology', 'nas', 'synology mcp vs cli'],
    prev: { href: '/guides/claude-code-synology', title: 'Synology NAS files' },
    next: { href: '/guides/synology-without-ssh', title: 'Synology without SSH' }
  },
  {
    title: 'Synology without SSH',
    href: '/guides/synology-without-ssh',
    icon: HiOutlineServerStack,
    section: 'Guides',
    keywords: ['synology', 'nas', 'synology without ssh'],
    prev: { href: '/guides/synology-mcp', title: 'Synology MCP vs CLI' },
    next: { href: '/guides/synology-quickconnect-cli', title: 'Synology QuickConnect' }
  },
  {
    title: 'Synology QuickConnect',
    href: '/guides/synology-quickconnect-cli',
    icon: HiOutlineServerStack,
    section: 'Guides',
    keywords: ['synology', 'nas', 'synology quickconnect'],
    prev: { href: '/guides/synology-without-ssh', title: 'Synology without SSH' },
    next: { href: '/guides/codex-synology', title: 'Codex + Synology' }
  },
  {
    title: 'Codex + Synology',
    href: '/guides/codex-synology',
    icon: HiOutlineServerStack,
    section: 'Guides',
    keywords: ['synology', 'nas', 'codex + synology'],
    prev: { href: '/guides/synology-quickconnect-cli', title: 'Synology QuickConnect' },
    next: { href: '/guides/connect-claude-code-to-apps', title: 'Claude Code + your apps' }
  },
  {
    title: 'Claude Code + your apps',
    href: '/guides/connect-claude-code-to-apps',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ["claude", "code", "apps"],
    prev: { href: '/guides/codex-synology', title: 'Codex + Synology' },
    next: { href: '/guides/connect-codex-to-apps', title: 'Codex + your apps' }
  },
  {
    title: 'Codex + your apps',
    href: '/guides/connect-codex-to-apps',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ["codex", "apps"],
    prev: { href: '/guides/connect-claude-code-to-apps', title: 'Claude Code + your apps' },
    next: { href: '/guides/connect-opencode-to-apps', title: 'OpenCode + your apps' }
  },
  {
    title: 'OpenCode + your apps',
    href: '/guides/connect-opencode-to-apps',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ["opencode", "apps"],
    prev: { href: '/guides/connect-codex-to-apps', title: 'Codex + your apps' },
    next: { href: '/guides/connect-hermes-agent-to-apps', title: 'Hermes Agent + your apps' }
  },
  {
    title: 'Hermes Agent + your apps',
    href: '/guides/connect-hermes-agent-to-apps',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ["hermes", "agent", "apps"],
    prev: { href: '/guides/connect-opencode-to-apps', title: 'OpenCode + your apps' },
    next: { href: '/guides/wechat-ai-agent', title: 'WeChat + your AI agent' }
  },
  {
    title: 'WeChat + your AI agent',
    href: '/guides/wechat-ai-agent',
    icon: VscComment,
    section: 'Guides',
    keywords: ["wechat", "codex", "claude", "hermes", "openclaw", "clawbot"],
    prev: { href: '/guides/connect-hermes-agent-to-apps', title: 'Hermes Agent + your apps' },
    next: { href: '/guides/claude-code-wechat', title: 'Claude Code or Codex + WeChat' }
  },
  {
    title: 'Read and summarise WeChat history',
    href: '/guides/claude-code-wechat',
    icon: VscComment,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "wechat"],
    prev: { href: '/guides/wechat-ai-agent', title: 'WeChat + your AI agent' },
    next: { href: '/guides/claude-code-google-calendar', title: 'Claude Code or Codex + Google Calendar' }
  },
  {
    title: 'Claude Code or Codex + Google Calendar',
    href: '/guides/claude-code-google-calendar',
    icon: HiOutlineCalendar,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "google", "calendar"],
    prev: { href: '/guides/claude-code-wechat', title: 'Read and summarise WeChat history' },
    next: { href: '/guides/claude-code-youtube', title: 'Claude Code or Codex + YouTube' }
  },
  {
    title: 'Claude Code or Codex + YouTube',
    href: '/guides/claude-code-youtube',
    icon: HiOutlineArrowUpTray,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "youtube"],
    prev: { href: '/guides/claude-code-google-calendar', title: 'Claude Code or Codex + Google Calendar' },
    next: { href: '/guides/claude-code-notion', title: 'Notion without an MCP server' }
  },
  {
    title: 'Notion without an MCP server',
    href: '/guides/claude-code-notion',
    icon: HiOutlineDocumentText,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "notion"],
    prev: { href: '/guides/claude-code-youtube', title: 'Claude Code or Codex + YouTube' },
    next: { href: '/guides/claude-code-feishu', title: 'Claude Code or Codex + Feishu' }
  },
  {
    title: 'Claude Code or Codex + Feishu',
    href: '/guides/claude-code-feishu',
    icon: VscComment,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "feishu"],
    prev: { href: '/guides/claude-code-notion', title: 'Notion without an MCP server' },
    next: { href: '/guides/codex-mcp-from-terminal', title: 'Codex MCP servers from the terminal' }
  },
  {
    title: 'Codex MCP servers from the terminal',
    href: '/guides/codex-mcp-from-terminal',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ["codex", "mcp", "servers", "terminal"],
    prev: { href: '/guides/claude-code-feishu', title: 'Claude Code or Codex + Feishu' },
    next: { href: '/guides/claude-code-obsidian', title: 'Claude Code or Codex + Obsidian' }
  },
  {
    title: 'Claude Code or Codex + Obsidian',
    href: '/guides/claude-code-obsidian',
    icon: HiOutlineDocumentText,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "obsidian"],
    prev: { href: '/guides/codex-mcp-from-terminal', title: 'Codex MCP servers from the terminal' },
    next: { href: '/guides/claude-code-linear', title: 'Linear without an MCP server' }
  },
  {
    title: 'Linear without an MCP server',
    href: '/guides/claude-code-linear',
    icon: HiOutlineCheckCircle,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "linear"],
    prev: { href: '/guides/claude-code-obsidian', title: 'Claude Code or Codex + Obsidian' },
    next: { href: '/guides/claude-code-jira', title: 'Claude Code or Codex + Jira' }
  },
  {
    title: 'Claude Code or Codex + Jira',
    href: '/guides/claude-code-jira',
    icon: HiOutlineCheckCircle,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "jira"],
    prev: { href: '/guides/claude-code-linear', title: 'Linear without an MCP server' },
    next: { href: '/guides/claude-code-asana', title: 'Claude Code or Codex + Asana' }
  },
  {
    title: 'Claude Code or Codex + Asana',
    href: '/guides/claude-code-asana',
    icon: HiOutlineCheckCircle,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "asana"],
    prev: { href: '/guides/claude-code-jira', title: 'Claude Code or Codex + Jira' },
    next: { href: '/guides/claude-code-google-sheets', title: 'Claude Code or Codex + Google Sheets' }
  },
  {
    title: 'Claude Code or Codex + Google Sheets',
    href: '/guides/claude-code-google-sheets',
    icon: HiOutlineChartBar,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "google", "sheets"],
    prev: { href: '/guides/claude-code-asana', title: 'Claude Code or Codex + Asana' },
    next: { href: '/guides/claude-code-microsoft-teams', title: 'Claude Code or Codex + Microsoft Teams' }
  },
  {
    title: 'Claude Code or Codex + Microsoft Teams',
    href: '/guides/claude-code-microsoft-teams',
    icon: VscComment,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "microsoft", "teams"],
    prev: { href: '/guides/claude-code-google-sheets', title: 'Claude Code or Codex + Google Sheets' },
    next: { href: '/guides/claude-code-onedrive', title: 'Claude Code or Codex + OneDrive' }
  },
  {
    title: 'Claude Code or Codex + OneDrive',
    href: '/guides/claude-code-onedrive',
    icon: HiOutlineFolderOpen,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "onedrive"],
    prev: { href: '/guides/claude-code-microsoft-teams', title: 'Claude Code or Codex + Microsoft Teams' },
    next: { href: '/guides/claude-code-onenote', title: 'Claude Code or Codex + OneNote' }
  },
  {
    title: 'Claude Code or Codex + OneNote',
    href: '/guides/claude-code-onenote',
    icon: HiOutlineDocumentText,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "onenote"],
    prev: { href: '/guides/claude-code-onedrive', title: 'Claude Code or Codex + OneDrive' },
    next: { href: '/guides/claude-code-granola', title: 'Claude Code or Codex + Granola' }
  },
  {
    title: 'Claude Code or Codex + Granola',
    href: '/guides/claude-code-granola',
    icon: HiOutlineMicrophone,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "granola"],
    prev: { href: '/guides/claude-code-onenote', title: 'Claude Code or Codex + OneNote' },
    next: { href: '/guides/claude-code-canny', title: 'Claude Code or Codex + Canny' }
  },
  {
    title: 'Claude Code or Codex + Canny',
    href: '/guides/claude-code-canny',
    icon: HiOutlineInbox,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "canny"],
    prev: { href: '/guides/claude-code-granola', title: 'Claude Code or Codex + Granola' },
    next: { href: '/guides/claude-code-tiktok', title: 'Claude Code or Codex + TikTok' }
  },
  {
    title: 'Claude Code or Codex + TikTok',
    href: '/guides/claude-code-tiktok',
    icon: HiOutlineArrowUpTray,
    section: 'Guides',
    keywords: ["claude", "code", "codex", "tiktok"],
    prev: { href: '/guides/claude-code-canny', title: 'Claude Code or Codex + Canny' },
    next: { href: '/guides/linear-cli-for-ai-agents', title: 'Linear CLI for agents compared' }
  },
  {
    title: 'Linear CLI for agents compared',
    href: '/guides/linear-cli-for-ai-agents',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['linear cli', 'linear mcp', 'agents'],
    prev: { href: '/guides/claude-code-tiktok', title: 'Claude Code or Codex + TikTok' },
    next: { href: '/guides/google-drive-command-line', title: 'Google Drive command line' }
  },
  {
    title: 'Google Drive command line',
    href: '/guides/google-drive-command-line',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['google drive cli', 'linux', 'mac', 'upload', 'rclone'],
    prev: { href: '/guides/linear-cli-for-ai-agents', title: 'Linear CLI for agents compared' },
    next: { href: '/guides/claude-code-figma', title: 'Claude Code or Codex + Figma' }
  },
  {
    title: 'Claude Code or Codex + Figma',
    href: '/guides/claude-code-figma',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'figma', 'experimental'],
    prev: { href: '/guides/google-drive-command-line', title: 'Google Drive command line' },
    next: { href: '/guides/claude-code-confluence', title: 'Claude Code or Codex + Confluence' }
  },
  {
    title: 'Claude Code or Codex + Confluence',
    href: '/guides/claude-code-confluence',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'confluence', 'experimental'],
    prev: { href: '/guides/claude-code-figma', title: 'Claude Code or Codex + Figma' },
    next: { href: '/guides/claude-code-linkedin', title: 'Claude Code or Codex + LinkedIn' }
  },
  {
    title: 'Claude Code or Codex + LinkedIn',
    href: '/guides/claude-code-linkedin',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'linkedin', 'experimental'],
    prev: { href: '/guides/claude-code-confluence', title: 'Claude Code or Codex + Confluence' },
    next: { href: '/guides/claude-code-hubspot', title: 'Claude Code or Codex + HubSpot' }
  },
  {
    title: 'Claude Code or Codex + HubSpot',
    href: '/guides/claude-code-hubspot',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'hubspot', 'experimental'],
    prev: { href: '/guides/claude-code-linkedin', title: 'Claude Code or Codex + LinkedIn' },
    next: { href: '/guides/claude-code-trello', title: 'Claude Code or Codex + Trello' }
  },
  {
    title: 'Claude Code or Codex + Trello',
    href: '/guides/claude-code-trello',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'trello', 'experimental'],
    prev: { href: '/guides/claude-code-hubspot', title: 'Claude Code or Codex + HubSpot' },
    next: { href: '/guides/claude-code-todoist', title: 'Claude Code or Codex + Todoist' }
  },
  {
    title: 'Claude Code or Codex + Todoist',
    href: '/guides/claude-code-todoist',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'todoist', 'experimental'],
    prev: { href: '/guides/claude-code-trello', title: 'Claude Code or Codex + Trello' },
    next: { href: '/guides/claude-code-clickup', title: 'Claude Code or Codex + ClickUp' }
  },
  {
    title: 'Claude Code or Codex + ClickUp',
    href: '/guides/claude-code-clickup',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'clickup', 'experimental'],
    prev: { href: '/guides/claude-code-todoist', title: 'Claude Code or Codex + Todoist' },
    next: { href: '/guides/claude-code-airtable', title: 'Claude Code or Codex + Airtable' }
  },
  {
    title: 'Claude Code or Codex + Airtable',
    href: '/guides/claude-code-airtable',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'airtable', 'experimental'],
    prev: { href: '/guides/claude-code-clickup', title: 'Claude Code or Codex + ClickUp' },
    next: { href: '/guides/claude-code-zendesk', title: 'Claude Code or Codex + Zendesk' }
  },
  {
    title: 'Claude Code or Codex + Zendesk',
    href: '/guides/claude-code-zendesk',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'zendesk', 'experimental'],
    prev: { href: '/guides/claude-code-airtable', title: 'Claude Code or Codex + Airtable' },
    next: { href: '/guides/claude-code-gitlab', title: 'Claude Code or Codex + GitLab' }
  },
  {
    title: 'Claude Code or Codex + GitLab',
    href: '/guides/claude-code-gitlab',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'gitlab', 'experimental'],
    prev: { href: '/guides/claude-code-zendesk', title: 'Claude Code or Codex + Zendesk' },
    next: { href: '/guides/claude-code-shopify', title: 'Claude Code or Codex + Shopify' }
  },
  {
    title: 'Claude Code or Codex + Shopify',
    href: '/guides/claude-code-shopify',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'shopify', 'experimental'],
    prev: { href: '/guides/claude-code-gitlab', title: 'Claude Code or Codex + GitLab' },
    next: { href: '/guides/claude-code-salesforce', title: 'Claude Code or Codex + Salesforce' }
  },
  {
    title: 'Claude Code or Codex + Salesforce',
    href: '/guides/claude-code-salesforce',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'salesforce', 'experimental'],
    prev: { href: '/guides/claude-code-shopify', title: 'Claude Code or Codex + Shopify' },
    next: { href: '/guides/claude-code-stripe', title: 'Claude Code or Codex + Stripe' }
  },
  {
    title: 'Claude Code or Codex + Stripe',
    href: '/guides/claude-code-stripe',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'stripe', 'experimental'],
    prev: { href: '/guides/claude-code-salesforce', title: 'Claude Code or Codex + Salesforce' },
    next: { href: '/guides/claude-code-cloudflare', title: 'Claude Code or Codex + Cloudflare' }
  },
  {
    title: 'Claude Code or Codex + Cloudflare',
    href: '/guides/claude-code-cloudflare',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude', 'code', 'codex', 'cloudflare', 'experimental'],
    prev: { href: '/guides/claude-code-stripe', title: 'Claude Code or Codex + Stripe' },
    next: { href: '/guides/jira-cli-for-ai-agents', title: 'Jira CLIs compared' }
  },
  {
    title: 'Jira CLIs compared',
    href: '/guides/jira-cli-for-ai-agents',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['jira cli', 'jira cli vs acli', 'atlassian cli vs twg', 'jira cli for claude code', 'jira cli vs mcp'],
    prev: { href: '/guides/claude-code-cloudflare', title: 'Claude Code or Codex + Cloudflare' },
    next: { href: '/guides/onedrive-cli-linux', title: 'OneDrive on Linux' }
  },
  {
    title: 'OneDrive on Linux',
    href: '/guides/onedrive-cli-linux',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['onedrive cli', 'onedrive cli for linux', 'onedrive command line linux', 'upload to onedrive from command line linux'],
    prev: { href: '/guides/jira-cli-for-ai-agents', title: 'Jira CLIs compared' },
    next: { href: '/guides/google-calendar-command-line', title: 'Google Calendar command line' }
  },
  {
    title: 'Google Calendar command line',
    href: '/guides/google-calendar-command-line',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['google calendar cli', 'calendar cli', 'gcalcli', 'google calendar command line', 'google calendar cli linux'],
    prev: { href: '/guides/onedrive-cli-linux', title: 'OneDrive on Linux' },
    next: { href: '/guides/obsidian-cli-vs-mcp', title: 'Obsidian CLI or MCP' }
  },
  {
    title: 'Obsidian CLI or MCP',
    href: '/guides/obsidian-cli-vs-mcp',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['obsidian cli', 'obsidian cli vs mcp', 'obsidian cli for claude code', 'obsidian cli codex'],
    prev: { href: '/guides/google-calendar-command-line', title: 'Google Calendar command line' },
    next: { href: '/guides/notion-cli-vs-mcp', title: 'Notion CLI or MCP' }
  },
  {
    title: 'Notion CLI or MCP',
    href: '/guides/notion-cli-vs-mcp',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['notion cli', 'notion cli vs mcp', 'ntn cli', 'notion cli for claude code'],
    prev: { href: '/guides/obsidian-cli-vs-mcp', title: 'Obsidian CLI or MCP' },
    next: { href: '/guides/send-gmail-command-line', title: 'Send Gmail from the command line' }
  },
  {
    title: 'Send Gmail from the command line',
    href: '/guides/send-gmail-command-line',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['send gmail from command line', 'gmail cli', 'linux send gmail from command line', 'gmail command line'],
    prev: { href: '/guides/notion-cli-vs-mcp', title: 'Notion CLI or MCP' },
    next: { href: '/guides/google-sheets-command-line', title: 'Google Sheets command line' }
  },
  {
    title: 'Google Sheets command line',
    href: '/guides/google-sheets-command-line',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['google sheets cli', 'gsheet cli', 'google sheets command line', 'append row google sheets script'],
    prev: { href: '/guides/send-gmail-command-line', title: 'Send Gmail from the command line' },
    next: { href: '/guides/send-slack-message-command-line', title: 'Send a Slack message' }
  },
  {
    title: 'Send a Slack message',
    href: '/guides/send-slack-message-command-line',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['send slack message from command line', 'slack cli send message', 'slack cli read messages', 'slack cli for agents'],
    prev: { href: '/guides/google-sheets-command-line', title: 'Google Sheets command line' },
    next: { href: '/guides/send-teams-message-command-line', title: 'Send a Teams message' }
  },
  {
    title: 'Send a Teams message',
    href: '/guides/send-teams-message-command-line',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['microsoft teams cli', 'teams cli send message', 'teams webhook retired', 'send teams message command line'],
    prev: { href: '/guides/send-slack-message-command-line', title: 'Send a Slack message' },
    next: { href: '/guides/send-telegram-message-command-line', title: 'Send a Telegram message' }
  },
  {
    title: 'Send a Telegram message',
    href: '/guides/send-telegram-message-command-line',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['send telegram message from command line', 'telegram cli', 'telegram cli linux', 'telegram bot curl'],
    prev: { href: '/guides/send-teams-message-command-line', title: 'Send a Teams message' },
    next: { href: '/guides/send-whatsapp-message-command-line', title: 'Send a WhatsApp message' }
  },
  {
    title: 'Send a WhatsApp message',
    href: '/guides/send-whatsapp-message-command-line',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['whatsapp cli', 'send whatsapp message from command line', 'whatsapp command line linux', 'whatsapp cli linux'],
    prev: { href: '/guides/send-telegram-message-command-line', title: 'Send a Telegram message' },
    next: { href: '/guides/claude-code-whatsapp', title: 'How to use WhatsApp from Claude Code with the command line' }
  },
  {
    title: 'How to use WhatsApp from Claude Code with the command line',
    href: '/guides/claude-code-whatsapp',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    prev: { href: '/guides/send-whatsapp-message-command-line', title: 'Send a WhatsApp message' },
    next: { href: '/guides/connect-openclaw-to-apps', title: 'Connect OpenClaw to apps' }
  },
  {
    title: 'Connect OpenClaw to apps',
    href: '/guides/connect-openclaw-to-apps',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['openclaw integrations', 'connect openclaw to', 'openclaw skill', 'openclaw jira', 'openclaw linear'],
    prev: { href: '/guides/claude-code-whatsapp', title: 'How to use WhatsApp from Claude Code with the command line' },
    next: { href: '/guides/openclaw-gmail', title: 'OpenClaw + Gmail' }
  },
  {
    title: 'OpenClaw + Gmail',
    href: '/guides/openclaw-gmail',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['openclaw gmail', 'openclaw gmail read only', 'openclaw gmail skill', 'openclaw gmail setup'],
    prev: { href: '/guides/connect-openclaw-to-apps', title: 'Connect OpenClaw to apps' },
    next: { href: '/guides/openclaw-outlook', title: 'OpenClaw + Outlook' }
  },
  {
    title: 'OpenClaw + Outlook',
    href: '/guides/openclaw-outlook',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['openclaw outlook', 'openclaw outlook email', 'openclaw outlook calendar', 'openclaw outlook skill'],
    prev: { href: '/guides/openclaw-gmail', title: 'OpenClaw + Gmail' },
    next: { href: '/guides/claude-code-google-search-console', title: 'Claude Code or Codex + Search Console' }
  },
  {
    title: 'Claude Code or Codex + Search Console',
    href: '/guides/claude-code-google-search-console',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['google search console cli', 'google search console mcp', 'claude code google search console', 'search console codex'],
    prev: { href: '/guides/openclaw-outlook', title: 'OpenClaw + Outlook' },
    next: { href: '/guides/claude-code-google-analytics', title: 'Claude Code or Codex + Google Analytics' }
  },
  {
    title: 'Claude Code or Codex + Google Analytics',
    href: '/guides/claude-code-google-analytics',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['google analytics cli', 'ga4 cli', 'claude code google analytics', 'google analytics mcp'],
    prev: { href: '/guides/claude-code-google-search-console', title: 'Claude Code or Codex + Search Console' },
    next: { href: '/guides/claude-code-anki', title: 'Claude Code or Codex + Anki' }
  },
  {
    title: 'Claude Code or Codex + Anki',
    href: '/guides/claude-code-anki',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude code anki', 'anki cli', 'claude code anki skill', 'ankiconnect claude code'],
    prev: { href: '/guides/claude-code-google-analytics', title: 'Claude Code or Codex + Google Analytics' },
    next: { href: '/guides/claude-code-imessage', title: 'Claude Code or Codex + iMessage' }
  },
  {
    title: 'Claude Code or Codex + iMessage',
    href: '/guides/claude-code-imessage',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude code imessage', 'send imessage from terminal', 'imessage cli', 'codex imessage'],
    prev: { href: '/guides/claude-code-anki', title: 'Claude Code or Codex + Anki' },
    next: { href: '/guides/claude-code-notify-when-done', title: 'Get told when Claude Code is done' }
  },
  {
    title: 'Get told when Claude Code is done',
    href: '/guides/claude-code-notify-when-done',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['claude code notify when done', 'claude code notification telegram', 'claude code notify phone when done', 'claude code notification hook'],
    prev: { href: '/guides/claude-code-imessage', title: 'Claude Code or Codex + iMessage' },
    next: { href: '/guides/outlook-download-all-attachments', title: 'Download all Outlook attachments' }
  },
  {
    title: 'Download all Outlook attachments',
    href: '/guides/outlook-download-all-attachments',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['outlook download all attachments from multiple emails', 'outlook download all attachments', 'save attachments from multiple outlook emails', 'outlook bulk download attachments'],
    prev: { href: '/guides/claude-code-notify-when-done', title: 'Get told when Claude Code is done' },
    next: { href: '/guides/granola-to-obsidian', title: 'Granola to Obsidian' }
  },
  {
    title: 'Granola to Obsidian',
    href: '/guides/granola-to-obsidian',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['granola export to obsidian', 'granola to obsidian', 'export granola notes markdown', 'granola obsidian sync'],
    prev: { href: '/guides/outlook-download-all-attachments', title: 'Download all Outlook attachments' },
    next: { href: '/guides/claude-code-skills-in-codex', title: 'Claude Code skills in Codex' }
  },
  {
    title: 'Claude Code skills in Codex',
    href: '/guides/claude-code-skills-in-codex',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['use claude code skills in codex', 'claude code skills codex', 'codex skills folder', 'share skills between claude code and codex'],
    prev: { href: '/guides/granola-to-obsidian', title: 'Granola to Obsidian' },
    next: { href: '/guides/onenote-to-obsidian', title: 'OneNote to Obsidian' }
  },
  {
    title: 'OneNote to Obsidian',
    href: '/guides/onenote-to-obsidian',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['onenote to obsidian', 'export onenote to markdown', 'onenote to obsidian command line', 'import onenote section to obsidian'],
    prev: { href: '/guides/claude-code-skills-in-codex', title: 'Claude Code skills in Codex' },
    next: { href: '/guides/export-slack-channel-to-csv', title: 'Slack channel to CSV' }
  },
  {
    title: 'Slack channel to CSV',
    href: '/guides/export-slack-channel-to-csv',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['export slack channel messages to csv', 'export slack channel to csv', 'slack export messages excel', 'slack channel history csv'],
    prev: { href: '/guides/onenote-to-obsidian', title: 'OneNote to Obsidian' },
    next: { href: '/guides/outlook-emails-to-csv', title: 'Outlook emails to CSV' }
  },
  {
    title: 'Outlook emails to CSV',
    href: '/guides/outlook-emails-to-csv',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['export outlook emails to csv with date', 'outlook export csv date received', 'export outlook emails to excel with date', 'outlook emails to csv'],
    prev: { href: '/guides/export-slack-channel-to-csv', title: 'Slack channel to CSV' },
    next: { href: '/guides/notion-to-obsidian', title: 'Notion to Obsidian' }
  },
  {
    title: 'Notion to Obsidian',
    href: '/guides/notion-to-obsidian',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['notion to obsidian', 'import notion to obsidian', 'notion to markdown', 'notion export markdown script'],
    prev: { href: '/guides/outlook-emails-to-csv', title: 'Outlook emails to CSV' },
    next: { href: '/guides/gmail-download-all-attachments', title: 'Download all Gmail attachments' }
  },
  {
    title: 'Download all Gmail attachments',
    href: '/guides/gmail-download-all-attachments',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['download all attachments from gmail', 'download attachments from multiple gmail emails', 'bulk download gmail attachments', 'gmail save attachments to folder'],
    prev: { href: '/guides/notion-to-obsidian', title: 'Notion to Obsidian' },
    next: { href: '/guides/gmail-emails-to-csv', title: 'Gmail emails to CSV' }
  },
  {
    title: 'Gmail emails to CSV',
    href: '/guides/gmail-emails-to-csv',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['export gmail emails to excel', 'export gmail emails to csv', 'gmail to excel', 'export gmail inbox to csv'],
    prev: { href: '/guides/gmail-download-all-attachments', title: 'Download all Gmail attachments' },
    next: { href: '/guides/google-drive-list-all-files', title: 'List all Google Drive files' }
  },
  {
    title: 'List all Google Drive files',
    href: '/guides/google-drive-list-all-files',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['list all files in google drive', 'export list of file names from google drive', 'google drive list files command line', 'google drive file list to csv'],
    prev: { href: '/guides/gmail-emails-to-csv', title: 'Gmail emails to CSV' },
    next: { href: '/guides/codex-scheduled-tasks', title: 'Codex scheduled tasks' }
  },
  {
    title: 'Codex scheduled tasks',
    href: '/guides/codex-scheduled-tasks',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['codex scheduled tasks', 'codex scheduled tasks cli', 'codex cron job', 'codex automations cli'],
    prev: { href: '/guides/google-drive-list-all-files', title: 'List all Google Drive files' },
    next: { href: '/guides/asana-export-comments-csv', title: 'Export Asana comments' }
  },
  {
    title: 'Export Asana comments',
    href: '/guides/asana-export-comments-csv',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['asana export comments', 'export asana comments to csv', 'asana export project with comments', 'asana comments to excel'],
    prev: { href: '/guides/codex-scheduled-tasks', title: 'Codex scheduled tasks' },
    next: { href: '/guides/export-discord-channel-messages', title: 'Export a Discord channel' }
  },
  {
    title: 'Export a Discord channel',
    href: '/guides/export-discord-channel-messages',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['discord export channel messages', 'export discord channel to csv', 'discord channel history export', 'export discord messages bot'],
    prev: { href: '/guides/asana-export-comments-csv', title: 'Export Asana comments' },
    next: { href: '/guides/telegram-bot-get-chat-id', title: 'Get a Telegram chat ID' }
  },
  {
    title: 'Get a Telegram chat ID',
    href: '/guides/telegram-bot-get-chat-id',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['telegram bot get chat id', 'telegram get group chat id', 'find telegram chat id', 'telegram chat id command line'],
    prev: { href: '/guides/export-discord-channel-messages', title: 'Export a Discord channel' },
    next: { href: '/guides/gmail-attachments-to-google-drive', title: 'Gmail attachments to Drive' }
  },
  {
    title: 'Gmail attachments to Drive',
    href: '/guides/gmail-attachments-to-google-drive',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['save gmail attachments to google drive automatically', 'gmail attachments to google drive', 'auto save gmail attachments to drive', 'gmail to google drive folder'],
    prev: { href: '/guides/telegram-bot-get-chat-id', title: 'Get a Telegram chat ID' },
    next: { href: '/guides/gmail-to-telegram', title: 'Gmail to Telegram' }
  },
  {
    title: 'Gmail to Telegram',
    href: '/guides/gmail-to-telegram',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['gmail to telegram', 'gmail to telegram notification', 'forward gmail to telegram', 'telegram bot gmail notifications'],
    prev: { href: '/guides/gmail-attachments-to-google-drive', title: 'Gmail attachments to Drive' },
    next: { href: '/guides/claude-code-send-email', title: 'Claude Code sends email' }
  },
  {
    title: 'Claude Code sends email',
    href: '/guides/claude-code-send-email',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['can claude code send emails', 'claude code send email', 'claude code gmail send', 'claude code email approval'],
    prev: { href: '/guides/gmail-to-telegram', title: 'Gmail to Telegram' },
    next: { href: '/guides/gmail-to-obsidian', title: 'Gmail to Obsidian' }
  },
  {
    title: 'Gmail to Obsidian',
    href: '/guides/gmail-to-obsidian',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['gmail to obsidian', 'export gmail to markdown', 'save emails to obsidian', 'gmail obsidian integration'],
    prev: { href: '/guides/claude-code-send-email', title: 'Claude Code sends email' },
    next: { href: '/guides/google-drive-folder-size', title: 'Google Drive folder size' }
  },
  {
    title: 'Google Drive folder size',
    href: '/guides/google-drive-folder-size',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['google drive folder size', 'google drive folder size check', 'google drive folder size checker', 'how to see folder size in google drive'],
    prev: { href: '/guides/gmail-to-obsidian', title: 'Gmail to Obsidian' },
    next: { href: '/guides/gmail-find-emails-no-reply', title: 'Gmail emails with no reply' }
  },
  {
    title: 'Gmail emails with no reply',
    href: '/guides/gmail-find-emails-no-reply',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['gmail find emails with no reply', 'gmail emails i have not replied to', 'gmail unanswered emails', 'gmail search no response'],
    prev: { href: '/guides/google-drive-folder-size', title: 'Google Drive folder size' },
    next: { href: '/guides/daily-email-summary-claude-code', title: 'Daily email summary' }
  },
  {
    title: 'Daily email summary',
    href: '/guides/daily-email-summary-claude-code',
    icon: HiOutlineEnvelope,
    section: 'Guides',
    keywords: ["email", "summary", "cron", "daily"],
    prev: { href: '/guides/gmail-find-emails-no-reply', title: 'Gmail emails with no reply' },
    next: { href: '/guides/meeting-notes-to-linear-issues', title: 'Meeting notes to Linear issues' }
  },
  {
    title: 'Meeting notes to Linear issues',
    href: '/guides/meeting-notes-to-linear-issues',
    icon: HiOutlineArrowsRightLeft,
    section: 'Guides',
    keywords: ["meeting", "notes", "linear"],
    prev: { href: '/guides/daily-email-summary-claude-code', title: 'Daily email summary' },
    next: { href: '/guides/cli-for-ai-agents', title: 'Is a CLI fit for an agent?' }
  },
  {
    title: 'Is a CLI fit for an agent?',
    href: '/guides/cli-for-ai-agents',
    icon: HiOutlineCheckCircle,
    section: 'Guides',
    keywords: ['co audit', 'agent-friendly cli', 'help pages'],
    prev: { href: '/guides/meeting-notes-to-linear-issues', title: 'Meeting notes to Linear issues' },
    next: { href: '/guides/typescript-tui', title: 'TypeScript TUI' }
  },
  {
    title: 'TypeScript TUI',
    href: '/guides/typescript-tui',
    icon: HiOutlineCommandLine,
    section: 'Guides',
    keywords: ['typescript tui', 'tui typescript', 'tui for typescript', 'ink', 'opentui'],
    prev: { href: '/guides/cli-for-ai-agents', title: 'Is a CLI fit for an agent?' },
    next: { href: '/cli', title: 'All co commands' }
  },
  // ─── CLI: Start Here ─────────────────────────────────────────────
  {
    title: 'All co commands',
    href: '/cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Start Here',
    keywords: ['command', 'terminal', 'co', 'commands', 'cli'],
    prev: { href: '/guides/typescript-tui', title: 'TypeScript TUI' },
    next: { href: '/cli/init', title: 'co init' }
  },
  {
    title: 'co init',
    href: '/cli/init',
    icon: HiOutlineRocketLaunch,
    section: 'CLI: Start Here',
    keywords: ['init', 'initialize', 'existing', 'project', '.env', 'merge', 'docs'],
    prev: { href: '/cli', title: 'All co commands' },
    next: { href: '/cli/auth', title: 'co auth' }
  },
  {
    title: "Tutorial: create a project",
    href: '/guides/co-create-agent-project',
    icon: HiOutlineCommandLine,
    section: 'CLI: Start Here',
    keywords: ["co create","co create","create AI agent project","ConnectOnion project","co create template","tutorial"],
    prev: null,
    next: { href: '/guides/co-doctor-commands', title: "Tutorial: doctor and commands" }
  },
  {
    title: "Tutorial: doctor and commands",
    href: '/guides/co-doctor-commands',
    icon: HiOutlineCommandLine,
    section: 'CLI: Start Here',
    keywords: ["co doctor","co commands","co doctor","co commands","ConnectOnion troubleshooting","list co commands","tutorial"],
    prev: { href: '/guides/co-create-agent-project', title: "Tutorial: create a project" },
    next: { href: '/guides/co-keys-status', title: "Tutorial: keys and status" }
  },
  {
    title: "Tutorial: keys and status",
    href: '/guides/co-keys-status',
    icon: HiOutlineCommandLine,
    section: 'CLI: Start Here',
    keywords: ["co keys","co status","co keys","co status","ConnectOnion balance","agent address","tutorial"],
    prev: { href: '/guides/co-doctor-commands', title: "Tutorial: doctor and commands" },
    next: { href: '/guides/co-env-settings', title: "Tutorial: store settings" }
  },
  {
    title: "Tutorial: store settings",
    href: '/guides/co-env-settings',
    icon: HiOutlineCommandLine,
    section: 'CLI: Start Here',
    keywords: ["co env","co env","keys.env","store API key CLI","co env set --secret","tutorial"],
    prev: { href: '/guides/co-keys-status', title: "Tutorial: keys and status" },
    next: { href: '/guides/co-reset-account', title: "Tutorial: reset an account" }
  },
  {
    title: "Tutorial: reset an account",
    href: '/guides/co-reset-account',
    icon: HiOutlineCommandLine,
    section: 'CLI: Start Here',
    keywords: ["co reset","co reset","reset ConnectOnion account","new agent keypair","tutorial"],
    prev: { href: '/guides/co-env-settings', title: "Tutorial: store settings" },
    next: { href: '/guides/co-transfer-credits', title: "Tutorial: transfer credits" }
  },
  {
    title: "Tutorial: transfer credits",
    href: '/guides/co-transfer-credits',
    icon: HiOutlineCommandLine,
    section: 'CLI: Start Here',
    keywords: ["co transfer","co transfer","send credits","ConnectOnion credits transfer","tutorial"],
    prev: { href: '/guides/co-reset-account', title: "Tutorial: reset an account" },
    next: null
  },
  {
    title: 'co auth',
    href: '/cli/auth',
    icon: HiOutlineKey,
    section: 'CLI: Start Here',
    keywords: ['auth', 'authenticate', 'login', 'token', 'managed', 'keys', 'google', 'oauth'],
    prev: { href: '/cli/init', title: 'co init' },
    next: { href: '/cli/setup', title: 'co setup' }
  },
  {
    title: 'co setup',
    href: '/cli/setup',
    icon: HiOutlineCog,
    section: 'CLI: Start Here',
    keywords: ['setup', 'identity', 'agent.json', 'profile', 'keys', 'publish', 'alias', 'bio', 'skill library'],
    prev: { href: '/cli/auth', title: 'co auth' },
    next: { href: '/cli/env', title: 'co env' }
  },
  {
    title: 'co env',
    href: '/cli/env',
    icon: HiOutlineCog,
    section: 'CLI: Start Here',
    keywords: ['environment', 'keys', 'configuration', 'secrets'],
    prev: { href: '/cli/setup', title: 'co setup' },
    next: { href: '/cli/email', title: 'co email' }
  },
  // ─── CLI: Mail & Calendar ────────────────────────────────────────
  {
    title: 'co email',
    href: '/cli/email',
    icon: HiOutlineEnvelope,
    section: 'CLI: Mail & Calendar',
    keywords: ['email', 'agent email', 'inbox', 'send', 'read', 'mail.openonion.ai', 'name', 'upgrade', 'domain', 'quota'],
    prev: { href: '/cli/env', title: 'co env' },
    next: { href: '/cli/gmail', title: 'co gmail' }
  },
  {
    title: 'co gmail',
    href: '/cli/gmail',
    icon: HiOutlineInbox,
    section: 'CLI: Mail & Calendar',
    keywords: ['gmail', 'google', 'inbox', 'unread', 'read', 'reply', 'send', 'sent', 'search', 'query', 'oauth', 'co auth google', 'mail', 'cc', 'bcc', 'stdin'],
    prev: { href: '/cli/email', title: 'co email' },
    next: { href: '/cli/outlook', title: 'co outlook' }
  },
  {
    title: 'co outlook',
    href: '/cli/outlook',
    icon: HiOutlineEnvelope,
    section: 'CLI: Mail & Calendar',
    keywords: ['Microsoft', 'calendar', 'Teams', 'reply'],
    prev: { href: '/cli/gmail', title: 'co gmail' },
    next: { href: '/cli/onenote', title: 'co onenote' }
  },
  {
    title: 'co onenote',
    href: '/cli/onenote',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ['Microsoft', 'OneNote', 'notebooks', 'sections', 'pages', 'numbered rows', 'notes'],
    prev: { href: '/cli/outlook', title: 'co outlook' },
    next: { href: '/cli/notion', title: 'co notion' }
  },
  {
    title: 'co notion',
    href: '/cli/notion',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ["Notion", "pages", "databases", "data source", "changes", "create", "append", "update", "REM"],
    prev: { href: '/cli/onenote', title: 'co onenote' },
    next: { href: '/cli/jira', title: 'co jira' }
  },
  {
    title: 'co jira',
    href: '/cli/jira',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ["Jira", "Atlassian", "issues", "comments", "changes", "project", "REM", "JSON"],
    prev: { href: '/cli/notion', title: 'co notion' },
    next: { href: '/cli/linear', title: 'co linear' }
  },
  {
    title: 'co linear',
    href: '/cli/linear',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ['linear', 'cli', 'terminal'],
    prev: { href: '/cli/jira', title: 'co jira' },
    next: { href: '/cli/asana', title: 'co asana' }
  },
  {
    title: 'co asana',
    href: '/cli/asana',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ['asana', 'cli', 'terminal'],
    prev: { href: '/cli/linear', title: 'co linear' },
    next: { href: '/cli/canny', title: 'co canny' }
  },
  {
    title: 'co canny',
    href: '/cli/canny',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ['canny', 'cli', 'terminal'],
    prev: { href: '/cli/asana', title: 'co asana' },
    next: { href: '/cli/gsc', title: 'co gsc' }
  },
  {
    title: 'co gsc',
    href: '/cli/gsc',
    icon: HiOutlineChartBar,
    section: 'CLI: Mail & Calendar',
    keywords: ['google search console', 'seo', 'rank', 'indexing'],
    prev: { href: '/cli/canny', title: 'co canny' },
    next: { href: '/cli/github', title: 'co github' }
  },
  {
    title: 'co github',
    href: '/cli/github',
    icon: HiOutlineInbox,
    section: 'CLI: Mail & Calendar',
    keywords: ['github', 'issues', 'pull requests', 'inbox', 'experimental'],
    prev: { href: '/cli/gsc', title: 'co gsc' },
    next: { href: '/cli/imessage', title: 'co imessage' }
  },
  {
    title: 'co imessage',
    href: '/cli/imessage',
    icon: HiOutlineInbox,
    section: 'CLI: Mail & Calendar',
    keywords: ['imessage', 'mac', 'inbox', 'experimental'],
    prev: { href: '/cli/github', title: 'co github' },
    next: { href: '/cli/experimental-integrations', title: 'Experimental app connections' }
  },
  {
    title: 'Experimental app connections',
    href: '/cli/experimental-integrations',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ['figma', 'stripe', 'hubspot', 'gitlab', 'shopify', 'salesforce', 'trello', 'todoist', 'airtable', 'zendesk', 'clickup', 'confluence', 'linkedin', 'cloudflare'],
    prev: { href: '/cli/imessage', title: 'co imessage' },
    next: { href: '/cli/obsidian', title: 'co obsidian' }
  },
  {
    title: 'co obsidian',
    href: '/cli/obsidian',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ['obsidian', 'cli', 'terminal'],
    prev: { href: '/cli/experimental-integrations', title: 'Experimental app connections' },
    next: { href: '/cli/granola', title: 'co granola' }
  },
  {
    title: 'co granola',
    href: '/cli/granola',
    icon: HiOutlineDocumentText,
    section: 'CLI: Mail & Calendar',
    keywords: ['granola', 'cli', 'terminal'],
    prev: { href: '/cli/obsidian', title: 'co obsidian' },
    next: { href: '/cli/gcalendar', title: 'co gcalendar' }
  },
  {
    title: 'co gcalendar',
    href: '/cli/gcalendar',
    icon: HiOutlineCalendar,
    section: 'CLI: Mail & Calendar',
    keywords: ['google calendar', 'meet', 'events', 'free slots'],
    prev: { href: '/cli/granola', title: 'co granola' },
    next: { href: '/cli/whatsapp', title: 'co whatsapp' }
  },
  // ─── CLI: Chat Apps ──────────────────────────────────────────────
  {
    title: 'co whatsapp',
    href: '/cli/whatsapp',
    icon: HiOutlineEnvelope,
    section: 'CLI: Chat Apps',
    keywords: ['WhatsApp', 'inbox', 'group', 'mention', 'linked device', 'edit', 'delete', 'bot'],
    prev: { href: '/cli/gcalendar', title: 'co gcalendar' },
    next: { href: '/cli/telegram', title: 'co telegram' }
  },
  {
    title: 'co telegram',
    href: '/cli/telegram',
    icon: VscComment,
    section: 'CLI: Chat Apps',
    keywords: ['telegram', 'bot', 'send', 'message'],
    prev: { href: '/cli/whatsapp', title: 'co whatsapp' },
    next: { href: '/cli/discord', title: 'co discord' }
  },
  {
    title: "Bluesky CLI",
    href: '/guides/bluesky-post-from-command-line',
    icon: HiOutlineCommandLine,
    section: 'CLI: Chat Apps',
    keywords: ["co bluesky","post to Bluesky command line","Bluesky CLI","co bluesky","tutorial"],
    prev: null,
    next: { href: '/guides/mastodon-post-from-command-line', title: "Mastodon CLI" }
  },
  {
    title: "Mastodon CLI",
    href: '/guides/mastodon-post-from-command-line',
    icon: HiOutlineCommandLine,
    section: 'CLI: Chat Apps',
    keywords: ["co mastodon","post to Mastodon command line","Mastodon CLI","toot from terminal","tutorial"],
    prev: { href: '/guides/bluesky-post-from-command-line', title: "Bluesky CLI" },
    next: { href: '/guides/reddit-post-from-command-line', title: "Reddit CLI" }
  },
  {
    title: "Reddit CLI",
    href: '/guides/reddit-post-from-command-line',
    icon: HiOutlineCommandLine,
    section: 'CLI: Chat Apps',
    keywords: ["co reddit","post to Reddit command line","Reddit CLI","submit Reddit post terminal","tutorial"],
    prev: { href: '/guides/mastodon-post-from-command-line', title: "Mastodon CLI" },
    next: { href: '/guides/line-send-message-command-line', title: "LINE CLI" }
  },
  {
    title: "LINE CLI",
    href: '/guides/line-send-message-command-line',
    icon: HiOutlineCommandLine,
    section: 'CLI: Chat Apps',
    keywords: ["co line","send LINE message command line","LINE CLI","LINE Messaging API terminal","tutorial"],
    prev: { href: '/guides/reddit-post-from-command-line', title: "Reddit CLI" },
    next: { href: '/guides/qq-bot-send-message-command-line', title: "QQ bot CLI" }
  },
  {
    title: "QQ bot CLI",
    href: '/guides/qq-bot-send-message-command-line',
    icon: HiOutlineCommandLine,
    section: 'CLI: Chat Apps',
    keywords: ["co qq","QQ bot CLI","send QQ message command line","QQ bot API","tutorial"],
    prev: { href: '/guides/line-send-message-command-line', title: "LINE CLI" },
    next: { href: '/guides/dingtalk-search-colleagues-cli', title: "DingTalk CLI" }
  },
  {
    title: "DingTalk CLI",
    href: '/guides/dingtalk-search-colleagues-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Chat Apps',
    keywords: ["co dingtalk","DingTalk CLI","dws CLI","search DingTalk colleagues","tutorial"],
    prev: { href: '/guides/qq-bot-send-message-command-line', title: "QQ bot CLI" },
    next: { href: '/guides/read-sms-from-terminal', title: "Tutorial: read SMS" }
  },
  {
    title: "Tutorial: read SMS",
    href: '/guides/read-sms-from-terminal',
    icon: HiOutlineCommandLine,
    section: 'CLI: Chat Apps',
    keywords: ["co sms","read SMS from terminal","SMS CLI","Android SMS to computer","co sms","tutorial"],
    prev: { href: '/guides/dingtalk-search-colleagues-cli', title: "DingTalk CLI" },
    next: null
  },
  {
    title: 'co discord',
    href: '/cli/discord',
    icon: VscComment,
    section: 'CLI: Chat Apps',
    keywords: ['discord', 'bot', 'inbox', 'chat', 'experimental'],
    prev: { href: '/cli/telegram', title: 'co telegram' },
    next: { href: '/cli/slack', title: 'co slack' }
  },
  {
    title: 'co slack',
    href: '/cli/slack',
    icon: VscComment,
    section: 'CLI: Chat Apps',
    keywords: ['slack', 'bot', 'inbox', 'chat', 'socket mode', 'experimental'],
    prev: { href: '/cli/discord', title: 'co discord' },
    next: { href: '/cli/feishu', title: 'co feishu · co lark' }
  },
  {
    title: 'co feishu · co lark',
    href: '/cli/feishu',
    icon: VscComment,
    section: 'CLI: Chat Apps',
    keywords: ['feishu', 'lark', 'bot', 'inbox', 'chat'],
    prev: { href: '/cli/slack', title: 'co slack' },
    next: { href: '/cli/teams', title: 'co teams' }
  },
  {
    title: 'co teams',
    href: '/cli/teams',
    icon: VscComment,
    section: 'CLI: Chat Apps',
    keywords: ['teams', 'cli', 'terminal'],
    prev: { href: '/cli/feishu', title: 'co feishu · co lark' },
    next: { href: '/cli/wechat', title: 'co wechat' }
  },
  {
    title: 'co wechat',
    href: '/cli/wechat',
    icon: VscComment,
    section: 'CLI: Chat Apps',
    keywords: ['wechat', 'cli', 'terminal'],
    prev: { href: '/cli/teams', title: 'co teams' },
    next: { href: '/cli/sms', title: 'co sms' }
  },
  {
    title: 'co sms',
    href: '/cli/sms',
    icon: HiOutlineChatBubbleBottomCenterText,
    section: 'CLI: Chat Apps',
    keywords: ['sms', 'android', 'phone', 'pair', 'inbox'],
    prev: { href: '/cli/wechat', title: 'co wechat' },
    next: { href: '/cli/browser-command', title: 'co browser' }
  },
  // ─── CLI: Browser & Files ────────────────────────────────────────
  {
    title: 'co browser',
    href: '/cli/browser-command',
    icon: HiOutlineCamera,
    section: 'CLI: Browser & Files',
    keywords: ['browser', 'automation', 'session', 'daemon', 'function', 'do', 'agent', 'patchright', 'playwright', 'screenshot', 'scripting', 'headless', 'tab', 'multi-agent', 'CO_WHO', 'exit codes', 'stealth'],
    prev: { href: '/cli/sms', title: 'co sms' },
    next: { href: '/cli/search', title: 'co search' }
  },
  {
    title: 'co search',
    href: '/cli/search',
    icon: HiOutlineCamera,
    section: 'CLI: Browser & Files',
    keywords: ['search', 'fetch', 'web', 'duckduckgo', 'ddg', 'markdown', 'grounded'],
    prev: { href: '/cli/browser-command', title: 'co browser' },
    next: { href: '/cli/proxy', title: 'co proxy' }
  },
  {
    title: "Tutorial: transcribe audio",
    href: '/guides/co-asr-transcribe-audio',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co asr","co asr","transcribe audio command line","offline speech to text CLI","local transcription","tutorial"],
    prev: null,
    next: { href: '/guides/co-search-fetch-web', title: "Tutorial: search the web" }
  },
  {
    title: "Tutorial: search the web",
    href: '/guides/co-search-fetch-web',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co search","co fetch","co search","co fetch","web search command line","webpage to markdown CLI","tutorial"],
    prev: { href: '/guides/co-asr-transcribe-audio', title: "Tutorial: transcribe audio" },
    next: { href: '/guides/co-claude-run', title: "Tutorial: Claude Code runs" }
  },
  {
    title: "Tutorial: Claude Code runs",
    href: '/guides/co-claude-run',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co claude","co claude","Claude Code JSON output","run Claude Code from script","Claude Code in browser","tutorial"],
    prev: { href: '/guides/co-search-fetch-web', title: "Tutorial: search the web" },
    next: { href: '/guides/co-remote-browser-sessions', title: "Tutorial: remote browser" }
  },
  {
    title: "Tutorial: remote browser",
    href: '/guides/co-remote-browser-sessions',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co remote-browser","co proxy","co remote-browser","remote browser session","co proxy","browser on another machine","tutorial"],
    prev: { href: '/guides/co-claude-run', title: "Tutorial: Claude Code runs" },
    next: null
  },
  {
    title: 'co proxy',
    href: '/cli/proxy',
    icon: HiOutlineGlobeAlt,
    section: 'CLI: Browser & Files',
    keywords: ['proxy', 'internet', 'residential', 'network'],
    prev: { href: '/cli/search', title: 'co search' },
    next: { href: '/cli/gdrive', title: 'co gdrive' }
  },
  {
    title: 'co gdrive',
    href: '/cli/gdrive',
    icon: HiOutlineFolderOpen,
    section: 'CLI: Browser & Files',
    keywords: ['gdrive', 'google drive', 'drive', 'files', 'list', 'search', 'download', 'upload', 'get', 'put', 'rm', 'trash', 'export', 'google docs', 'sheets', 'slides', 'scope', 'oauth'],
    prev: { href: '/cli/proxy', title: 'co proxy' },
    next: { href: '/cli/gsheet', title: 'co gsheet' }
  },
  {
    title: 'co gsheet',
    href: '/cli/gsheet',
    icon: HiOutlineFolderOpen,
    section: 'CLI: Browser & Files',
    keywords: ["Google Sheets", "gsheet", "spreadsheet", "rows", "append", "update", "JSON"],
    prev: { href: '/cli/gdrive', title: 'co gdrive' },
    next: { href: '/cli/onedrive', title: 'co onedrive' }
  },
  {
    title: "Xero CLI",
    href: '/guides/xero-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co xero","Xero CLI","Xero command line","Xero AI agent","co xero","tutorial"],
    prev: null,
    next: { href: '/guides/servicenow-cli', title: "ServiceNow CLI" }
  },
  {
    title: "ServiceNow CLI",
    href: '/guides/servicenow-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co servicenow","ServiceNow CLI","ServiceNow incidents command line","ServiceNow AI agent","tutorial"],
    prev: { href: '/guides/xero-cli', title: "Xero CLI" },
    next: { href: '/guides/google-maps-cli', title: "Google Maps CLI" }
  },
  {
    title: "Google Maps CLI",
    href: '/guides/google-maps-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co maps","Google Maps CLI","travel time command line","places search terminal","tutorial"],
    prev: { href: '/guides/servicenow-cli', title: "ServiceNow CLI" },
    next: { href: '/guides/ticktick-cli', title: "TickTick CLI" }
  },
  {
    title: "TickTick CLI",
    href: '/guides/ticktick-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co ticktick","TickTick CLI","TickTick command line","Dida365 CLI","tutorial"],
    prev: { href: '/guides/google-maps-cli', title: "Google Maps CLI" },
    next: { href: '/guides/hostaway-guesty-cli', title: "Hostaway and Guesty CLI" }
  },
  {
    title: "Hostaway and Guesty CLI",
    href: '/guides/hostaway-guesty-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co hostaway","co guesty","Hostaway CLI","Guesty CLI","short-term rental AI agent","tutorial"],
    prev: { href: '/guides/ticktick-cli', title: "TickTick CLI" },
    next: null
  },
  {
    title: 'co onedrive',
    href: '/cli/onedrive',
    icon: HiOutlineFolderOpen,
    section: 'CLI: Browser & Files',
    keywords: ["OneDrive", "SharePoint", "Microsoft", "shared link", "download", "upload", "folder"],
    prev: { href: '/cli/gsheet', title: 'co gsheet' },
    next: { href: '/cli/mcp', title: 'co mcp' }
  },
  {
    title: 'co mcp',
    href: '/cli/mcp',
    icon: HiOutlineGlobeAlt,
    section: 'CLI: Browser & Files',
    keywords: ['mcp', 'codex', 'connector', 'connectors', 'gmail', 'calendar', 'github', 'tools', 'app-server'],
    prev: { href: '/cli/onedrive', title: 'co onedrive' },
    next: { href: '/cli/synology', title: 'co syno' }
  },
  {
    title: 'co syno',
    href: '/cli/synology',
    icon: HiOutlineFolderOpen,
    section: 'CLI: Browser & Files',
    keywords: ['NAS', 'Synology', 'share', 'password', 'expiry', 'revoke'],
    prev: { href: '/cli/mcp', title: 'co mcp' },
    next: { href: '/cli/youtube', title: 'co youtube' }
  },
  {
    title: "Teams transcripts CLI",
    href: '/guides/teams-transcript-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co teams-meeting","Teams transcript export","download Teams meeting transcript CLI","co teams-meeting","tutorial"],
    prev: null,
    next: { href: '/guides/microsoft-to-do-cli', title: "Microsoft To Do CLI" }
  },
  {
    title: "Microsoft To Do CLI",
    href: '/guides/microsoft-to-do-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co todo","Microsoft To Do CLI","Microsoft To Do command line","To Do tasks terminal","tutorial"],
    prev: { href: '/guides/teams-transcript-cli', title: "Teams transcripts CLI" },
    next: { href: '/guides/sharepoint-cli', title: "SharePoint CLI" }
  },
  {
    title: "SharePoint CLI",
    href: '/guides/sharepoint-cli',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co sharepoint","SharePoint CLI","list SharePoint files command line","co sharepoint","tutorial"],
    prev: { href: '/guides/microsoft-to-do-cli', title: "Microsoft To Do CLI" },
    next: { href: '/guides/dropbox-cli-list-files', title: "Dropbox CLI" }
  },
  {
    title: "Dropbox CLI",
    href: '/guides/dropbox-cli-list-files',
    icon: HiOutlineCommandLine,
    section: 'CLI: Browser & Files',
    keywords: ["co dropbox","Dropbox CLI","list Dropbox files command line","Dropbox metadata","tutorial"],
    prev: { href: '/guides/sharepoint-cli', title: "SharePoint CLI" },
    next: null
  },
  {
    title: 'co youtube',
    href: '/cli/youtube',
    icon: HiOutlinePhoto,
    section: 'CLI: Browser & Files',
    keywords: ['youtube', 'video', 'upload', 'channel'],
    prev: { href: '/cli/synology', title: 'co syno' },
    next: { href: '/cli/tiktok', title: 'co tiktok' }
  },
  {
    title: 'co tiktok',
    href: '/cli/tiktok',
    icon: HiOutlinePhoto,
    section: 'CLI: Browser & Files',
    keywords: ['tiktok', 'post', 'video', 'experimental'],
    prev: { href: '/cli/youtube', title: 'co youtube' },
    next: { href: '/cli/skills', title: 'co skills' }
  },
  // ─── CLI: Coding Agents & Memory ─────────────────────────────────
  {
    title: 'co skills',
    href: '/cli/skills',
    icon: HiOutlinePuzzlePiece,
    section: 'CLI: Coding Agents & Memory',
    keywords: ['skills', 'discover', 'copy', 'link', 'manifest', 'import', 'export', 'symlink', 'claude', 'codex', 'cursor', 'kiro', 'SKILL.md', 'index.json'],
    prev: { href: '/cli/tiktok', title: 'co tiktok' },
    next: { href: '/cli/sub', title: 'co sub' }
  },
  {
    title: 'co sub',
    href: '/cli/sub',
    icon: HiOutlineArrowPath,
    section: 'CLI: Coding Agents & Memory',
    keywords: ['sub', 'subscribe', 'follow', 'publisher', 'sync', 'mirror', 'fan-out', 'relay', 'subscriptions', '0x address'],
    prev: { href: '/cli/skills', title: 'co skills' },
    next: { href: '/cli/handoff', title: 'co handoff' }
  },
  {
    title: 'co handoff',
    href: '/cli/handoff',
    icon: HiOutlineArrowsRightLeft,
    section: 'CLI: Coding Agents & Memory',
    keywords: ['handoff', 'hand off', 'session', 'codex', 'claude code', 'teammate', 'context', 'encrypted', 'redact', 'privacy', 'skill'],
    prev: { href: '/cli/sub', title: 'co sub' },
    next: { href: '/rem', title: 'co rem' }
  },
  {
    title: 'co rem',
    href: '/rem',
    icon: HiOutlineCpuChip,
    section: 'CLI: Coding Agents & Memory',
    keywords: ['rem', 'co rem', 'memory', 'agent memory', 'wiki', 'notebook', 'people', 'projects', 'experimental'],
    prev: { href: '/cli/handoff', title: 'co handoff' },
    next: { href: '/cli/rem', title: 'co rem CLI' }
  },
  {
    title: 'co rem CLI',
    href: '/cli/rem',
    icon: HiOutlineBookOpen,
    section: 'CLI: Coding Agents & Memory',
    keywords: ['rem', 'cli', 'preview', 'sources', 'review', 'budget', 'schedule', 'memory'],
    prev: { href: '/rem', title: 'co rem' },
    next: { href: '/cli/ai', title: 'co ai' }
  },
  // ─── CLI: Build & Ship ───────────────────────────────────────────
  {
    title: 'co ai',
    href: '/cli/ai',
    icon: HiOutlineSparkles,
    section: 'CLI: Build & Ship',
    keywords: ['ai', 'coding', 'agent', 'terminal', 'one-shot', 'interactive', 'web', 'server'],
    prev: { href: '/cli/rem', title: 'co rem CLI' },
    next: { href: '/cli/create', title: 'co create' }
  },
  {
    title: 'co create',
    href: '/cli/create',
    icon: HiOutlineFolderPlus,
    section: 'CLI: Build & Ship',
    keywords: ['create', 'project', 'scaffold', 'new', 'template', 'minimal', 'web-research', 'playwright'],
    prev: { href: '/cli/ai', title: 'co ai' },
    next: { href: '/cli/copy', title: 'co copy' }
  },
  {
    title: "Tutorial: host an agent",
    href: '/guides/co-host-run-agent',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co host","co host","host AI agent","agent systemd service","host.yaml","tutorial"],
    prev: null,
    next: { href: '/guides/co-deploy-own-server', title: "Tutorial: deploy to a server" }
  },
  {
    title: "Tutorial: deploy to a server",
    href: '/guides/co-deploy-own-server',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co deploy","co server","co deploy","deploy AI agent to server","co server","self-host AI agent","tutorial"],
    prev: { href: '/guides/co-host-run-agent', title: "Tutorial: host an agent" },
    next: { href: '/guides/co-trust-access', title: "Tutorial: agent access" }
  },
  {
    title: "Tutorial: agent access",
    href: '/guides/co-trust-access',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co trust","co trust","AI agent access control","agent whitelist","block agent","tutorial"],
    prev: { href: '/guides/co-deploy-own-server', title: "Tutorial: deploy to a server" },
    next: { href: '/guides/co-approvals-audit-log', title: "Tutorial: audit log" }
  },
  {
    title: "Tutorial: audit log",
    href: '/guides/co-approvals-audit-log',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co approvals","co approvals","AI agent audit log","agent activity log","approvals.jsonl","tutorial"],
    prev: { href: '/guides/co-trust-access', title: "Tutorial: agent access" },
    next: { href: '/guides/co-send-receive-files', title: "Tutorial: send files" }
  },
  {
    title: "Tutorial: send files",
    href: '/guides/co-send-receive-files',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co send","co receive","co send","co receive","send files between AI agents","agent file transfer","tutorial"],
    prev: { href: '/guides/co-approvals-audit-log', title: "Tutorial: audit log" },
    next: { href: '/guides/co-announce-sub-skills', title: "Tutorial: publish skills" }
  },
  {
    title: "Tutorial: publish skills",
    href: '/guides/co-announce-sub-skills',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co announce","co sub","co announce","co sub","share Claude Code skills","publish agent skills","tutorial"],
    prev: { href: '/guides/co-send-receive-files', title: "Tutorial: send files" },
    next: { href: '/guides/co-sandbox-round-trip', title: "Tutorial: sandboxes" }
  },
  {
    title: "Tutorial: sandboxes",
    href: '/guides/co-sandbox-round-trip',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co sandbox","co sandbox","AI agent sandbox CLI","Daytona sandbox","run code in sandbox","tutorial"],
    prev: { href: '/guides/co-announce-sub-skills', title: "Tutorial: publish skills" },
    next: null
  },
  {
    title: 'co copy',
    href: '/cli/copy',
    icon: HiOutlineDocumentDuplicate,
    section: 'CLI: Build & Ship',
    keywords: ['copy', 'tools', 'plugins', 'prompts', 'templates', 'reuse'],
    prev: { href: '/cli/create', title: 'co create' },
    next: { href: '/cli/benchmark', title: 'co benchmark · co eval' }
  },
  {
    title: 'co benchmark · co eval',
    href: '/cli/benchmark',
    icon: HiOutlineChartBar,
    section: 'CLI: Build & Ship',
    keywords: ['benchmark', 'eval', 'skill', 'test', 'score'],
    prev: { href: '/cli/copy', title: 'co copy' },
    next: { href: '/cli/audit', title: 'co audit (preview)' }
  },
  {
    title: 'co audit (preview)',
    href: '/cli/audit',
    icon: HiOutlineCheckCircle,
    section: 'CLI: Build & Ship',
    keywords: ['audit', 'help', 'agent harness', 'score', 'preview'],
    prev: { href: '/cli/benchmark', title: 'co benchmark · co eval' },
    next: { href: '/cli/call', title: 'co call' }
  },
  {
    title: "Tutorial: scheduled jobs",
    href: '/guides/co-schedule-walkthrough',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co schedule","co schedule","schedule AI agent","schedule.yaml","cron for AI agents","tutorial"],
    prev: null,
    next: { href: '/guides/co-benchmark-eval-walkthrough', title: "Tutorial: test an agent" }
  },
  {
    title: "Tutorial: test an agent",
    href: '/guides/co-benchmark-eval-walkthrough',
    icon: HiOutlineCommandLine,
    section: 'CLI: Build & Ship',
    keywords: ["co benchmark","co eval","co benchmark","co eval","evaluate AI agent","LLM agent test cases","tutorial"],
    prev: { href: '/guides/co-schedule-walkthrough', title: "Tutorial: scheduled jobs" },
    next: null
  },
  {
    title: 'co call',
    href: '/cli/call',
    icon: VscServerProcess,
    section: 'CLI: Build & Ship',
    keywords: ['call', 'remote agent', 'address', 'no llm'],
    prev: { href: '/cli/audit', title: 'co audit (preview)' },
    next: { href: '/deploy', title: 'Deploy' }
  },
  {
    title: 'Deploy',
    href: '/deploy',
    icon: HiOutlineArrowUpTray,
    section: 'CLI: Build & Ship',
    difficulty: 'New',
    keywords: ['deploy', 'hosting', 'cloud', 'production', 'docker', 'gcp', 'agents'],
    prev: { href: '/cli/call', title: 'co call' },
    next: { href: '/cli/server', title: 'co server' }
  },
  {
    title: 'co server',
    href: '/cli/server',
    icon: HiOutlineServerStack,
    section: 'CLI: Build & Ship',
    keywords: ['server', 'ssh', 'deploy --to', 'vps', 'preflight'],
    prev: { href: '/deploy', title: 'Deploy' },
    next: { href: '/cli/schedule', title: 'co schedule' }
  },
  {
    title: 'co schedule',
    href: '/cli/schedule',
    icon: HiOutlineCog,
    section: 'CLI: Build & Ship',
    keywords: ['schedule', 'schedule.yaml', 'cron', 'recurring', 'every', 'at', 'pause', 'resume', 'run now', 'timer'],
    prev: { href: '/cli/server', title: 'co server' },
    next: { href: '/agent', title: 'Agent' }
  },
  // ─── Python SDK: Agent ───────────────────────────────────────────
  {
    title: 'Agent',
    href: '/agent',
    icon: HiOutlineUsers,
    section: 'Python SDK: Agent',
    difficulty: 'Essential',
    keywords: ['agent', 'create', 'orchestrator', 'core', 'llm', 'conversation', 'iteration'],
    prev: { href: '/cli/schedule', title: 'co schedule' },
    next: { href: '/prompts', title: 'System Prompts' }
  },
  {
    title: 'System Prompts',
    href: '/prompts',
    icon: HiOutlineChatBubbleBottomCenterText,
    section: 'Python SDK: Agent',
    difficulty: 'Start Here',
    keywords: ['template', 'prompt', 'system', 'message', 'personality', 'behavior'],
    prev: { href: '/agent', title: 'Agent' },
    next: { href: '/prompts/formats', title: 'Prompt Formats' }
  },
  {
    title: 'Prompt Formats',
    href: '/prompts/formats',
    icon: HiOutlineDocumentText,
    section: 'Python SDK: Agent',
    parent: '/prompts',
    keywords: ['format', 'prompt', 'template', 'syntax'],
    prev: { href: '/prompts', title: 'System Prompts' },
    next: { href: '/tools', title: 'Tools' }
  },
  {
    title: 'Tools',
    href: '/tools',
    icon: HiOutlineCodeBracket,
    section: 'Python SDK: Agent',
    keywords: ['function', 'utility', 'actions', 'capabilities', 'tools'],
    prev: { href: '/prompts/formats', title: 'Prompt Formats' },
    next: { href: '/models', title: 'Models' }
  },
  {
    title: 'Models',
    href: '/models',
    icon: HiOutlineCpuChip,
    section: 'Python SDK: Agent',
    keywords: ['model', 'gpt', 'gemini', 'claude', 'anthropic', 'openai', 'google', 'llm', 'ai'],
    prev: { href: '/tools', title: 'Tools' },
    next: { href: '/models/pricing', title: 'Pricing' }
  },
  {
    title: 'Pricing',
    href: '/models/pricing',
    icon: HiOutlineCurrencyDollar,
    section: 'Python SDK: Agent',
    parent: '/models',
    keywords: ['pricing', 'cost', 'credits', 'tokens', 'billing', 'managed keys', 'purchase', 'pay', 'price'],
    prev: { href: '/models', title: 'Models' },
    next: { href: '/llm_do', title: 'LLM Function' }
  },
  {
    title: 'LLM Function',
    href: '/llm_do',
    icon: HiOutlineSparkles,
    section: 'Python SDK: Agent',
    keywords: ['ai', 'model', 'openai', 'language', 'llm_do', 'direct', 'gemini', 'anthropic', 'claude'],
    prev: { href: '/models/pricing', title: 'Pricing' },
    next: { href: '/on_events', title: 'Event System (on_events)' }
  },
  {
    title: 'Event System (on_events)',
    href: '/on_events',
    icon: HiOutlineChartBarSquare,
    section: 'Python SDK: Agent',
    difficulty: 'NEW',
    keywords: ['events', 'on_events', 'hooks', 'lifecycle', 'monitoring', 'after_llm', 'before_tool', 'after_tool', 'on_error', 'after_user_input', 'before_llm'],
    prev: { href: '/llm_do', title: 'LLM Function' },
    next: { href: '/plugin', title: 'Plugin System' }
  },
  {
    title: 'Plugin System',
    href: '/plugin',
    icon: HiOutlinePuzzlePiece,
    section: 'Python SDK: Agent',
    difficulty: 'NEW',
    keywords: ['plugin', 'plugins', 'extension', 'reusable', 'events', 'custom', 'create', 'build'],
    prev: { href: '/on_events', title: 'Event System (on_events)' },
    next: { href: '/host', title: 'host()' }
  },
  // ─── Python SDK: Network ─────────────────────────────────────────
  {
    title: 'host()',
    href: '/host',
    icon: HiOutlineWifi,
    section: 'Python SDK: Network',
    difficulty: 'Essential',
    keywords: ['host', 'serve', 'network', 'remote', 'relay', 'websocket', 'distributed', 'http', 'api', 'ed25519'],
    prev: { href: '/plugin', title: 'Plugin System' },
    next: { href: '/connect', title: 'Connect to Agents' }
  },
  {
    title: 'Connect to Agents',
    href: '/connect',
    icon: VscServerProcess,
    section: 'Python SDK: Network',
    difficulty: 'Essential',
    keywords: ['connect', 'remote', 'network', 'relay', 'distributed', 'client', 'remote agent', 'proxy'],
    prev: { href: '/host', title: 'host()' },
    next: { href: '/dashboard', title: 'Dashboard' }
  },
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: HiOutlineRectangleGroup,
    section: 'Python SDK: Network',
    difficulty: 'NEW',
    keywords: ['dashboard', 'home', 'home page', 'dashboard.html', 'ui', 'buttons', 'skill button', 'iframe', 'landing', 'ochat', 'chat client'],
    prev: { href: '/connect', title: 'Connect to Agents' },
    next: { href: '/websocket-protocol', title: 'WebSocket Protocol' }
  },
  {
    title: 'WebSocket Protocol',
    href: '/websocket-protocol',
    icon: HiOutlineCodeBracket,
    section: 'Python SDK: Network',
    keywords: ['websocket', 'protocol', 'connect', 'input', 'output', 'session', 'message', 'auth', 'ping', 'pong', 'reconnect', 'ed25519', 'dashboard_snapshot'],
    prev: { href: '/dashboard', title: 'Dashboard' },
    next: { href: '/session-reconnect', title: 'Session Reconnect' }
  },
  {
    title: 'Session Reconnect',
    href: '/session-reconnect',
    icon: HiOutlineArrowPath,
    section: 'Python SDK: Network',
    keywords: ['reconnect', 'websocket', 'session', 'recovery', 'disconnect', 'ping', 'pong', 'cleanup', 'merge'],
    prev: { href: '/websocket-protocol', title: 'WebSocket Protocol' },
    next: { href: '/threat-model', title: 'Threat Model' }
  },
  {
    title: 'Threat Model',
    href: '/threat-model',
    icon: HiOutlineShieldCheck,
    section: 'Python SDK: Network',
    keywords: ['security', 'threat', 'risk', 'safety', 'vulnerability'],
    prev: { href: '/session-reconnect', title: 'Session Reconnect' },
    next: { href: '/features/permissions', title: 'Permissions' }
  },
  // ─── Python SDK: Features ────────────────────────────────────────
  {
    title: 'Permissions',
    href: '/features/permissions',
    icon: HiOutlineShieldCheck,
    section: 'Python SDK: Features',
    difficulty: 'NEW',
    keywords: ['permissions', 'approval', 'security', 'safe tools', 'skills', 'snapshot', 'restore', 'unified'],
    prev: { href: '/threat-model', title: 'Threat Model' },
    next: { href: '/features/skills', title: 'Skills' }
  },
  {
    title: 'Skills',
    href: '/features/skills',
    icon: HiOutlineCommandLine,
    section: 'Python SDK: Features',
    difficulty: 'NEW',
    keywords: ['skills', 'slash command', 'workflow', 'automation', 'git', 'commit', 'permission', 'scope'],
    prev: { href: '/features/permissions', title: 'Permissions' },
    next: { href: '/features/transcribe', title: 'Audio Transcription' }
  },
  {
    title: 'Audio Transcription',
    href: '/features/transcribe',
    icon: HiOutlineMicrophone,
    section: 'Python SDK: Features',
    difficulty: 'New',
    keywords: ['transcribe', 'audio', 'speech', 'voice', 'text', 'gemini', 'mp3', 'wav'],
    prev: { href: '/features/skills', title: 'Skills' },
    next: { href: '/features/trust', title: 'Trust' }
  },
  {
    title: 'Trust',
    href: '/features/trust',
    icon: HiOutlineShieldCheck,
    section: 'Python SDK: Features',
    keywords: ['security', 'safety', 'trust', 'permission', 'multi-agent', 'verification'],
    prev: { href: '/features/transcribe', title: 'Audio Transcription' },
    next: { href: '/useful-tools', title: 'Useful Tools' }
  },
  // ─── Python SDK: Tools ───────────────────────────────────────────
  {
    title: 'Useful Tools',
    href: '/useful-tools',
    icon: HiOutlineWrench,
    section: 'Python SDK: Tools',
    keywords: ['tools', 'useful_tools', 'integrations', 'gmail', 'outlook', 'memory', 'calendar'],
    prev: { href: '/features/trust', title: 'Trust' },
    next: { href: '/memory', title: 'Memory' }
  },
  {
    title: 'Memory',
    href: '/memory',
    icon: HiOutlineCpuChip,
    section: 'Python SDK: Tools',
    difficulty: 'New',
    keywords: ['memory', 'storage', 'persistence', 'remember', 'database', 'rag'],
    prev: { href: '/useful-tools', title: 'Useful Tools' },
    next: { href: '/web-fetch', title: 'WebFetch' }
  },
  {
    title: 'WebFetch',
    href: '/web-fetch',
    icon: HiOutlineGlobeAlt,
    section: 'Python SDK: Tools',
    difficulty: 'New',
    keywords: ['web', 'fetch', 'scrape', 'html', 'parse', 'http', 'research', 'analyze'],
    prev: { href: '/memory', title: 'Memory' },
    next: { href: '/agent-emails', title: 'Agent Emails' }
  },
  {
    title: 'Agent Emails',
    href: '/agent-emails',
    icon: HiOutlineEnvelope,
    section: 'Python SDK: Tools',
    difficulty: 'New',
    keywords: ['email', 'send', 'receive', 'mail', 'notification', 'inbox', 'imap'],
    prev: { href: '/web-fetch', title: 'WebFetch' },
    next: { href: '/agent-emails/send', title: 'Send Email' }
  },
  {
    title: 'Send Email',
    href: '/agent-emails/send',
    icon: HiOutlineEnvelope,
    section: 'Python SDK: Tools',
    parent: '/agent-emails',
    keywords: ['email', 'send', 'mail', 'notification', 'alert', 'message', 'smtp'],
    prev: { href: '/agent-emails', title: 'Agent Emails' },
    next: { href: '/agent-emails/receive', title: 'Receive Emails' }
  },
  {
    title: 'Receive Emails',
    href: '/agent-emails/receive',
    icon: HiOutlineInbox,
    section: 'Python SDK: Tools',
    parent: '/agent-emails',
    keywords: ['email', 'get', 'inbox', 'imap', 'read', 'fetch', 'mail', 'receive'],
    prev: { href: '/agent-emails/send', title: 'Send Email' },
    next: { href: '/gmail', title: 'Gmail' }
  },
  {
    title: 'Gmail',
    href: '/gmail',
    icon: HiOutlineEnvelope,
    section: 'Python SDK: Tools',
    difficulty: 'New',
    keywords: ['gmail', 'google', 'email', 'inbox', 'oauth', 'labels', 'archive', 'crm', 'contacts'],
    prev: { href: '/agent-emails/receive', title: 'Receive Emails' },
    next: { href: '/outlook', title: 'Outlook' }
  },
  {
    title: 'Outlook',
    href: '/outlook',
    icon: HiOutlineEnvelope,
    section: 'Python SDK: Tools',
    difficulty: 'New',
    keywords: ['outlook', 'microsoft', 'email', 'inbox', 'oauth', 'office', '365', 'graph', 'send', 'cli', 'co outlook', 'schedule', 'scheduled', 'cancel', 'reply', 'attach'],
    prev: { href: '/gmail', title: 'Gmail' },
    next: { href: '/useful-tools/diff-writer', title: 'Diff Writer' }
  },
  {
    title: 'Diff Writer',
    href: '/useful-tools/diff-writer',
    icon: HiOutlineCodeBracket,
    section: 'Python SDK: Tools',
    keywords: ['diff', 'write', 'file', 'code', 'approval', 'human', 'loop'],
    prev: { href: '/outlook', title: 'Outlook' },
    next: { href: '/useful-tools/shell', title: 'Shell' }
  },
  {
    title: 'Shell',
    href: '/useful-tools/shell',
    icon: HiOutlineCommandLine,
    section: 'Python SDK: Tools',
    keywords: ['shell', 'command', 'bash', 'terminal', 'execute', 'run'],
    prev: { href: '/useful-tools/diff-writer', title: 'Diff Writer' },
    next: { href: '/useful-tools/bash', title: 'bash' }
  },
  {
    title: 'bash',
    href: '/useful-tools/bash',
    icon: HiOutlineCommandLine,
    section: 'Python SDK: Tools',
    keywords: ['bash', 'shell', 'command', 'execute', 'unix', 'mac', 'subprocess', 'terminal'],
    prev: { href: '/useful-tools/shell', title: 'Shell' },
    next: { href: '/useful-tools/slash-command', title: 'Slash Command' }
  },
  {
    title: 'Slash Command',
    href: '/useful-tools/slash-command',
    icon: HiOutlineCommandLine,
    section: 'Python SDK: Tools',
    keywords: ['slash', 'command', 'custom', 'markdown', 'prompt'],
    prev: { href: '/useful-tools/bash', title: 'bash' },
    next: { href: '/useful-tools/terminal', title: 'Terminal' }
  },
  {
    title: 'Terminal',
    href: '/useful-tools/terminal',
    icon: HiOutlineCommandLine,
    section: 'Python SDK: Tools',
    keywords: ['terminal', 'pick', 'menu', 'input', 'browse', 'files', 'autocomplete'],
    prev: { href: '/useful-tools/slash-command', title: 'Slash Command' },
    next: { href: '/useful-tools/todo-list', title: 'Todo List' }
  },
  {
    title: 'Todo List',
    href: '/useful-tools/todo-list',
    icon: HiOutlineDocumentText,
    section: 'Python SDK: Tools',
    keywords: ['todo', 'task', 'list', 'progress', 'track', 'manage'],
    prev: { href: '/useful-tools/terminal', title: 'Terminal' },
    next: { href: '/useful-tools/file-tools', title: 'FileTools' }
  },
  {
    title: 'FileTools',
    href: '/useful-tools/file-tools',
    icon: HiOutlineDocumentText,
    section: 'Python SDK: Tools',
    keywords: ['file', 'tools', 'read', 'write', 'edit', 'glob', 'grep', 'snapshot', 'md5', 'permission'],
    prev: { href: '/useful-tools/todo-list', title: 'Todo List' },
    next: { href: '/useful-tools/read-file', title: 'read_file' }
  },
  {
    title: 'read_file',
    href: '/useful-tools/read-file',
    icon: HiOutlineDocumentText,
    section: 'Python SDK: Tools',
    difficulty: 'New',
    keywords: ['read', 'file', 'read_file', 'pdf', 'image', 'vision', 'pptx', 'powerpoint', 'docx', 'word', 'audio', 'video', 'transcript', 'multi-format', 'co copy'],
    prev: { href: '/useful-tools/file-tools', title: 'FileTools' },
    next: { href: '/useful-tools/browser-tools', title: 'BrowserAutomation' }
  },
  {
    title: 'BrowserAutomation',
    href: '/useful-tools/browser-tools',
    icon: FaChrome,
    section: 'Python SDK: Tools',
    keywords: ['browser', 'playwright', 'automation', 'click', 'screenshot', 'navigate', 'session', 'persistent'],
    prev: { href: '/useful-tools/read-file', title: 'read_file' },
    next: { href: '/useful-tools/codex', title: 'Codex' }
  },
  {
    title: 'Codex',
    href: '/useful-tools/codex',
    icon: HiOutlineCodeBracket,
    section: 'Python SDK: Tools',
    keywords: ['codex', 'openai', 'coding agent', 'app-server', 'resume', 'approval'],
    prev: { href: '/useful-tools/browser-tools', title: 'BrowserAutomation' },
    next: { href: '/google-integration', title: 'Google Integration' }
  },
  // ─── Python SDK: Integrations ────────────────────────────────────
  {
    title: 'Google Integration',
    href: '/google-integration',
    icon: HiOutlineCalendar,
    section: 'Python SDK: Integrations',
    difficulty: 'New',
    keywords: ['google', 'gmail', 'calendar', 'oauth', 'integration', 'schedule', 'meeting'],
    prev: { href: '/useful-tools/codex', title: 'Codex' },
    next: { href: '/microsoft-integration', title: 'Microsoft Integration' }
  },
  {
    title: 'Microsoft Integration',
    href: '/microsoft-integration',
    icon: HiOutlineCalendar,
    section: 'Python SDK: Integrations',
    difficulty: 'New',
    keywords: ['microsoft', 'outlook', 'calendar', 'oauth', 'integration', 'office', '365', 'azure', 'teams'],
    prev: { href: '/google-integration', title: 'Google Integration' },
    next: { href: '/useful-plugins', title: 'Useful Plugins' }
  },
  // ─── Python SDK: Plugins ─────────────────────────────────────────
  {
    title: 'Useful Plugins',
    href: '/useful-plugins',
    icon: HiOutlineSquares2X2,
    section: 'Python SDK: Plugins',
    difficulty: 'NEW',
    keywords: ['plugins', 'useful_plugins', 're_act', 'eval', 'image_result_formatter', 'gmail_plugin', 'calendar_plugin', 'shell_approval'],
    prev: { href: '/microsoft-integration', title: 'Microsoft Integration' },
    next: { href: '/useful-plugins/re-act', title: 're_act' }
  },
  {
    title: 're_act',
    href: '/useful-plugins/re-act',
    icon: HiOutlineCpuChip,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['react', 'reasoning', 'plan', 'reflect', 'think'],
    prev: { href: '/useful-plugins', title: 'Useful Plugins' },
    next: { href: '/useful-plugins/eval', title: 'eval' }
  },
  {
    title: 'eval',
    href: '/useful-plugins/eval',
    icon: HiOutlineChartBar,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['eval', 'evaluate', 'debug', 'test', 'expected'],
    prev: { href: '/useful-plugins/re-act', title: 're_act' },
    next: { href: '/useful-plugins/image-result-formatter', title: 'image_result_formatter' }
  },
  {
    title: 'image_result_formatter',
    href: '/useful-plugins/image-result-formatter',
    icon: HiOutlinePhoto,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['image', 'vision', 'base64', 'screenshot', 'format', 'upload', 'oo-api', 'url', 'context'],
    prev: { href: '/useful-plugins/eval', title: 'eval' },
    next: { href: '/useful-plugins/shell-approval', title: 'shell_approval' }
  },
  {
    title: 'shell_approval',
    href: '/useful-plugins/shell-approval',
    icon: HiOutlineShieldCheck,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['shell', 'approval', 'security', 'command', 'permission'],
    prev: { href: '/useful-plugins/image-result-formatter', title: 'image_result_formatter' },
    next: { href: '/useful-plugins/gmail-plugin', title: 'gmail_plugin' }
  },
  {
    title: 'gmail_plugin',
    href: '/useful-plugins/gmail-plugin',
    icon: HiOutlineEnvelope,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['gmail', 'email', 'approval', 'crm', 'plugin'],
    prev: { href: '/useful-plugins/shell-approval', title: 'shell_approval' },
    next: { href: '/useful-plugins/calendar-plugin', title: 'calendar_plugin' }
  },
  {
    title: 'calendar_plugin',
    href: '/useful-plugins/calendar-plugin',
    icon: HiOutlineCalendar,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['calendar', 'events', 'approval', 'google', 'microsoft', 'plugin'],
    prev: { href: '/useful-plugins/gmail-plugin', title: 'gmail_plugin' },
    next: { href: '/useful-plugins/system-reminder', title: 'system_reminder' }
  },
  {
    title: 'system_reminder',
    href: '/useful-plugins/system-reminder',
    icon: HiOutlineChatBubbleBottomCenterText,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    difficulty: 'New',
    keywords: ['system', 'reminder', 'guidance', 'nudge', 'context', 'injection', 'tool', 'result'],
    prev: { href: '/useful-plugins/calendar-plugin', title: 'calendar_plugin' },
    next: { href: '/useful-plugins/prefer-write-tool', title: 'prefer_write_tool' }
  },
  {
    title: 'prefer_write_tool',
    href: '/useful-plugins/prefer-write-tool',
    icon: HiOutlineShieldCheck,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['write', 'file', 'bash', 'block', 'approval', 'cat', 'echo', 'redirect'],
    prev: { href: '/useful-plugins/system-reminder', title: 'system_reminder' },
    next: { href: '/useful-plugins/skills', title: 'skills' }
  },
  {
    title: 'skills',
    href: '/useful-plugins/skills',
    icon: HiOutlineCommandLine,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['skills', 'workflow', 'slash', 'command', 'permissions', 'snapshot', 'restore'],
    prev: { href: '/useful-plugins/prefer-write-tool', title: 'prefer_write_tool' },
    next: { href: '/useful-plugins/tool-approval', title: 'tool_approval' }
  },
  {
    title: 'tool_approval',
    href: '/useful-plugins/tool-approval',
    icon: HiOutlineShieldCheck,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['approval', 'tool', 'dangerous', 'web', 'websocket', 'permission', 'config'],
    prev: { href: '/useful-plugins/skills', title: 'skills' },
    next: { href: '/useful-plugins/auto-compact', title: 'auto_compact' }
  },
  {
    title: 'auto_compact',
    href: '/useful-plugins/auto-compact',
    icon: HiOutlineArrowPath,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['compact', 'context', 'window', 'compress', 'summarize', 'token', 'overflow', 'memory'],
    prev: { href: '/useful-plugins/tool-approval', title: 'tool_approval' },
    next: { href: '/useful-plugins/subagents', title: 'subagents' }
  },
  {
    title: 'subagents',
    href: '/useful-plugins/subagents',
    icon: HiOutlineUsers,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['subagents', 'agents', 'spawn', 'delegate', 'task', 'specialized', 'parallel'],
    prev: { href: '/useful-plugins/auto-compact', title: 'auto_compact' },
    next: { href: '/useful-plugins/ulw', title: 'ulw' }
  },
  {
    title: 'ulw',
    href: '/useful-plugins/ulw',
    icon: HiOutlineRocketLaunch,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['ulw', 'ultra', 'autonomous', 'mode', 'work', 'turns', 'checkpoint', 'approval'],
    prev: { href: '/useful-plugins/subagents', title: 'subagents' },
    next: { href: '/useful-plugins/ui-stream', title: 'ui_stream' }
  },
  {
    title: 'ui_stream',
    href: '/useful-plugins/ui-stream',
    icon: HiOutlineWifi,
    section: 'Python SDK: Plugins',
    parent: '/useful-plugins',
    keywords: ['stream', 'websocket', 'ui', 'real-time', 'completion', 'host', 'events'],
    prev: { href: '/useful-plugins/ulw', title: 'ulw' },
    next: { href: '/tui', title: 'TUI Components' }
  },
  // ─── Python SDK: TUI ─────────────────────────────────────────────
  {
    title: 'TUI Components',
    href: '/tui',
    icon: HiOutlineCommandLine,
    section: 'Python SDK: TUI',
    difficulty: 'NEW',
    keywords: ['tui', 'terminal', 'ui', 'input', 'pick', 'dropdown', 'status', 'keyboard', 'rich'],
    prev: { href: '/useful-plugins/ui-stream', title: 'ui_stream' },
    next: { href: '/tui/pick', title: 'pick' }
  },
  {
    title: 'pick',
    href: '/tui/pick',
    icon: HiOutlineChevronDown,
    section: 'Python SDK: TUI',
    keywords: ['pick', 'select', 'menu', 'choice', 'single', 'keyboard', 'navigation'],
    prev: { href: '/tui', title: 'TUI Components' },
    next: { href: '/tui/input', title: 'Input' }
  },
  {
    title: 'Input',
    href: '/tui/input',
    icon: HiOutlineCursorArrowRays,
    section: 'Python SDK: TUI',
    keywords: ['input', 'text', 'autocomplete', 'trigger', 'type', 'file', 'command'],
    prev: { href: '/tui/pick', title: 'pick' },
    next: { href: '/tui/dropdown', title: 'Dropdown' }
  },
  {
    title: 'Dropdown',
    href: '/tui/dropdown',
    icon: HiOutlineChevronDown,
    section: 'Python SDK: TUI',
    keywords: ['dropdown', 'list', 'selection', 'autocomplete', 'item', 'menu'],
    prev: { href: '/tui/input', title: 'Input' },
    next: { href: '/tui/status-bar', title: 'StatusBar' }
  },
  {
    title: 'StatusBar',
    href: '/tui/status-bar',
    icon: HiOutlinePresentationChartBar,
    section: 'Python SDK: TUI',
    keywords: ['status', 'bar', 'powerline', 'segment', 'progress', 'display'],
    prev: { href: '/tui/dropdown', title: 'Dropdown' },
    next: { href: '/tui/footer', title: 'Footer' }
  },
  {
    title: 'Footer',
    href: '/tui/footer',
    icon: HiOutlineRectangleGroup,
    section: 'Python SDK: TUI',
    keywords: ['footer', 'tips', 'hints', 'help', 'display'],
    prev: { href: '/tui/status-bar', title: 'StatusBar' },
    next: { href: '/tui/divider', title: 'Divider' }
  },
  {
    title: 'Divider',
    href: '/tui/divider',
    icon: HiOutlineMinus,
    section: 'Python SDK: TUI',
    keywords: ['divider', 'separator', 'line', 'horizontal', 'visual'],
    prev: { href: '/tui/footer', title: 'Footer' },
    next: { href: '/tui/fuzzy', title: 'Fuzzy Matching' }
  },
  {
    title: 'Fuzzy Matching',
    href: '/tui/fuzzy',
    icon: HiOutlineMagnifyingGlass,
    section: 'Python SDK: TUI',
    keywords: ['fuzzy', 'match', 'search', 'score', 'highlight', 'autocomplete'],
    prev: { href: '/tui/divider', title: 'Divider' },
    next: { href: '/tui/keys', title: 'Keyboard Input' }
  },
  {
    title: 'Keyboard Input',
    href: '/tui/keys',
    icon: VscKey,
    section: 'Python SDK: TUI',
    keywords: ['keyboard', 'input', 'getch', 'read_key', 'arrow', 'escape', 'enter'],
    prev: { href: '/tui/fuzzy', title: 'Fuzzy Matching' },
    next: { href: '/tui/providers', title: 'Providers' }
  },
  {
    title: 'Providers',
    href: '/tui/providers',
    icon: HiOutlineSquare3Stack3D,
    section: 'Python SDK: TUI',
    keywords: ['provider', 'file', 'static', 'autocomplete', 'data', 'source'],
    prev: { href: '/tui/keys', title: 'Keyboard Input' },
    next: { href: '/tui/chat', title: 'Chat Interface' }
  },
  {
    title: 'Chat Interface',
    href: '/tui/chat',
    icon: HiOutlineChatBubbleBottomCenterText,
    section: 'Python SDK: TUI',
    difficulty: 'New',
    keywords: ['chat', 'tui', 'terminal', 'interface', 'conversation', 'interactive'],
    prev: { href: '/tui/providers', title: 'Providers' },
    next: { href: '/auto-debug', title: 'Interactive Debugging' }
  },
  // ─── Python SDK: Debug ───────────────────────────────────────────
  {
    title: 'Interactive Debugging',
    href: '/auto-debug',
    icon: HiOutlineBugAnt,
    section: 'Python SDK: Debug',
    difficulty: 'Essential',
    keywords: ['debug', 'auto_debug', 'interactive', 'breakpoint', 'xray', 'inspect', 'pause', 'repl', 'python', 'variables', 'state', 'agent debugging', 'llm debugging'],
    prev: { href: '/tui/chat', title: 'Chat Interface' },
    next: { href: '/auto-debug-exception', title: 'Auto Debug Exception' }
  },
  {
    title: 'Auto Debug Exception',
    href: '/auto-debug-exception',
    icon: HiOutlineBugAnt,
    section: 'Python SDK: Debug',
    keywords: ['debug', 'exception', 'crash', 'error', 'ai', 'runtime', 'inspection', 'traceback', 'fix'],
    prev: { href: '/auto-debug', title: 'Interactive Debugging' },
    next: { href: '/tools/browser', title: 'Browser Screenshots' }
  },
  {
    title: 'Browser Screenshots',
    href: '/tools/browser',
    icon: HiOutlineCamera,
    section: 'Python SDK: Debug',
    keywords: ['browser', 'screenshot', 'debug', 'capture', 'viewport', 'playwright', 'test', 'responsive'],
    prev: { href: '/auto-debug-exception', title: 'Auto Debug Exception' },
    next: { href: '/logging', title: 'Logging' }
  },
  {
    title: 'Logging',
    href: '/logging',
    icon: HiOutlineDocumentText,
    section: 'Python SDK: Debug',
    keywords: ['logging', 'log', 'file', 'output', 'debug', 'audit', 'record', 'trace', 'monitor', 'activity'],
    prev: { href: '/tools/browser', title: 'Browser Screenshots' },
    next: { href: '/xray', title: '@xray Decorator' }
  },
  {
    title: '@xray Decorator',
    href: '/xray',
    icon: HiOutlineBugAnt,
    section: 'Python SDK: Debug',
    keywords: ['debug', 'xray', 'decorator', 'trace', 'monitor', 'visibility'],
    prev: { href: '/logging', title: 'Logging' },
    next: { href: '/xray/trace', title: 'trace() Visual Flow' }
  },
  {
    title: 'trace() Visual Flow',
    href: '/xray/trace',
    icon: VscGitMerge,
    section: 'Python SDK: Debug',
    parent: '/xray',
    keywords: ['trace', 'flow', 'visual', 'debug', 'execution'],
    prev: { href: '/xray', title: '@xray Decorator' },
    next: { href: '/blog', title: 'All Posts' }
  },
  // ─── Blog ────────────────────────────────────────────────────────
  {
    title: 'All Posts',
    href: '/blog',
    icon: HiOutlineBookOpen,
    section: 'Blog',
    keywords: ['blog', 'posts', 'articles', 'news'],
    prev: { href: '/xray/trace', title: 'trace() Visual Flow' },
    next: { href: '/blog/input-method', title: 'Why `input()` Over `run()`' }
  },
  {
    title: 'Why `input()` Over `run()`',
    href: '/blog/input-method',
    icon: HiOutlineCommandLine,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['input', 'run', 'api', 'mental', 'model', 'ux'],
    prev: { href: '/blog', title: 'All Posts' },
    next: { href: '/blog/llm-do', title: 'Why `llm_do()` Over `llm()`' }
  },
  {
    title: 'Why `llm_do()` Over `llm()`',
    href: '/blog/llm-do',
    icon: HiOutlineCodeBracket,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['llm', 'function', 'naming', 'api', 'design'],
    prev: { href: '/blog/input-method', title: 'Why `input()` Over `run()`' },
    next: { href: '/blog/trust-keyword', title: 'Why We Chose "Trust"' }
  },
  {
    title: 'Why We Chose "Trust"',
    href: '/blog/trust-keyword',
    icon: HiOutlineUsers,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['trust', 'design', 'decision', 'authentication'],
    prev: { href: '/blog/llm-do', title: 'Why `llm_do()` Over `llm()`' },
    next: { href: '/blog/network-protocol-design', title: 'Network Protocol Design' }
  },
  {
    title: 'Network Protocol Design',
    href: '/blog/network-protocol-design',
    icon: VscGitMerge,
    section: 'Blog',
    difficulty: 'Architecture',
    keywords: ['network', 'protocol', 'architecture', 'design'],
    prev: { href: '/blog/trust-keyword', title: 'Why We Chose "Trust"' },
    next: { href: '/blog/agent-address-format', title: 'Agent Address Format' }
  },
  {
    title: 'Agent Address Format',
    href: '/blog/agent-address-format',
    icon: HiOutlineShieldCheck,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['address', 'public', 'key', 'ed25519', 'identity', 'hex'],
    prev: { href: '/blog/network-protocol-design', title: 'Network Protocol Design' },
    next: { href: '/blog/naming-is-hard', title: 'Why "Address" Over "Identity"' }
  },
  {
    title: 'Why "Address" Over "Identity"',
    href: '/blog/naming-is-hard',
    icon: VscComment,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['naming', 'identity', 'address', 'terminology', 'ux'],
    prev: { href: '/blog/agent-address-format', title: 'Agent Address Format' },
    next: { href: '/blog/cli-ux-progressive-disclosure', title: 'Progressive Disclosure CLI' }
  },
  {
    title: 'Progressive Disclosure CLI',
    href: '/blog/cli-ux-progressive-disclosure',
    icon: HiOutlineCommandLine,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['cli', 'ux', 'progressive', 'disclosure', 'initialization'],
    prev: { href: '/blog/naming-is-hard', title: 'Why "Address" Over "Identity"' },
    next: { href: '/blog/auto-debug-evolution', title: 'Auto-Debug Design Evolution' }
  },
  {
    title: 'Auto-Debug Design Evolution',
    href: '/blog/auto-debug-evolution',
    icon: HiOutlineBugAnt,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['debug', 'auto-debug', 'ux', 'design', 'iteration', 'unix', 'steve jobs', 'simplicity'],
    prev: { href: '/blog/cli-ux-progressive-disclosure', title: 'Progressive Disclosure CLI' },
    next: { href: '/blog/oip-native-coding-adapters', title: 'One Browser Protocol, Native Coding Adapters' }
  },
  {
    title: 'One Browser Protocol, Native Coding Adapters',
    href: '/blog/oip-native-coding-adapters',
    icon: HiOutlineArrowPath,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['oip', 'browser protocol', 'codex', 'claude code', 'native adapters'],
    prev: { href: '/blog/auto-debug-evolution', title: 'Auto-Debug Design Evolution' },
    next: { href: '/blog/the-owner-needs-a-door', title: 'The Owner Needs a Door' }
  },
  {
    title: 'The Owner Needs a Door',
    href: '/blog/the-owner-needs-a-door',
    icon: HiOutlineShieldCheck,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['co ai', 'owner invite', 'onboarding', 'recovery', 'secret', 'careful trust'],
    prev: { href: '/blog/oip-native-coding-adapters', title: 'One Browser Protocol, Native Coding Adapters' },
    next: { href: '/blog/a-page-should-not-become-a-wall', title: 'A Page Should Not Become a Wall' }
  },
  {
    title: 'A Page Should Not Become a Wall',
    href: '/blog/a-page-should-not-become-a-wall',
    icon: HiOutlineSquare3Stack3D,
    section: 'Blog',
    difficulty: 'Design Decision',
    keywords: ['email', 'mailbox', 'pagination', 'offset', 'limit', 'data completeness'],
    prev: { href: '/blog/the-owner-needs-a-door', title: 'The Owner Needs a Door' },
    next: { href: '/blog/connectonion-1-6-12', title: 'Your Servers, Your Regions, Your Shared Mailboxes' }
  },
  {
    title: 'Your Servers, Your Regions, Your Shared Mailboxes',
    href: '/blog/connectonion-1-6-12',
    icon: HiOutlineServerStack,
    section: 'Blog',
    difficulty: 'Release Decision',
    keywords: ['1.6.12', 'server region', 'email share', 'outlook attachments', 'forward port', 'release line'],
    prev: { href: '/blog/a-page-should-not-become-a-wall', title: 'A Page Should Not Become a Wall' },
    next: { href: '/blog/a-patch-must-move-forward', title: 'A Patch Must Move Forward' }
  },
  {
    title: 'A Patch Must Move Forward',
    href: '/blog/a-patch-must-move-forward',
    icon: HiOutlineArrowPath,
    section: 'Blog',
    difficulty: 'Release Policy',
    keywords: ['patch', 'forward port', 'preview', 'release gate', 'release engineering'],
    prev: { href: '/blog/connectonion-1-6-12', title: 'Your Servers, Your Regions, Your Shared Mailboxes' },
    next: { href: '/blog/an-image-prefix-is-not-an-image', title: 'An Image Prefix Is Not an Image' }
  },
  {
    title: 'An Image Prefix Is Not an Image',
    href: '/blog/an-image-prefix-is-not-an-image',
    icon: HiOutlineBugAnt,
    section: 'Blog', difficulty: 'Design Decision',
    keywords: ['image', 'base64', 'data url', 'truncated', 'plugin', 'reliability'],
    prev: { href: '/blog/a-patch-must-move-forward', title: 'A Patch Must Move Forward' },
    next: { href: '/blog/headless-does-not-mean-unconfigured', title: 'Headless Does Not Mean Unconfigured' }
  },
  {
    title: 'Headless Does Not Mean Unconfigured',
    href: '/blog/headless-does-not-mean-unconfigured',
    icon: HiOutlineShieldCheck,
    section: 'Blog', difficulty: 'Design Decision',
    keywords: ['headless', 'unattended', 'cron', 'permissions', 'auto', 'browser'],
    prev: { href: '/blog/an-image-prefix-is-not-an-image', title: 'An Image Prefix Is Not an Image' },
    next: { href: '/releases', title: 'Release Channels' }
  },
  // ─── Releases ────────────────────────────────────────────────────
  {
    title: 'Release Channels',
    href: '/releases',
    icon: HiOutlineArrowPath,
    section: 'Releases',
    difficulty: 'Policy',
    keywords: ['release', 'version', 'stable', 'alpha', 'beta', 'rc', 'preview', 'lts', 'pypi'],
    prev: { href: '/blog/headless-does-not-mean-unconfigured', title: 'Headless Does Not Mean Unconfigured' },
    next: { href: '/roadmap', title: 'Roadmap' }
  },
  // ─── Roadmap ─────────────────────────────────────────────────────
  {
    title: 'Roadmap',
    href: '/roadmap',
    icon: HiOutlineRocketLaunch,
    section: 'Roadmap',
    difficulty: 'Preview',
    keywords: ['roadmap', 'stable', 'preview', 'next release', 'upcoming', 'plans'],
    prev: { href: '/releases', title: 'Release Channels' },
    next: { href: '/links', title: 'All Links' }
  },
  // ─── Connect ─────────────────────────────────────────────────────
  {
    title: 'All Links',
    href: '/links',
    icon: HiOutlineLink,
    section: 'Connect',
    keywords: ['links', 'social', 'media', 'discord', 'github', 'twitter', 'instagram', 'tiktok', 'youtube', 'contact'],
    prev: { href: '/roadmap', title: 'Roadmap' },
    next: null
  },
  // ─── Admin ───────────────────────────────────────────────────────
  {
    title: 'Website Maintenance',
    href: '/website-maintenance',
    icon: HiOutlineCog,
    section: 'Admin',
    keywords: ['website', 'maintenance', 'admin'],
    prev: null,
    next: null
  }
]

// Helper to get page by href
export function getPageByHref(href: string) {
  return navigation.find(page => page.href === href)
}

// Helper to get all pages in a section
export function getPagesBySection(section: string) {
  return navigation.filter(page => page.section === section)
}
