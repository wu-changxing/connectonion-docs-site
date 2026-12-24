---
title: "Outlook-E-Mails per CLI senden | ConnectOnion"
description: "Melde dich mit co auth microsoft an und sende, entwirf, plane oder beantworte Mails mit co outlook. Ein KI-Agent nutzt dieselben Befehle. Fang mit --draft an, wenn du selbst senden willst."
heading: "So sendest du Outlook-E-Mails per CLI oder mit einem KI-Agenten"
lead: "Melde dich mit co auth microsoft an und sende, entwirf, plane oder beantworte Mails mit co outlook. Ein KI-Agent nutzt dieselben Befehle. Fang mit --draft an, wenn du selbst senden willst."
source: "5575ffe9d4b5"
anchors: ["install-co-and-sign-in","send-a-message","save-a-draft-instead","schedule-or-cancel","reply-in-the-thread","let-an-agent-draft-and-keep-send-behind-approval","faq","how-do-i-send-outlook-email-from-the-terminal","can-an-ai-agent-send-the-mail","how-do-i-send-a-saved-draft","does-a-personal-outlookcom-account-work","related"]
---

Führ `co auth microsoft` aus und dann `co outlook send` mit Empfänger, Betreff und Text. Mit `--draft` wird die Nachricht in Outlook unter „Entwürfe“ gespeichert und nicht gesendet. `--at` plant den Versand. `co outlook reply` antwortet im Verlauf. Ein KI-Agent, der einen Terminalbefehl ausführen kann, nutzt genau diese Befehle. `co outlook send` ohne `--draft` sendet in deinem Namen.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und anmelden

`--core` fragt nur nach Mail, Kalender, Kontakten und Personen. Die vollständige Anmeldung fragt zusätzlich nach OneNote, OneDrive, Teams und To Do. Um einen Entwurf oder eine geplante Nachricht zu senden, brauchst du den Scope Mail.ReadWrite aus `co auth microsoft`.

```bash
pip install connectonion
co init
co auth microsoft --core
```

## 2. Eine Nachricht senden

Alle drei Argumente sind Pflicht: Empfänger, Betreff, Text. `--cc` und `--bcc` nehmen durch Kommas getrennte Adressen. `--attach` kannst du mehrmals angeben. Das Sendelimit von Graph liegt bei etwa 3 MB für alle Anhänge zusammen.

```bash
co outlook send bob@example.com "Subject line" "Body text"
co outlook send bob@example.com "Report" "See attached." --attach report.pdf
```

## 3. Stattdessen einen Entwurf speichern

`--draft` legt die Nachricht in Outlook unter „Entwürfe“ ab und gibt einen Link aus. Dieser Befehl sendet sie nie. `--draft` zusammen mit `--at` wird abgelehnt. Ruf die Liste der Entwürfe ab und sende oder lösche dann mit der Nummer aus `co outlook drafts`.

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook drafts
co outlook send-draft 1
co outlook delete-draft 2
```

## 4. Versand planen oder abbrechen

`--at` nimmt `+30m`, `+2h` oder eine ISO-Zeit in UTC. Die Nachricht wartet bei den geplanten Sendungen, bis du sie abbrichst oder Exchange sie sendet.

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook scheduled
co outlook cancel 1
```

## 5. Im Verlauf antworten

Eine Zeilennummer braucht die Listing-ID aus `inbox` oder `search`. `--all` antwortet allen, die im Original unter An und Cc stehen. Mit `reply --draft` wird die Antwort nicht gesendet.

```bash
co outlook inbox
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
```

## 6. Den Agenten entwerfen lassen und das Senden an eine Freigabe binden

Bitte den Agenten, `--draft` zu nutzen und dir den Befehl zu zeigen. Einen langen Text kannst du als `-` übergeben, dann liest der Befehl von stdin: `co outlook send alice@example.com "Weekly update" - < body.txt`.

## Häufige Fragen

### Wie sende ich eine Outlook-E-Mail aus dem Terminal?

Nach `co auth microsoft` führst du `co outlook send` mit Empfänger, Betreff und Text aus. Das sendet sofort, außer du hängst `--draft` oder `--at` an.

### Kann ein KI-Agent die Mail senden?

Ja, wenn er `co outlook send` ausführen kann. Die Mail geht vom angemeldeten Konto aus raus. Nimm besser `--draft`, bis du den Text geprüft hast.

### Wie sende ich einen gespeicherten Entwurf?

`co outlook drafts` listet nicht gesendete Entwürfe auf. `co outlook send-draft 1` sendet Entwurf 1 so, wie er jetzt in Outlook steht. Mit `--at +2h` planst du diesen Entwurf.

### Funktioniert ein privates Outlook.com-Konto?

Ja, für Mails. Teams-Meetings sind die Ausnahme und brauchen ein Geschäfts-, Schul- oder Unikonto. Siehe die [Outlook-Anleitung](/guides/claude-code-outlook).

## Verwandte Seiten

- [Claude Code oder Codex mit Outlook verbinden](/guides/claude-code-outlook)
- [Referenz zu co outlook](/cli/outlook)
- [Einen KI-Agenten mit Gmail und Outlook verbinden](/guides/ai-agent-gmail)
- [中文版：命令行发送 Outlook 邮件](/zh/guides/send-outlook-email-cli)

Aktualisiert am 23.12.2026. Die Befehle haben wir mit public/cli/outlook.md und der Outlook-Anleitung auf dieser Website abgeglichen. Für diese Seite haben wir keine echte Nachricht gesendet.
