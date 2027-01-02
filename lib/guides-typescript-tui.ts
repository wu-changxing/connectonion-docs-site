import type { Guide } from './guides'

const title = 'TypeScript TUI: Ink and OpenTUI with a Python agent'

export const typescriptTui: Guide = {
  slug: 'typescript-tui',
  title,
  seoTitle: title,
  description:
    'ConnectOnion has no TypeScript TUI. This guide covers Ink and OpenTUI, shows an Ink chat box that calls a hosted Python agent through the npm connectonion client, and says when to use the Python connectonion.tui instead.',
  answer:
    'ConnectOnion has no TypeScript TUI. The [terminal UI page](https://docs.connectonion.com/tui) documents `connectonion.tui`, which is a Python package. If you searched for a TypeScript TUI, a TUI for TypeScript or "tui typescript", the terminal UI itself comes from a TypeScript library such as [Ink](https://github.com/vadimdemedes/ink) or [OpenTUI](https://github.com/anomalyco/opentui). The npm [`connectonion`](https://github.com/openonion/connectonion-ts) client can then connect that interface to an agent written in Python.',
  article: { faq: 'FAQ', related: 'Related' },
  steps: [
    {
      name: 'Ink',
      text: '**Ink** describes itself as "React for CLIs". You build the interface from React components, and Ink lays them out with Flexbox in the terminal. The install command in its README is:',
      lang: 'sh',
      code: 'npm install ink react',
    },
    {
      name: 'Ink release and exports',
      text: 'The current npm release is Ink 8.0.0, and its package requires Node.js 22 or newer and React 19.3 or newer. Its README lists Claude Code, Gemini CLI and GitHub Copilot CLI among the tools that use it. The README on the default branch says it documents the upcoming version, so check the npm release when an API differs. Ink exports `render`, `Box`, `Text`, `Static` and the `useInput` hook, which the chat example below uses.',
    },
    {
      name: 'OpenTUI',
      text: '**OpenTUI** is a terminal UI core written in Zig, with TypeScript bindings. Its README says you can write TypeScript, React or Solid, arrange boxes and text with flexbox, and use selects, inputs and scroll boxes. It also says OpenCode uses OpenTUI in production. The TypeScript packages are `@opentui/core`, `@opentui/react` and `@opentui/solid`, and the current release of each is 0.9.19.\n\nThe [React bindings page](https://opentui.com/docs/bindings/react/) installs the React binding with Bun:\n\n```sh\nbun install @opentui/react @opentui/core react\n```\n\nIt requires React 19.2 or newer. A minimal React app from that page creates a renderer and mounts a component:\n\n```tsx\nimport { createCliRenderer } from "@opentui/core"\nimport { createRoot } from "@opentui/react"\n\nfunction App() {\n  return <text>Hello, world!</text>\n}\n\nconst renderer = await createCliRenderer()\ncreateRoot(renderer).render(<App />)\n```\n\nThe [runtime support page](https://opentui.com/docs/getting-started/runtime-support/) lists Bun 1.3.14 or later, and Node.js 26.4.0 or later with ESM and `--experimental-ffi`. Those docs describe release 0.9.19, so check them again if you install a later release.',
    },
    {
      name: 'Host the Python agent',
      text: 'After you choose the terminal UI, the Python agent has to be reachable from it. A Python agent becomes reachable when it is hosted. The [`host()`](https://docs.connectonion.com/host) page shows `host(agent)`, which serves the agent over HTTP, WebSocket and the P2P relay and prints its address. You can also serve a project with `co host --serve` or `co host --agent agent.py`, which the `co host` command help describes. To put the agent on a server you own, [`co deploy --to`](https://docs.connectonion.com/deploy) installs it over SSH. That page notes that ConnectOnion Cloud was retired on 21 December 2026, so `co deploy` without `--to` no longer works.\n\nThe address is a hex-encoded Ed25519 public key that starts with `0x`, as described in [agent address format](https://docs.connectonion.com/blog/agent-address-format). The Python [`connect()`](https://docs.connectonion.com/connect) client reaches a hosted agent at that address through the relay.',
    },
    {
      name: 'The npm connectonion client',
      text: 'The TypeScript side uses the npm package `connectonion`, currently version 0.3.4. Its README says it connects TypeScript, Node.js and Electron applications to agents built with Python. Its GitHub repository, `openonion/connectonion-ts`, is archived, and the last commit is from August 2026. The package is still installable from npm, but an archived repository does not take new changes.',
      lang: 'sh',
      code: 'npm install connectonion',
    },
    {
      name: 'connect() in 0.3.4',
      text: 'In 0.3.4, `connect(agentAddress, options?)` returns a `RemoteAgent`. `await agent.input(prompt)` sends a prompt and resolves to `{ text, done }`. The options include `keys` for signing, `relayUrl` and `directUrl`. With `directUrl`, the client connects to `{directUrl}/ws` and does not use the relay. Some parts of the package README are older than the types: it passes a relay URL as the second argument to `connect()` and a timeout as the second argument to `input()`, and neither matches the 0.3.4 type declarations.\n\nThe host decides who may talk to the agent. [Trust](https://docs.connectonion.com/features/trust) is configured on the host, and the default `careful` policy verifies a caller before allowing access. The client can sign requests with keys passed as `keys`, and a host can answer with an onboarding step such as an invite code. The example below does not handle onboarding.',
    },
    {
      name: 'Ink chat box',
      text: 'This example is a small chat box. It reads `AGENT_ADDRESS` from the environment, sends each line with `agent.input()`, and prints the returned text. It uses Ink 8.0.0, React 19.3.1 and `connectonion` 0.3.4.\n\n```sh\nnpm install ink react connectonion\nnpm install --save-dev tsx typescript @types/react @types/node\n```\n\nSave this as `chat.tsx`. The project needs `"type": "module"` in `package.json`, because Ink 8 loads a dependency that uses top-level await.\n\n```tsx\nimport React, {useState} from \'react\';\nimport {render, Box, Text, Static, useInput, useApp} from \'ink\';\nimport {connect} from \'connectonion\';\n\nconst address = process.env.AGENT_ADDRESS;\nif (!address) {\n  console.error(\'Set AGENT_ADDRESS to the 0x address of the hosted agent.\');\n  process.exit(1);\n}\nconst agent = connect(address);\n\ntype Line = {id: number; text: string};\n\nfunction Chat() {\n  const {exit} = useApp();\n  const [draft, setDraft] = useState(\'\');\n  const [lines, setLines] = useState<Line[]>([]);\n  const [busy, setBusy] = useState(false);\n\n  const addLine = (text: string) =>\n    setLines(previous => [...previous, {id: previous.length, text}]);\n\n  useInput((input, key) => {\n    if (key.ctrl && input === \'c\') {\n      exit();\n      return;\n    }\n    if (busy) return;\n    if (key.return) {\n      const prompt = draft.trim();\n      if (!prompt) return;\n      setDraft(\'\');\n      setBusy(true);\n      addLine(\'You: \' + prompt);\n      agent\n        .input(prompt)\n        .then(response => addLine(\'Agent: \' + response.text))\n        .catch((error: unknown) =>\n          addLine(\'Error: \' + (error instanceof Error ? error.message : String(error))),\n        )\n        .finally(() => setBusy(false));\n      return;\n    }\n    if (key.backspace || key.delete) {\n      setDraft(previous => previous.slice(0, -1));\n      return;\n    }\n    if (input && !key.ctrl && !key.meta) {\n      setDraft(previous => previous + input);\n    }\n  });\n\n  return (\n    <Box flexDirection="column">\n      <Static items={lines}>\n        {line => <Text key={line.id}>{line.text}</Text>}\n      </Static>\n      <Text>{busy ? \'Waiting for the agent...\' : \'> \' + draft}</Text>\n    </Box>\n  );\n}\n\nrender(<Chat />);\n```\n\n```sh\nAGENT_ADDRESS=0xYOUR_AGENT_ADDRESS npx tsx chat.tsx\n```\n\nReplace `0xYOUR_AGENT_ADDRESS` with the address printed by the host. Type a message and press Enter. Ctrl+C exits.',
    },
    {
      name: 'What was checked',
      text: 'I type-checked this file with TypeScript and ran it in a terminal on Node.js 24. The prompt appeared, and a submitted line was printed as `You: hello`. I pointed it at a placeholder address rather than a hosted agent, and the reply line was `Error: Connection lost during authentication`. A conversation with a real hosted agent was not run, so treat the agent reply as untested. The example also ignores `response.done`, which the type declarations include on each response.',
    },
    {
      name: 'When to use connectonion.tui',
      text: 'Use [`connectonion.tui`](https://docs.connectonion.com/tui) when the interface and the agent are both in Python. It ships with `pip install connectonion`, needs Python 3.11 or later, and includes `Chat`, which runs a chat screen for an agent, plus `pick`, `Input` and `StatusBar`. A TypeScript UI is a better fit when the terminal app is already a Node.js or Bun project. In that case, keep the agent in Python, host it, and call it from the TypeScript UI with the npm client.\n\nIf you only need one answer from a hosted agent and no interactive screen, the command line is enough: the Python `connect()` client sends a prompt from a script.',
    },
  ],
  faq: [
    [
      'Does ConnectOnion have a TypeScript TUI?',
      'ConnectOnion has no TypeScript TUI. The terminal UI page documents `connectonion.tui`, which is a Python package.',
    ],
    [
      'Which TypeScript libraries does this guide cover?',
      'If you searched for a TypeScript TUI, a TUI for TypeScript or "tui typescript", the terminal UI itself comes from a TypeScript library such as Ink or OpenTUI. The npm `connectonion` client can then connect that interface to an agent written in Python.',
    ],
    [
      'When should I use connectonion.tui instead?',
      'Use `connectonion.tui` when the interface and the agent are both in Python. A TypeScript UI is a better fit when the terminal app is already a Node.js or Bun project.',
    ],
    [
      'Was the Ink chat example run against a hosted agent?',
      'A conversation with a real hosted agent was not run, so treat the agent reply as untested. The example also ignores `response.done`, which the type declarations include on each response.',
    ],
  ],
  related: [
    ['Terminal UI (TUI) Components', '/tui'],
    ['host()', '/host'],
    ['Connect to agents', '/connect'],
    ['Trust', '/features/trust'],
    ['Deploy', '/deploy'],
  ],
  keywords: ['typescript tui', 'tui typescript', 'tui for typescript', 'Ink', 'OpenTUI', 'connectonion npm'],
  updated: '2027-01-02',
  checked:
    'Ink, OpenTUI and the npm connectonion client are described from their public pages and package metadata, linked on this page. The chat example was type-checked and run locally; a conversation with a real hosted agent was not run.',
}
