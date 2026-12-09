---
title: Why REM skips the Gmail scan for WeChat contacts without email
date: 2026-12-08
description: When a WeChat contact has no email address, REM uses the chat and saved evidence without listing the whole Gmail account.
tags: [REM, Design, WeChat]
---

# Why REM skips the Gmail scan for WeChat contacts without email

The first night after WeChat contacts joined the notebook, nothing got
investigated. The log showed 35 pages set aside after ten minutes each while looking for messages
in Gmail. No investigation finished that night.

Each of these pages had a display name and a WeChat id, and no email
address. The mail search has three ways to ask a mailbox for someone: by
address, by domain, or, failing both, by reading the header of every message
in the window and keeping the ones that mention the name. The last way was
written for people mapped from mail whose page only kept a name. For a
mailbox of fifteen thousand messages it is slow. Short WeChat nicknames also match unrelated words in mail headers.

A WeChat contact's mail, if there is any, is found once an address is known.
Until then the investigation reads what the notebook already holds and the
chat itself, and its coverage line says why the mailbox was not asked. A
person mapped from mail by name keeps the old search.

What was measured: 1,002 of the 1,008 WeChat pages on the real notebook have
no address, so at ten minutes each the queue would have spent weeks of
nights on them. With the change, the regression test's mailbox is never
listed.

[Release notes for 1.9.8a9](/releases/1.9.8a9).
