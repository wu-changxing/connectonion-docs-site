import { MetadataRoute } from 'next'
import { BLOG_TOPICS, getAllBlogPosts, getTranslatedPosts } from '../lib/blog-content.mjs'
import { existsSync, readdirSync } from 'node:fs'
import { BASE_URL, LOCALES, LOCALE_INFO, homeLanguages, homeUrl } from '../lib/i18n'
import { isPrerelease } from '../lib/prerelease'
import { MATRIX_GUIDES } from '../lib/guides-matrix'
import { docLanguages, TRANSLATED_DOCS } from '../lib/translated-docs'

const pages: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/', priority: 1.0, changeFrequency: 'daily' },
  { path: '/zh', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/ja', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/ko', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/es', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/fr', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/de', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/pt-br', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/quickstart', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/guides', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/guides/headless-agents', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/what-is-an-agent-cli-harness', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-gmail', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/ai-agent-gmail', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/ai-agent-email-address', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/ai-agent-browser', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/ai-agent-whatsapp', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/ai-agent-chat-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-outlook', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-slack', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-telegram', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-discord', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-google-drive', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-synology', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/connect-claude-code-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/connect-codex-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/connect-opencode-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/deepseek-harness-integrations', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/connect-hermes-agent-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/grok-bot-vs-muse', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/grok-bot-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/muse-integrations', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/muse-whatsapp', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/muse-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-duet-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/grok-bot-google-drive', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/grok-bot-gmail', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/grok-bot-feishu', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/send-outlook-email-cli', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/mistral-models', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/openrouter-models', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/wechat-ai-agent', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-google-calendar', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-youtube', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-notion', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-feishu', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/codex-mcp-from-terminal', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-obsidian', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-linear', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-jira', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-asana', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-google-sheets', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-microsoft-teams', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-onedrive', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-onenote', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-granola', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-canny', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/claude-code-tiktok', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/daily-email-summary-claude-code', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/meeting-notes-to-linear-issues', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/cli-for-ai-agents', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/skydive-vs-cli', priority: 0.9, changeFrequency: 'monthly' },
  ...MATRIX_GUIDES.flatMap(({ slug }) =>
    ['', '/zh', '/ja'].map(prefix => ({
      path: `${prefix}/guides/${slug}`, priority: 0.9, changeFrequency: 'monthly' as const,
    })),
  ),
  { path: '/guides/cli-vs-mcp', priority: 0.95, changeFrequency: 'weekly' },
  { path: '/zh/guides/cli-vs-mcp', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/zh/guides/grok-bot-vs-muse', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/grok-bot-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/muse-integrations', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/muse-whatsapp', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/muse-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-duet-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/grok-bot-google-drive', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/grok-bot-gmail', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/grok-bot-feishu', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/send-outlook-email-cli', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/mistral-models', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/openrouter-models', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-linear', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-microsoft-teams', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-onenote', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/wechat-ai-agent', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-feishu', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/connect-claude-code-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/connect-codex-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/connect-opencode-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/deepseek-harness-integrations', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/connect-hermes-agent-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-gmail', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-outlook', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/ai-agent-whatsapp', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-telegram', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-slack', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-discord', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-google-drive', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-google-sheets', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-google-calendar', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-youtube', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-tiktok', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-notion', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-obsidian', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-synology', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/codex-mcp-from-terminal', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/daily-email-summary-claude-code', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/what-is-an-agent-cli-harness', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/ai-agent-gmail', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/ai-agent-email-address', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/ai-agent-browser', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/ai-agent-chat-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-jira', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-asana', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-onedrive', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-granola', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/claude-code-canny', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/meeting-notes-to-linear-issues', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/cli-for-ai-agents', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/connectonion-vs-langchain', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/connectonion-vs-crewai', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/connectonion-vs-pydantic-ai', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/zh/guides/connectonion-vs-openai-agents-sdk', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/what-is-an-agent-cli-harness', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-gmail', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/ai-agent-gmail', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/ai-agent-email-address', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/ai-agent-browser', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/ai-agent-whatsapp', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/ai-agent-chat-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-outlook', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-slack', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-telegram', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-discord', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-google-drive', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-synology', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/connect-claude-code-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/connect-codex-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/connect-opencode-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/connect-hermes-agent-to-apps', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/wechat-ai-agent', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-google-calendar', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-youtube', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-notion', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-feishu', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/codex-mcp-from-terminal', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-obsidian', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-linear', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-jira', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-asana', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-google-sheets', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-microsoft-teams', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-onedrive', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-onenote', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-granola', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-canny', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/claude-code-tiktok', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/daily-email-summary-claude-code', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/meeting-notes-to-linear-issues', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/cli-for-ai-agents', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/connectonion-vs-langchain', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/connectonion-vs-crewai', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/connectonion-vs-pydantic-ai', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/connectonion-vs-openai-agents-sdk', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/ja/guides/deepseek-harness-integrations', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/muse-integrations', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/muse-whatsapp', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/muse-wechat', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/ja/guides/cli-vs-mcp', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/ko/guides/cli-vs-mcp', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/guides/connectonion-vs-langchain', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/connectonion-vs-crewai', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/connectonion-vs-pydantic-ai', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/connectonion-vs-openai-agents-sdk', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/vibe-coding', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/ai', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/cli/browser-command', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/cli/copy', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/agent', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/tools', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/tools/browser', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/models', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/models/pricing', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/prompts', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/prompts/formats', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/prompts/examples', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/llm_do', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/on_events', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/plugin', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/logging', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/memory', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/host', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/connect', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/deploy', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/session-reconnect', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/websocket-protocol', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/threat-model', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/features/permissions', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/features/skills', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/features/transcribe', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/features/trust', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/useful-tools', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/useful-tools/codex', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-tools/bash', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-tools/shell', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-tools/diff-writer', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-tools/file-tools', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-tools/browser-tools', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-tools/slash-command', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-tools/terminal', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-tools/todo-list', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/web-fetch', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/agent-emails', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/agent-emails/send', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/agent-emails/receive', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/gmail', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/outlook', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/google-integration', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/microsoft-integration', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-plugins', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/useful-plugins/re-act', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-plugins/eval', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-plugins/image-result-formatter', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/useful-plugins/shell-approval', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-plugins/gmail-plugin', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/useful-plugins/calendar-plugin', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/useful-plugins/system-reminder', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/useful-plugins/prefer-write-tool', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/useful-plugins/skills', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-plugins/tool-approval', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-plugins/auto-compact', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/useful-plugins/subagents', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/useful-plugins/ulw', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/useful-plugins/ui-stream', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/cli/auth', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/call', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/create', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/cli/email', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/handoff', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/cli/gdrive', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/mcp', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/gmail', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/onenote', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/notion', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/jira', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/gsheet', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/onedrive', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/search', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/slack', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/cli/init', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/setup', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/skills', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/cli/sub', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/rem', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/releases', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/useful-tools/read-file', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog/connectonion-1-6', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/connectonion-1-6-12', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/connectonion-1-7', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/blog/what-makes-an-agent-10x', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/blog/gemini-37-default', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/deployed-agent-identity', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/an-approval-is-not-execution-time', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/a-tool-transaction-is-not-a-work-room', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/a-work-room-is-a-summary-not-a-transcript', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/auto-debug', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/auto-debug-exception', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/xray', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/xray/trace', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/tui/pick', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/input', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/dropdown', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/status-bar', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/footer', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/divider', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/fuzzy', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/keys', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/providers', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/tui/chat', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/examples', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/examples/calculator', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/examples/browser', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/prompts/examples/math-tutor', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/prompts/examples/technical-writer', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/prompts/examples/code-reviewer', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/prompts/examples/business-strategist', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/prompts/examples/friendly-assistant', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/prompts/examples/data-analyst', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/prompts/examples/security-analyst', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/prompts/examples/customer-support', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/blog/workroom-is-a-view', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/oip-native-coding-adapters', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/the-owner-needs-a-door', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/a-page-should-not-become-a-wall', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/a-patch-must-move-forward', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/an-image-prefix-is-not-an-image', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/headless-does-not-mean-unconfigured', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/blog/agent-address-format', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog/auto-debug-evolution', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog/cli-ux-progressive-disclosure', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog/input-method', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog/llm-do', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog/naming-is-hard', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog/network-protocol-design', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog/trust-keyword', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/links', priority: 0.4, changeFrequency: 'monthly' },
  { path: '/roadmap', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/website-maintenance', priority: 0.3, changeFrequency: 'monthly' },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = new Map<string, MetadataRoute.Sitemap[number]>()
  // Discover routes at build time so new documentation cannot miss the sitemap,
  // while excluding internal review/evidence routes.
  for (const file of readdirSync('app', { recursive: true }) as string[]) {
    if (
      !file.endsWith('page.tsx') ||
      file.includes('[') ||
      file.startsWith('evidence/') ||
      file.startsWith('design-evidence/') ||
      isPrerelease(file.split('/')[1] ?? '')
    ) continue
    const path = '/' + file.replace(/\/?page\.tsx$/, '')
    entries.set(path, { url: `${BASE_URL}${path}`, changeFrequency: 'monthly', priority: 0.6 })
  }
  for (const { path, priority, changeFrequency } of pages) {
    entries.set(path, {
      url: `${BASE_URL}${path}`,
      lastModified: '2026-09-03',
      changeFrequency,
      priority,
    })
  }
  // The eight homes list each other as alternates (hreflang), English as x-default.
  // Every target must be a real page. Do not invent /zh/quickstart.
  for (const locale of LOCALES) {
    const path = LOCALE_INFO[locale].path
    const pageFile = path === '/' ? 'app/page.tsx' : `app${path}/page.tsx`
    if (!existsSync(pageFile)) {
      throw new Error(`hreflang target has no page: ${path} (${pageFile})`)
    }
    const entry = entries.get(path)
    entries.set(path, {
      ...entry,
      url: homeUrl(locale),
      alternates: { languages: homeLanguages() },
    })
  }
  for (const file of readdirSync('public/releases')) {
    if (!/^\d+\.\d+\.\d+(?:a\d+|b\d+|rc\d+)?\.md$/.test(file)) continue
    if (isPrerelease(file.slice(0, -3))) continue
    const path = `/releases/${file.slice(0, -3)}`
    entries.set(path, { url: `${BASE_URL}${path}`, changeFrequency: 'monthly', priority: 0.5 })
  }
  entries.set('/releases/archive', {
    url: `${BASE_URL}/releases/archive`,
    changeFrequency: 'weekly',
    priority: 0.6,
  })
  for (const post of getAllBlogPosts()) {
    entries.set(post.href, {
      url: `${BASE_URL}${post.href}`,
      lastModified: post.date,
      changeFrequency: 'monthly',
      priority: post.date >= '2026-08-01' ? 0.7 : 0.5,
    })
  }
  entries.set('/blog', {
    url: `${BASE_URL}/blog`,
    lastModified: getAllBlogPosts()[0]?.date || '2026-09-03',
    changeFrequency: 'weekly',
    priority: 0.8,
  })
  for (const root of ['/blog', '/zh/blog', '/ja/blog']) {
    for (const topic of BLOG_TOPICS) {
      entries.set(`${root}/topics/${topic.slug}`, { url: `${BASE_URL}${root}/topics/${topic.slug}`, changeFrequency: 'weekly', priority: 0.7 })
    }
  }
  for (const lang of ['zh', 'ja']) {
    const posts = getTranslatedPosts(lang)
    entries.set(`/${lang}/blog`, { url: `${BASE_URL}/${lang}/blog`, lastModified: posts[0].date, changeFrequency: 'weekly', priority: 0.7 })
    for (const post of posts) {
      entries.set(post.href, { url: `${BASE_URL}${post.href}`, lastModified: post.date, changeFrequency: 'monthly', priority: 0.6 })
    }
  }
  const englishPathOf = new Map(TRANSLATED_DOCS.flatMap((doc) => [[doc.path, doc.englishPath], [doc.englishPath, doc.englishPath]]))
  for (const [path, englishPath] of englishPathOf) {
    // A blog post or topic is one [slug] page for the whole folder.
    if (!existsSync(`app${path}/page.tsx`) && !existsSync(`app${path.replace(/[^/]+$/, '[slug]')}/page.tsx`)) {
      throw new Error(`hreflang target has no page: ${path}`)
    }
    const entry = entries.get(path)
    entries.set(path, {
      ...entry,
      url: `${BASE_URL}${path}`,
      alternates: { languages: docLanguages(englishPath)! },
    })
  }
  return [...entries.values()]
}

export const dynamic = 'force-static'
