---
title: "co ai : agent de code en CLI et commandes ponctuelles | ConnectOnion"
description: "Lancez l’agent de code ConnectOnion dans O Chat ou en commande ponctuelle. Découvrez comment utiliser co ai, avec des exemples Python et des conseils de configuration."
heading: "co ai"
lead: "Lancez l’agent de code ConnectOnion dans O Chat ou en commande ponctuelle."
source: "8033831c18d6"
anchors: ["web-chat-over-oip","one-shot-mode","native-coding-adapters"]
---

## Chat web via OIP

```bash
co ai
```

```text
Starting AI coding agent...
Open https://chat.openonion.ai/0x...
```

Le Host sert OIP 0.1 sur sa connexion `/ws` authentifiée. Le client React prend en charge l’accueil, la reconnexion, les approbations, les profils de permissions, les plans et les cartes de fournisseurs.

Une nouvelle installation crée une invitation privée unique pour le propriétaire. Les logs de démarrage ne l’affichent jamais ; révélez-la volontairement avec `co keys --reveal`.

## Mode ponctuel

```bash
co ai "Fix the failing tests" --json
```

```text
{"session_id":"...","result":"...","error":null}
```

Utilisez `--resume` avec l’ID de session renvoyé pour poursuivre la même conversation de projet.

## Adaptateurs natifs pour agents de code

Codex et Claude Code fonctionnent comme des adaptateurs de fournisseurs natifs côté backend. Leurs CLI installées gardent la main sur l’authentification auprès du fournisseur et sur le fonctionnement des sessions, tandis que leur activité, normalisée, est transmise en continu par la connexion OIP unique du navigateur.

Une demande explicite d’exécuter, d’utiliser, de démarrer ou d’ouvrir Codex appelle `codex()`. Une commande shell ou en arrière-plan ne peut pas remplacer cette voie en silence : les lancements directs de Codex sont rejetés avant toute approbation ou création de processus. Si aucune tâche n’est fournie, l’adaptateur ouvre un fil chez le fournisseur et une Work Room, sans inventer de tour de modèle.
