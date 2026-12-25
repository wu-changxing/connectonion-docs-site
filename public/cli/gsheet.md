# Google Sheets CLI (co gsheet)

Use `co gsheet` to find pending orders in Google Sheets and change just the status of one order. The command is available only in the 1.9.9 preview.

## gsheet CLI quick start

Install the 1.9.9 preview and sign in through your browser. If you already use `co gdrive`, skip `co auth google`.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## Commands

Find the spreadsheet with `list`. The examples use a spreadsheet called `Orders` with columns named `order` and `status`. Use `--tab` to select a tab, `--range` to read a block of cells or `--where` to match a column value.

```bash
co gsheet read "Orders" --tab Sales
co gsheet read "Orders" --range A1:F50
co gsheet read "Orders" --where status=pending
```

Before changing an order, check its ID and use the `_row` from the result. **Both `append` and `update` write immediately without a preview.** Try these independent examples on a copy. Replace `7` with the row you checked.

```bash
co gsheet append "Orders" --row '{"order":"DD-001","status":"pending"}'
co gsheet update "Orders" --row 7 --set status=shipped
```

- Use a URL, ID or exact title. If the title matches several spreadsheets,
  choose one of the IDs in the error message.
- `read` prints one JSON object per row, with `_row`, the row number to give
  `update`. Empty rows are left out. `--range A1:F50` reads plain rows instead.
- `append` and `update` take column names from row 1. An unknown column is
  refused and nothing is written. `update` changes only the cells named with
  `--set`, and row 1 cannot be changed with it.
- Values are entered as if typed into the Sheet, so `=SUM(B2:B9)` stays a
  formula and `1200` becomes a number.

## Use it from Claude Code, Codex or another agent

Ask the agent to run `co gsheet read "Orders" --where status=pending` and show each order ID alongside `_row`. Require your approval before it changes a status.

## gsheet CLI vs Google Sheets MCP / gws

An agent with shell access can run `co gsheet` directly. For Google Sheets MCP, check which server your client uses. The community `gws` CLI requires a Google Cloud project for OAuth.

## FAQ

### Is there a gsheet CLI? Which version do I need?

Yes. ConnectOnion includes `co gsheet` in the 1.9.9 preview only.

### Do I need a Google Cloud project?

Run `co auth google` and approve access in the browser. Sheets uses the same sign-in as `co gdrive`.

## See also

- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
