---
title: "Installer ConnectOnion et lancer ses premières commandes co | ConnectOnion"
description: "Installez le paquet Python, lancez co init et connectez votre agent IA à Gmail, à un navigateur ou à des applications de chat. Vérifiez l’installation depuis votre terminal."
heading: "Démarrage rapide"
lead: "Inspectez votre environnement, connectez Outlook et Gmail, puis utilisez les mêmes commandes co pour les e-mails, le navigateur, les fichiers et le chat."
source: "af89a1b5b962"
anchors: ["install","give-your-agent-an-identity","inspect-and-choose-your-environment","send-and-read-email","connect-gmail","connect-outlook","the-aha-moment-work-across-environments","drive-a-browser","chat-apps","use-it-from-claude-code-and-codex","chat-with-your-agent","find-other-commands","next"]
---

Chaque étape de cette page est une commande `co` que vous lancez dans votre terminal. Regardez d’abord l’environnement qu’utilise votre agent ; connectez ensuite Outlook, Gmail, un navigateur ou un autre service et lancez sa commande. Vous n’écrirez pas de Python et n’aurez pas besoin de clé d’API. La sortie affichée est celle de la CLI, avec des adresses raccourcies.

## 1. Installez

```bash
pip install connectonion
```

Python 3.11 ou une version plus récente. Cette commande installe `co`.

## 2. Donnez une identité à votre agent

```bash
co init
```

```text
🚀 Welcome to ConnectOnion!
✨ Setting up global configuration...
  ✓ Generated master keypair
  ✓ Your address: 0xcbef...3318
  ✓ Created ~/.co/keys.env
✓ Saved to ~/.co/keys.env
✓ Authenticated (Balance: $5.00)
✓ Global configuration: ~/.co/keys.env
```

Cette seule commande donne trois choses à votre agent :

- une paire de clés et une adresse `0x`, qui est son identité partout
- un compte OpenOnion avec **$5 de crédits** pour les modèles gérés : aucune clé OpenAI, Anthropic ou Google n’est nécessaire pour commencer
- sa propre boîte mail en `0x…@mail.openonion.ai`

Affichez le tout avec `co status` :

```text
│ Agent Address:
│ 0xcbef…3318
│ Email: 0xcbef…@mail.openonion.ai
│ Balance: $5.0000
```

`co status` liste aussi tous les identifiants qu’il voit (OpenAI, Anthropic, Gemini, Telegram, Discord…) en gardant leurs valeurs masquées.

## 3. Inspectez et choisissez votre environnement

```bash
co env                      # values hidden, with their source
co env path                 # the selected settings file
```

Par défaut, les commandes utilisent le fichier global `~/.co/keys.env`, même quand vous êtes dans un dossier de projet. `co init ./` ajoute explicitement ConnectOnion au projet en cours ; cela ne sélectionne **pas** automatiquement le `.env` de ce projet pour les commandes CLI suivantes. Pour utiliser ce fichier, placez `--env-file` avant chaque commande :

```bash
co init ./
co --env-file ./.env env
co --env-file ./.env outlook
```

Le fichier sélectionné remplace le fichier global ; les valeurs manquantes ne sont pas reprises des réglages globaux. `co env` masque les valeurs par défaut. Utilisez `co env set KEY VALUE` pour les réglages ordinaires, mais connectez Google et Microsoft avec `co auth` pour que leurs données de jeton restent ensemble. Ne mettez pas de valeurs révélées ni la sortie de `co env get` dans des logs partagés. → [co env](/cli/env) · [Choix de l’environnement](/cli/environment)

## 4. Envoyez et lisez des e-mails

```bash
co email inbox
```

```text
Inbox: no emails
Send one: co email send <to> "<subject>" "<body>"
```

```bash
co email send you@example.com "Hello" "Sent by my agent."
```

OpenOnion héberge la boîte mail : vous n’avez besoin ni d’un fournisseur d’e-mail, ni d’enregistrements DNS. → [co email](/cli/email)

## 5. Connectez Gmail

```bash
co auth google
```

```text
Opening Google consent. Credentials will be saved only on this computer.
Google connected. Actual granted scopes saved locally. Next: co status
```

L’autorisation passe par l’application Google d’OpenOnion : vous ne créez ni projet Google Cloud, ni écran de consentement. Les identifiants vous reviennent chiffrés avec une clé à usage unique générée par votre CLI. Ensuite :

```bash
co gmail inbox                 # recent mail, numbered, with a listing ID
co gmail read 1 --listing <id> # one email's full body
co gmail reply 1 "Thanks, on it." --listing <id>
co gcalendar today             # today's events
co gdrive list                 # recent Drive files
```

→ [co gmail](/cli/gmail) · [co gcalendar](/cli/gcalendar) · [co gdrive](/cli/gdrive)

## 6. Connectez Outlook

```bash
co auth microsoft                  # once, opens Microsoft consent
co outlook                         # recent inbox, numbered with a listing ID
co outlook read 1 --listing <id>   # use the ID printed by your own inbox
co outlook calendar today          # today's calendar
```

Lire un message ne le marque pas comme lu, sauf si vous ajoutez `--mark-read`. Outlook a aussi des commandes explicites pour l’envoi, la réponse et les contacts. Pour un compte propre à un projet, utilisez le même sélecteur pour l’autorisation et pour chaque opération :

```bash
co --env-file ./.env auth microsoft
co --env-file ./.env outlook
```

→ [co outlook](/cli/outlook)

## Le déclic : travailler d’un environnement à l’autre

Une fois les services utiles connectés, imaginez demander à votre agent de code : « Lis le contexte dans mon bot Telegram, consulte la documentation officielle, demande à l’agent d’un collègue de lancer une vérification autorisée, puis envoie-moi un résumé par e-mail. » Les commandes visibles seraient `co telegram receive`, `co search` et `co fetch`, `co call`, et enfin `co email send` avec un destinataire explicite. Pour l’étape de recherche, voir la [CLI de recherche web pour agents IA](/cli/search).

![Un aperçu vérifié de co search répond à la question « qu’est-ce que ConnectOnion » avec des sources GitHub et web](https://www.connectonion.com/aha-search.gif)

Ce GIF montre **uniquement une réponse vérifiée, en lecture seule, de `co search ConnectOnion`**, et non le workflow complet. Le moteur de recherche configuré peut consommer les crédits de votre compte ; `co search` est dans la **préversion 1.8.9**. `receive` pour Telegram est expérimental et ne lit que les messages envoyés à un bot que vous contrôlez. Un agent distant doit être joignable et autoriser la commande demandée ; pour utiliser le Codex de cet agent, il faut en plus que Codex y soit installé, authentifié et autorisé. L’envoi d’un e-mail est une action distincte, qui demande une autorisation. Aucun message Telegram, agent distant ou e-mail n’a été utilisé pour ce GIF.

## 7. Pilotez un navigateur

```bash
co browser go_to https://example.com
co browser get_text
co browser "find the pricing page and summarise the plans"
```

`co browser` garde un vrai navigateur ouvert : une connexion que vous terminez à la main, 2FA comprise, reste valable pour toutes les commandes suivantes. `co browser help` liste toutes les fonctions. → [co browser](/cli/browser-command)

## 8. Applications de chat

```bash
co whatsapp listen             # scan the QR once; every message becomes a file
co whatsapp receive            # the next message, as one JSON line
co telegram send <chat> "Deploy finished."
```

Feishu, Lark et Discord utilisent les mêmes verbes (`listen`, `receive`, `send`, `reply`). Pour les SMS, c’est `co sms pair`. → [co whatsapp](/cli/whatsapp) · [co telegram](/cli/telegram) · [co discord](/cli/discord) · [co feishu](/cli/feishu) · [co sms](/cli/sms)

## 9. Utilisez-le depuis Claude Code et Codex

```bash
co skills link
```

```text
            Linking 30 bundled skill(s)
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━┓
┃ Skill                          ┃ claude ┃ codex  ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━┩
│ agent-identity                 │ linked │ linked │
│ co-browser                     │ linked │ linked │
│ co-google                      │ linked │ linked │
│ co-inbox                       │ linked │ linked │
│ …                              │        │        │
Next: What is linked now:  co skills list
```

Tout ce qui précède est une commande shell : un agent de code n’a donc besoin que de son shell et de ces skills. Demandez à Claude Code ou Codex de « regarder mon Gmail », et il peut lancer `co gmail inbox` lui-même. → [co skills](/cli/skills)

## 10. Discutez avec votre agent

```bash
co ai
```

`co ai` lance l’agent de code IA de ConnectOnion et affiche un lien `chat.openonion.ai`. Ouvrez-le dans un navigateur, ou envoyez-le à quelqu’un : cette personne n’a rien à installer. `co ai "summarise my unread mail"` exécute un seul prompt puis se termine. → [co ai](/cli/ai)

## 11. Trouvez d’autres commandes

```bash
co commands                    # every command and subcommand, one per line
co <command> --help            # the reference for any of them
co doctor                      # if something is off
```

Vous y trouverez la mémoire (`co wiki`), vos propres serveurs (`co deploy --to`, `co server ssh`), les tâches planifiées (`co schedule`), les agents distants (`co call`) et bien d’autres. → [Toutes les commandes co](/cli)

## Et ensuite

- **Utilisez un autre modèle.** Placez votre propre clé OpenAI, Anthropic ou Google dans `~/.co/keys.env` avec `co env set` ; les modèles gérés `co/` continuent de fonctionner.
- **Créez votre propre agent en Python.** Les mêmes capacités existent sous forme d’outils Python : `co create my-agent`, puis lisez la documentation du [Python SDK](/agent).
