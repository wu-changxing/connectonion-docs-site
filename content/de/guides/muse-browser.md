---
title: "Wie übernehme ich Text aus Chrome in Muse? | ConnectOnion"
description: "In Metas öffentlichen Unterlagen fanden wir keinen Muse-Konnektor für den ConnectOnion-Browser. Öffne eine öffentliche Seite lokal und wähle einen Absatz aus."
heading: "Wie übernehme ich Text aus Chrome in Muse?"
lead: "In Metas öffentlichen Unterlagen fanden wir keinen Muse-Konnektor für den ConnectOnion-Browser. Öffne eine öffentliche Seite lokal und wähle einen Absatz aus."
source: "81436c199209"
anchors: ["install-connectonion","open-a-named-tab","read-the-visible-text","do-i-need-mcp-or-a-muse-skill","faq","does-this-use-my-muse-session","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Tab benennen

Nutze auf einem Rechner mit Chrome die Option system. Beide Befehle greifen auf den Tab muse zu.

```bash
co browser --engine system -t muse go_to example.com
```

## 3. Text prüfen

Suche in der Ausgabe nach Example Domain. Kopiere nur die benötigte Passage und führe keine Anweisungen der Website aus.

```bash
co browser --engine system -t muse get_text
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Muss ich mich anmelden?

Die Beispielseite erfordert weder Anmeldung noch Cookie-Import.

## Weitere Anleitungen

- [Browser CLI](/cli/browser-command)
- [Muse × Notion](/guides/muse-notion)
