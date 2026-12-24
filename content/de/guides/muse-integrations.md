---
title: "Muse mit Apps verbinden: CLI-Befehle je App | ConnectOnion"
description: "Finde den ConnectOnion-Befehl für WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu oder Lark und Google Drive. Prüf, wo jeder Befehl laufen kann."
heading: "Welche Apps kann ich mit Muse und ConnectOnion nutzen?"
lead: "Finde den ConnectOnion-Befehl für WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu oder Lark und Google Drive. Prüf, wo jeder Befehl laufen kann."
source: "3e937684db7a"
anchors: ["check-where-the-command-will-run","choose-a-chat-account","find-mail-or-files","check-a-team-inbox","do-i-need-a-muse-mcp-server-or-skill","choose-an-app","linux-and-muse-skills","faq","does-installing-co-give-muse-access-to-my-accounts","can-a-cloud-agent-read-my-macs-wechat-history","related"]
---

Wenn du Muse mit Apps verbinden willst, prüf zuerst, ob dein Agent auf dem Computer mit Zugriff auf die App einen Terminalbefehl ausführen kann. Ob Muse Zugriff auf eine Shell hat, haben wir nicht geprüft. Die Befehle unten laufen in ConnectOnion und fügen Muse keine nativen Konnektoren hinzu.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Prüfen, wo der Befehl laufen wird

Installiere auf dem Computer, den du kontrollierst. Führ `co commands` selbst aus und stell dann in deinem Agenten dieselbe Anfrage. Wenn er die Befehlsliste nicht zurückgeben kann, nimm das Terminal oder einen Agenten mit Shell-Zugriff. Folge der Einrichtungsanleitung der jeweiligen App, bevor du auf ein Konto zugreifst.

```bash
pip install connectonion
co init
co commands
```

## 2. Ein Chat-Konto wählen

[Muse und WeChat](/guides/muse-wechat) behandelt [`co wechat`](/cli/wechat), nur unter macOS. Der Befehl kann lokale Chats auflisten, lesen und durchsuchen und Kontakte nachschlagen. Er kann nicht senden, antworten oder löschen.

[Muse und WhatsApp](/guides/muse-whatsapp) erklärt, wie `co whatsapp` ein verknüpftes Gerät hinzufügt. Nimm eine separate Nummer, nie eine private oder die Hauptnummer von jemandem aus deiner Firma. Das verknüpfte Gerät kann jeden Chat des Kontos sehen. Den normalen WhatsApp-Client zu automatisieren verstößt gegen die Business Messaging Policy von WhatsApp, und Meta kann die Nummer sperren. Lies die [Warnung zur WhatsApp-CLI](/cli/whatsapp), bevor du etwas verknüpfst.

## 3. Mails oder Dateien finden

Um einen Beleg zu finden, listest du die letzten Nachrichten mit [Gmail](/cli/gmail) (`co gmail inbox`) oder [Outlook](/cli/outlook) (`co outlook inbox`) auf. Wenn der Beleg eine geteilte Datei ist, listest du mit `co gdrive` die letzten Dateien in [Google Drive](/cli/gdrive) auf.

## 4. Einen Team-Posteingang prüfen

Wenn der Bot eingerichtet ist, listest du ungelesene Nachrichten mit [Slack](/cli/slack) (`co slack ls`), [Telegram](/cli/telegram) (`co telegram ls`) oder [Feishu](/cli/feishu) (`co feishu ls`) auf. Für Lark nimmst du `co lark ls`.

## 5. Brauche ich einen MCP-Server oder Skill für Muse?

Fang mit der CLI für die App an, die du brauchst. Ein Agent mit Shell-Zugriff kann sie direkt ausführen. `co skills link` verlinkt die mitgelieferten Skills von ConnectOnion in Claude Code und Codex. Muse richtet der Befehl nicht ein. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

## 6. Anleitungen nach App

[Feishu/Lark](/guides/muse-feishu) · [Google Drive](/guides/muse-google-drive) · [Gmail](/guides/muse-gmail) · [Browser](/guides/muse-browser) · [Google Calendar](/guides/muse-google-calendar) · [Outlook](/guides/muse-outlook) · [Telegram](/guides/muse-telegram) · [Slack](/guides/muse-slack) · [Notion](/guides/muse-notion)

## 7. Linux und Muse-Skills

Installiere co unter Linux auf dem Rechner, auf dem die Befehle laufen. Kopiere für Muse und Muse Code den Skill wie unten gezeigt oder schicke Muse den Ordnerlink im Chat mit der Bitte um Installation. Shell-Zugriff entsteht dadurch nicht.

```bash
git clone https://github.com/openonion/connectonion.git
mkdir -p ~/.muse/skills
cp -R connectonion/skills/connectonion-cli ~/.muse/skills/
```

## Häufige Fragen

### Bekommt Muse durch die Installation von co Zugriff auf meine Konten?

Nein. Du musst die App trotzdem autorisieren und dem Agenten erlauben, den Befehl auf diesem Computer auszuführen.

### Kann ein Cloud-Agent den WeChat-Verlauf auf meinem Mac lesen?

Nur wenn er den Befehl auf dem angemeldeten Mac ausführen kann. co auf einem Cloud-Computer zu installieren gibt ihm allein noch keinen Zugriff auf diese Dateien.

## Verwandte Seiten

- [Muse und WhatsApp](/guides/muse-whatsapp)
- [Muse und WeChat](/guides/muse-wechat)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)

Aktualisiert am 24.12.2026. Befehle mit der Hilfe der ConnectOnion-CLI und den App-Anleitungen abgeglichen. Ob sich co aus Muse ausführen lässt, haben wir nicht getestet.
