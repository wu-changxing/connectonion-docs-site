---
title: "WeChat mit Codex, Claude Code, Hermes oder OpenClaw verbinden"
description: "Zwei Wege, WeChat mit einem KI-Agenten zu verbinden: aus WeChat an Codex, Claude Code, Hermes oder OpenClaw schreiben oder den Agenten deine Chats lesen lassen. Was du jeweils brauchst."
heading: "So verbindest du WeChat mit Codex, Claude Code, Hermes oder OpenClaw"
lead: "Zwei Wege, WeChat mit einem KI-Agenten zu verbinden: aus WeChat an Codex, Claude Code, Hermes oder OpenClaw schreiben oder den Agenten deine Chats lesen lassen. Was du jeweils brauchst."
source: "95421fec2f00"
anchors: ["pick-the-one-you-need","openclaw-message-it-from-wechat","hermes-message-it-from-wechat","codex-or-claude-code-add-a-bridge","let-codex-or-claude-code-read-your-wechat-history","need-it-in-a-group-use-feishu-or-lark","faq","can-i-message-connectonion-from-wechat","can-the-agent-join-a-wechat-group","can-my-wechat-account-be-banned","is-there-a-wechat-mcp-server-in-connectonion","can-doubao-read-my-wechat-chats-with-this","related"]
---

Damit können zwei verschiedene Dinge gemeint sein. **Um einem Agenten aus WeChat zu schreiben**, nimmst du den ClawBot-Kanal von WeChat, auch iLink genannt. OpenClaw und Hermes verbinden sich per QR-Code damit. Codex und Claude Code brauchen eine Open-Source-Brücke wie cc-connect. **Um einen Agenten deinen WeChat-Verlauf lesen zu lassen**, nimmst du `co wechat` auf einem Mac. Der Befehl ist rein lesend. ConnectOnion kann heute nur das Zweite: Aus WeChat kannst du noch nicht mit ConnectOnion schreiben.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Wähl aus, was du brauchst

| Du möchtest | Nimm | Gut zu wissen |
| --- | --- | --- |
| Aus WeChat an OpenClaw schreiben | Das OpenClaw-Plugin von Tencent | Nur Direktchats, keine Gruppen |
| Aus WeChat an Hermes schreiben | Die Option Weixin in `hermes gateway setup` | Persönliches WeChat. WeCom wird separat eingerichtet |
| Codex oder Claude Code aus WeChat Aufgaben geben | cc-connect oder eine ähnliche Brücke | Nur Direktchats. Schränk ein, wer sie nutzen darf |
| [WorkBuddy deinen WeChat-Verlauf lesen lassen](/guides/workbuddy-wechat) | `co wechat` auf einem Mac, wenn WorkBuddy lokale Befehle ausführen kann (nicht getestet) | Nur lesend |
| Codex oder Claude Code deinen WeChat-Verlauf lesen lassen | `co wechat` | Nur auf dem Mac, nur lesend |
| Einen Agenten in einen Gruppenchat holen | Einen Feishu- oder Lark-Bot | Funktioniert in Gruppen, ohne öffentliche Adresse |

## 2. OpenClaw: aus WeChat anschreiben

Das Plugin wird vom Weixin-Team bei Tencent gepflegt. Führ das auf dem Rechner aus, auf dem OpenClaw läuft, und scanne dann den Code mit WeChat. Die [WeChat-Seite von OpenClaw](https://docs.openclaw.ai/channels/wechat) nennt die Einschränkungen bei den Versionen und erklärt, wer deinen Bot erreichen kann.

```bash
npx -y @tencent-weixin/openclaw-weixin-cli install
openclaw channels login --channel openclaw-weixin
```

## 3. Hermes: aus WeChat anschreiben

Wähl in der Einrichtung **Weixin** und scanne den Code. Das ist das persönliche WeChat. Siehe die [Weixin-Seite von Hermes](https://hermesagent.com/docs/user-guide/messaging/weixin).

```bash
hermes gateway setup
```

## 4. Codex oder Claude Code: eine Brücke hinzufügen

Keiner von beiden hat einen eingebauten WeChat-Kanal. Deshalb reicht ein Programm auf deinem Computer die Nachrichten weiter. [cc-connect](https://github.com/chenhg5/cc-connect) ist eines, das beide unterstützt. Installiere es, richte ein Projekt für deinen Agenten ein und verknüpf dann WeChat mit dem Befehl unten. Setz `allow_from` auf deine eigene Nutzer-ID: Laut der [WeChat-Anleitung](https://github.com/chenhg5/cc-connect/blob/main/docs/weixin.md) von cc-connect lässt ein leerer Wert jeden herein.

```bash
cc-connect weixin setup --project my-project
```

## 5. Codex oder Claude Code deinen WeChat-Verlauf lesen lassen

Die Brücken oben sehen nur Nachrichten, die an den Bot gehen. Um deine eigenen Chats zu durchsuchen oder eine Gruppe zusammenzufassen, nimm `co wechat` auf einem Mac. Beim ersten Mal brauchst du den Festplattenvollzugriff, und die Datenbankschlüssel werden ausgelesen. Dabei läuft eine neu signierte Kopie von WeChat. Lies vorher [die Risiken und die vollständigen Schritte](/guides/claude-code-wechat).

```bash
pip install connectonion
co init
co skills link
co wechat
```

## 6. In einer Gruppe? Nimm Feishu oder Lark

Im WeChat-Kanal lässt sich der Bot nicht zu einer Gruppe hinzufügen. `co feishu` erstellt in deinem Feishu-Workspace einen Bot, den du in eine Gruppe holen kannst, und Codex oder Claude Code antworten dort. Siehe die [Feishu-Anleitung](/guides/claude-code-feishu).

```bash
co auth feishu
co feishu consume --once -- codex exec -
```

## Häufige Fragen

### Kann ich aus WeChat an ConnectOnion schreiben?

Noch nicht. `co wechat` liest nur. Der Wunsch ist öffentlich in [Issue #3266](https://github.com/openonion/connectonion/issues/3266) erfasst, "talk to your ConnectOnion agent from WeChat through the ClawBot plugin".

### Kann der Agent einer WeChat-Gruppe beitreten?

Über diesen Kanal nicht. In der Doku von OpenClaw und in der von cc-connect steht, dass er nur Direktchats unterstützt.

### Kann mein WeChat-Konto gesperrt werden?

Niemand kann versprechen, dass es nicht passiert. ClawBot ist ein Kanal von WeChat selbst. Tools, die die WeChat-App nachahmen, sind das nicht. `co wechat` sendet nie etwas, aber beim Auslesen der Schlüssel läuft eine neu signierte Kopie von WeChat, die Tencent nicht unterstützt.

### Gibt es in ConnectOnion einen MCP-Server für WeChat?

Nein. `co wechat` ist ein Befehl. Ein Agent mit einer Shell kann ihn nutzen, ohne dass du einen Server einrichtest. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Kann Doubao damit meine WeChat-Chats lesen?

Doubao haben wir nicht getestet. `co wechat` funktioniert mit einem Agenten, der auf deinem Mac Befehle ausführen kann, etwa Codex oder Claude Code.

## Verwandte Seiten

- [中文版：微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw](/zh/guides/wechat-ai-agent)
- [Claude Code oder Codex deine WeChat-Chats lesen lassen](/guides/claude-code-wechat)
- [Claude Code oder Codex mit Feishu oder Lark verbinden](/guides/claude-code-feishu)
- [Einen KI-Agenten mit WhatsApp verbinden](/guides/ai-agent-whatsapp)

Aktualisiert am 23.12.2026. Die co-Befehle haben wir mit der Hilfe von ConnectOnion 1.9.8 abgeglichen. Die Schritte für OpenClaw, Hermes und cc-connect stammen aus deren öffentlicher Doku. Wir haben sie nicht selbst ausgeführt.
