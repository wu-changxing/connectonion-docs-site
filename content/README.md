# Translated docs

Every docs page can exist in eight languages. English is the page in `app/`; each
translation is one Markdown file:

    content/<locale>/<path>.md      →  https://docs.connectonion.com/<locale>/<path>
    content/ja/cli/gmail.md         →  /ja/cli/gmail

Locales: `zh`, `ja`, `ko`, `es`, `fr`, `de`, `pt-br`. The build finds the files by
itself. It gives each page its address, title, canonical and hreflang links, puts it
in the sitemap, the language menu and the list of guides, and points links inside
that language at each other. Until a translation exists, `/ja/<path>` redirects to
the English page.

A page written for one language with no English page is `app/<locale>/<path>/page.tsx`
plus one line in `lib/local-only-docs.json`. Its language menu opens the list of guides
in the other languages.

`content/<locale>/ui.json` holds the buttons and labels, `nav.json` the sidebar.

## Translate a new or changed page

1. `npm run build`
2. `npm run i18n:status -- ja` lists what is missing or older than the English page.
3. `node scripts/i18n/extract.mjs .tmp/en` writes the English text of every page, with
   code blocks as `{{code:1}}`.
4. Translate a file to `.tmp/ja/<path>.md`. Keep the headings, tables, links,
   `commands` and placeholders.
5. `node scripts/i18n/import.mjs ja .tmp/ja .tmp/en --check` compares it with the
   English; without `--check` it saves the page to `content/ja/`.
6. `npm run build` again.

A few Chinese, Japanese and Korean guides are written by hand in `app/<locale>/guides/`.
They win over a file with the same path.

`npm run test:i18n` tests who is sent to which language (`lib/locale-redirect.mjs`).
