---
title: "Claude Code oder Codex mit Discord verbinden | ConnectOnion"
description: "Richte mit co discord setup einen Discord-Bot ein. Danach können Claude Code oder Codex Kanäle lesen, Nachrichten posten und einen Server verwalten. Änderungen zeigen eine Vorschau, bis du bestätigst."
heading: "So verbindest du Claude Code oder Codex mit Discord"
lead: "Richte mit co discord setup einen Discord-Bot ein. Danach können Claude Code oder Codex Kanäle lesen, Nachrichten posten und einen Server verwalten. Änderungen zeigen eine Vorschau, bis du bestätigst."
source: "0e64513f094b"
anchors: ["install-connectonion","save-the-bot-token","add-the-bot-to-your-server","read-a-channel","post-a-message-preview-first","give-the-skill-to-claude-code-and-codex","faq","which-commands-send-immediately","can-i-use-my-own-discord-account-instead-of-a-bot","can-the-agent-moderate-a-server","does-it-need-a-public-address","related"]
---

Erstelle im Discord Developer Portal einen Bot, führ `co discord setup --yes` aus und füg sein Token ein. Öffne dann den Installationslink, um den Bot auf deinen Server zu holen. Claude Code oder Codex können Kanäle lesen und mit deiner Bestätigung Nachrichten posten sowie Kanäle, Rollen und Mitglieder verwalten. Änderungen am Server zeigen eine Vorschau, bis du `--yes` anhängst. `co discord` ist experimentell.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. ConnectOnion installieren

Das Bot-Token bleibt auf deinem Computer.

```bash
pip install connectonion
```

## 2. Das Bot-Token speichern

Leg im [Discord Developer Portal](https://discord.com/developers/applications) eine Anwendung an und kopiere das Token von ihrer Seite „Bot“. Der erste Befehl zeigt, wo das Token gespeichert wird. Der zweite fragt es mit verdeckter Eingabe ab und prüft es.

```bash
co discord setup
co discord setup --yes
```

## 3. Den Bot auf deinen Server holen

Öffne den Installationslink, den dieser Befehl ausgibt. Er verlangt keine zusätzlichen Rechte. Vergib also in den Servereinstellungen nur, was du brauchst.

```bash
co discord bot
co discord server list
```

## 4. Einen Kanal lesen

Setz statt dieser IDs die aus deinen eigenen Ergebnissen ein.

```bash
co discord channel list <server-id>
co discord channel history <channel-id>
```

## 5. Eine Nachricht posten, erst als Vorschau

Ohne `--yes` wird nichts gesendet. Genau darum solltest du deinen Agenten bitten: um eine Vorschau, die du freigibst.

```bash
co discord channel send <channel-id> "Release 2.1 is out"
co discord channel send <channel-id> "Release 2.1 is out" --yes
```

## 6. Claude Code und Codex den Skill geben

Frag danach zum Beispiel: „Fass die heutigen Nachrichten im Support-Kanal zusammen.“

```bash
co skills link --only co-discord
```

## Häufige Fragen

### Welche Befehle senden sofort?

`co discord send` und `co discord reply`. Sie haben keine Vorschau. Die Befehle für Server, Kanäle, Rollen, Mitglieder und Einladungen zeigen eine, bis du `--yes` anhängst.

### Kann ich statt eines Bots mein eigenes Discord-Konto nehmen?

Discord verbietet es, ein persönliches Konto zu automatisieren, und kann es schließen. Nimm einen Bot.

### Kann der Agent einen Server moderieren?

Ja, im Rahmen der Rechte, die du vergibst. Er kann Mitglieder auflisten, Rollen ändern, Timeouts setzen sowie Leute kicken oder bannen. Um eine Rolle zu ändern, muss die eigene Rolle des Bots darüber stehen.

### Braucht er eine öffentliche Adresse?

Nein. Der Bot verbindet sich von deinem Computer aus mit Discord.

## Verwandte Seiten

- [Referenz zu co discord](/cli/discord)
- [Claude Code oder Codex mit Slack verbinden](/guides/claude-code-slack)
- [Einen KI-Agenten mit anderen Chat-Apps verbinden](/guides/ai-agent-chat-apps)

Aktualisiert am 22.12.2026. Befehle mit dem Hilfetext von ConnectOnion 1.9.8 abgeglichen.
