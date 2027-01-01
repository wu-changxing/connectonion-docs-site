---
title: "Alle co-Befehle: das Agent-CLI-Harness | ConnectOnion"
description: "Alle 42 co-Befehle mit ihren Unterbefehlen, erzeugt aus co commands: Gmail, Outlook, WhatsApp, Telegram, Discord, ein echter Browser, Drive, SSH zu deinen Servern, Claude Code und mehr."
heading: "Alle co-Befehle"
source: "8fb4a8d2405b"
anchors: ["identity-amp-account","mail-amp-calendar","chat-apps","browser-amp-network","files-amp-media","coding-agents-amp-memory","build-amp-test","run-amp-ship"]
---

ConnectOnion ist das Agent-CLI-Harness: 42 Hauptbefehle mit einem gemeinsamen Präfix, `co`. Diese Seite wird aus `co commands` in Version 1.8.8 erzeugt. Von dort stammen auch die Kurzbeschreibungen, hier übersetzt. Mit `co commands` siehst du dieselbe Liste in deinem Terminal, und an jeden Befehl kannst du `--help` anhängen.

Um aus einem Skript oder Agenten im Web zu suchen oder eine Seite als Markdown zu lesen, nutze die [Websuche-CLI für KI-Agenten](/cli/search).

```bash
pip install connectonion
co init          # your agent's keypair and 0x address
co auth          # sign in; $5 of model credit, no API key
co commands      # this page, in your terminal
```

## Identität und Konto

| Befehl | Was er macht | Unterbefehle |
| --- | --- | --- |
| [`co init`](/cli/init) | Richtet die globale ~/.co/keys.env ein. Für ein Projekt nimmst du co init ./. | — |
| [`co setup`](/cli/setup) | Richtet dein globales ~/.co/ ein: Identität, agent.json und Skill-Bibliothek. | — |
| [`co auth`](/cli/auth) | Bei OpenOnion anmelden (login, status, logout) oder einen Dienst verbinden. | login · status · logout · google · microsoft · feishu · lark |
| `co keys` | Zeigt Schlüssel und Zugangsdaten des Agenten. | — |
| [`co env`](/cli/env) | Einstellungen in der ausgewählten env-Datei anzeigen, setzen und entfernen (global ~/.co/keys.env, sofern kein --env-file angegeben ist). | show · path · get · set · rotate · unset |
| `co status` | Prüft Quellen der Zugangsdaten, Kontostatus und Deployments. | — |
| `co trust` | Vertrauenslisten verwalten (Kontakte, Whitelist, Blocklist, Admins) | list · level · add · remove · block · unblock · admin |
| `co transfer` | Guthaben an die Adresse eines anderen Agenten senden (nicht umkehrbar, fragt vorher nach) oder Übertragungen auflisten. | — |
| `co doctor` | Installation auf Probleme prüfen. | — |
| `co commands` | Listet jeden Befehl samt Unterbefehlen auf, je eine Zeile mit Kurzbeschreibung. | — |
| `co reset` | Konto zurücksetzen (löscht Daten). | — |

## Mail und Kalender

| Befehl | Was er macht | Unterbefehle |
| --- | --- | --- |
| [`co email`](/cli/email) | E-Mails über die Adresse des Agenten senden und lesen | send · inbox · read · addresses · default · name · share · unshare · upgrade · sent |
| [`co gmail`](/cli/gmail) | E-Mails über dein Gmail-Konto senden und lesen. | inbox · read · reply · send · sent · search · mark · archive · star · attachments · download · unanswered · draft · label |
| [`co outlook`](/cli/outlook) | Dein Outlook-Konto: Mail, geplanter Versand, Kontakte und Kalender. | send · inbox · read · download · reply · scheduled · cancel · sent · search · contact · calendar |
| [`co onenote`](/cli/onenote) | Notizbücher und Seiten nummeriert auflisten, eine Seite lesen oder anlegen. | ls · pages · read · create |
| [`co gcalendar`](/cli/gcalendar) | Google-Calendar-Termine und Meet-Links. | list · today · read · meetings · free · create · meet · update · delete |

## Chat-Apps

| Befehl | Was er macht | Unterbefehle |
| --- | --- | --- |
| [`co whatsapp`](/cli/whatsapp) | WhatsApp als Posteingang: zuhören, empfangen, senden, antworten. | listen · receive · send · reply · edit · delete · react · done · check · ls · chats · log · consume · group |
| [`co telegram`](/cli/telegram) | Telegram-Bot: senden, experimentell auch zuhören, empfangen und antworten. | send · listen · receive · reply · done · check · ls · chats · log · consume |
| [`co discord`](/cli/discord) | Experimentell: Discord-Bot als Posteingang: zuhören, empfangen, senden, antworten. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co feishu`](/cli/feishu) | Feishu-Bot als Posteingang: zuhören, empfangen, senden, antworten. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co lark`](/cli/feishu) | Lark-Bot (das internationale Feishu) als Posteingang: zuhören, empfangen, senden, antworten. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co sms`](/cli/sms) | Ein Telefon koppeln und den verschlüsselten SMS-Posteingang des Agenten lesen | pair · inbox · devices |

## Browser und Netzwerk

| Befehl | Was er macht | Unterbefehle |
| --- | --- | --- |
| [`co browser`](/cli/browser-command) | Steuert einen dauerhaft offenen Browser. | do · tab · network · cookies · status · close · config · help |
| `co remote-browser` | Eine an den Besitzer gebundene Browsersitzung auf einem entfernten Agenten über OIP verwalten. | config · start · status · sessions · stop · diagnose |
| [`co proxy`](/cli/proxy) | Die Internetverbindung dieses Computers mit einem berechtigten Agenten teilen. | share · status · stop · diagnose |
| [`co call`](/cli/call) | Einen Befehl auf einem entfernten Agenten ausführen und das Ergebnis ausgeben (ohne LLM). | — |

## Dateien und Medien

| Befehl | Was er macht | Unterbefehle |
| --- | --- | --- |
| [`co gdrive`](/cli/gdrive) | Google-Drive-Dateien auflisten, suchen, herunterladen und hochladen. | list · search · info · get · put · rm |
| [`co syno`](/cli/synology) | Mit einem Synology NAS verbinden, seinen Zustand prüfen und alltägliche Dateien verwalten. | login · logout · status · ls · info · search · download · upload · mkdir · copy · move · get · put · shares · nas · network · storage · service · share |
| [`co youtube`](/cli/youtube) | YouTube Data API mit deiner gespeicherten Google-Anmeldung. | channel · list · video · put · update |
| [`co tiktok`](/cli/tiktok) | Experimentell: TikTok-Postpläne und rein lesende Bereitschaftsprüfung. Es wird nichts hochgeladen. | post · inspect |

## Coding-Agenten und Gedächtnis

| Befehl | Was er macht | Unterbefehle |
| --- | --- | --- |
| `co claude` | Experimentell: Claude Code über den Session-Connector von ConnectOnion ausführen. | run |
| [`co skills`](/cli/skills) | Vorhandene SKILL.md-Dateien finden, kopieren, auflisten und verlinken. Schreibt keine Skills und misst sie nicht. | discover · copy · manifest · list · link |
| [`co sub`](/cli/sub) | Öffentlichen Skills folgen: co sub sync <0xaddress> einmal, danach aktualisiert co sub alle gespeicherten Herausgeber | sync · list · remove |
| `co announce` | Veröffentlicht ~/.co/agent.json und die Inhalte der SKILL.md-Dateien (publish:true) auf dem Relay. | — |
| [`co rem`](/cli/rem) | Experimentell: das Gedächtnis deines Agenten, aus freigegebenen Mails und Coding-Sitzungen. | init · investigate · open · list · show · search · start · stop · status · sync · logs · doctor · advanced · scan · map-skills · stub · reflect · reflections · propose · review · abstract · capture · sources · config |

## Bauen und testen

| Befehl | Was er macht | Unterbefehle |
| --- | --- | --- |
| [`co ai`](/cli/ai) | Startet den KI-Coding-Agenten oder führt einen einzelnen Prompt aus. | — |
| [`co create`](/cli/create) | Neues Projekt anlegen. | — |
| [`co copy`](/cli/copy) | Eingebaute Tools und Plugins kopieren, um sie anzupassen. | — |
| [`co audit`](/cli/audit) | Taugt eine CLI für ein Agent-Harness? Ruft ihre --help-Seiten auf und bewertet sie: Usage-Zeile, Beispiele, dokumentierte Flags, alle Unterbefehle erreichbar. | — |
| [`co benchmark`](/cli/benchmark) | Den Maßstab festlegen, BEVOR du einen Skill bearbeitest. | list · check |
| [`co eval`](/cli/benchmark) | Einen Benchmark mit dem echten Agenten ausführen und bewertete Berichte ansehen. | run · report · legacy |

## Ausführen und ausliefern

| Befehl | Was er macht | Unterbefehle |
| --- | --- | --- |
| [`co deploy`](/deploy) | Mit --to auf einen eigenen Server deployen. ConnectOnion Cloud ist eingestellt. | — |
| [`co server`](/cli/server) | Server, auf die du deployen kannst, registrieren, auflisten und vorab prüfen | add · ls · check · new · ssh · fix-key · forget · destroy |
| [`co schedule`](/cli/schedule) | Die wiederkehrenden Aufgaben dieses Agenten aus .co/schedule.yaml: ansehen, prüfen, einen Eintrag sofort ausführen, pausieren oder fortsetzen. | list · check · run · pause · resume |

Für Befehle ohne Link gibt es noch keine Anleitung. Dort ist ihr `--help` die Referenz.
