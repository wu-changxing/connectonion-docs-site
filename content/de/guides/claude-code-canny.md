---
title: "Claude Code oder Codex mit Canny-Feedback verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex im Terminal deine meistgewählten Canny-Wünsche lesen, Duplikate finden, antworten und einen Status ändern, immer erst mit Vorschau."
heading: "So verbindest du Claude Code oder Codex mit Canny-Feedback"
lead: "Lass Claude Code oder Codex im Terminal deine meistgewählten Canny-Wünsche lesen, Duplikate finden, antworten und einen Status ändern, immer erst mit Vorschau."
source: "77814bc452e0"
anchors: ["install-co","save-your-api-key","see-what-people-want-most","change-a-status","ask-your-agent","faq","will-it-email-my-customers-by-accident","can-it-reply-only-to-my-team","can-it-publish-a-changelog","what-can-someone-do-with-the-api-key","do-i-need-a-canny-mcp-server","is-there-a-skill-for-canny","related"]
---

Speichere deinen geheimen Canny-API-Schlüssel mit `co env set CANNY_API_KEY`. Danach können Claude Code oder Codex mit `co canny` Beiträge nach Stimmen auflisten, die Kommentare lesen, Duplikate finden, antworten, einen Status ändern und einen Changelog-Eintrag entwerfen. Jede Änderung zeigt eine Vorschau, bis der Befehl `--yes` enthält. Darin steht auch, wie viele Abstimmende eine E-Mail bekämen.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren

Du brauchst ein Admin-Konto in Canny.

```bash
pip install connectonion
co init
co skills link
```

## 2. Deinen API-Schlüssel speichern

Kopiere ihn in Canny unter Settings und dann API. Die zweite und dritte Zeile brauchst du nur für Antworten und Statusänderungen, weil Canny festhält, von wem sie stammen.

```bash
co env set CANNY_API_KEY <key> --secret
co canny check --email you@example.com
co env set CANNY_USER_ID <id>
```

## 3. Sehen, was die Leute am meisten wollen

Jede Zeile beginnt mit der ID des Beitrags. Diese ID erwarten die anderen Befehle.

```bash
co canny posts --status open --sort score -n 5
co canny post <post-id>
```

![co canny --help sagt, dass status, comment und changelog create ohne --yes nur eine Vorschau zeigen](/guides-img/canny.png)

## 4. Einen Status ändern

Die Vorschau zeigt die Zahl der Stimmen und wer eine E-Mail bekäme. `--notify` verschickt die E-Mail.

```bash
co canny status <post-id> planned --comment "On the roadmap for March" --notify
```

## 5. Deinen Agenten fragen

Probier im Code-Ordner deines Produkts: „Lies die zehn offenen Wünsche mit den meisten Stimmen, sag mir, welche der Code schon unterstützt, und entwirf dafür eine Antwort.“

## Häufige Fragen

### Bekommen meine Kunden aus Versehen E-Mails?

Nur wenn der Befehl sowohl `--notify` als auch `--yes` enthält. Lass `--notify` weg, um einen Status still zu ändern.

### Kann der Agent nur meinem Team antworten?

Ja. `co canny comment` mit `--internal` hält den Kommentar in deinem Team.

### Kann er einen Changelog veröffentlichen?

Er speichert einen Entwurf. Mit `--publish` und `--yes` wird er öffentlich. Bei Einträgen, die so entstehen, schickt Canny den Abonnenten keine E-Mail.

### Was kann jemand mit dem API-Schlüssel anstellen?

Es ist ein geheimer Schlüssel für dein Canny-Konto. Speichere ihn mit `--secret` und füge ihn nicht in einen Chat ein.

### Brauche ich einen MCP-Server für Canny?

Nein. `co canny` ist ein gewöhnlicher Befehl. `co canny --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Canny?

Ja, `co-canny`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co canny` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Referenz zu co canny](/cli/canny)
- [Claude Code oder Codex ohne MCP-Server mit Linear verbinden](/guides/claude-code-linear)
- [Claude Code oder Codex ohne MCP-Server mit Slack verbinden](/guides/claude-code-slack)

Aktualisiert am 23.12.2026. Die Verbindungsprüfung haben wir mit ConnectOnion 1.9.9a5 ausgeführt. Die anderen Befehle haben wir mit dem Hilfetext von 1.9.8 und 1.9.9a5 abgeglichen.
