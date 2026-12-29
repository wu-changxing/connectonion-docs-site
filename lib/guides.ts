import { homeIpEn } from './guides-cloud-browser-home-ip'
import { WORKSPACE_EN } from './guides-workspace'
/**
 * Question-shaped guides: one page per thing people ask Google, Gemini or
 * ChatGPT about giving an agent real access. Each page answers in its first
 * paragraph, then shows the commands.
 *
 * One source per guide. The page, its JSON-LD (TechArticle + HowTo + FAQPage)
 * and its Copy-as-Markdown text all render from the object below, so Google's
 * rule that structured data must match visible content holds by construction.
 *
 * Every command and behaviour here is from the 1.8.8 CLI help or docs/cli in
 * the framework repo. Check `co <command> --help` before adding a claim.
 */

import { SETUP_TUTORIALS } from './guides-tutorials-setup'
import { NOTION_EN } from './guides-notion-matrix'
import { SYNOLOGY_GUIDES } from './guides-synology'
import { AGENTS_TUTORIALS } from './guides-tutorials-agents'
import { deepSeekEn } from './guides-deepseek'
import { AGENT_GUIDES } from './guides-agents'
import { TOOLS_TUTORIALS } from './guides-tutorials-tools'
import { MATRIX_GUIDES } from './guides-matrix'
import { APP_GUIDES } from './guides-apps'
import { AUTOMATE_TUTORIALS } from './guides-tutorials-automate'
import { WORK_GUIDES } from './guides-work'
import { CONNECTION_GUIDES } from './guides-connections'
import { WORK_APPS_TUTORIALS } from './guides-tutorials-work-apps'
import { TERM_GUIDES } from './guides-terms'

/** `image.src` is a path under public/. */
export type GuideStep = { name: string; text: string; code?: string; lang?: string; image?: { src: string; alt: string } }
export type Guide = {
  slug: string
  /** The question, as people type it. The page H1. */
  title: string
  /** <title> and og:title. Keyword-first, under ~60 characters. */
  seoTitle: string
  seoDescription?: string
  description: string
  /** The direct answer. First paragraph on the page; quoted by assistants. */
  answer: string
  /** Independent cases instead of sequential instructions. */
  collection?: boolean
  /** Standalone article with its own headings, without step numbers or installation boilerplate. */
  article?: { faq: string; related: string }
  steps: GuideStep[]
  faq: [string, string][]
  related: [string, string][]
  keywords: string[]
  /** ISO date for this guide. Defaults to GUIDES_UPDATED. */
  updated?: string
  /** Sentence after the date in the footer. */
  checked?: string
}

import { MICROSOFT_FILES_TUTORIALS } from './guides-tutorials-microsoft-files'

export const GUIDES_UPDATED = '2026-09-26'

import { SOCIAL_TUTORIALS } from './guides-tutorials-social'

const COMPARED = '2026-12-18'
const COMPARED_NOTE =
  'ConnectOnion claims checked against the 1.9.8 docs on this site. The other framework is described from its public documentation, linked on this page. This page does not compare accuracy, latency, or cost.'

/** Framework comparisons. ConnectOnion facts come from this site; the other side is its public docs. */
const COMPARISONS: Guide[] = [
  {
    slug: 'connectonion-vs-langchain',
    title: 'ConnectOnion vs LangChain',
    seoTitle: 'ConnectOnion vs LangChain | ConnectOnion',
    description:
      'ConnectOnion is the co CLI harness an agent runs. LangChain is a Python framework for building the agent, with LangGraph when the workflow is a stateful graph. When to choose each.',
    answer:
      'ConnectOnion and LangChain are different layers. ConnectOnion stable 1.9.8 (Apache-2.0, Python 3.11+) gives you the `co` command: Claude Code, Codex, Cursor, or a Python agent you write runs ordinary shell commands for Gmail, Outlook, a logged-in browser, chat apps, and files, and reads `--help` only for the command it is about to run. LangChain\'s docs describe a framework for building that agent in code: `create_agent` composes a model, tools, a prompt, and middleware, and LangGraph is the lower-level runtime when you want an explicit graph of state, durable execution, and human-in-the-loop. Use ConnectOnion when an agent you already have needs those services from the shell. Use LangChain when the program you are writing is the agent and you want that framework\'s model integrations or a LangGraph workflow. A LangChain tool can still run `co`.',
    steps: [
      {
        name: 'Start with the job, not the logo',
        text: 'If the job is "let Claude Code read my Gmail" or "give this agent a browser that stays logged in", the interface in these docs is a shell command: `pip install connectonion`, `co init`, then `co gmail` or `co browser`. If the job is "this Python service is the agent, and I want to own its loop", LangChain\'s [overview](https://docs.langchain.com/oss/python/langchain/overview) starts from `create_agent`.',
      },
      {
        name: 'How a tool is declared',
        text: 'In ConnectOnion\'s Python SDK a tool is a normal function. Type hints are the arguments and the docstring is the description; you pass the function in `tools` and do not wrap it. LangChain\'s [tools](https://docs.langchain.com/oss/python/langchain/tools) docs use the `@tool` decorator: the docstring becomes the description and type hints are required so the model gets a schema.',
        lang: 'python',
        code: 'from connectonion import Agent\n\ndef search(query: str) -> str:\n    """Search for a query."""\n    return query\n\nagent = Agent("helper", tools=[search])',
      },
      {
        name: 'Where the capability lives',
        text: 'A `co` command is a program on the PATH. Nothing about Gmail is in the prompt until the agent runs `co gmail --help` or `co gmail inbox`. LangChain tools run inside the Python process you deploy. LangGraph, documented as a [stateful graph runtime](https://docs.langchain.com/oss/python/langgraph/overview), adds checkpoints, streaming, and pauses for a person. ConnectOnion does not ship that graph runtime.',
      },
      {
        name: 'ConnectOnion\'s own agent loop',
        text: 'You can skip the shell and build the agent in Python. `Agent` takes a name, tools, a system prompt, and a model (the documented default is `co/gemini-3.7-flash`, or your own OpenAI, Anthropic, or Gemini key). `llm_do` is the one-shot call, including a Pydantic model as `output`. Plugins are lists of event handlers. `host()` publishes the agent, and trust (`open`, `careful`, `strict`) is configured on the host, not on the agent. See [Agent](/agent), [Tools](/tools), [llm_do](/llm_do), [Plugins](/plugin), and [Trust](/features/trust).',
      },
      {
        name: 'Use both when you need both',
        text: 'These are not exclusive. An agent written with LangChain can call `co gmail inbox` from a shell tool. ConnectOnion also has `co mcp` for MCP servers you already configured, and `co skills link` drops ConnectOnion skills into Claude Code and Codex. The flagship comparison is [ConnectOnion vs MCP](/guides/cli-vs-mcp). This page is only about which library layer you are choosing.',
      },
    ],
    faq: [
      [
        'Does this page rank one framework faster or cheaper?',
        'No. It compares architecture and the day-to-day workflow. Accuracy, latency, and token cost depend on the model, the task, and the host, and this site does not publish a head-to-head measurement against LangChain.',
      ],
      [
        'Is LangChain a CLI I install for Claude Code?',
        'LangChain\'s own [product map](https://docs.langchain.com/oss/python/concepts/products) calls LangChain a framework (models, tools, agent loop) and LangGraph a runtime (durable execution, streaming, human-in-the-loop). ConnectOnion\'s `co` command is the harness those coding agents run.',
      ],
      [
        'Which Python version does ConnectOnion stable use?',
        '1.9.8 requires Python 3.11 or newer. `pip install connectonion` installs that stable release. Previews need `--pre` or an exact pin.',
      ],
      [
        'Can I keep LangGraph and still use ConnectOnion?',
        'Yes. LangGraph can own the graph and the checkpoints. Where a node needs Gmail, a browser, or the agent\'s mailbox, it can run the `co` command. You do not have to rebuild those integrations as LangChain tools.',
      ],
    ],
    related: [
      ['ConnectOnion vs MCP', '/guides/cli-vs-mcp'],
      ['What is an agent CLI harness?', '/guides/what-is-an-agent-cli-harness'],
      ['Agent class', '/agent'],
      ['ConnectOnion vs CrewAI', '/guides/connectonion-vs-crewai'],
    ],
    keywords: ['ConnectOnion vs LangChain', 'LangChain alternative', 'LangGraph vs CLI', 'agent CLI harness', 'co command'],
    updated: COMPARED,
    checked: COMPARED_NOTE,
  },
  {
    slug: 'connectonion-vs-crewai',
    title: 'ConnectOnion vs CrewAI',
    seoTitle: 'ConnectOnion vs CrewAI | ConnectOnion',
    description:
      'CrewAI models work as a crew of role-based agents and tasks. ConnectOnion is the co CLI harness, plus a Python Agent whose tools are plain functions. When to choose each.',
    answer:
      'CrewAI and ConnectOnion start from different shapes. CrewAI\'s docs define an agent by a role, a goal, and a backstory, then group agents into a crew of tasks that run sequentially or hierarchically. ConnectOnion stable 1.9.8 is the `co` CLI: one command reaches Gmail, Outlook, a logged-in browser, chat apps, or files, and any agent with a shell can run it. Its Python SDK is one `Agent` with plain functions as tools, not a crew file of roles. Use CrewAI when the program you want is that crew. Use ConnectOnion when an agent you already run needs those services, or when you want a small Python agent without the role-and-task model.',
    steps: [
      {
        name: 'What CrewAI asks you to write',
        text: 'CrewAI\'s [agents](https://docs.crewai.com/en/concepts/agents) docs describe an autonomous unit with a role, a goal, and a backstory. A [crew](https://docs.crewai.com/en/concepts/crews) holds the agents and the tasks, and a process is sequential or hierarchical. New projects from `crewai create crew` are configured as crew and agent files. That is an application structure: the crew is the program.',
      },
      {
        name: 'What ConnectOnion asks you to run',
        text: 'Install the package (Python 3.11+), run `co init`, and use a command. `co commands` lists them. `co skills link` teaches Claude Code and Codex which command to run. You can also ignore the shell and write the agent yourself.',
        code: 'pip install connectonion\nco init\nco gmail inbox',
      },
      {
        name: 'A ConnectOnion agent is not a crew',
        text: 'The Python [Agent](/agent) takes a name and a list of functions. There is no role, goal, or backstory field in that constructor. A plugin is a list of event handlers you pass as `plugins`. That is the extension point documented in [Plugins](/plugin), not a crew process.',
        lang: 'python',
        code: 'from connectonion import Agent\n\ndef search(query: str) -> str:\n    """Search for a query."""\n    return query\n\nagent = Agent("helper", tools=[search])',
      },
      {
        name: 'When ConnectOnion does use more than one agent',
        text: 'These docs describe four mechanisms, and none of them is a CrewAI crew. The [subagents](/useful-plugins/subagents) plugin lets a parent call `task(prompt, agent_type)` and get a result back from an agent with its own tools, model, and system prompt. [connect()](/connect) makes a proxy to a remote agent. [host()](/host) with [trust](/features/trust) (`open`, `careful`, or `strict`) decides who may call the agent you published. `co call` runs one command on a remote agent.',
      },
      {
        name: 'Choose by the thing you want to maintain',
        text: 'Choose CrewAI when you want roles, tasks, and a process, and you are happy maintaining that crew as the product. Choose ConnectOnion when the thing you want to maintain is a set of shell commands (and, optionally, one Python file of functions) that Claude Code, Codex, Cursor, or your own script can run. A CrewAI tool can call `co` if the crew needs Gmail or the browser.',
      },
    ],
    faq: [
      [
        'Is a ConnectOnion sub-agent the same as a CrewAI agent?',
        'No. A sub-agent here is a delegated call with its own tools and prompt, started by the parent through the subagents plugin. CrewAI\'s agent is a role inside a crew, with a goal and a backstory, and tasks carry the work between agents. The docs for each describe different objects.',
      ],
      [
        'Does ConnectOnion assign tasks sequentially or hierarchically?',
        'Not as a crew process. Those words are CrewAI\'s. ConnectOnion\'s agent loop is the model calling tools until it stops or hits `max_iterations` (the Agent page documents the default of 100). Ordering work across several remote agents is something you write, using `connect()` or `co call`.',
      ],
      [
        'Which one should a coding agent use to reach Gmail?',
        'The commands on this site: `co auth google`, then `co gmail`. `co skills link` puts that knowledge in Claude Code and Codex. You do not need a crew to do that.',
      ],
      [
        'Are there benchmark numbers on this page?',
        'No. There is no published comparison here of quality, speed, or cost against CrewAI.',
      ],
    ],
    related: [
      ['ConnectOnion vs MCP', '/guides/cli-vs-mcp'],
      ['ConnectOnion vs LangChain', '/guides/connectonion-vs-langchain'],
      ['subagents plugin', '/useful-plugins/subagents'],
      ['ConnectOnion vs PydanticAI', '/guides/connectonion-vs-pydantic-ai'],
    ],
    keywords: ['ConnectOnion vs CrewAI', 'CrewAI alternative', 'role based agents', 'multi-agent CLI', 'co command'],
    updated: COMPARED,
    checked: COMPARED_NOTE,
  },
  {
    slug: 'connectonion-vs-pydantic-ai',
    title: 'ConnectOnion vs PydanticAI',
    seoTitle: 'ConnectOnion vs PydanticAI | ConnectOnion',
    description:
      'PydanticAI is a typed Python agent loop with structured output and dependency injection. ConnectOnion is the co CLI harness, and its SDK turns plain functions into tools. When to choose each.',
    answer:
      'PydanticAI and ConnectOnion both let a Python function be a tool, and they are still different products. PydanticAI\'s docs describe a typed agent loop: instructions, function tools, a structured output type, and dependency injection, with the model chosen as a string. ConnectOnion stable 1.9.8 is first the `co` CLI harness for Gmail, a logged-in browser, chat apps, and files, and second a Python SDK where `Agent(..., tools=[fn])` takes plain functions and `llm_do(..., output=Model)` returns a Pydantic model. Use PydanticAI when the program you are writing is that typed agent and the result type is the center of the design. Use ConnectOnion when an existing agent should run `co`, or when you want that SDK plus the service commands.',
    steps: [
      {
        name: 'What PydanticAI centers',
        text: 'The [PydanticAI overview](https://pydantic.dev/docs/ai/overview/) calls it a typed Python agent loop: structured outputs, typed tools, and dependency injection, with the model swappable by name. An [agent](https://pydantic.dev/docs/ai/core-concepts/agent/) holds instructions, tools, an output type, a dependency type, and a model. Tools can be plain functions passed to `Agent`, or registered with `@agent.tool` and `@agent.tool_plain`.',
      },
      {
        name: 'What ConnectOnion centers',
        text: 'The quick start on this site is three shell commands: install, `co init`, then a service command. The CLI is how Claude Code, Codex, and Cursor reach Gmail (`co gmail`), a real Chrome profile (`co browser`), and chat apps. The Python SDK is there when you are the one building the agent.',
        code: 'pip install connectonion\nco init\nco browser go_to https://example.com',
      },
      {
        name: 'Tools on the ConnectOnion side',
        text: 'A tool is a function with type hints and a docstring. [Tools](/tools) documents that the signature becomes the schema and the docstring becomes the description the model sees. You pass the function itself. There is no decorator in that basic path.',
        lang: 'python',
        code: 'from connectonion import Agent\n\ndef search(query: str) -> str:\n    """Search for a query."""\n    return query\n\nagent = Agent("helper", tools=[search])',
      },
      {
        name: 'Structured output',
        text: 'ConnectOnion\'s [llm_do](/llm_do) accepts a Pydantic model as `output` and returns an instance. That is a one-shot call, not the agent loop. PydanticAI\'s agent is generic over the dependency type and the output type, which is the stronger typing story if the whole loop must return one model. ConnectOnion does not document that generic agent type.',
      },
      {
        name: 'When to pick which',
        text: 'Pick PydanticAI when you are building a Python service whose contract is a typed result, injected dependencies, and tools validated before your function runs. Pick ConnectOnion when the work is outside the process: a mailbox, Gmail, Outlook, WhatsApp, or a browser that stays logged in between commands. The two can sit side by side. A PydanticAI tool can run `co`.',
      },
    ],
    faq: [
      [
        'Does ConnectOnion replace Pydantic?',
        'No. `llm_do` uses Pydantic models for one-shot structured output. PydanticAI is a separate agent framework from the Pydantic project. Installing ConnectOnion does not install that framework, and this page does not claim API compatibility with it.',
      ],
      [
        'Do both turn functions into tools without a wrapper class?',
        'ConnectOnion\'s documented path is `tools=[function]`. PydanticAI\'s docs also allow plain functions via the `tools` argument, and they additionally document `@agent.tool` when the function needs the run context. The difference to design around is the rest of the product: CLI harness versus a typed agent loop.',
      ],
      [
        'Which has dependency injection?',
        'PydanticAI documents a dependency type on the agent, available to tools and instructions. ConnectOnion\'s Agent page does not document that pattern. Pass what the function needs as ordinary Python arguments, or close over them.',
      ],
      [
        'Is there a scoreboard?',
        'No. This page does not report accuracy, latency, or cost against PydanticAI.',
      ],
    ],
    related: [
      ['ConnectOnion vs MCP', '/guides/cli-vs-mcp'],
      ['llm_do', '/llm_do'],
      ['Tools', '/tools'],
      ['ConnectOnion vs OpenAI Agents SDK', '/guides/connectonion-vs-openai-agents-sdk'],
    ],
    keywords: ['ConnectOnion vs PydanticAI', 'PydanticAI alternative', 'typed agent', 'structured output', 'co command'],
    updated: COMPARED,
    checked: COMPARED_NOTE,
  },
  {
    slug: 'connectonion-vs-openai-agents-sdk',
    title: 'ConnectOnion vs the OpenAI Agents SDK',
    seoTitle: 'ConnectOnion vs OpenAI Agents SDK | ConnectOnion',
    description:
      'The OpenAI Agents SDK is a Python runtime with handoffs, guardrails, and tracing. ConnectOnion is the co CLI harness and a Python Agent with plain-function tools. When to choose each.',
    answer:
      'The OpenAI Agents SDK and ConnectOnion are both ways to write a Python agent, and they do not occupy the same seat. The Agents SDK docs center on `Agent`, handoffs to other agents, input and output guardrails, and tracing of generations, tool calls, handoffs, and guardrails. ConnectOnion stable 1.9.8 centers on the `co` command an existing agent runs for Gmail, a logged-in browser, chat, and files, plus a Python `Agent` whose tools are plain functions and whose default model is `co/gemini-3.7-flash` (or your own key). Use the Agents SDK when you want those handoffs, guardrails, and traces as the runtime of an app you ship. Use ConnectOnion when the missing piece is the shell access to those services.',
    steps: [
      {
        name: 'What the OpenAI Agents SDK documents',
        text: 'The SDK\'s [handoffs](https://openai.github.io/openai-agents-python/handoffs/) are tools the model uses to transfer to another agent. [Guardrails](https://openai.github.io/openai-agents-python/guardrails/) check input and final output and can stop a run. [Tracing](https://openai.github.io/openai-agents-python/tracing/) is on by default and records generations, tool calls, handoffs, and guardrails for the OpenAI traces dashboard. You run the agent with `Runner.run`.',
      },
      {
        name: 'What you do first with ConnectOnion',
        text: 'Python 3.11+, then the CLI. `co init` creates the address, the mailbox, and managed-model credit. From there a coding agent runs `co` itself. `co skills link` is the step that points Claude Code and Codex at those commands.',
        code: 'pip install connectonion\nco init\nco skills link',
      },
      {
        name: 'The Python agent, when you write it',
        text: 'ConnectOnion\'s [Agent](/agent) is `Agent(name, tools=[...])`. Debugging on this site is `@xray`, `auto_debug()`, logs under `.co/logs/`, and `trace()`. Those are not the OpenAI Agents SDK traces. Models are documented on [Models](/models): managed `co/` models, or your own OpenAI, Anthropic, or Gemini key.',
      },
      {
        name: 'Handoffs are not connect()',
        text: 'An Agents SDK handoff transfers the run to another agent inside that SDK. ConnectOnion\'s [connect()](/connect) is a proxy to a remote ConnectOnion agent, and `co call` runs one command on a remote agent. [Trust](/features/trust) on `host()` decides whether a caller is a stranger, must be verified, or must be on a whitelist. Do not treat those as the same primitive.',
      },
      {
        name: 'They compose',
        text: 'A function tool in the Agents SDK can shell out to `co gmail` or `co browser`. You then keep handoffs and guardrails in the SDK, and keep the mailbox, Gmail, and the logged-in browser as ConnectOnion commands. You do not have to reimplement either side to do that.',
      },
    ],
    faq: [
      [
        'Does ConnectOnion replace the OpenAI Agents SDK?',
        'No. It does not implement that SDK\'s `Runner`, handoff objects, or guardrail tripwires. If those are the control flow of your app, use the SDK. If the app also needs the services in the [quick start](/quickstart), call `co` from a tool.',
      ],
      [
        'Does ConnectOnion only talk to OpenAI models?',
        'No. The Agent page and the Models page document `co/gemini-3.7-flash` as the default, and your own OpenAI, Anthropic, and Gemini keys. This page does not claim the Agents SDK is limited to one provider; that SDK\'s model support is whatever its current docs say.',
      ],
      [
        'Where do I look when a ConnectOnion tool misbehaves?',
        'The [xray](/xray) decorator, [auto_debug](/auto-debug), and the log files under `.co/logs/`. That is the debugging path in these docs. It is separate from the OpenAI traces dashboard the Agents SDK writes to.',
      ],
      [
        'Why is there no benchmark table?',
        'This site has not measured the two against each other. The comparison is the shape of the workflow: shell harness and a small Python agent, versus handoffs, guardrails, and SDK tracing.',
      ],
    ],
    related: [
      ['ConnectOnion vs MCP', '/guides/cli-vs-mcp'],
      ['Quick Start', '/quickstart'],
      ['Models', '/models'],
      ['connect()', '/connect'],
    ],
    keywords: ['ConnectOnion vs OpenAI Agents SDK', 'OpenAI Agents SDK alternative', 'agent handoffs', 'co command', 'agent CLI harness'],
    updated: COMPARED,
    checked: COMPARED_NOTE,
  },
]

export const GUIDES: Guide[] = [
  {
    slug: 'what-is-an-agent-cli-harness',
    title: 'What is an agent CLI harness?',
    seoTitle: 'CLI Harness for AI Agents: What It Is | ConnectOnion',
    seoDescription:
      'A CLI harness gives an AI agent command-line tools for email, chat apps, a browser, files and servers. How it works, CLI harness vs MCP, and what ConnectOnion includes.',
    description:
      'An agent CLI harness is a set of command-line tools an AI agent runs to reach email, chat apps, a browser, files and servers. How it works, and what ConnectOnion includes.',
    answer:
      'An agent CLI harness is a set of command-line tools that an AI agent runs to reach real services: email, chat apps, a browser, files and servers. Each capability is an ordinary shell command, so any agent that can run a shell can use it, including Claude Code, Codex and agents you build yourself. A person can run the same command to see exactly what the agent sees. ConnectOnion is an open-source agent CLI harness, and its commands all start with `co`.',
    steps: [
      {
        name: 'Install the harness',
        text: 'ConnectOnion stable 1.9.8 is a Python package (3.11 or newer) that installs the `co` command.',
        code: 'pip install connectonion',
      },
      {
        name: 'Give the agent an identity',
        text: '`co init` creates a keypair and a 0x address, signs in to OpenOnion with $5 of model credit, and gives the agent a mailbox.',
        code: 'co init',
      },
      {
        name: 'Connect the services it needs',
        text: 'Each service is one command: `co auth google` for Gmail, Calendar and Drive, `co auth microsoft` for Outlook, `co whatsapp listen` for WhatsApp, `co browser` for a real browser.',
        code: 'co auth google\nco gmail inbox\nco browser go_to https://example.com',
      },
      {
        name: 'Hand it to your coding agent',
        text: '`co skills link` links ConnectOnion\'s bundled skills into Claude Code and Codex, so they know which `co` command to run.',
        code: 'co skills link',
      },
      {
        name: 'See everything it can do',
        text: '`co commands` prints every command and subcommand with a one-line summary. There are 42 top-level commands.',
        code: 'co commands',
      },
      {
        name: 'What is harness engineering?',
        text: 'Harness engineering is the work of designing the environment an agent uses to act and check its results. The agent decides what to do next. The harness gives it tools, sets limits and returns feedback. [OpenAI describes this approach](https://openai.com/index/harness-engineering/) for coding agents.\n\nFor an inbox summary, give the agent a read-only command such as `co gmail inbox --unread`, keep sending outside its permissions and test that it can tell an empty inbox from a failed login.',
      },
    ],
    faq: [
      [
        'Harness vs MCP',
        '[MCP](https://modelcontextprotocol.io/specification/latest/server/tools) lets a client discover and call tools on a server. A CLI harness replaces that connection with an executable command for each operation. With Gmail connected and shell access, the agent can run `co gmail inbox --unread` directly. You can rerun it in a terminal or put it in a script. See [CLI vs MCP](/guides/cli-vs-mcp).',
      ],
      [
        'Harness vs skills',
        '[Agent skills](https://agentskills.io/home) package instructions and optional scripts for a task. A CLI harness can replace a skill whose only job is to explain how to call a tool. The help text serves as the prompt. Run `co gmail inbox --help` to see the options, then run the command to fetch the mail. A skill can still describe team decisions, such as which messages deserve a place in the morning summary.',
      ],
      [
        'Why commands instead of an SDK?',
        'A command works with any agent that has a shell, not only agents written in one language. Its output is text you can read, pipe and log, and you can run it yourself to check what the agent did. ConnectOnion also ships a Python SDK for building your own agent, and the SDK exposes the same capabilities as tools.',
      ],
      [
        'Which agents can use an agent CLI harness?',
        'Any agent that can run shell commands: Claude Code, Codex, Cursor and similar coding agents, ConnectOnion\'s own `co ai`, or a script. `co skills link` adds ConnectOnion\'s skills to Claude Code and Codex.',
      ],
      [
        'What does the ConnectOnion harness connect to?',
        'Gmail, Google Calendar, Meet, Drive and YouTube; Outlook mail, contacts, calendar and Teams meetings; WhatsApp, Telegram, Discord, Feishu, Lark and SMS; a real logged-in browser; a Synology NAS; remote agents; and servers you own. It also gives the agent its own address, mailbox and memory.',
      ],
      ['Is ConnectOnion open source?', 'Yes. It is Apache-2.0 licensed. The source is at github.com/openonion/connectonion and the package is on PyPI as connectonion.'],
    ],
    related: [
      ['ConnectOnion vs MCP', '/guides/cli-vs-mcp'],
      ['All co commands', '/cli'],
      ['Quick Start', '/quickstart'],
      ['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail'],
      ['Connect Claude Code or Codex to Outlook', '/guides/claude-code-outlook'],
    ],
    updated: '2026-12-23',
    checked: 'Commands checked against the ConnectOnion 1.9.8 docs.',
    keywords: ['agent CLI harness', 'AI agent CLI', 'CLI for AI agents', 'CLI is all you need', 'agent tools command line'],
  },
  {
    slug: 'headless-agents',
    title: 'Headless agents for enterprise internal systems',
    seoTitle: 'Headless agents and headless software | ConnectOnion',
    description: 'See how a forward deployed engineer can turn a Sage ERP invoice lookup into a read-only CLI command and give a ConnectOnion agent access to it.',
    answer:
      'Headless software exposes its functions without requiring anyone to operate its graphical interface. Headless agents use those functions to complete tasks without a person clicking through screens. For example, an agent can answer “Has invoice INV-42 been paid?” by running a command that returns the payment status.',
    steps: [
      {
        name: 'Choose how the agent will reach the system',
        text: 'An application can offer the same invoice lookup three ways. With an **API**, your code sends an authenticated request for the invoice. With a [Model Context Protocol (MCP) tool](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), a client discovers the tool on a server and calls it with the invoice ID. With a **command-line interface (CLI)**, the agent runs a program and reads its output. The command can call the same API underneath.\n\n[Salesforce describes Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) as making every major Salesforce capability available as “an API, Model Context Protocol (MCP) tool, or CLI command.” You can apply that idea to one operation in an internal system even if the rest still requires a desktop app.',
      },
      {
        name: 'Design the command around one question',
        text: 'For an agent with shell access, the CLI is our gold standard. An **atomic** command does one job. Looking up payment status cannot also send a reminder. It can be **ultra token-efficient** because the agent only needs the relevant help and a short result. **`--help` is the prompt** when it tells the agent what to pass and shows a working example. **The CLI itself is executable code** that a person can rerun and a script can test.\n\nA skill can explain when to check an invoice and who should review an exception. The command performs the lookup. If the customer already exposes the lookup through MCP, keep that integration. See [CLI vs MCP](/guides/cli-vs-mcp).',
      },
      {
        name: 'Wrap a Sage ERP invoice lookup',
        text: 'Start with the [Sage ERP CLI rewrite brief](https://github.com/wu-changxing/connectonion-docs-site/issues/388). A forward deployed engineer (FDE) sits with the customer’s finance team and asks which field they check before chasing a payment. For this example, use the distinction between unpaid, part paid and paid in [Sage’s invoice status documentation](https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/artefact-statuses).\n\nSave this standalone example as `invoice_status.py`. It uses sample data and makes no network calls. The script belongs to the customer. ConnectOnion does not ship a Sage command.',
        lang: 'python',
        code: `import argparse

parser = argparse.ArgumentParser(
    description="Read the payment status of one invoice.",
    epilog="Example: python invoice_status.py INV-42",
)
parser.add_argument("invoice_id", help="Invoice ID, such as INV-42")
args = parser.parse_args()

def lookup(invoice_id):
    return {"INV-42": "part paid"}.get(invoice_id)

status = lookup(args.invoice_id)
if status is None:
    parser.error("Invoice unavailable")
print(status)`,
      },
      {
        name: 'Test the command as the deployment user',
        text: 'Run these from the directory containing the script. The first prints usage, the second prints `part paid`, and the last exits with an error. An unavailable invoice must never be treated as unpaid.',
        code: 'python invoice_status.py --help\npython invoice_status.py INV-42\npython invoice_status.py INV-99',
      },
      {
        name: 'Give a ConnectOnion agent the lookup',
        text: 'After [setting up ConnectOnion](/quickstart), save this as `finance.py` beside the command and run `python finance.py`. The [Agent](/agent) receives a single Python [tool](/tools). It passes the ID as a separate argument and returns only the status or an explicit failure. The agent can check the invoice without access to a general shell.',
        lang: 'python',
        code: `import subprocess
import sys
from pathlib import Path
from connectonion import Agent

command = Path(__file__).with_name("invoice_status.py")

def invoice_status(invoice_id: str) -> str:
    """Check one invoice before deciding whether to follow up."""
    result = subprocess.run(
        [sys.executable, str(command), "--", invoice_id],
        capture_output=True, text=True,
    )
    if result.returncode:
        return "Status unknown. Ask finance to check."
    return result.stdout.strip()

agent = Agent("finance", tools=[invoice_status])
print(agent.input("Check INV-42. Has it been paid in full?"))`,
      },
      {
        name: 'Connect the customer’s data and verify access',
        text: 'For the live deployment, replace `lookup` with a read from a customer-approved service or an authorized ERP export. If only the graphical interface exists, arrange an export with the system owner first. For an export, include its as-of date so finance can tell whether a recent payment might be missing.\n\nHave the FDE and finance team compare results against known invoices, including a partial payment and a record outside the deployment account’s permissions. Keep the account read-only and test with no one present to approve prompts. Treat sending a reminder as a separate action requiring approval. See [Headless does not mean unconfigured](/blog/headless-does-not-mean-unconfigured).',
      },
    ],
    faq: [
      ['What are headless agents?', 'They are agents that carry out work through software interfaces without someone operating a graphical app. A scheduled agent could check disputed invoices and flag missing records for finance.'],
      ['What does headless mean in software?', 'A function works without its usual screen. People can keep using the invoice screen while scripts and agents call the same lookup directly.'],
      ['Headless agents and Salesforce', '[Salesforce Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) exposes capabilities through APIs, MCP tools and CLI commands. An agent can use whichever interface its environment supports and its identity is authorized to call.'],
      ['Do headless agents need MCP?', 'No. An agent can use an API or run a CLI directly. MCP is useful when a server already offers the operation and the agent has a compatible client.'],
      ['Headless agents vs CLI', 'The agent decides what to check and interprets the answer. The CLI performs the operation. A finance analyst can run the same command independently to verify the result.'],
    ],
    related: [
      ['ConnectOnion case studies', '/guides/case-studies'],
      ['CLI vs MCP', '/guides/cli-vs-mcp'],
      ['What is an agent CLI harness?', '/guides/what-is-an-agent-cli-harness'],
      ['Choosing a framework for FDE deployments', '/guides/fde-agent-framework'],
      ['Headless does not mean unconfigured', '/blog/headless-does-not-mean-unconfigured'],
    ],
    keywords: ['headless agents', 'headless software', 'enterprise AI agents', 'FDE deployments', 'Sage ERP CLI', 'Salesforce Headless 360'],
    updated: '2026-12-23',
    checked: 'Agent example based on the ConnectOnion 1.9.8 docs. Invoice data is illustrative.',
  },
  {
    slug: 'claude-code-gmail',
    title: 'How to connect Claude Code or Codex to Gmail',
    seoTitle: 'Connect Claude Code or Codex to Gmail via CLI | ConnectOnion',
    description: 'Install ConnectOnion, sign in, authorize Google and link the Gmail skill. Read one message yourself first, then let Claude Code or Codex use your inbox.',
    answer:
      'On a fresh install it takes four commands: `pip install connectonion`, `co init` to sign in to OpenOnion, `co auth google` to connect your Google account, and `co skills link` to link ConnectOnion\'s bundled skills, including co-google, into Claude Code and Codex. Then read one message yourself with `co gmail inbox` and `co gmail read`, so you know the connection works before an agent uses it. You don\'t create a Google Cloud project, and the credentials are saved only on your computer.',
    steps: [
      {
        name: 'Install ConnectOnion and sign in',
        text: '`co init` creates your identity and signs in to OpenOnion, which the Google connection needs. Skip it if you have run it on this computer before.',
        code: 'pip install connectonion\nco init',
      },
      {
        name: 'Connect your Google account',
        text: 'Consent runs through OpenOnion\'s Google app. The credentials come back encrypted to a one-time key your CLI generated. By default it asks for Gmail, Calendar, Drive and YouTube; pass `--scopes` to ask for less. The [co auth reference](/cli/auth) lists the scopes and how to reconnect.',
        code: 'co auth google\n# Opening Google consent. Credentials will be saved only on this computer.\n# Google connected. Actual granted scopes saved locally. Next: co status',
      },
      {
        name: 'Link the skills into Claude Code and Codex',
        text: 'This links the bundled skills into both agents. co-google routes Google account work to the Gmail, Drive, Calendar and YouTube commands.',
        code: 'co skills link',
      },
      {
        name: 'List your inbox and copy the Listing line',
        text: '`co gmail inbox` prints a `Listing:` line above the rows. A row number only works together with that listing ID. The output below is an example; your rows and ID will differ.',
        code: 'co gmail inbox --unread\n# Listing: 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 (expires in 15 minutes; use --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 with a row number)\n#  #  From                 Subject              Received\n#  1  Alice <alice@…>      ● Notes from today   Dec 21 09:14',
      },
      {
        name: 'Read that message',
        text: 'Pass the row number and the listing ID from the line you just copied. Reading does not change the mailbox: the message stays unread unless you add `--mark-read`. When this prints the message, Gmail is connected.',
        code: 'co gmail read 1 --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3',
      },
      {
        name: 'If the listing has expired',
        text: 'A listing lasts 15 minutes. After that, `read` says the listing is unavailable or expired. Run `co gmail inbox` again and pick the row from the new listing, or use the message\'s full ID, which needs no listing. Don\'t reuse a row number from an old listing.',
        code: 'co gmail inbox --unread\nco gmail read <message-id>',
      },
      {
        name: 'Ask your agent',
        text: 'In Claude Code or Codex, ask something like "summarise my unread Gmail from today". The agent runs `co gmail` through its normal shell tool, so its usual command-approval settings apply.',
      },
      {
        name: 'Optional: send mail',
        text: 'Sending is separate from the first read. Create a draft, look at it, and send it only after its review; the [co gmail reference](/cli/gmail) covers draft, review and send in full.',
        code: 'co gmail draft create alice@example.com "Hello" "Thanks for today."\nco gmail draft preview <draft-id>\nco gmail draft review <draft-id> --json\nco gmail draft send <draft-id> --confirm <review-token> --json',
      },
    ],
    faq: [
      ['Does this work with Outlook too?', 'Yes. Run `co auth microsoft`, then follow [the Outlook guide](/guides/claude-code-outlook).'],
      ['Where are the Gmail credentials stored?', 'In your global `~/.co/keys.env` by default, on your computer. To keep a project separate, put `--env-file /absolute/path/.env` before the command.'],
      ['Can I limit what the agent can access?', 'Yes. `co auth google --scopes` takes a comma-separated list of limited scopes instead of the default Gmail, Calendar, Drive and YouTube.'],
      ['Does it also work with Google Calendar and Drive?', 'Yes. The same login covers `co gcalendar` (events and Meet links) and `co gdrive` (list, search, download, upload).'],
      ['Do I need a Google Cloud project or OAuth client?', 'No. The consent runs through OpenOnion\'s Google app, so there is no cloud project, consent screen or verification review on your side.'],
      ['How is this different from Gmail\'s MCP server or connector?', 'An MCP server or connector is set up in each client. `co gmail` is one command that any agent with a shell can run. See [CLI vs MCP](/guides/cli-vs-mcp).'],
    ],
    related: [
      ['Daily email summary with Claude Code or Codex', '/guides/daily-email-summary-claude-code'],
      ['Gmail CLI', '/cli/gmail'],
      ['Connect an AI agent to Gmail and Outlook', '/guides/ai-agent-gmail'],
    ],
    keywords: ['Claude Code Gmail', 'Codex Gmail', 'connect Claude Code to Gmail', 'connect Codex to Gmail', 'give Claude Code access to Gmail'],
  },
  {
    slug: 'ai-agent-gmail',
    title: 'How to connect an AI agent to Gmail and Outlook',
    seoTitle: 'Connect an AI agent to Gmail and Outlook | ConnectOnion',
    description:
      'Connect an AI agent to Gmail with co auth google or Outlook with co auth microsoft. No OAuth app to register; the agent reads, searches, sends and replies with co gmail and co outlook.',
    answer:
      'Run `co auth google` for Gmail or `co auth microsoft` for Outlook. The consent runs through OpenOnion\'s OAuth app, so you don\'t register an app of your own, and the credentials are saved only on your computer. After that, any agent that can run a shell uses `co gmail` or `co outlook` to list, read, search, send and reply. Both also cover the calendar.',
    steps: [
      { name: 'Install and sign in', text: 'Install the package and create the agent\'s identity.', code: 'pip install connectonion\nco init' },
      { name: 'Connect the account', text: 'Pick the provider. Each opens the provider\'s consent page once.', code: 'co auth google       # Gmail, Calendar, Drive, YouTube\nco auth microsoft    # Outlook mail, contacts, calendar' },
      {
        name: 'Read and search mail',
        text: 'Listings are numbered. To use a row number, pass the listing ID printed beside it.',
        code: 'co gmail inbox --unread\nco gmail search "from:billing@example.com newer_than:7d"\nco gmail read 2 --listing <listing-id>\nco outlook inbox\nco outlook search "invoice"',
      },
      {
        name: 'Send and reply',
        text: 'Outlook can schedule a send with `--at` and cancel it before it goes out.',
        code: 'co gmail send alice@example.com "Weekly report" "Attached." --attach report.pdf\nco gmail reply <message-id> "Thanks, on it."\nco outlook send bob@example.com "Tomorrow" "See you at 10." --at +2h',
      },
      { name: 'Use the calendar', text: 'The same logins cover Google Calendar (with Meet links) and the Outlook calendar (with Teams meetings).', code: 'co gcalendar today\nco gcalendar free 2026-09-28 --minutes 30\nco outlook calendar today' },
    ],
    faq: [
      ['Do I need to register an OAuth app?', 'No. `co auth google` and `co auth microsoft` use OpenOnion\'s OAuth apps. The credentials come back encrypted to a one-time key your CLI generated and are saved only on your computer.'],
      ['Can the agent draft without sending?', 'Yes. `co gmail draft create` makes an unsent draft, and `co gmail draft send` requires a review token or an interactive confirmation.'],
      ['How does an agent written in Python use it?', 'It can call the same `co` commands through a shell tool, or use ConnectOnion\'s Gmail and Outlook tools from the Python SDK.'],
      ['Can I use more than one Google account?', 'Yes. Credentials are saved to the selected env file. Put `--env-file /absolute/path/.env` before a command to use a project\'s own file.'],
    ],
    related: [
      ['Gmail CLI', '/cli/gmail'],
      ['Outlook CLI', '/cli/outlook'],
      ['Google Calendar CLI', '/cli/gcalendar'],
      ['Connect Claude Code or Codex to Gmail', '/guides/claude-code-gmail'],
    ],
    keywords: ['AI agent Gmail', 'AI agent Outlook', 'Gmail API AI agent', 'connect AI agent to email', 'agent email automation'],
  },
  {
    slug: 'ai-agent-email-address',
    title: 'How to give an AI agent its own email address',
    seoTitle: 'Give an AI agent its own email address | ConnectOnion',
    description:
      'co init gives an AI agent its own mailbox at 0x…@mail.openonion.ai with no DNS records or email provider. Send with co email send, read with co email inbox, claim a readable name.',
    answer:
      'Run `co init`. The agent gets a keypair, a 0x address and a mailbox at `0x…@mail.openonion.ai`. The mailbox is hosted by OpenOnion, so you don\'t need an email provider account or any DNS records. The agent sends with `co email send` and reads with `co email inbox`. To get a readable address, `co email name <name> --buy` claims `name@openonion.ai` from your credits.',
    steps: [
      { name: 'Create the agent\'s identity', text: '`co init` generates the keypair and signs in, which activates the mailbox.', code: 'pip install connectonion\nco init' },
      { name: 'Find its address', text: '`co status` shows the agent address, its email address and the credit balance.', code: 'co status\n# │ Email: 0xcbef…@mail.openonion.ai' },
      { name: 'Send an email', text: 'Recipient, subject, body.', code: 'co email send alice@example.com "Hello" "Sent by my agent."' },
      { name: 'Read what arrives', text: 'Reading does not mark a message read unless you pass `--mark-read`.', code: 'co email inbox --unread\nco email read 42' },
      { name: 'Claim a readable name (optional)', text: 'Check whether a name is free and what it costs, then claim it. The charge comes from your OpenOnion credits.', code: 'co email name support\nco email name support --buy' },
    ],
    faq: [
      ['Do I need to set up DNS or an email provider?', 'No. The mailbox is an OpenOnion-hosted service, so there are no SPF, DKIM or MX records and no SendGrid or Resend account.'],
      ['Can people reply to the agent?', 'Yes. Replies arrive in the agent\'s inbox, where `co email inbox` lists them and `co email read` shows the body.'],
      ['Can another account use the same address?', 'Yes. `co email share` lets another account send and/or read as one of your addresses without moving it, and `co email unshare` revokes that.'],
      ['How is this different from connecting Gmail?', 'This is the agent\'s own address. Connecting Gmail with `co auth google` lets the agent work in your mailbox instead.'],
    ],
    related: [
      ['co email reference', '/cli/email'],
      ['Give an AI agent Gmail and Outlook', '/guides/ai-agent-gmail'],
    ],
    keywords: ['AI agent email address', 'email for AI agent', 'agent mailbox', 'AI agent send email without DNS', 'agent inbox'],
  },
  homeIpEn,
  {
    slug: 'ai-agent-browser',
    title: 'How to give an AI agent a real, logged-in browser',
    seoTitle: 'Give an AI agent a logged-in browser | ConnectOnion',
    description:
      'co browser keeps one real Chrome open between commands. Log in by hand once, 2FA included, and every later command or quoted co browser task runs in that session. No Playwright script.',
    answer:
      'Use `co browser`. It keeps one real browser open between commands, using your system Chrome by default with a persistent profile. You log in to a site by hand once, including 2FA, and every later command runs in that logged-in session: `co browser go_to`, `co browser get_text`, `co browser take_screenshot`, or `co browser "…"` to hand a whole task to an AI agent. You don\'t write a Playwright script.',
    steps: [
      { name: 'Open a page', text: 'The first command starts the browser. It is visible by default; add `--headless` for scripts.', code: 'pip install connectonion\nco browser go_to https://example.com' },
      { name: 'Log in by hand', text: 'Type the password and the 2FA code yourself in the window. The profile persists, so the login stays valid for later commands.' },
      { name: 'Read and act', text: '`co browser help` lists more than forty functions: clicking, typing, extracting, screenshots, uploads, network and cookies.', code: 'co browser get_text\nco browser click "the Export button"\nco browser take_screenshot page.png' },
      { name: 'Hand over a whole task', text: 'A quoted instruction puts ConnectOnion\'s browser agent on the same live browser. It is billed to your OpenOnion account.', code: 'co browser "export every overdue row to arrears.csv"' },
      { name: 'Share it between agents', text: 'Each agent opens its own tab and passes `-t` to every command, so several agents can use one browser without clashing.', code: 'co browser tab open research --who claude --for "pricing research"\nco browser -t research go_to https://example.com\nco browser tab ls' },
    ],
    faq: [
      ['Which browser does it use?', 'Your system Chrome by default, through Patchright, at no cost. A paid engine is optional with `--engine wtf`.'],
      ['Does the login survive between commands?', 'Yes. A daemon owns the browser and its profile is persistent, so cookies and logins carry over to later commands.'],
      ['Can Claude Code or Codex drive it?', 'Yes. `co skills link` links the co-browser skill into both, and they run `co browser` from their shell.'],
      ['Can I export the login?', 'Yes. `co browser save_state <path>` writes a portable Playwright storage_state JSON, and `co browser cookies save` saves the current site\'s cookies.'],
    ],
    related: [
      ['co browser reference', '/cli/browser-command'],
      ['co proxy (use your network)', '/cli/proxy'],
    ],
    keywords: ['AI agent browser', 'browser automation for AI agents', 'logged-in browser AI agent', 'Claude Code browser', 'Playwright alternative for agents'],
  },
  {
    slug: 'ai-agent-whatsapp',
    title: 'How to connect Codex, Claude Code or any AI agent to WhatsApp',
    seoTitle: 'Connect an AI Agent to WhatsApp by QR Code | ConnectOnion',
    seoDescription:
      'Connect an AI agent to WhatsApp: co whatsapp links a number by QR code, saves each message locally, and lets Codex or Claude Code receive, reply and send.',
    description:
      'co whatsapp links a number as a companion device by QR, writes every message to ~/.co/inbox/whatsapp/, and lets an agent receive, reply and send from the command line.',
    answer:
      'Install the WhatsApp extra with `pip install \'connectonion[whatsapp]\'`, then run `co whatsapp listen` and scan the QR code from WhatsApp (Settings → Linked devices → Link a device). Every message is written to `~/.co/inbox/whatsapp/`. The agent takes the next message with `co whatsapp receive` and answers with `co whatsapp reply`. The linked device sees every chat on that number, so use a number meant for the agent.',
    steps: [
      { name: 'Install the WhatsApp extra', text: 'It needs the system library libmagic. If it is missing, the first `co whatsapp listen` stops and names the command for your platform.', code: "pip install 'connectonion[whatsapp]'" },
      { name: 'Link the number', text: 'A QR code appears in the terminal. On the phone: Settings → Linked devices → Link a device. The pairing is stored in `~/.co/inbox/whatsapp/session.db`.', code: 'co whatsapp listen' },
      { name: 'Check the setup', text: '`check` names anything missing: the extra, an unlinked device, or the listener.', code: 'co whatsapp check' },
      { name: 'Receive and reply', text: '`receive` prints the next message as one JSON line and takes it off the queue.', code: 'co whatsapp receive\nco whatsapp reply <message-id> "On it."\nco whatsapp send <chat> "Deploy finished."' },
      { name: 'Let an agent answer every message', text: '`consume` runs a command per message with the message on stdin and replies with its stdout.', code: 'co whatsapp consume -- claude -p\n# or with Codex\nco whatsapp consume -- codex exec -' },
    ],
    faq: [
      ['Does the agent answer in groups?', 'A group message counts as addressed when it @-mentions the linked number, replies to something it said, or contains its number. Set `mention_only` on the channel and the agent answers only those; leave it off and it answers everything in the group.'],
      ['Is this the official WhatsApp Business API?', 'No. It links a companion device, the same mechanism as WhatsApp Web, so it sees every chat that number is in. Use a number meant for the agent.'],
      ['Can it edit or delete what it sent?', 'Yes. `co whatsapp edit` replaces the text of a message this account sent, `co whatsapp delete` deletes one for everyone, and `co whatsapp react` reacts to any message.'],
      ['Can it create groups?', 'Yes. `co whatsapp group create` starts a group with the people you name, and `co whatsapp group add` adds people to a group the account administers.'],
    ],
    related: [
      ['WhatsApp CLI', '/cli/whatsapp'],
      ['Connect an AI agent to Telegram, Discord, Feishu or SMS', '/guides/ai-agent-chat-apps'],
    ],
    keywords: ['connect Codex to WhatsApp', 'Claude Code WhatsApp', 'AI agent WhatsApp', 'WhatsApp bot AI agent', 'WhatsApp CLI'],
    updated: '2026-12-23',
  },
  {
    slug: 'ai-agent-chat-apps',
    title: 'How to connect an AI agent to Telegram, Discord, Feishu or SMS',
    seoTitle: 'Connect an AI agent to Telegram, Discord, Feishu or SMS | ConnectOnion',
    description:
      'Each chat app becomes an inbox of files an agent reads with receive and answers with reply: co telegram, co discord, co feishu, co lark and co sms. The listeners dial out, so no public webhook.',
    answer:
      'Each chat app is one `co` command that turns a bot into an inbox of files: `co telegram`, `co discord`, `co feishu` (and `co lark`) and `co sms`. `listen` holds the connection and writes every message to `~/.co/inbox/`, `receive` hands the agent the next one as a JSON line, and `reply` answers it. The listeners dial out, so you don\'t host a webhook server or open a public endpoint.',
    steps: [
      { name: 'Telegram', text: 'Create a bot with @BotFather and put its token in `~/.co/keys.env` as `TELEGRAM_BOT_TOKEN`. Sending is stable; listen, receive and reply are experimental.', code: 'co telegram send 123456789 "The deployment needs attention"\nco telegram listen\nco telegram receive' },
      { name: 'Discord (experimental)', text: 'Create an application at discord.com/developers, add a bot and put its token in `~/.co/keys.env` as `DISCORD_BOT_TOKEN`. The listener uses Discord\'s Gateway, so no public endpoint.', code: 'co discord check\nco discord listen\nco discord receive' },
      { name: 'Feishu or Lark', text: '`co auth feishu` prints a QR code; scan it and the bot application is created in your own tenant. It uses the official SDK\'s long connection, so it runs behind NAT.', code: 'pip install lark-oapi\nco auth feishu\nco feishu listen' },
      { name: 'SMS', text: 'Pair an Android phone running OpenOnion Messages. The phone gets an upload-only credential; SMS are decrypted locally.', code: 'co sms pair\nco sms inbox --pending' },
      { name: 'Answer every message with an agent', text: 'Every inbox has the same verbs. `consume` runs a command per message and replies with its stdout.', code: 'co telegram consume -- claude -p\nco feishu consume -- claude -p' },
    ],
    faq: [
      ['Do I need a server or public URL?', 'No. The Telegram, Discord and Feishu listeners dial out to the platform, so they run on a laptop behind NAT.'],
      ['Does it use OpenOnion credits?', 'Telegram, Discord and Feishu call the platform directly with your own bot, so no OpenOnion credit or credential is involved.'],
      ['Which verbs are the same across apps?', '`listen`, `receive`, `send`, `reply`, `done`, `check`, `ls`, `chats`, `log` and `consume`, on Telegram, Discord, Feishu and Lark (and WhatsApp).'],
      ['Which parts are experimental?', '`co discord` as a whole, and Telegram\'s listen, receive and reply. Both were tested against fakes and not yet a live bot, and they say so in their help.'],
    ],
    related: [
      ['Telegram Bot for Claude Code and Codex', '/guides/claude-code-telegram'],
      ['Discord Bot for Claude Code and Codex', '/guides/claude-code-discord'],
      ['Connect Claude Code or Codex to Slack Without an MCP Server', '/guides/claude-code-slack'],
      ['Feishu CLI', '/cli/feishu'],
      ['SMS CLI', '/cli/sms'],
      ['Connect an AI agent to WhatsApp', '/guides/ai-agent-whatsapp'],
    ],
    keywords: ['AI agent Telegram bot', 'AI agent Discord bot', 'Feishu bot AI agent', 'Lark bot', 'AI agent SMS', 'chat app AI agent CLI'],
  },
  ...APP_GUIDES,
  ...SETUP_TUTORIALS,
  ...SYNOLOGY_GUIDES,
  ...AGENTS_TUTORIALS,
  deepSeekEn,
  ...MATRIX_GUIDES,
  ...TOOLS_TUTORIALS,
  ...NOTION_EN,
  ...WORKSPACE_EN,
  ...AUTOMATE_TUTORIALS,
  ...AGENT_GUIDES,
  ...WORK_APPS_TUTORIALS,
  ...WORK_GUIDES,
  ...MICROSOFT_FILES_TUTORIALS,
  ...CONNECTION_GUIDES,
  ...SOCIAL_TUTORIALS,
  ...TERM_GUIDES,
  {
    slug: 'cli-for-ai-agents',
    title: 'How to tell if a CLI works for an AI agent',
    seoTitle: 'Is your CLI agent-friendly? Check it with co audit | ConnectOnion',
    description:
      "An AI agent only has what a CLI prints. co audit runs a command's --help pages, every subcommand included, and scores them: prints, no hang, no files written, usage, examples, documented flags.",
    answer:
      'An agent that drives a command-line tool has only what the tool prints, so check its help pages the way an agent would. `co audit <command>` runs `--help` on the command and on every subcommand it lists, each in an empty home and working directory with no input, and scores every page: it prints and exits, it returns within 20 seconds, reading it writes no file, it has a usage line and an example, and its examples use only documented flags. It never reads source code. It ships in ConnectOnion 1.8.9.',
    steps: [
      {
        name: 'Install ConnectOnion',
        text: '`co audit` is in 1.8.9, the stable release.',
        code: 'pip install --upgrade connectonion',
      },
      {
        name: 'Audit a CLI',
        text: 'Name the command as you would type it. It works on any program on your PATH, not only co.',
        code: 'co audit yt-dlp\nco audit gh pr\nco audit co gmail',
      },
      {
        name: 'Read the result',
        text: 'Exit 0 means fit. Exit 1 lists each problem with its fix, and a table scores every rule across all the pages it found.',
        code: 'gh: 228 pages\n  prints         227/228\n  hangs          228/228\n  writes           1/228\n  usage          228/228\n  example        127/228\n✗ not yet fit for an agent harness: 329 problems',
      },
      {
        name: 'Ask a model to review the pages (optional)',
        text: 'Pages that pass every rule go to a model, which judges what a rule cannot: is the first line clear, does the page say what the command reads or changes, is the example realistic and simple. It returns one concrete rewrite. This calls a model.',
        code: 'co audit gh pr --review',
      },
      {
        name: 'Check only what changed',
        text: 'Save an inventory of help fingerprints, then audit only the commands added or changed since.',
        code: 'co audit co --inventory > before.json\nco audit co --since before.json',
      },
    ],
    faq: [
      [
        'What makes a CLI usable by an AI agent?',
        'Its help must print and exit, return quickly without waiting for input, not write files, and show a usage line and a working example that uses only documented flags. Every subcommand must be reachable from the help of its parent. Those are the rules co audit checks.',
      ],
      ['Does co audit read the source code?', 'No. It judges each command only from what its help prints, the same information an agent has.'],
      [
        'What does it run on my machine?',
        'Only `<command> --help` (or `-h`) for the command and each subcommand it lists, each in an empty home and working directory with no input. If reading help creates a file, the `writes` rule reports it.',
      ],
      [
        'Which help formats does it understand?',
        'Typer and Rich panels, `Commands:`-style sections (uv, click, kubectl), `CORE COMMANDS` rows (gh), and argparse\'s `{build,serve}`.',
      ],
      ['Is it in the stable release?', 'Yes, since 1.8.9. Install or upgrade with `pip install --upgrade connectonion`.'],
    ],
    related: [
      ['co audit reference', '/cli/audit'],
      ['What is an agent CLI harness?', '/guides/what-is-an-agent-cli-harness'],
      ['All co commands', '/cli'],
    ],
    keywords: ['agent-friendly CLI', 'CLI for AI agents', 'is my CLI usable by an LLM', 'co audit', 'CLI help for agents'],
  },
  {
    slug: 'cli-vs-mcp',
    title: "CLI vs MCP: What's the Difference",
    seoTitle: "CLI vs MCP: What's the Difference | ConnectOnion",
    description: 'Compare shell commands and MCP tools for an AI agent. See how discovery affects the context window and when to call an existing MCP server from a CLI.',
    answer:
      'Choose a CLI when your agent can run a shell command and you want a workflow you can repeat in a terminal. Choose MCP when a client needs to discover tools from a server through a shared protocol. You can combine them with `co mcp`. The context cost depends on which tool definitions the client loads before a task and which it fetches on demand.',
    steps: [
      {
        name: 'Context: schemas up front, or --help when needed',
        text: 'An MCP client that loads every tool definition pays for those schemas on every turn, whether the agent uses them or not. Anthropic\'s [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp) (Nov 2025) says most clients "load all tool definitions upfront directly into context", and [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) records about 55K tokens for 58 tools before the conversation started. ConnectOnion\'s discovery is the shell. The agent runs `co`, then `co gmail --help`, then the one subcommand it needs. The help text is not in the prompt until that process prints it. A skill is optional: it helps only after someone has installed it into that agent\'s own folder. Clients are changing this. Claude Code\'s [MCP docs](https://code.claude.com/docs/en/mcp) now describe tool search as on by default, so measure your own client before you count tokens.',
        code: 'co\nco gmail --help\nco gmail\n# Connect Gmail first:\n# Next: co auth google',
      },
      {
        name: 'Composing with a shell, not a tool list',
        text: 'A `co` command prints text. The [harness guide](/guides/what-is-an-agent-cli-harness) describes that output as something you can read, pipe, and log, and that you can run the same command the agent ran. Claude Code, Codex, and Cursor already have a shell tool, so they do not need an MCP server entry to reach Gmail or the browser. `co skills link` only adds a shortcut for Claude Code and Codex. It is not required. A script can pipe the same output: `co gmail inbox --unread` is an ordinary command.',
        code: 'pip install connectonion\nco init\nco skills link',
      },
      {
        name: 'Auth, sessions, and what you can see locally',
        text: '`co auth google` and `co auth microsoft` save credentials on your computer. The [Gmail guide](/guides/claude-code-gmail) documents that you do not create a cloud project for that consent, and the token stays in the env file the CLI selected. `co browser` keeps one real Chrome profile between commands, so a login you finish by hand, including 2FA, is still there for the next command. When something looks wrong, you run the command yourself and read stdout and stderr. `co audit` scores a program\'s `--help` the way an agent would. The Python agent also writes `.co/logs/`. Write actions that this site documents as previews, including [`co mcp`](/cli/mcp) calls that are not read-only and `co youtube` uploads, print what they would do and wait for `--yes` (or, for YouTube, the digest of that preview).',
      },
      {
        name: 'Security: who wrote the text your agent reads',
        text: 'An MCP client passes each tool\'s description to the model. Invariant Labs showed in [April 2025](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks) that a server can hide instructions there, "invisible to users but visible to AI models", and can change the description after you approved it. The [MCP specification](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) tells clients to treat tool annotations as untrusted unless the server is trusted, and says a person should be able to deny a call. So connect only servers you trust.\n\nA CLI has a smaller version of the same problem. The help text comes from a package on your computer, so you can read it and it changes only when you upgrade. You still have to trust that package. Neither choice protects you from what the tool fetches: an email or a web page can contain instructions too. Give the agent read-only commands where you can, and check anything that sends or deletes.',
      },
      {
        name: 'ConnectOnion can call MCP, and MCP can call co',
        text: '[`co mcp`](/cli/mcp) is the bridge the other way. It is experimental and uses Codex\'s app-server. `co mcp ls` lists the servers Codex already has, `co mcp tools` lists one server\'s tools, and `co mcp call` runs one tool. Codex holds the credential. co does not log in a second time and does not spend a model turn on the call. A read-only tool runs and prints JSON. Anything else prints the action and runs only with `--yes`. On the machine recorded in that page (2026-10-11), `codex_apps` listed 537 tools. An MCP client that already has a shell tool can run `co` beside its servers. The two are not exclusive.',
        code: 'co mcp ls\nco mcp tools codex_apps\nco mcp call codex_apps gmail.search_emails \'{"query": "newer_than:7d"}\'',
      },
      {
        name: 'When to use which',
        text: 'Use the row that matches the thing you already have. This is not a quality ranking.\n\n| You have | Use |\n| --- | --- |\n| Claude Code, Codex, Cursor, or a script, and you want Gmail, a browser, or chat without loading every schema | `co` |\n| A client whose tool list is MCP, and the server you want is already connected there | MCP, inside that client |\n| Connectors already enabled in Codex, and you want one tool from the terminal with no model turn | `co mcp` |\n| Both a shell and MCP servers | Run `co` from the shell, and keep the MCP servers for the client that speaks MCP |\n\nThe other framework pages ([LangChain](/guides/connectonion-vs-langchain), [CrewAI](/guides/connectonion-vs-crewai), [PydanticAI](/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)) compare libraries you embed in a Python program. They are not substitutes for this page.',
      },
      {
        name: 'CLI vs GUI / desktop app for AI agents',
        text: 'Use a graphical user interface (GUI) to review an invoice layout or check a chart by eye. For a daily search, a command-line interface (CLI) is the gold standard. Once [Gmail is connected](/guides/claude-code-gmail), the agent can look up one operation with `--help` and run it directly. The same command works in a script even if a button moves.\n\nWhere do the tokens go? With [screenshot-based computer use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool), the model processes an image to find the search box and may need another to read the results. Each image costs input tokens. A CLI can filter by [subject](https://support.google.com/mail/answer/7190?hl=en) before the model sees anything. The model gets a short list of matches as text, saving the image tokens. Printing entire email threads can erase that advantage.',
        code: 'co gmail search --help\nco gmail search "subject:invoice"',
      },
      {
        name: 'CLI or MCP for enterprise internal tools?',
        text: 'A forward deployed engineer (FDE) can test both paths with the same invoice. In the [Sage ERP case](/guides/case-studies), the customer replaced screenshot navigation with a CLI. For a team with shell access to an approved export, we prefer an atomic lookup. The executable command is the skill, `--help` supplies the prompt on demand, and the model reads just the status. Finance can repeat the lookup in a terminal.\n\nIf an approved connector or MCP tool already returns that field under the right permissions, reuse it. If the screen is the only option, stop when the status field disappears. Try an unknown invoice on each path. A lookup failure must never put it on the reminder list.',
      },
    ],
    faq: [
      [
        'What is the difference between MCP and CLI for AI agents?',
        'A Model Context Protocol (MCP) client discovers tools on a server and calls them with structured arguments. With a command-line interface (CLI), the agent runs a shell command and reads its output.',
      ],
      [
        'How many tokens does MCP use vs CLI?',
        'For Gmail and Google Calendar, ConnectOnion counted 59,157 / 61,281 tokens for all MCP tool definitions in compact JSON (`cl100k_base` / `o200k_base`). The full CLI path (root help, command index, group help and relevant subcommand help) took 16,386 / 16,240 tokens. Reading only the relevant subcommand `--help` pages took 598 / 559 tokens. The benchmark counted text along alternative discovery paths without running a model.',
      ],
      [
        'Why does MCP token overhead vary?',
        'Tool descriptions and input schemas take up context when the client sends them to the model. Clients can cache schemas and defer loading tools until needed. Some show only selected tools, while a CLI user who knows the command can skip help entirely. In the browser benchmark, reading the command index along with CLI help took more tokens than all Playwright MCP definitions, but reading only `co fetch --help` took fewer.',
      ],
      [
        'When should you use a CLI instead of MCP?',
        'Use a CLI when the agent has shell access and you want to rerun its work in a terminal or script. For example, you can test a Gmail search in your terminal and reuse the same command in a daily report.',
      ],
      [
        'When does MCP still make sense?',
        'Use MCP when your client loads MCP servers and the server you need is already connected. If you also need terminal access, `co mcp call` can run a tool on an MCP server configured in Codex.',
      ],
      [
        'Can Claude Code or Codex use a CLI harness instead of MCP?',
        'Yes, if the agent can run shell commands and the CLI is installed. With Gmail connected to ConnectOnion, ask the agent to read `co gmail search --help` and then run `co gmail search "subject:invoice"`.',
      ],
      [
        'Claude Code GUI vs terminal, or Codex app vs CLI — what affects token use?',
        'Separate where you review the work from how the agent does it. A desktop app can display the result of a shell command. In that case the agent gets text, just as it would in a terminal. Screenshots add to the input only when the agent actually receives them.',
      ],
      [
        'Should I uninstall MCP?',
        'No. Use MCP when the client in front of you loads MCP servers and that is how that product exposes the tool. Use `co` when the agent has a shell and you do not want every schema in the prompt. `co mcp` exists so a ConnectOnion command can call an MCP server Codex already logged into.',
      ],
      [
        'Where do the token numbers come from?',
        'The 55K-token and 150,000-to-2,000 figures are Anthropic\'s measurements of MCP clients, linked above, not a ConnectOnion benchmark. The "about 5 KB" for bare `co` and "about a thousand tokens" for one `--help` are this site\'s description of the ConnectOnion CLI. This page does not publish a head-to-head of answer quality.',
      ],
      [
        'Does co mcp replace the MCP client inside Claude Code?',
        'No. The co mcp page says Claude\'s own connectors are reached through a Claude turn, and `co mcp` does not call them. It calls MCP servers Codex exposes through `codex app-server`.',
      ],
      [
        'Can I pipe a co command?',
        'Yes. The output is text on stdout, the same text the agent sees. Read-only `co mcp call` prints the tool\'s JSON unchanged, which is what a pipe would read.',
      ],
      [
        'Which page is canonical?',
        'This one: https://docs.connectonion.com/guides/cli-vs-mcp. The paths /guides/connectonion-vs-mcp and /vs/mcp redirect here.',
      ],
    ],
    related: [
      ['Choosing an agent framework for FDEs', '/guides/fde-agent-framework'],
      ['Headless agents and the invoice test', '/guides/headless-agents'],
      ['co mcp', '/cli/mcp'],
      ['What is an agent CLI harness?', '/guides/what-is-an-agent-cli-harness'],
      ['All co commands', '/cli'],
      ['ConnectOnion vs LangChain', '/guides/connectonion-vs-langchain'],
    ],
    keywords: ['ConnectOnion vs MCP', 'CLI vs MCP', 'MCP context window', 'MCP token cost', 'co mcp', 'progressive disclosure', 'Claude Code MCP'],
    updated: '2026-12-25',
    checked: COMPARED_NOTE,
  },
  {
    slug: 'skydive-vs-cli',
    title: 'Skydive vs CLI: what does the model need to see?',
    seoTitle: 'OpenAI Skydive vs CLI: token costs for app automation',
    description: 'Compare live desktop video with a filtered command result. Try a Gmail example and decide when to steer Skydive on screen or save a script for your team.',
    answer: 'Suppose you need to check the latest unread email. A command can limit the result to one inbox entry before the model sees it. For repeat tasks, that control over the prompt makes the CLI our first choice for saving tokens. If you need to see a layout and adjust it as you go, the screen itself is useful context.',
    steps: [
      {
        name: 'Skydive vs command line: where the tokens go',
        text: '[OpenAI describes](https://openai.com/index/meet-skydive/) how Skydive streams live video of the whole desktop to the model, even as it clicks and types. Voice adds a stream of audio tokens. On Pro and Business Premium, Skydive draws on the allowance shared with ChatGPT Work and Codex. [Background listening counts even during silence](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows). That allowance tells you when you might hit a limit. It does not tell you how many tokens an inbox lookup costs.\n\nWith a shell, the model writes a short command. The computer can search, sort and discard rows locally before the model sees the result. Try this in a Unix shell with [ConnectOnion installed](/quickstart). It searches the command list without opening your inbox. The only line returned to the agent should read `co gmail inbox                List recent inbox emails, numbered for read/reply.`',
        code: "co commands | grep '^co gmail inbox '",
      },
      {
        name: 'Give a coding agent access to the apps it needs',
        text: 'A shell alone cannot read your inbox. Once you [connect Gmail](/guides/claude-code-gmail), the same agent can request a single unread listing with `co gmail inbox --unread -n 1`. Expect at most one message entry plus listing information. If the entry looks relevant, use the [Gmail CLI](/cli/gmail) to read that message by ID. Otherwise the body stays out of the prompt.\n\nChoose the narrowest command your account permits.\n\n| Task | Command and access |\n| --- | --- |\n| Find a file or check the day’s meetings | [`co gdrive search invoice`](/guides/claude-code-google-drive) searches filenames. [`co gcalendar today`](/guides/claude-code-google-calendar) lists today’s events. |\n| Check a bot inbox | [`co feishu`](/guides/claude-code-feishu) and `co lark` use the [official bot SDK](https://github.com/larksuite/oapi-sdk-python). They work through the configured bot. |\n| Read local chats | [`co wechat`](/guides/claude-code-wechat) is macOS-only and read-only. You can list chats, read, search and look up contacts. You cannot send, reply or delete. |\n| Link a WhatsApp inbox | [`co whatsapp`](/guides/ai-agent-whatsapp) links a companion device. Use a dedicated number. Review the [WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy) before automating messages. Violations can cost you access. |',
      },
      {
        name: 'Build the recurring workflow at the command line',
        text: 'A forward deployed engineer (FDE) at a distributor might start by watching a clerk reconcile emailed orders against an internal ERP. If the ERP has no API or CLI, try Skydive with the clerk supervising. They can point out which order is a correction and interrupt before a change.\n\nFor the daily run, build a read-only order lookup against an approved internal data source. Give it an order ID and return the status. This is where the CLI earns its place as the engineering standard.\n\n- **Atomic.** Test the order lookup separately from the inbox search.\n- **Ultra token-efficient.** Compare the records locally and show the model only discrepancies.\n- **`--help` is the prompt.** The agent can ask for the arguments and examples at the moment it needs them.\n- **The CLI itself is executable code.** Save the tested commands in a script. Review the diff, version it, rerun it against a known order and schedule it.\n\nA sequence of clicks in a live session leaves the next engineer without a runnable procedure. A checked-in script lets them reproduce the exception and change the matching rule in one place.',
      },
    ],
    faq: [
      [
        'What is OpenAI Skydive?',
        'It is a [ChatGPT desktop interface for Mac and Windows](https://learn.chatgpt.com/docs/features/skydive). You can speak or type while it navigates apps, and steer it as you watch.',
      ],
      [
        'How to use Skydive with someone supervising',
        'Update ChatGPT, select Skydive beside your profile and follow the permission prompts. Try asking it to point out the export control before you ask it to click. Select Stop to end the task. See [OpenAI’s setup instructions](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) for account and system requirements.',
      ],
      [
        'What are the Skydive alternatives for app automation?',
        'For an open-source alternative when the task is data access, [ConnectOnion](https://github.com/openonion/connectonion) gives agents shell commands. It covers the inbox lookup above. For a visual decision like choosing where a chart fits on a slide, keep a person watching the screen.',
      ],
      [
        'Skydive vs Codex or Skydive vs Claude for inbox work?',
        'For a recurring digest, give [Codex](/guides/connect-codex-to-apps) or [Claude Code](/guides/connect-claude-code-to-apps) a tested command that returns the relevant mail. Choose Skydive when you want to guide a one-off change to the inbox layout.',
      ],
      [
        'Skydive vs Muse or Skydive vs Duet for a team workflow?',
        'Try the same handoff test with each tool. After you finish, can a teammate rerun the order check with a new ID and inspect exactly what went into the model? If that matters, keep the lookup in a script whichever assistant you use.',
      ],
      [
        'How do Skydive pricing and usage limits work?',
        'Check [OpenAI’s access guide](https://learn.chatgpt.com/docs/features/skydive) for plan eligibility and [the Help Center](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) for shared usage and credits. A task can continue using available credits after included usage runs out.',
      ],
      [
        'Is the command line cheaper in tokens than computer use?',
        'It can be. Filtering locally keeps irrelevant data out of the prompt. Dumping the whole mailbox into context can erase that advantage. We have no measured token comparison for this task.',
      ],
    ],
    related: [
      ['CLI vs MCP', '/guides/cli-vs-mcp'],
      ['What is an agent CLI harness?', '/guides/what-is-an-agent-cli-harness'],
    ],
    keywords: ['OpenAI Skydive vs CLI', 'Skydive vs command line', 'Skydive alternatives', 'Skydive usage limits', 'computer use token cost'],
    updated: '2026-12-23',
    checked: 'Commands checked against ConnectOnion 1.9.8. The command list example runs without a connected account.',
  },
  ...COMPARISONS,
]

export function getGuide(slug: string): Guide {
  const g = GUIDES.find((x) => x.slug === slug)
  if (!g) throw new Error(`Unknown guide: ${slug}`)
  return g
}

// On Python 3.10 pip falls back to ConnectOnion 1.9.2, whose `co` crashes on start.
const MARKDOWN_HEADINGS = {
  en: { faq: 'FAQ', related: 'Related', python: 'You need Python 3.11 or newer; `python3 --version` shows yours.' },
  zh: { faq: '常见问题', related: '相关页面', python: '需要 Python 3.11 或更新的版本，用 `python3 --version` 查看。' },
  ja: { faq: 'FAQ', related: '関連ページ', python: 'Python 3.11 以降が必要です。`python3 --version` で確認できます。' },
  ko: { faq: 'FAQ', related: '관련 페이지', python: 'Python 3.11 이상이 필요합니다. `python3 --version`으로 확인하세요.' },
} as const

/** The same guide as Markdown, for the Copy button and anyone who wants it. */
export function guideMarkdownParts(g: Guide, lang: keyof typeof MARKDOWN_HEADINGS = 'en') {
  const headings = MARKDOWN_HEADINGS[lang]
  const out = [`# ${g.title}`, '', g.answer, '']
  if (g.steps.some((s) => s.code?.includes('pip install'))) out.push(headings.python, '')
  g.steps.forEach((s, i) => {
    out.push(`## ${g.article ? '' : `${i + 1}. `}${s.name}`, '', s.text, '')
    if (s.code) out.push('```' + (s.lang || 'bash'), s.code, '```', '')
    if (s.image) out.push(`![${s.image.alt}](https://docs.connectonion.com${s.image.src})`, '')
  })
  out.push(`## ${g.article?.faq ?? headings.faq}`, '')
  for (const [q, a] of g.faq) out.push(`### ${q}`, '', a, '')
  const related = [`## ${g.article?.related ?? headings.related}`, '']
  for (const [t, h] of g.related) related.push(`- [${t}](${h.startsWith('https://') ? h : `https://docs.connectonion.com${h}`})`)
  return { body: out.join('\n') + '\n', related: related.join('\n') + '\n' }
}

export function guideMarkdown(g: Guide, lang: keyof typeof MARKDOWN_HEADINGS = 'en'): string {
  const { body, related } = guideMarkdownParts(g, lang)
  return body + related
}
