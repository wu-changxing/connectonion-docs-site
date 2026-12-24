---
title: "Connecter Claude Code ou Codex à Microsoft Teams | ConnectOnion"
description: "Claude Code ou Codex lit vos conversations Teams et rédige des réponses depuis le terminal. Comptes professionnels ou scolaires uniquement ; les messages des canaux ne sont pas inclus."
heading: "Comment connecter Claude Code ou Codex à Microsoft Teams"
lead: "Claude Code ou Codex lit vos conversations Teams et rédige des réponses depuis le terminal. Comptes professionnels ou scolaires uniquement ; les messages des canaux ne sont pas inclus."
source: "308e5b0883b0"
anchors: ["install-co-and-sign-in","check-your-account","read-a-chat","reply-after-a-preview","ask-your-agent","faq","why-does-my-personal-account-fail","can-it-read-channel-posts","is-this-a-teams-bot","can-it-create-a-teams-meeting","do-i-need-a-microsoft-teams-mcp-server","is-there-a-skill-for-microsoft-teams","related"]
---

Connectez-vous avec un compte professionnel ou scolaire grâce à `co auth microsoft`, puis lancez `co teams check`. Claude Code ou Codex peut lire vos conversations individuelles, de groupe et de réunion, et envoyer un message en votre nom après un aperçu. Deux limites comptent : les comptes Microsoft personnels ne fonctionnent pas, et les messages des canaux d’équipe ne peuvent pas être lus ; seuls les noms des canaux sont visibles.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et connectez-vous

Utilisez la connexion complète. `--core` exclut Teams.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. Vérifiez votre compte

Cette commande indique le type de compte et les permissions Teams dont vous disposez. S’il en manque une, votre administrateur devra peut-être l’approuver.

```bash
co teams check
```

## 3. Lisez une conversation

La première commande liste les conversations avec des numéros. Les messages s’affichent du plus ancien au plus récent.

```bash
co teams chats --unread --since 7d
co teams read 1 --limit 50
```

![co teams --help liste chats, read, send, teams et channels, et précise que send affiche un aperçu par défaut](/guides-img/microsoft-teams.png)

## 4. Répondez après un aperçu

Sans `--yes`, rien n’est envoyé. Vérifiez le nom de la conversation dans l’aperçu.

```bash
co teams send 1 "The build is green."
co teams send 1 "The build is green." --yes
```

## 5. Demandez à votre agent

Par exemple : « Lis mes conversations Teams non lues de cette semaine, liste les questions auxquelles je n’ai pas répondu et rédige un brouillon de réponse pour chacune. »

## FAQ

### Pourquoi mon compte personnel est-il refusé ?

Microsoft ne propose l’API Teams qu’aux comptes professionnels et scolaires. `co teams check` le signale et s’arrête.

### Peut-il lire les publications des canaux ?

Non. Microsoft exige qu’un administrateur du tenant approuve cette permission : `co teams channels` ne liste donc que les noms.

### Est-ce un bot Teams ?

Non. Il agit en votre nom, et c’est votre nom que les gens voient sur le message. Il n’écoute pas les nouveaux messages.

### Peut-il créer une réunion Teams ?

Oui, avec `co outlook calendar teams`. Voir le [guide Outlook](/guides/claude-code-outlook).

### Me faut-il un serveur MCP Microsoft Teams ?

Non. `co teams` est une commande ordinaire. `co teams --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Microsoft Teams ?

Pas encore. Demandez à votre agent de lire `co teams --help`, qui explique toutes les options.

## À lire aussi

- [Référence de co teams](/cli/teams)
- [Connecter Claude Code ou Codex à Outlook](/guides/claude-code-outlook)
- [Connecter Claude Code ou Codex à OneDrive](/guides/claude-code-onedrive)

Mis à jour le 23 décembre 2026. Nous avons lancé la vérification du compte avec ConnectOnion 1.9.9a5, qui a refusé un compte personnel comme décrit. Les autres commandes ont été vérifiées dans l’aide.
