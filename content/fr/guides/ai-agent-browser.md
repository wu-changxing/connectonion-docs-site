---
title: "Donner à un agent IA un navigateur connecté à vos comptes | ConnectOnion"
description: "co browser garde un vrai Chrome ouvert entre les commandes. Connectez-vous une fois à la main, 2FA comprise : les commandes et les tâches co browser suivantes tournent dans cette session. Sans script Playwright."
heading: "Comment donner à un agent IA un vrai navigateur déjà connecté"
lead: "co browser garde un vrai Chrome ouvert entre les commandes. Connectez-vous une fois à la main, 2FA comprise : les commandes et les tâches co browser suivantes tournent dans cette session. Sans script Playwright."
source: "e38d02f78eac"
anchors: ["open-a-page","log-in-by-hand","read-and-act","hand-over-a-whole-task","share-it-between-agents","faq","which-browser-does-it-use","does-the-login-survive-between-commands","can-claude-code-or-codex-drive-it","can-i-export-the-login","related"]
---

Utilisez `co browser`. Il garde un vrai navigateur ouvert entre les commandes : par défaut, le Chrome de votre système, avec un profil persistant. Vous vous connectez à un site une fois à la main, 2FA comprise, et toutes les commandes suivantes s’exécutent dans cette session connectée : `co browser go_to`, `co browser get_text`, `co browser take_screenshot`, ou `co browser "…"` pour confier une tâche entière à un agent IA. Vous n’écrivez aucun script Playwright.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Ouvrez une page

La première commande lance le navigateur. Il est visible par défaut ; ajoutez `--headless` pour les scripts.

```bash
pip install connectonion
co browser go_to https://example.com
```

## 2. Connectez-vous à la main

Tapez vous-même le mot de passe et le code 2FA dans la fenêtre. Le profil est conservé : la connexion reste donc valable pour les commandes suivantes.

## 3. Lisez et agissez

`co browser help` liste plus de quarante fonctions : clic, saisie, extraction, captures d’écran, envoi de fichiers, réseau et cookies.

```bash
co browser get_text
co browser click "the Export button"
co browser take_screenshot page.png
```

## 4. Confiez une tâche entière

Une instruction entre guillemets fait intervenir l’agent navigateur de ConnectOnion dans ce même navigateur ouvert. Elle est facturée sur votre compte OpenOnion.

```bash
co browser "export every overdue row to arrears.csv"
```

## 5. Partagez-le entre plusieurs agents

Chaque agent ouvre son propre onglet et passe `-t` à chaque commande : plusieurs agents peuvent ainsi utiliser un même navigateur sans se gêner.

```bash
co browser tab open research --who claude --for "pricing research"
co browser -t research go_to https://example.com
co browser tab ls
```

## FAQ

### Quel navigateur est utilisé ?

Par défaut, le Chrome de votre système, via Patchright, sans frais. Un moteur payant est disponible en option avec `--engine wtf`.

### La connexion est-elle conservée d’une commande à l’autre ?

Oui. Un daemon garde le navigateur ouvert et son profil est persistant : les cookies et les connexions restent disponibles pour les commandes suivantes.

### Claude Code ou Codex peuvent-ils le piloter ?

Oui. `co skills link` lie le skill co-browser aux deux, et ils lancent `co browser` depuis leur shell.

### Puis-je exporter la connexion ?

Oui. `co browser save_state <path>` écrit un fichier JSON storage_state Playwright portable, et `co browser cookies save` enregistre les cookies du site en cours.

## À lire aussi

- [Référence de co browser](/cli/browser-command)
- [co proxy (utiliser votre réseau)](/cli/proxy)

Mis à jour le 26 septembre 2026. Commandes vérifiées avec ConnectOnion 1.8.8.
