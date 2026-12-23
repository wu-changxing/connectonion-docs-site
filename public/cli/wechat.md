# WeChat CLI (`co wechat`)

Read your own WeChat for Mac chats from the terminal: list recent chats, read one,
search across them and look up contacts. It is read-only. It cannot send, reply or
delete, and it works only on macOS.

For a first-use walkthrough with Claude Code or Codex, see
[Read and summarise WeChat chat history with Claude Code or Codex](https://docs.connectonion.com/guides/claude-code-wechat)
([中文](https://docs.connectonion.com/zh/guides/claude-code-wechat)).

## Quick start

```bash
co wechat doctor           # what is missing: macOS, folder access, saved keys
co wechat key capture      # once, and again when WeChat adds databases
co wechat                  # recent chats, numbered
co wechat read 1 --limit 50
co wechat search invoice
```

A number from the list works for 15 minutes. You can also use the chat's name.

## Commands

| Command | What it does |
|---|---|
| `co wechat [--limit N]` | Lists recent chats, 20 by default |
| `co wechat read WHO [--limit N]` | Shows one chat's recent messages, oldest first |
| `co wechat search WORDS [--limit N]` | Finds text messages across chats, newest first |
| `co wechat contacts [--friends] [--search TEXT] [--json]` | Counts and finds contacts |
| `co wechat doctor` | Checks whether chats can be read, and names the missing step |
| `co wechat key` | Says how many database keys are saved |
| `co wechat key capture` | Saves the key of each database; quits and reopens WeChat |
| `co wechat tables [--json]` | Lists each database, its tables and row counts |
| `co wechat export --db FILE --table NAME [--format json\|md] [--out FILE]` | Writes one table as JSON or Markdown |
| `co wechat decrypt [--out DIR]` | Writes plaintext copies of every database |

## Before you capture keys

WeChat encrypts each database with its own key. `co wechat key capture` asks first,
then quits WeChat and opens a temporary re-signed copy under Apple's debugger. You
sign in to that copy with your phone. The keys go to `~/.co/wechat/keys.json`,
readable only by you, and the copy is deleted.

Tencent does not support this, and its terms may not allow it. Decide whether you
accept that risk for your account.

## Privacy

- WeChat's own files are never changed.
- `decrypt` writes your whole history without encryption. Delete the copies when you
  are done.
- When an AI agent runs these commands, the text it reads goes to the model that
  agent uses.

## Missing messages

The chat list ends with a line saying how many databases exist and how many a key
opens. A database without a key is named there. Moving history from your phone creates
new databases, so run `co wechat key capture` again afterwards.
