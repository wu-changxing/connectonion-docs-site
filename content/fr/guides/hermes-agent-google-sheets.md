---
title: "Connecter Hermes Agent à Google Sheets | ConnectOnion"
description: "Demandez d’abord à Hermes Agent de lire les commandes. Filtrez les commandes en attente avec co gsheet en préversion 1.9.9 et vérifiez la ligne avant toute modification."
heading: "Connecter Hermes Agent à Google Sheets"
lead: "Demandez d’abord à Hermes Agent de lire les commandes. Filtrez les commandes en attente avec co gsheet en préversion 1.9.9 et vérifiez la ligne avant toute modification."
source: "c5593c4cba97"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-hermes-agent","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Pour un bilan périodique, demandez à Hermes Agent de signaler les erreurs de lecture afin de les distinguer d’une liste vide.

## 1. Connexion unique à Google

Exécutez ces commandes dans le terminal de l’agent et autorisez l’accès dans le navigateur. Les droits par défaut couvrent Gmail, Agenda, Drive et YouTube. Sheets utilise la connexion Drive et nécessite la préversion 1.9.9.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. Lire les commandes en attente

Utilisez une copie nommée `Orders` avec `order` et `status` sur la première ligne. Demandez à Hermes Agent de lancer uniquement la requête suivante. Le champ `_row` de chaque objet JSON indique la ligne d’origine.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Exemple de demande pour Hermes Agent

Résume les commandes en attente sans les modifier. Pour une tâche planifiée, limite-toi à la lecture et arrête-toi en cas d’erreur.

## Questions fréquentes

### Faut-il se reconnecter pour Sheets ?

Avec ConnectOnion, lancez `co auth google` et autorisez l’accès dans le navigateur. Sheets utilise la même connexion que `co gdrive`.

### Quelles commandes modifient la feuille ?

`append` et `update` écrivent immédiatement sans aperçu. Vérifiez à nouveau la commande et `_row` avant de valider.

## Voir aussi

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [Hermes Agent × Google Drive](/guides/hermes-agent-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
