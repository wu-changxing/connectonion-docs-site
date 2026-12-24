---
title: "Claude Code oder Codex mit Microsoft Teams verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex im Terminal deine Teams-Chats lesen und Antworten entwerfen. Nur mit Geschäfts-, Schul- oder Unikonten. Nachrichten in Kanälen sind nicht dabei."
heading: "So verbindest du Claude Code oder Codex mit Microsoft Teams"
lead: "Lass Claude Code oder Codex im Terminal deine Teams-Chats lesen und Antworten entwerfen. Nur mit Geschäfts-, Schul- oder Unikonten. Nachrichten in Kanälen sind nicht dabei."
source: "308e5b0883b0"
anchors: ["install-co-and-sign-in","check-your-account","read-a-chat","reply-after-a-preview","ask-your-agent","faq","why-does-my-personal-account-fail","can-it-read-channel-posts","is-this-a-teams-bot","can-it-create-a-teams-meeting","do-i-need-a-microsoft-teams-mcp-server","is-there-a-skill-for-microsoft-teams","related"]
---

Melde dich mit `co auth microsoft` mit einem Geschäfts-, Schul- oder Unikonto an und führ dann `co teams check` aus. Claude Code oder Codex können deine Einzel-, Gruppen- und Besprechungschats lesen und nach einer Vorschau eine Nachricht in deinem Namen senden. Zwei Grenzen sind wichtig: Persönliche Microsoft-Konten funktionieren nicht, und in Teamkanälen lassen sich nur die Kanalnamen lesen, nicht die Nachrichten.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und anmelden

Nimm die vollständige Anmeldung. Bei `--core` fehlt Teams.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. Dein Konto prüfen

Der Befehl nennt die Art des Kontos und zeigt, welche Teams-Berechtigungen du hast. Fehlt eine, muss sie eventuell dein Administrator genehmigen.

```bash
co teams check
```

## 3. Einen Chat lesen

Der erste Befehl listet die Chats mit Nummern auf. Nachrichten werden ausgegeben, die älteste zuerst.

```bash
co teams chats --unread --since 7d
co teams read 1 --limit 50
```

![co teams --help listet chats, read, send, teams und channels auf und sagt, dass send standardmäßig eine Vorschau zeigt](/guides-img/microsoft-teams.png)

## 4. Nach einer Vorschau antworten

Ohne `--yes` wird nichts gesendet. Prüf in der Vorschau den Namen des Chats.

```bash
co teams send 1 "The build is green."
co teams send 1 "The build is green." --yes
```

## 5. Deinen Agenten fragen

Zum Beispiel: „Lies meine ungelesenen Teams-Chats dieser Woche, liste die Fragen auf, die ich noch nicht beantwortet habe, und entwirf zu jeder eine Antwort.“

## Häufige Fragen

### Warum klappt es mit meinem persönlichen Konto nicht?

Microsoft bietet die Teams-API nur für Geschäfts-, Schul- und Unikonten an. `co teams check` sagt das und bricht ab.

### Kann der Agent Beiträge in Kanälen lesen?

Nein. Diese Berechtigung muss laut Microsoft ein Tenant-Administrator genehmigen. `co teams channels` listet deshalb nur die Namen auf.

### Ist das ein Teams-Bot?

Nein. Der Befehl handelt als du, und die anderen sehen deinen Namen an der Nachricht. Auf neue Nachrichten wartet er nicht.

### Kann er eine Teams-Besprechung erstellen?

Ja, mit `co outlook calendar teams`. Siehe die [Outlook-Anleitung](/guides/claude-code-outlook).

### Brauche ich einen MCP-Server für Microsoft Teams?

Nein. `co teams` ist ein gewöhnlicher Befehl. `co teams --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Microsoft Teams?

Noch nicht. Bitte deinen Agenten, `co teams --help` zu lesen. Dort ist jede Option erklärt.

## Verwandte Seiten

- [Referenz zu co teams](/cli/teams)
- [Claude Code oder Codex mit Outlook verbinden](/guides/claude-code-outlook)
- [Claude Code oder Codex mit OneDrive verbinden](/guides/claude-code-onedrive)

Aktualisiert am 23.12.2026. Die Kontoprüfung haben wir mit ConnectOnion 1.9.9a5 ausgeführt. Sie hat ein persönliches Konto wie beschrieben abgelehnt. Die anderen Befehle haben wir mit dem Hilfetext abgeglichen.
