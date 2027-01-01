---
title: "Toutes les commandes co, la CLI pour agents IA | ConnectOnion"
description: "Les 42 commandes co et leurs sous-commandes, générées à partir de co commands : Gmail, Outlook, WhatsApp, Telegram, Discord, un vrai navigateur, Drive, SSH vers vos serveurs, Claude Code et plus encore."
heading: "Toutes les commandes co"
source: "8fb4a8d2405b"
anchors: ["identity-amp-account","mail-amp-calendar","chat-apps","browser-amp-network","files-amp-media","coding-agents-amp-memory","build-amp-test","run-amp-ship"]
---

ConnectOnion est la boîte à outils CLI pour agents : 42 commandes de premier niveau, un seul préfixe `co`. Cette page est générée à partir de `co commands` en version 1.8.8 ; les résumés sont ceux de la commande, traduits en français. Lancez `co commands` pour obtenir la même liste dans votre terminal, ou ajoutez `--help` à n’importe quelle commande.

Pour chercher sur le web ou lire une page en Markdown depuis un script ou un agent, utilisez la [CLI de recherche web pour agents IA](/cli/search).

```bash
pip install connectonion
co init          # your agent's keypair and 0x address
co auth          # sign in; $5 of model credit, no API key
co commands      # this page, in your terminal
```

## Identité et compte

| Commande | Ce qu’elle fait | Sous-commandes |
| --- | --- | --- |
| [`co init`](/cli/init) | Initialise le fichier global ~/.co/keys.env ; utilisez co init ./ pour un projet. | — |
| [`co setup`](/cli/setup) | Met en place votre dossier global ~/.co/ : identité, agent.json et bibliothèque de skills. | — |
| [`co auth`](/cli/auth) | Se connecte à OpenOnion (login, status, logout) ou connecte un service. | login · status · logout · google · microsoft · feishu · lark |
| `co keys` | Affiche les clés et les identifiants de l’agent. | — |
| [`co env`](/cli/env) | Affiche, définit et supprime des réglages dans le fichier env sélectionné (le fichier global ~/.co/keys.env, sauf si --env-file est indiqué). | show · path · get · set · rotate · unset |
| `co status` | Vérifie les sources d’identifiants, l’état du compte et les déploiements. | — |
| `co trust` | Gère les listes de confiance (contacts, liste blanche, liste de blocage, admins) | list · level · add · remove · block · unblock · admin |
| `co transfer` | Envoie des crédits à l’adresse d’un autre agent (irréversible, confirmation demandée d’abord) ou liste les transferts. | — |
| `co doctor` | Diagnostique l’installation. | — |
| `co commands` | Liste toutes les commandes, sous-commandes comprises, une par ligne avec son résumé. | — |
| `co reset` | Réinitialise le compte (destructif). | — |

## E-mail et agenda

| Commande | Ce qu’elle fait | Sous-commandes |
| --- | --- | --- |
| [`co email`](/cli/email) | Envoie et lit des e-mails depuis l’adresse de l’agent | send · inbox · read · addresses · default · name · share · unshare · upgrade · sent |
| [`co gmail`](/cli/gmail) | Envoie et lit des e-mails depuis votre compte Gmail. | inbox · read · reply · send · sent · search · mark · archive · star · attachments · download · unanswered · draft · label |
| [`co outlook`](/cli/outlook) | Votre compte Outlook : e-mails, envois programmés, contacts et calendrier. | send · inbox · read · download · reply · scheduled · cancel · sent · search · contact · calendar |
| [`co onenote`](/cli/onenote) | Liste les blocs-notes et les pages par numéro ; lit ou crée une page. | ls · pages · read · create |
| [`co gcalendar`](/cli/gcalendar) | Événements Google Agenda et liens Meet. | list · today · read · meetings · free · create · meet · update · delete |

## Applications de chat

| Commande | Ce qu’elle fait | Sous-commandes |
| --- | --- | --- |
| [`co whatsapp`](/cli/whatsapp) | WhatsApp comme boîte de réception : écouter, recevoir, envoyer, répondre. | listen · receive · send · reply · edit · delete · react · done · check · ls · chats · log · consume · group |
| [`co telegram`](/cli/telegram) | Bot Telegram : envoi, plus écoute, réception et réponse à titre expérimental. | send · listen · receive · reply · done · check · ls · chats · log · consume |
| [`co discord`](/cli/discord) | Expérimental : bot Discord comme boîte de réception : écouter, recevoir, envoyer, répondre. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co feishu`](/cli/feishu) | Bot Feishu comme boîte de réception : écouter, recevoir, envoyer, répondre. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co lark`](/cli/feishu) | Bot Lark (Feishu international) comme boîte de réception : écouter, recevoir, envoyer, répondre. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co sms`](/cli/sms) | Associe un téléphone et lit la boîte de réception SMS chiffrée de l’agent | pair · inbox · devices |

## Navigateur et réseau

| Commande | Ce qu’elle fait | Sous-commandes |
| --- | --- | --- |
| [`co browser`](/cli/browser-command) | Pilote un navigateur persistant. | do · tab · network · cookies · status · close · config · help |
| `co remote-browser` | Gère, via OIP, une session de navigateur liée à son propriétaire sur un agent distant. | config · start · status · sessions · stop · diagnose |
| [`co proxy`](/cli/proxy) | Partage la connexion Internet de cet ordinateur avec un agent autorisé. | share · status · stop · diagnose |
| [`co call`](/cli/call) | Exécute une commande sur un agent distant et affiche le résultat (sans LLM). | — |

## Fichiers et médias

| Commande | Ce qu’elle fait | Sous-commandes |
| --- | --- | --- |
| [`co gdrive`](/cli/gdrive) | Liste, cherche, télécharge et envoie des fichiers Google Drive. | list · search · info · get · put · rm |
| [`co syno`](/cli/synology) | Se connecte à un NAS Synology, inspecte son état et gère les fichiers du quotidien. | login · logout · status · ls · info · search · download · upload · mkdir · copy · move · get · put · shares · nas · network · storage · service · share |
| [`co youtube`](/cli/youtube) | YouTube Data API avec votre connexion Google enregistrée. | channel · list · video · put · update |
| [`co tiktok`](/cli/tiktok) | Expérimental : plans de publication TikTok et contrôle préalable en lecture seule. Rien n’est mis en ligne. | post · inspect |

## Agents de code et mémoire

| Commande | Ce qu’elle fait | Sous-commandes |
| --- | --- | --- |
| `co claude` | Expérimental : lance Claude Code via le connecteur de session ConnectOnion. | run |
| [`co skills`](/cli/skills) | Découvre, copie, liste et lie des fichiers SKILL.md existants ; ne les rédige pas et ne les évalue pas. | discover · copy · manifest · list · link |
| [`co sub`](/cli/sub) | Suit des skills publics : co sub sync <0xaddress> une fois ; co sub actualise tous les éditeurs enregistrés | sync · list · remove |
| `co announce` | Publie ~/.co/agent.json et le contenu des SKILL.md (publish:true) sur le relais. | — |
| [`co rem`](/cli/rem) | Expérimental : la mémoire de votre agent, tirée des e-mails et des sessions de code que vous approuvez. | init · investigate · open · list · show · search · start · stop · status · sync · logs · doctor · advanced · scan · map-skills · stub · reflect · reflections · propose · review · abstract · capture · sources · config |

## Construire et tester

| Commande | Ce qu’elle fait | Sous-commandes |
| --- | --- | --- |
| [`co ai`](/cli/ai) | Lance l’agent de code IA ou exécute un prompt unique. | — |
| [`co create`](/cli/create) | Crée un nouveau projet. | — |
| [`co copy`](/cli/copy) | Copie les outils et plugins intégrés pour les personnaliser. | — |
| [`co audit`](/cli/audit) | une CLI convient-elle à une boîte à outils pour agents ? Exécute ses pages --help et les note : usage, exemples, options documentées, accès à chaque sous-commande. | — |
| [`co benchmark`](/cli/benchmark) | Rédige la référence AVANT de modifier un skill. | list · check |
| [`co eval`](/cli/benchmark) | Lance un benchmark avec le véritable Agent et examine les rapports notés. | run · report · legacy |

## Exécuter et déployer

| Commande | Ce qu’elle fait | Sous-commandes |
| --- | --- | --- |
| [`co deploy`](/deploy) | Déploie sur un serveur qui vous appartient, avec --to. ConnectOnion Cloud est arrêté. | — |
| [`co server`](/cli/server) | Enregistre, liste et contrôle au préalable les serveurs sur lesquels vous pouvez déployer | add · ls · check · new · ssh · fix-key · forget · destroy |
| [`co schedule`](/cli/schedule) | Le travail récurrent de cet agent, défini dans .co/schedule.yaml : le voir, le vérifier, exécuter une entrée tout de suite, la suspendre ou la reprendre. | list · check · run · pause · resume |

Les commandes sans lien n’ont pas encore de guide ; leur `--help` sert de référence.
