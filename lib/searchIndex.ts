/**
 * @purpose Static page content database enabling full-text search across all documentation
 * @llm-note
 *   Dependencies: imports from [] | imported by [lib/enhancedSearch.ts, components/DocsSidebar.tsx]
 *   Data flow: exports pageContentIndex array → consumed by performEnhancedSearch() and performFullTextSearch()
 *   State/Effects: pure data module | no side effects | statically defined at build time
 *   Integration: exposes PageContent interface, pageContentIndex[], performFullTextSearch()
 *   Performance: static array lookup | O(n) search across ~30 pages | scores results by title/url/keywords/content match
 */

export interface PageContent {
  title: string
  href: string
  content: string
  keywords: string[]
  section: string
}

// Page content database - comprehensive full-text search index
export const pageContentIndex: PageContent[] = [
  {
    title: 'TypeScript TUI: Ink and OpenTUI with a Python agent',
    href: '/guides/typescript-tui',
    section: 'Guides',
    keywords: ['typescript tui', 'tui typescript', 'tui for typescript', 'Ink', 'OpenTUI', 'connectonion npm'],
    content: 'ConnectOnion has no TypeScript TUI. This guide covers Ink and OpenTUI, shows an Ink chat box that calls a hosted Python agent through the npm connectonion client, and says when to use the Python connectonion.tui instead.'
  },
  {
    title: 'Playwright Detection: Why Your Automated Click Gets Blocked',
    href: '/guides/playwright-detection',
    section: 'Guides',
    keywords: ['Playwright detection', 'Playwright click blocked', 'browser automation tool', 'navigator.webdriver', 'WTF Browser'],
    content: 'A manual click works in the same browser. Check whether Playwright reached the button, what the page saw and how the server responded.'
  },
  {
    title: 'What is a forward deployed engineer? From the finance desk to production',
    href: '/guides/forward-deployed-engineer',
    section: 'Guides',
    keywords: ['Forward Deployed Engineer AI', 'what is a forward deployed engineer', 'FDE workflow CLI', 'FDE vs AI consultant', 'FDE Last Exam'],
    content: 'Follow a forward deployed engineer from a Sage ERP payment question to a tested CLI, an AI agent and a handoff the customer can run without the original engineer.'
  },
  {
    title: 'AI-native enterprise transformation for teams running legacy ERP',
    href: '/guides/ai-native-enterprise-transformation',
    section: 'Guides',
    keywords: ['AI native enterprise transformation', 'legacy ERP to AI CLI', 'AI native workflow architecture', 'enterprise internal builds', 'Sage ERP'],
    content: 'Design an AI-native workflow around a legacy ERP. Learn how to expose a trusted read through a CLI, keep approvals separate and roll back an internal agent safely.'
  },
  {
    title: 'FDE 是什么？前线部署工程师怎样把查款工具交给财务',
    href: '/zh/guides/forward-deployed-engineer',
    section: '指南',
    keywords: ['FDE 是什么', '前线部署工程师', '企业 AI 驻场工程师', 'FDE 工作流程', 'FDE Last Exam'],
    content: '从 Sage ERP 查款说起，看前线部署工程师怎样跟财务核对业务口径，把查询写成命令，带着客户的工程师排查错账，最后交接代码和运维手册。'
  },
  {
    title: '传统企业怎样做 AI 原生转型？从 ERP 查款到内部系统 CLI 化',
    href: '/zh/guides/ai-native-enterprise-transformation',
    section: '指南',
    keywords: ['传统企业 AI native 转型', '企业内部系统 CLI 化改造', 'AI 原生工作流架构', '老旧 ERP 接入智能体', 'Sage ERP'],
    content: '老 ERP 还能用，财务却得来回翻账。看企业怎样把查款改成智能体能调用的命令，核对账目时效，保留催款审批，并在数据出错时切回人工处理。'
  },
  {
    title: 'FDE とは？ 顧客の現場で AI を実装し、運用を引き継ぐまで',
    href: '/ja/guides/forward-deployed-engineer',
    section: 'ガイド',
    keywords: ['FDE とは', 'フォワードデプロイドエンジニア', 'AI コンサルとの違い', 'FDE の業務フロー', 'FDE Last Exam'],
    content: 'Sage ERP の入金照会を題材に、FDE が経理担当者から業務を聞き取り、CLI を実装し、顧客が障害を切り分けられるまでの手順を紹介します。'
  },
  {
    title: '企業の AI ネイティブ化をどう進めるか。既存 ERP の入金照会から始める',
    href: '/ja/guides/ai-native-enterprise-transformation',
    section: 'ガイド',
    keywords: ['企業の AI ネイティブ化', 'レガシー ERP の CLI 化', 'AI エージェントの業務設計', '社内システムの内製', 'Sage ERP'],
    content: '基幹システムを使い続けながら、AI エージェントに入金照会を任せるには。データの鮮度、権限、承認、手作業に戻す手順を経理の例で解説します。'
  },
  {
    title: 'FDE란 무엇인가요? 고객사에서 AI를 개발하고 운영을 넘기는 일',
    href: '/ko/guides/forward-deployed-engineer',
    section: '가이드',
    keywords: ['FDE란', '포워드 디플로이드 엔지니어', '고객사 상주 개발', 'AI 컨설턴트 차이', 'FDE Last Exam'],
    content: 'Sage ERP 입금 조회 사례로 포워드 디플로이드 엔지니어가 현업의 판단 기준을 파악하고 CLI를 구현해 고객사에 운영을 인계하는 과정을 살펴봅니다.'
  },
  {
    title: '기업의 AI 네이티브 전환, 기존 ERP 입금 조회부터 시작하기',
    href: '/ko/guides/ai-native-enterprise-transformation',
    section: '가이드',
    keywords: ['기업 AI 네이티브 전환', '레거시 ERP CLI 전환', 'AI 업무 아키텍처', '사내 시스템 구축', 'Sage ERP'],
    content: '사내 ERP를 유지하면서 AI 에이전트가 입금 내역을 조회하도록 설계합니다. 접근 권한, 데이터 기준 시각, 승인 절차와 장애 시 수동 복구까지 다룹니다.'
  },
  {
    title: 'ConnectOnion Case Studies',
    href: '/guides/case-studies',
    section: 'Guides',
    keywords: ['ConnectOnion case studies', 'Sage ERP', 'co wechat', 'co handoff', 'Claude Code', 'Codex'],
    content: 'See how agents check Sage invoice status, summarize a WeChat group on macOS and hand a Claude Code session to a teammate using Codex.'
  },
  {
    title: 'ConnectOnion 实战案例',
    href: '/zh/guides/case-studies',
    section: '指南',
    keywords: ['ConnectOnion 实战案例', 'Sage ERP', '微信群摘要', 'co wechat', '会话交接', 'co handoff', 'Claude Code', 'Codex'],
    content: '用命令行查 Sage ERP 发票的收款状态，在 Mac 上整理微信群里还没敲定的事，把 Claude Code 的排查记录加密交给用 Codex 的同事。'
  },
  {
    title: 'FDE とは？ 経理の現場で選ぶ AI エージェントの開発基盤',
    href: '/ja/guides/fde-agent-framework',
    section: 'ガイド',
    keywords: ['FDE とは', 'フォワードデプロイドエンジニア', '社内システム', 'Sage ERP'],
    content: '入金確認を例に CLI と MCP の使い分け、受け入れテスト、運用の引き継ぎを解説します。'
  },
  {
    title: 'Choosing an agent framework for forward deployed engineers',
    href: '/guides/fde-agent-framework',
    section: 'Guides',
    keywords: ['agent framework for forward deployed engineers', 'FDE AI agent framework', 'forward deployed engineer AI stack', 'best AI agent framework for enterprise internal tools', 'deploying AI agents on legacy ERP', 'CLI agent vs MCP for enterprise deployment'],
    content: 'Choose an FDE AI agent framework for enterprise internal tools. Compare CLI and MCP for deploying AI agents on legacy ERP with a read-only Sage invoice lookup.'
  },
  {
    title: '前线部署工程师（FDE）到客户现场怎么选 Agent 框架？',
    href: '/zh/guides/fde-agent-framework',
    section: '指南',
    keywords: ['FDE 适合的 Agent 框架', '前线部署工程师 Agent 框架', '企业内部交付用什么 AI Agent 框架', '老旧 ERP 接入 AI Agent 方案', '不用 MCP 做企业内部 AI 自动化', '替代 LangChain 的轻量企业 Agent 框架'],
    content: '企业内部交付用什么 AI Agent 框架？从 Sage 发票查款入手，比较老旧 ERP 接入 AI Agent 方案，看看客户已有的 MCP 服务何时能直接用，何时值得写一条只读命令。'
  },
  {
    title: 'Move a Claude Code Conversation to Codex (and Back) with One CLI Handoff',
    href: '/guides/claude-code-codex-handoff',
    section: 'Guides',
    keywords: ['import Codex session to Claude Code', 'transfer Codex session to Claude Code', 'Claude Code handoff to Codex', 'share Claude Code session with colleague', 'co handoff'],
    content: 'Transfer a Codex session to Claude Code or go the other way. Review the redacted draft, send it to yourself or a teammate and resume in the project folder.'
  },
  {
    title: '在 Claude Code 和 Codex 之间交接对话，或分享给同事',
    href: '/zh/guides/claude-code-codex-handoff',
    section: '指南',
    keywords: ['Codex 导入 Claude Code 对话', 'Claude Code 导出对话给 Codex', 'Claude Code 分享对话', 'Codex 会话迁移', 'co handoff'],
    content: '用 co handoff 把 Codex 对话交给 Claude Code，或反向交接。先核对脱敏预览，再加密发给自己或同事，在项目目录里粘贴一行提示就能继续。'
  },
  {
    title: 'WorkBuddy 怎么接入微信、怎么读微信聊天记录：两种用法分清',
    href: '/zh/guides/workbuddy-wechat',
    section: '指南',
    keywords: ['WorkBuddy 微信', 'WorkBuddy 接入微信', 'WorkBuddy 读取微信', 'WorkBuddy 微信聊天记录', 'WorkBuddy 总结微信群聊'],
    content: '微信助理 Claw 扫码派活。若 WorkBuddy 能在本机运行命令，可用 co wechat 只读 Mac 上自己的微信聊天记录。REM 只读取已授权的聊天。'
  },
  {
    title: 'WorkBuddy and WeChat: assign tasks or read chat history',
    href: '/guides/workbuddy-wechat',
    section: 'Guides',
    keywords: ['WorkBuddy', 'WeChat', 'Claw', 'co wechat', 'REM'],
    content: 'Assign tasks from WeChat or read your own history on macOS if WorkBuddy can run local commands. Summarize group chats and keep notes from approved sources.'
  },
  // Getting Started
  {
    title: 'Introduction',
    href: '/',
    section: 'Getting Started',
    keywords: ['intro', 'overview', 'start', 'begin', 'framework', 'agent', 'python', 'connectonion', 'connect', 'onion'],
    content: 'ConnectOnion is a Python framework for building AI agents. Create powerful agents with simple functions. No complex classes, just Python functions that work. The simplest way to build AI agents. Build agents in 60 seconds. No complex abstractions. Just write Python functions and let ConnectOnion handle the rest. Simple things simple, complex things possible. Best agent framework for Python developers. Alternative to LangChain, AutoGen, CrewAI.'
  },
  {
    title: 'Quick Start',
    href: '/quickstart',
    section: 'Getting Started',
    keywords: ['setup', 'install', 'begin', 'tutorial', 'pip', 'installation', 'getting started', 'first agent'],
    content: 'Get started with ConnectOnion in 60 seconds. Install with pip install connectonion. Create agents with simple Python functions. Build your first AI agent today. Write a function, create an agent, run it. No configuration files. No complex setup. From zero to working agent in under a minute. OpenAI API key required. Simple examples included. Step by step tutorial.'
  },
  {
    title: 'CLI Reference',
    href: '/cli',
    section: 'Getting Started',
    keywords: ['command', 'terminal', 'co', 'commands', 'init', 'scaffold', 'cli', 'co init', 'co run', 'co test'],
    content: 'ConnectOnion CLI commands. Use co init to scaffold new projects. Templates for meta-agent, playwright, and basic agents. Quick project setup with co command. Initialize projects, run agents, test tools, debug with xray. Command line interface for agent management. Terminal commands for ConnectOnion. co init creates new project. co run executes agent. co test validates tools. co xray enables debugging.'
  },
  {
    title: 'LLM Function',
    href: '/llm_do',
    section: 'Core Concepts',
    keywords: ['llm', 'llm_do', 'ai', 'model', 'openai', 'gpt', 'language model', 'direct llm'],
    content: 'Direct LLM interaction with llm_do function. Use LLMs without agents. Simple function for AI calls. Automatic retry logic. Streaming support. Error handling built-in. Perfect for simple AI tasks. No agent overhead. Direct OpenAI integration. Temperature and model control. System and user prompts. Response parsing. Token management.'
  },
  {
    title: 'Tools',
    href: '/tools',
    section: 'Core Concepts',
    keywords: ['tools', 'function', 'utility', 'actions', 'capabilities', 'tool creation', 'custom tools'],
    content: 'Convert Python functions to agent tools. Any function can be a tool. Automatic type inference. Parameter validation. Error handling. No classes needed. Tools from existing code. Function decorators. Tool schemas. OpenAI function calling. Tool results and errors. Async tool support. Tool composition.'
  },
  {
    title: 'System Prompts',
    href: '/prompts',
    section: 'Core Concepts',
    keywords: ['prompts', 'system prompt', 'template', 'personality', 'behavior', 'instructions', 'agent prompts'],
    content: 'Customize agent behavior with system prompts. Define agent personality. Set constraints and goals. Guide decision making. Markdown formatting. Dynamic prompts. Template variables. Conditional logic. Best practices. Prompt engineering. Agent instructions. Behavioral guidelines. Context injection.'
  },
  {
    title: 'Trust Parameter',
    href: '/trust',
    section: 'Core Concepts',
    keywords: ['trust', 'security', 'safety', 'permission', 'authentication', 'trust parameter', 'agent trust'],
    content: 'Control agent trust levels. Three trust modes: none, prompt, always. Security for multi-agent systems. Authentication between agents. Trust boundaries. Permission management. User confirmation. Automatic trust. Zero trust mode. Security best practices. Agent communication safety. Network security.'
  },

  // Core Concepts (continued)
  {
    title: 'max_iterations',
    href: '/max-iterations',
    section: 'Core Concepts',
    keywords: ['loop', 'limit', 'iteration', 'control', 'maximum', 'cycles', 'max_iterations', 'infinite loop', 'safety'],
    content: 'Control agent execution with max_iterations. Prevent infinite loops. Set iteration limits for different task complexity. Override per-request for flexibility. Essential safety parameter. Default is 10 iterations. Control costs and execution time. Prevent runaway agents. Set higher for complex tasks. Lower for simple queries. Dynamic adjustment possible. Best practice for production.'
  },
  {
    title: '@xray Decorator',
    href: '/xray',
    section: 'Core Concepts',
    keywords: ['debug', 'xray', 'decorator', 'trace', 'monitor', 'visibility', 'debugging', '@xray', 'visual debug'],
    content: 'Debug agents with @xray decorator. See inside agent execution. Trace tool calls and iterations. Visual execution flow with xray.trace(). Debug complex agent behaviors. Add @xray to any function for tracing. See every decision and tool call. Understand agent reasoning. Visual flow diagrams. Step-by-step execution tracking. Essential for debugging production agents. Real-time monitoring. Execution history.'
  },

  // Advanced Features
  {
    title: 'trace() Visual Flow',
    href: '/xray/trace',
    section: 'Advanced Features',
    keywords: ['trace', 'flow', 'visual', 'debug', 'execution', 'timeline', 'xray.trace', 'visual trace'],
    content: 'Visual execution timeline with trace(). See tool calls, timing, and results. Debug complex multi-step workflows. Performance profiling built-in. Real-time execution visualization. Step-by-step agent reasoning. Tool call timeline. Iteration tracking. Error visualization. Execution graphs. Performance metrics.'
  },
  {
    title: 'Prompt Formats',
    href: '/prompts/formats',
    section: 'Advanced Features',
    keywords: ['format', 'prompt', 'template', 'syntax', 'markdown', 'yaml', 'jinja', 'formatting'],
    content: 'Different prompt formats supported. Markdown for readability. YAML for structure. Plain text for simplicity. Jinja2 templates for dynamic content. Choose the right format for your needs. Interactive demo available. Template variables. Conditional logic. Loop constructs. Best practices for prompt engineering.'
  },

  // Security
  {
    title: 'Threat Model',
    href: '/threat-model',
    section: 'Security',
    keywords: ['threat', 'security', 'model', 'safety', 'protection', 'vulnerability', 'risk'],
    content: 'Understanding ConnectOnion security model. Tool execution safety. Prompt injection prevention. Trust boundaries. Security considerations for production. Best practices for secure agents. Threat analysis. Risk mitigation. Security patterns. Defense in depth. Agent sandboxing.'
  },

  // Examples
  {
    title: 'All Examples',
    href: '/examples',
    section: 'Examples',
    keywords: ['examples', 'samples', 'code', 'demo', 'browse', 'gallery'],
    content: 'Browse all ConnectOnion examples. Hello World, Calculator, Weather Bot, and more. Complete working examples with explanations. Copy and modify for your needs. Learn by example. Best practices demonstrated. Production patterns. Common use cases.'
  },
  {
    title: 'Hello World',
    href: '/examples/hello-world',
    section: 'Examples',
    keywords: ['hello', 'world', 'basic', 'simple', 'beginner', 'first', 'starter'],
    content: 'Simplest ConnectOnion agent example. Create an agent that responds to greetings. Perfect starting point for beginners. Learn the basics in 5 lines of code. Minimal agent setup. Basic tool creation. Simple interactions.'
  },
  {
    title: 'Calculator',
    href: '/examples/calculator',
    section: 'Examples',
    keywords: ['calculator', 'math', 'compute', 'calculation', 'beginner', 'arithmetic'],
    content: 'Build a calculator agent with mathematical tools. Addition, subtraction, multiplication, division. Shows tool creation and integration. Great for learning tool patterns. Multiple tools working together. Error handling. Type validation.'
  },
  {
    title: 'Weather Bot',
    href: '/examples/weather-bot',
    section: 'Examples',
    keywords: ['weather', 'bot', 'api', 'intermediate', 'forecast', 'temperature'],
    content: 'Weather information agent with API integration. Handle location queries. Provide forecasts. Intermediate example showing external API usage. HTTP requests. Data parsing. Error handling. User interaction patterns.'
  },
  {
    title: 'More Examples',
    href: '/examples/more',
    section: 'Examples',
    keywords: ['more', 'advanced', 'examples', 'complex', 'production'],
    content: 'Advanced ConnectOnion examples. Multi-agent systems. Browser automation. Data processing. Production patterns. Complex workflows. Real-world applications.'
  },

  // Blog
  {
    title: 'All Posts',
    href: '/blog',
    section: 'Blog',
    keywords: ['blog', 'posts', 'articles', 'updates', 'news'],
    content: 'ConnectOnion blog posts. Design decisions, architecture insights, best practices. Learn about our development process. Technical deep dives. Community updates.'
  },
  {
    title: 'One Browser Protocol, Native Coding Adapters',
    href: '/blog/oip-native-coding-adapters',
    section: 'Blog',
    keywords: ['oip', 'codex', 'claude code', 'tool calls', 'co ai', 'o chat', 'browser protocol', 'native adapters'],
    content: 'Why OIP owns ConnectOnion browser state while native Codex and Claude Code adapters preserve provider approvals, sessions, sandboxes, and tool events; explicit Codex intent cannot fall back to raw shell, and open-only keeps the exact provider thread for the first Work Room task without an invented turn.'
  },
  {
    title: 'The Owner Needs a Door',
    href: '/blog/the-owner-needs-a-door',
    section: 'Blog',
    keywords: ['co ai', 'owner invite', 'onboarding', 'recovery', 'secret', 'careful trust', '1.6.8'],
    content: 'Why a secure co ai default still needs a private owner recovery path. Covers one-time invite creation, cross-process locking, masked key output, deliberate reveal, and avoiding credentials in logs.'
  },
  {
    title: 'A Page Should Not Become a Wall',
    href: '/blog/a-page-should-not-become-a-wall',
    section: 'Blog',
    keywords: ['email', 'mailbox', 'pagination', 'offset', 'limit', 'CLI tip', 'data completeness', '1.6.8'],
    content: 'Why received-mail page limits must be explicit and traversable. Covers aligned 1000-row pages, offsets, stable ordering, unsupported-backend detection, and exact next-page CLI guidance.'
  },
  {
    title: 'Your Servers, Your Regions, Your Shared Mailboxes',
    href: '/blog/connectonion-1-6-12',
    section: 'Blog',
    keywords: ['1.6.12', 'server region', 'email share', 'outlook attachments', 'network timeout', 'forward port', 'release line'],
    content: 'ConnectOnion 1.6.12 adds server region selection, scoped mailbox sharing, safe Outlook attachment downloads, explicit provider network bounds, permanent release evidence, and a rule that applicable stable fixes move into every supported newer line without copying old version metadata.'
  },
  {
    title: 'A Patch Must Move Forward',
    href: '/blog/a-patch-must-move-forward',
    section: 'Blog',
    keywords: ['patch', 'forward port', 'preview', 'release gate', 'CI', 'release engineering'],
    content: 'Every stable patch links an open forward-port-required tracker covering every active higher line. New previews, release candidates, and next-minor stable releases are blocked until applicable fixes, tests, migrations, docs, and operational contracts are merged forward.'
  },
  {
    title: 'A First Run That Investigates',
    href: '/blog/a-first-run-that-investigates',
    section: 'Blog',
    keywords: ['co rem', '1.9.1', 'first run', 'investigate', 'people', '180 days', 'older mail', 'edit in place'],
    content: 'Why the co rem 1.9.1 first run investigates each person over several passes: reading evidence in rounds, editing pages in place, and deepening people with up to two years of older mail.'
  },
  {
    title: 'The Page That Could Only Grow',
    href: '/blog/the-page-that-could-only-grow',
    section: 'Blog',
    keywords: ['co rem', '1.9.2b1', 'preview', 'investigation', 'delete', 'page quality'],
    content: 'How co rem 1.9.2b1 lets each investigation pass delete as well as add, so pages improve instead of only growing.'
  },
  {
    title: 'A First Run Must Finish Its Map',
    href: '/blog/a-first-run-must-finish-its-map',
    section: 'Blog',
    keywords: ['co rem', 'first run', 'people', 'projects', '90 days', 'model access', 'nightly', 'progress'],
    content: 'Why REM investigates every eligible mapped Person, Project, Organisation and Skill in the 90-day first run, reports page progress, checks model access before dispatch, and makes nightly source warnings visible.'
  },
  {
    title: 'An Image Prefix Is Not an Image',
    href: '/blog/an-image-prefix-is-not-an-image', section: 'Blog',
    keywords: ['image', 'base64', 'data url', 'truncated', 'after_tools', 'reliability'],
    content: 'The image formatter strictly decodes and verifies complete PNG, JPEG, GIF, or WebP candidates. Truncated data URLs and decodable non-image text remain ordinary tool output instead of crashing the agent loop.'
  },
  {
    title: 'Headless Does Not Mean Unconfigured',
    href: '/blog/headless-does-not-mean-unconfigured', section: 'Blog',
    keywords: ['headless', 'unattended', 'cron', 'permissions', 'auto', 'co browser'],
    content: 'Headless Auto honors deliberate operator command grants for ordinary commands. The historical broad co wildcard restores status and browser compatibility without silently authorizing deployment, publication, email, credentials, or unknown effects.'
  },
  {
    title: 'Network Protocol Design',
    href: '/blog/network-protocol-design',
    section: 'Blog',
    keywords: ['network', 'protocol', 'design', 'architecture', 'p2p', 'distributed'],
    content: 'Designing the ConnectOnion network protocol. From complex P2P to simple HTTP. Design journey and lessons learned. Protocol evolution. Simplicity wins. Agent communication architecture. Distributed systems challenges.'
  },
  {
    title: 'Why We Chose "Trust"',
    href: '/blog/trust-keyword',
    section: 'Blog',
    keywords: ['trust', 'design', 'decision', 'naming', 'api', 'keyword'],
    content: 'The story behind choosing trust as our authentication keyword. Evaluating 15+ alternatives. Finding bidirectional meaning. API design philosophy. User-centric naming. Making intuitive APIs.'
  },
  {
    title: 'Why llm_do() Over run()',
    href: '/blog/llm-do',
    section: 'Blog',
    keywords: ['llm_do', 'run', 'api', 'design', 'naming', 'clarity'],
    content: 'Why we renamed run() to llm_do(). User research showing confusion. Clarity over convention. Making APIs that users understand. Descriptive function names. Breaking from tradition for usability.'
  },
  {
    title: 'Why input() Over run()',
    href: '/blog/input-method',
    section: 'Blog',
    keywords: ['input', 'run', 'api', 'design', 'user research', 'mental model'],
    content: 'User research revealing 40% try agent.input() first. Designing from user perspective. Natural language thinking in APIs. Matching user mental models. Data-driven API design.'
  },

  // Roadmap
  {
    title: 'Roadmap',
    href: '/roadmap',
    section: 'Roadmap',
    keywords: ['security', 'threat', 'risk', 'safety', 'vulnerability', 'attack'],
    content: 'Security considerations for AI agents. Threat modeling for agent systems. Mitigation strategies. Best practices for secure agent deployment.'
  },

  // Roadmap
  {
    title: 'Roadmap',
    href: '/roadmap',
    section: 'Roadmap',
    keywords: ['roadmap', 'stable', 'preview', 'next release', 'upcoming', 'planned'],
    content: 'What is stable in ConnectOnion today, what the 1.9.9 preview adds, and what comes in 1.9.10 and 2.0.'
  }
]

// Enhanced search function that searches across all content
export function performFullTextSearch(query: string): PageContent[] {
  if (!query.trim()) return []

  const q = query.toLowerCase()
  const words = q.split(/\s+/).filter(w => w.length > 0)
  
  const results = pageContentIndex.map(page => {
    let score = 0
    const matches: string[] = []

    // Title match (highest priority)
    const titleLower = page.title.toLowerCase()
    if (titleLower === q) {
      score += 100 // Exact match
      matches.push('exact-title')
    } else if (titleLower.includes(q)) {
      score += 50 // Contains full query
      matches.push('title')
    } else {
      // Check each word
      words.forEach(word => {
        if (titleLower.includes(word)) {
          score += 20
          matches.push('title-word')
        }
      })
    }

    // URL/href match
    const hrefLower = page.href.toLowerCase()
    if (hrefLower.includes(q)) {
      score += 30
      matches.push('url')
    }

    // Keywords match
    page.keywords.forEach(keyword => {
      if (keyword.includes(q)) {
        score += 25
        matches.push('keyword')
      } else {
        words.forEach(word => {
          if (keyword.includes(word)) {
            score += 10
            matches.push('keyword-word')
          }
        })
      }
    })

    // Content match (full text search)
    const contentLower = page.content.toLowerCase()
    if (contentLower.includes(q)) {
      score += 15
      matches.push('content')
    } else {
      // Check each word in content
      words.forEach(word => {
        if (contentLower.includes(word)) {
          score += 5
          matches.push('content-word')
        }
      })
    }

    // Section match
    if (page.section.toLowerCase().includes(q)) {
      score += 8
      matches.push('section')
    }

    return {
      page,
      score,
      matches: [...new Set(matches)] // Remove duplicates
    }
  })
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(result => result.page)

  return results
}
