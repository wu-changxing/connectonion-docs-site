---
title: "Hermes Agent per CLI mit deinen Apps verbinden | ConnectOnion"
description: "Zeig Hermes Agent mit einer Einstellung die co-Skills. Dann kann er aus seiner Shell Gmail, Slack, Notion und mehr nutzen. Und was du vor dem Einsatz von Cronjobs wissen solltest."
heading: "So verbindest du Hermes Agent mit Gmail, Slack, Notion und anderen Apps"
lead: "Zeig Hermes Agent mit einer Einstellung die co-Skills. Dann kann er aus seiner Shell Gmail, Slack, Notion und mehr nutzen. Und was du vor dem Einsatz von Cronjobs wissen solltest."
source: "b292777e4ad8"
anchors: ["install-co-and-link-its-skills","tell-hermes-where-the-skills-are","check-that-they-appear","ask-for-something","keep-scheduled-jobs-careful","faq","can-hermes-change-the-co-skills","hermes-already-connects-to-whatsapp-and-slack-why-use-co","which-model-does-it-need","related"]
---

Hermes Agent bewahrt seine Skills in `~/.hermes/skills` auf und sieht nicht im Ordner von Claude Code nach. Installiere ConnectOnion, führ `co skills link` aus und trag dann `~/.claude/skills` bei `skills.external_dirs` in `~/.hermes/config.yaml` ein. Danach listet Hermes die `co`-Skills auf und kann mit seinem Terminal-Tool `co` für deine Apps ausführen.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und die Skills verlinken

Verbinde auch eine App, zum Beispiel mit `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Hermes sagen, wo die Skills liegen

Trag das in `~/.hermes/config.yaml` ein. Wenn die Datei schon einen Abschnitt `skills:` hat, füg dort nur die letzten beiden Zeilen hinzu.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 3. Prüfen, ob sie auftauchen

In der Spalte source steht `external` bei Skills, die Hermes aus einem anderen Ordner liest.

```bash
hermes skills list | grep co-
```

![hermes skills list zeigt sechzehn co-Skills mit source external und status enabled](/guides-img/hermes.png)

## 4. Um etwas bitten

Im Terminal öffnet `-q` einen Chat mit deiner Frage. Häng `--oneshot` an, damit Hermes antwortet und sich beendet.

```bash
hermes chat --oneshot -q "Use co to list my unread Gmail and tell me what needs a reply."
```

## 5. Bei geplanten Jobs vorsichtig bleiben

Hermes kann Jobs nach Zeitplan ausführen. Standardmäßig lehnt er Befehle ab, die er für gefährlich hält, wenn niemand da ist, der sie freigibt. Diese Prüfung achtet auf riskante Shell-Befehle. Verlass dich also nicht darauf, dass sie eine E-Mail aufhält. Gib einem geplanten Job Anweisungen, die nur lesen.

## Häufige Fragen

### Kann Hermes die co-Skills ändern?

Ja. In seiner Doku steht, dass ein externer Ordner nicht schreibgeschützt ist. Wenn er einen Skill bearbeitet, führ `co skills link` noch einmal aus oder installiere ConnectOnion neu, um das Original zurückzubekommen.

### Hermes verbindet sich schon mit WhatsApp und Slack. Wozu dann co?

Mit den eigenen Chat-Anbindungen von Hermes sprichst du aus diesen Apps mit Hermes. Mit `co` arbeitet Hermes mit deinen Konten: deine Mails durchsuchen, eine Drive-Datei lesen oder deinen Kalender prüfen.

### Welches Modell braucht er?

Jedes Modell, das du in Hermes eingerichtet hast und das sein Terminal-Tool benutzen kann.

## Verwandte Seiten

- [DeepSeek Harness mit Telegram und GitHub](/guides/deepseek-harness-integrations)
- [Hermes Agent mit WeChat verbinden](/guides/hermes-agent-wechat)
- [Hermes Agent mit Feishu verbinden](/guides/hermes-agent-feishu)
- [Hermes Agent mit Gmail verbinden](/guides/hermes-agent-gmail)
- [OpenCode mit deinen Apps verbinden](/guides/connect-opencode-to-apps)
- [Alle App-Anleitungen](/guides)
- [Was ist ein Agent-CLI-Harness?](/guides/what-is-an-agent-cli-harness)

Aktualisiert am 22.12.2026. Dass die Skills gefunden werden, haben wir mit Hermes Agent 0.23.4 geprüft. Einen vollständigen Lauf mit einem Modell haben wir auf Hermes noch nicht aufgezeichnet.
