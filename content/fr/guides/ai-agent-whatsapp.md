---
title: "Connecter Codex ou Claude Code à WhatsApp par QR code | ConnectOnion"
description: "co whatsapp associe un numéro comme appareil connecté par QR code, écrit chaque message dans ~/.co/inbox/whatsapp/ et permet à un agent de recevoir, répondre et envoyer en ligne de commande."
heading: "Comment connecter Codex, Claude Code ou tout autre agent IA à WhatsApp"
lead: "co whatsapp associe un numéro comme appareil connecté par QR code, écrit chaque message dans ~/.co/inbox/whatsapp/ et permet à un agent de recevoir, répondre et envoyer en ligne de commande."
source: "5444002be1e5"
anchors: ["install-the-whatsapp-extra","link-the-number","check-the-setup","receive-and-reply","let-an-agent-answer-every-message","faq","does-the-agent-answer-in-groups","is-this-the-official-whatsapp-business-api","can-it-edit-or-delete-what-it-sent","can-it-create-groups","do-i-need-a-whatsapp-mcp-server","is-there-a-skill-for-whatsapp","related"]
---

Installez l’extra WhatsApp avec `pip install 'connectonion[whatsapp]'`, puis lancez `co whatsapp listen` et scannez le QR code depuis WhatsApp (Paramètres → Appareils connectés → Connecter un appareil). Chaque message est écrit dans `~/.co/inbox/whatsapp/`. L’agent prend le message suivant avec `co whatsapp receive` et répond avec `co whatsapp reply`. L’appareil connecté voit toutes les discussions de ce numéro : utilisez donc un numéro réservé à l’agent.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez l’extra WhatsApp

Il a besoin de la bibliothèque système libmagic. Si elle manque, le premier `co whatsapp listen` s’arrête et indique la commande à lancer sur votre plateforme.

```bash
pip install 'connectonion[whatsapp]'
```

## 2. Associez le numéro

Un QR code s’affiche dans le terminal. Sur le téléphone : Paramètres → Appareils connectés → Connecter un appareil. L’association est enregistrée dans `~/.co/inbox/whatsapp/session.db`.

```bash
co whatsapp listen
```

## 3. Vérifiez l’installation

`check` nomme ce qui manque : l’extra, un appareil non associé ou le processus d’écoute.

```bash
co whatsapp check
```

## 4. Recevez et répondez

`receive` affiche le message suivant sur une ligne JSON et le retire de la file.

```bash
co whatsapp receive
co whatsapp reply <message-id> "On it."
co whatsapp send <chat> "Deploy finished."
```

## 5. Laissez un agent répondre à chaque message

`consume` lance une commande par message, avec le message sur stdin, et répond avec ce qu’elle écrit sur stdout.

```bash
co whatsapp consume -- claude -p
# or with Codex
co whatsapp consume -- codex exec -
```

## FAQ

### L’agent répond-il dans les groupes ?

Un message de groupe est considéré comme adressé à l’agent s’il mentionne le numéro associé avec @, répond à l’un de ses messages ou contient son numéro. Activez `mention_only` sur le canal et l’agent ne répond qu’à ceux-là ; sinon, il répond à tout ce qui s’écrit dans le groupe.

### Est-ce l’API officielle WhatsApp Business ?

Non. La commande associe un appareil connecté, par le même mécanisme que WhatsApp Web : elle voit donc toutes les discussions de ce numéro. Utilisez un numéro réservé à l’agent.

### Peut-il modifier ou supprimer ce qu’il a envoyé ?

Oui. `co whatsapp edit` remplace le texte d’un message envoyé par ce compte, `co whatsapp delete` en supprime un pour tout le monde, et `co whatsapp react` réagit à n’importe quel message.

### Peut-il créer des groupes ?

Oui. `co whatsapp group create` crée un groupe avec les personnes que vous indiquez, et `co whatsapp group add` ajoute des personnes à un groupe que le compte administre.

### Me faut-il un serveur MCP WhatsApp ?

Non. `co whatsapp` est une commande ordinaire. `co whatsapp --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour WhatsApp ?

Pas encore. Demandez à votre agent de lire `co whatsapp --help`, qui explique toutes les options.

## À lire aussi

- [CLI WhatsApp](/cli/whatsapp)
- [Connecter un agent IA à Telegram, Discord, Feishu ou aux SMS](/guides/ai-agent-chat-apps)

Mis à jour le 23 décembre 2026. Commandes vérifiées avec ConnectOnion 1.8.8.
