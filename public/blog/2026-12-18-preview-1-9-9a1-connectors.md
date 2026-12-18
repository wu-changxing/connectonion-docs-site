---
description: Preview 1.9.9a1 puts every planned 1.9.9 connector in one build, so they can be tested together before any bug-fix work. What is in it and what is still untested.
tags: [Release, Tools, REM]
---

# Every 1.9.9 connector in one preview

A quote request lands in a shared quotes@ mailbox. The task note that goes with it is in Notion, and the issue it belongs to is in Jira. If each connector shipped in its own preview, we would test each one alone and only find out at the end how they behave side by side.

So [preview 1.9.9a1](/releases/1.9.9a1) ships them together, tracked in one issue ([#3786](https://github.com/openonion/connectonion/issues/3786)), and bug fixes for 1.9.9 wait until it is out.

## What is in it

- **Outlook:** read a shared mailbox with a sign-in that can only read mail, keep a second Microsoft account, and listen to a mailbox like a chat inbox. See [co outlook](/cli/outlook).
- **OneDrive:** list, download and upload in a folder someone shared by link. See [co onedrive](/cli/onedrive).
- **WhatsApp:** send to a group by its name, mention people, turn voice notes into text, and fetch files up to 2 GB. See [co whatsapp](/cli/whatsapp).
- **Google:** check local files against a Drive folder, share a file, and read or write Sheets rows by header name. See [co gdrive](/cli/gdrive) and [co gsheet](/cli/gsheet).
- **Notion:** create, append, add and update, each with a preview before `--yes`. See [co notion](/cli/notion).
- **REM sources:** Notion, Jira and OneNote are read live through their own commands. See [co jira](/cli/jira) and [co onenote](/cli/onenote).
- **Antigravity:** hand a task or a skill to Google's Antigravity CLI with `co ai --harness antigravity`, or run a Host or REM on it, as with Claude Code. See [co ai](/cli/ai).

## Why the convenience question came first

Before the preview, every change was checked on three points: does it work, does it make anything less convenient, and does it keep safety in judgement from context rather than in a question before each action. That check moved some fixes. The `co email setup` name check now withholds a price only when the server itself refuses the name; an outage or an expired sign-in no longer hides it. A broken skill link can no longer stop an unrelated `co` command. And pressing Ctrl+C on an Antigravity run now ends Antigravity too, instead of leaving it working in the background.

## What is still untested

Every feature here ran against fake services. None has yet run against a real Microsoft tenant, WhatsApp account, Google account, Notion workspace, Jira site or Antigravity CLI. `co outlook reply` cannot yet answer a message in a shared mailbox. Those are the first things the preview is for.
