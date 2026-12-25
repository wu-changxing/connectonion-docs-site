---
title: "Intégrations de Muse par application et commande CLI | ConnectOnion"
description: "Trouvez la commande ConnectOnion pour WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu ou Lark, et Google Drive. Vérifiez où chaque commande peut tourner."
heading: "Quelles applications utiliser avec Muse et ConnectOnion ?"
lead: "Trouvez la commande ConnectOnion pour WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu ou Lark, et Google Drive. Vérifiez où chaque commande peut tourner."
source: "3e937684db7a"
anchors: ["check-where-the-command-will-run","choose-a-chat-account","find-mail-or-files","check-a-team-inbox","do-i-need-a-muse-mcp-server-or-skill","choose-an-app","linux-and-muse-skills","faq","does-installing-co-give-muse-access-to-my-accounts","can-a-cloud-agent-read-my-macs-wechat-history","related"]
---

Pour les intégrations de Muse, vérifiez d’abord si votre agent peut lancer une commande de terminal sur la machine qui a accès à l’application. Nous n’avons pas vérifié que Muse a accès à un shell. Les commandes ci-dessous s’exécutent dans ConnectOnion et n’ajoutent pas de connecteurs natifs à Muse.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Vérifiez où la commande s’exécutera

Faites l’installation sur la machine que vous contrôlez. Lancez vous-même `co commands`, puis essayez la même demande dans votre agent. S’il ne peut pas renvoyer la liste des commandes, utilisez le terminal ou un agent qui a accès au shell. Suivez le guide d’installation de chaque application avant d’accéder à un compte.

```bash
pip install connectonion
co init
co commands
```

## 2. Choisissez un compte de chat

[Muse et WeChat](/guides/muse-wechat) présente [`co wechat`](/cli/wechat), sur macOS uniquement. La commande peut lister les discussions locales, les lire, y chercher et consulter les contacts. Elle ne peut ni envoyer, ni répondre, ni supprimer.

[Muse et WhatsApp](/guides/muse-whatsapp) explique comment `co whatsapp` associe un appareil connecté. Utilisez un numéro réservé à cet usage, jamais un numéro personnel ni le numéro principal d’un employé. L’appareil connecté peut voir toutes les discussions du compte. Automatiser le client grand public enfreint la politique WhatsApp Business Messaging, et Meta peut bannir le numéro. Lisez l’[avertissement de la CLI WhatsApp](/cli/whatsapp) avant l’association.

## 3. Trouvez un e-mail ou un fichier

Pour retrouver un reçu, listez les messages récents avec [Gmail](/cli/gmail) (`co gmail inbox`) ou [Outlook](/cli/outlook) (`co outlook inbox`). Si le reçu est un fichier partagé, listez les fichiers [Google Drive](/cli/gdrive) récents avec `co gdrive`.

## 4. Consultez une boîte de réception d’équipe

Une fois le bot configuré, listez les messages non lus avec [Slack](/cli/slack) (`co slack ls`), [Telegram](/cli/telegram) (`co telegram ls`) ou [Feishu](/cli/feishu) (`co feishu ls`). Pour Lark, utilisez `co lark ls`.

## 5. Me faut-il un serveur MCP ou un skill pour Muse ?

Commencez par la CLI de l’application dont vous avez besoin. Un agent qui a accès au shell peut la lancer directement. `co skills link` lie les skills fournis avec ConnectOnion à Claude Code et Codex. Cette commande ne configure pas Muse. Voir [CLI vs MCP](/guides/cli-vs-mcp).

## 6. Guides par application

[Feishu/Lark](/guides/muse-feishu) · [Google Drive](/guides/muse-google-drive) · [Gmail](/guides/muse-gmail) · [Navigateur](/guides/muse-browser) · [Google Calendar](/guides/muse-google-calendar) · [Outlook](/guides/muse-outlook) · [Telegram](/guides/muse-telegram) · [Slack](/guides/muse-slack) · [Notion](/guides/muse-notion)

## 7. Linux et les skills de Muse

Sous Linux, installez co sur la machine qui exécute les commandes. Pour Muse et Muse Code, copiez le dossier comme ci-dessous ou collez son lien dans le chat de Muse et demandez son installation. Cela ne donne aucun accès au terminal.

```bash
git clone https://github.com/openonion/connectonion.git
mkdir -p ~/.muse/skills
cp -R connectonion/skills/connectonion-cli ~/.muse/skills/
```

## FAQ

### Installer co donne-t-il à Muse l’accès à mes comptes ?

Non. Vous devez encore autoriser l’application et permettre à l’agent de lancer la commande sur cette machine.

### Un agent dans le cloud peut-il lire l’historique WeChat de mon Mac ?

Seulement s’il peut lancer la commande sur le Mac où WeChat est connecté. Installer co sur une machine dans le cloud ne suffit pas à lui donner ces fichiers.

## À lire aussi

- [Muse et WhatsApp](/guides/muse-whatsapp)
- [Muse et WeChat](/guides/muse-wechat)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)

Mis à jour le 24 décembre 2026. Commandes vérifiées dans l’aide de la CLI ConnectOnion et dans les guides des applications. Nous n’avons pas testé le lancement de co depuis Muse.
