/**
 * Step-by-step tutorials: social and chat apps.
 * Output shown as "our run" was captured with ConnectOnion 1.9.9a11 (PyPI) in a throwaway home folder.
 * Steps that were not run say so. Move nothing here that is missing from a published release.
 */
import type { Guide } from './guides'

export const SOCIAL_TUTORIALS: Guide[] = [
  {
    "slug": "bluesky-post-from-command-line",
    "title": "Post to Bluesky from the command line",
    "seoTitle": "Post to Bluesky from the command line | ConnectOnion",
    "description": "co bluesky post publishes a text post to Bluesky from the terminal after a preview, and co bluesky feed reads your recent posts.",
    "answer": "`co bluesky` reads your own recent posts and publishes new text posts. Every post is public and goes out only with `--yes`. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co bluesky` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Save your handle and an app password",
        "text": "Generate an app password in Bluesky's settings rather than using your main password.",
        "code": "co env set BLUESKY_HANDLE you.bsky.social --secret\nco env set BLUESKY_APP_PASSWORD YOUR_APP_PASSWORD --secret"
      },
      {
        "name": "Read your recent posts",
        "text": "This also confirms the login works.",
        "code": "co bluesky feed -n 5"
      },
      {
        "name": "Preview a post",
        "text": "Nothing is sent yet. You can try this even before saving credentials.\n\n```bash\nco bluesky post \"Version 2 is out\"\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Publish Bluesky post\", \"body\": {\"$type\": \"app.bsky.feed.post\", \"text\": \"Version 2 is out\", \"createdAt\": \"2026-12-29T07:45:20.678808Z\"}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Publish it",
        "text": "Add `--yes`.",
        "code": "co bluesky post \"Version 2 is out\" --yes"
      }
    ],
    "faq": [
      [
        "Why does it say \"BLUESKY_HANDLE is missing\"?",
        "That setting is not saved yet. The full message names the fix: `BLUESKY_HANDLE is missing. Next: co env set BLUESKY_HANDLE <value> --secret`"
      ],
      [
        "My account is on another server.",
        "Set `BLUESKY_PDS` to that server if you are not on bsky.social."
      ],
      [
        "A write timed out. Should I retry?",
        "Not right away. Writes are never retried automatically and may have gone through. Check the result in the service first."
      ],
      [
        "Where do I find more options?",
        "Run `co bluesky --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Mastodon",
        "/guides/mastodon-post-from-command-line"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "post to Bluesky command line",
      "Bluesky CLI",
      "co bluesky"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "mastodon-post-from-command-line",
    "title": "Post to Mastodon from the command line",
    "seoTitle": "Post to Mastodon from the command line | ConnectOnion",
    "description": "co mastodon post publishes a status to your Mastodon server from the terminal, with a visibility setting and a preview before anything is posted.",
    "answer": "`co mastodon` checks which account your token belongs to and publishes text posts to your server. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co mastodon` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Create a token",
        "text": "In Mastodon open Preferences > Development > New application and allow `write:statuses`.",
        "code": "co env set MASTODON_URL https://mastodon.example --secret\nco env set MASTODON_TOKEN YOUR_TOKEN --secret"
      },
      {
        "name": "Check the account",
        "text": "Confirm you are about to post as the right person.",
        "code": "co mastodon whoami"
      },
      {
        "name": "Preview a post",
        "text": "`--visibility` is `public` by default. `unlisted`, `private` and `direct` are also accepted.\n\n```bash\nco mastodon post \"Version 2 is out\" --visibility unlisted\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Publish Mastodon post\", \"body\": {\"status\": \"Version 2 is out\", \"visibility\": \"unlisted\"}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Publish it",
        "text": "Add `--yes`.",
        "code": "co mastodon post \"Version 2 is out\" --visibility unlisted --yes"
      }
    ],
    "faq": [
      [
        "Why does it say \"MASTODON_URL is missing\"?",
        "That setting is not saved yet. The full message names the fix: `MASTODON_URL is missing. Next: co env set MASTODON_URL <value> --secret`"
      ],
      [
        "A write timed out. Should I retry?",
        "Not right away. Writes are never retried automatically and may have gone through. Check the result in the service first."
      ],
      [
        "Where do I find more options?",
        "Run `co mastodon --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Bluesky",
        "/guides/bluesky-post-from-command-line"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "post to Mastodon command line",
      "Mastodon CLI",
      "toot from terminal"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "reddit-post-from-command-line",
    "title": "Post to Reddit from the command line",
    "seoTitle": "Post to Reddit from the command line | ConnectOnion",
    "description": "co reddit post submits a text or link post to a subreddit from the terminal through Reddit's official API, after showing a preview.",
    "answer": "`co reddit` submits a text or link post to a subreddit using Reddit's official API. This version only checks your account and posts; it does not search or comment. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co reddit` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Create a script app and save its details",
        "text": "Register an app of type script at reddit.com/prefs/apps, then save all four values.",
        "code": "co env set REDDIT_CLIENT_ID YOUR_ID --secret\nco env set REDDIT_CLIENT_SECRET YOUR_SECRET --secret\nco env set REDDIT_USERNAME YOUR_USERNAME --secret\nco env set REDDIT_PASSWORD YOUR_PASSWORD --secret"
      },
      {
        "name": "Check the account",
        "text": "Make sure the app signs in as you.",
        "code": "co reddit whoami"
      },
      {
        "name": "Preview a text post",
        "text": "Give the subreddit name without `r/`.\n\n```bash\nco reddit post test \"Release notes\" --text \"Version 2 is out\"\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Submit Reddit post\", \"body\": {\"sr\": \"test\", \"title\": \"Release notes\", \"kind\": \"self\", \"api_type\": \"json\", \"text\": \"Version 2 is out\"}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Submit a post",
        "text": "Use `--url` instead of `--text` for a link post. Check the subreddit's rules on automated posting first.",
        "code": "co reddit post test \"Release notes\" --url https://example.com --yes"
      }
    ],
    "faq": [
      [
        "Why does it say \"REDDIT_USERNAME is missing\"?",
        "That setting is not saved yet. The full message names the fix: `REDDIT_USERNAME is missing. Next: co env set REDDIT_USERNAME <value> --secret`"
      ],
      [
        "What if Reddit refuses the post?",
        "Reddit can refuse a post while answering HTTP 200. `co` reports that as an error instead of a success."
      ],
      [
        "A write timed out. Should I retry?",
        "Not right away. Writes are never retried automatically and may have gone through. Check the result in the service first."
      ],
      [
        "Where do I find more options?",
        "Run `co reddit --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "LinkedIn with Claude Code",
        "/guides/claude-code-linkedin"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "post to Reddit command line",
      "Reddit CLI",
      "submit Reddit post terminal"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "line-send-message-command-line",
    "title": "Send a LINE message from the command line",
    "seoTitle": "Send a LINE message from the command line | ConnectOnion",
    "description": "co line sends push and reply messages from a LINE Official Account bot in the terminal, and checks the bot's settings and webhook.",
    "answer": "`co line` talks through a LINE Official Account on the Messaging API. It cannot use your personal LINE account. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co line` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Save the channel access token",
        "text": "Issue a channel access token for your Messaging API channel in the LINE Developers console.",
        "code": "co env set LINE_CHANNEL_ACCESS_TOKEN YOUR_TOKEN --secret"
      },
      {
        "name": "Check the bot",
        "text": "`webhook` shows where events go. `co line` does not receive events itself, so user IDs and reply tokens must come from your own webhook.",
        "code": "co line bot\nco line webhook\nco line profile USER_ID"
      },
      {
        "name": "Preview a push",
        "text": "The message comes from a file or stdin. `printf` avoids a trailing line break.\n\n```bash\nprintf 'Your order has shipped.' > message.txt\nco line push USER_ID --input-file message.txt\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Send LINE message\", \"body\": {\"to\": \"USER_ID\", \"messages\": [{\"type\": \"text\", \"text\": \"Your order has shipped.\"}]}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Send or reply",
        "text": "The target can be a user, group or room ID. Pushes count toward the account's monthly message limit.",
        "code": "co line push USER_ID --input-file message.txt --yes\nco line reply REPLY_TOKEN --input-file message.txt --yes"
      }
    ],
    "faq": [
      [
        "Why does it say \"LINE_CHANNEL_ACCESS_TOKEN is missing\"?",
        "That setting is not saved yet. The full message names the fix: `LINE_CHANNEL_ACCESS_TOKEN is missing. Next: co env set LINE_CHANNEL_ACCESS_TOKEN <value> --secret`"
      ],
      [
        "A write timed out. Should I retry?",
        "Not right away. Writes are never retried automatically and may have gone through. Check the result in the service first."
      ],
      [
        "Where do I find more options?",
        "Run `co line --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Telegram from the command line",
        "/guides/send-telegram-message-command-line"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "send LINE message command line",
      "LINE CLI",
      "LINE Messaging API terminal"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "qq-bot-send-message-command-line",
    "title": "Send messages as a QQ bot from the command line",
    "seoTitle": "Send QQ bot messages from the command line | ConnectOnion",
    "description": "co qq lists the guilds and channels of an official QQ bot and sends text messages to a channel, group or user from the terminal.",
    "answer": "`co qq` works with a bot on Tencent's official bot platform. It cannot read or send from a personal QQ account. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co qq` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Save the bot credentials",
        "text": "Get the app ID and secret from q.qq.com.",
        "code": "co env set QQ_BOT_APP_ID YOUR_APP_ID --secret\nco env set QQ_BOT_SECRET YOUR_SECRET --secret"
      },
      {
        "name": "Find a channel",
        "text": "Guilds and the channels inside them each have IDs.",
        "code": "co qq bot\nco qq guilds\nco qq channels GUILD_ID"
      },
      {
        "name": "Preview a message",
        "text": "QQ restricts messages that are not replies, so pass the ID of the message you are answering when you can.\n\n```bash\nco qq send channel CHANNEL_ID --input-file message.txt --reply-to MSG_ID\n```\n\nPreview from our run:\n\n```text\n{\"preview\": \"Send QQ message\", \"target\": {\"channel\": \"CHANNEL_ID\"}, \"body\": {\"content\": \"Your order has shipped.\", \"msg_id\": \"MSG_ID\"}, \"next\": \"Repeat the same command with --yes to apply.\"}\n```"
      },
      {
        "name": "Send it",
        "text": "The first argument is `channel`, `group` or `user`. Group and user IDs are the openids from your bot's events.",
        "code": "co qq send channel CHANNEL_ID --input-file message.txt --reply-to MSG_ID --yes"
      }
    ],
    "faq": [
      [
        "Why does it say \"QQ_BOT_APP_ID is missing\"?",
        "That setting is not saved yet. The full message names the fix: `QQ_BOT_APP_ID is missing. Next: co env set QQ_BOT_APP_ID <value> --secret`"
      ],
      [
        "A write timed out. Should I retry?",
        "Not right away. Writes are never retried automatically and may have gone through. Check the result in the service first."
      ],
      [
        "Where do I find more options?",
        "Run `co qq --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Feishu with Claude Code",
        "/guides/claude-code-feishu"
      ],
      [
        "Store tokens with co env",
        "/cli/env"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "QQ bot CLI",
      "send QQ message command line",
      "QQ bot API"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "dingtalk-search-colleagues-cli",
    "title": "Look up DingTalk colleagues from the command line",
    "seoTitle": "Search DingTalk colleagues from the CLI | ConnectOnion",
    "description": "co dingtalk reads your DingTalk identity and searches colleagues through the official dws CLI, returning JSON for an agent or script.",
    "answer": "`co dingtalk` wraps two read-only lookups of the official `dws` CLI: who you are signed in as, and which colleagues match a name. It does not send messages. This command is experimental. If something fails, email aaron@openonion.ai with the command and what it printed, leaving out any token. We have not run the live account calls on this page; they follow the command's help.",
    "steps": [
      {
        "name": "Install the preview",
        "text": "`co dingtalk` is in the 1.9.9 preview, not the stable release.",
        "code": "pip install --pre connectonion"
      },
      {
        "name": "Install and sign in to dws",
        "text": "Follow the instructions in the [official dws repository](https://github.com/DingTalk-Real-AI/dingtalk-workspace-cli). `dws` keeps its own login, so there is no token to give `co`."
      },
      {
        "name": "Check who is signed in",
        "text": "Add `--profile NAME` if you use more than one `dws` profile.",
        "code": "co dingtalk whoami"
      },
      {
        "name": "Search for a colleague",
        "text": "All matches are returned as `dws` gave them. `co` never picks one for you.",
        "code": "co dingtalk people \"Alice\""
      }
    ],
    "faq": [
      [
        "What if dws is missing?",
        "The command exits 1 with `Install the official dws CLI before using this experiment.`"
      ],
      [
        "Where do I find more options?",
        "Run `co dingtalk --help`, or add `--help` after a subcommand."
      ]
    ],
    "related": [
      [
        "Feishu and Lark",
        "/cli/feishu"
      ],
      [
        "QQ bot",
        "/guides/qq-bot-send-message-command-line"
      ],
      [
        "All experimental connections",
        "/cli/experimental-integrations"
      ]
    ],
    "keywords": [
      "DingTalk CLI",
      "dws CLI",
      "search DingTalk colleagues"
    ],
    "updated": "2026-12-29",
    "checked": "Commands checked against the help of ConnectOnion 1.9.9a11, a preview. Errors and previews shown here were run; no account was connected."
  },
  {
    "slug": "read-sms-from-terminal",
    "title": "Read your Android text messages from the terminal with co sms",
    "seoTitle": "Read Android SMS from the terminal | ConnectOnion",
    "description": "Pair an Android phone running OpenOnion Messages and read its forwarded SMS in the terminal. Messages are encrypted and decrypted locally.",
    "answer": "`co sms` lets an agent or script read the text messages your Android phone forwards through the OpenOnion Messages app. They travel encrypted and are decrypted in your local process.",
    "steps": [
      {
        "name": "Get ready",
        "text": "Install the 1.9.9 preview this walkthrough was written on. If you have no project yet, create one and work inside its folder.",
        "code": "pip install --pre connectonion\nco create my-agent --yes\ncd my-agent"
      },
      {
        "name": "Pair the phone",
        "text": "**Not run in our test.** This step follows the command's help and reference. Install OpenOnion Messages on the Android phone. Scan the QR code, confirm that both screens show the same six digits, and approve. The pairing lasts 10 minutes by default.",
        "code": "co sms pair"
      },
      {
        "name": "Check paired phones",
        "text": "The phone receives an upload-only credential. Your agent's private key never leaves the project.\n\n```bash\nco sms devices\n```\n\nOur output with no phone paired:\n\n```text\nSMS devices: none\n```"
      },
      {
        "name": "Read messages",
        "text": "`co sms inbox` shows the 10 newest messages by default. Add `-n 20 --pending` for only unhandled ones, or `--json` for scripts. Reading does not mark anything as handled.\n\n```bash\nco sms inbox\n```\n\nOutput from our run:\n\n```text\nSMS inbox: no messages\n```"
      },
      {
        "name": "Revoke a phone",
        "text": "**Not run in our test.** This step follows the command's help and reference. Use the device ID from `devices`.",
        "code": "co sms devices revoke DEVICE_ID"
      }
    ],
    "faq": [
      [
        "Can I pair from a script with --json?",
        "`--json` turns off waiting, because a person should compare the code."
      ],
      [
        "Can I send SMS this way?",
        "No. `co sms` only pairs phones, reads messages and manages devices."
      ],
      [
        "Should an agent trust these messages?",
        "No. Anyone can text your number. The JSON output marks messages with `trusted: false`."
      ]
    ],
    "related": [
      [
        "co sms reference",
        "/cli/sms"
      ],
      [
        "Connect chat apps to an agent",
        "/guides/ai-agent-chat-apps"
      ]
    ],
    "keywords": [
      "read SMS from terminal",
      "SMS CLI",
      "Android SMS to computer",
      "co sms"
    ],
    "updated": "2026-12-29",
    "checked": "Checked against ConnectOnion 1.9.9a11. No phone was paired."
  }
]
