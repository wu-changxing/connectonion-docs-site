---
title: "Connecter OpenCode à Google Sheets | ConnectOnion"
description: "Demandez d’abord à OpenCode de lire les commandes. Filtrez les commandes en attente avec co gsheet en préversion 1.9.9 et vérifiez la ligne avant toute modification."
heading: "Connecter OpenCode à Google Sheets"
lead: "Demandez d’abord à OpenCode de lire les commandes. Filtrez les commandes en attente avec co gsheet en préversion 1.9.9 et vérifiez la ligne avant toute modification."
source: "2ecfe33164b0"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-opencode","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Demandez à OpenCode d’afficher le statut actuel à côté du statut proposé pour les comparer avant toute modification.

## 1. Connexion unique à Google

Exécutez ces commandes dans le terminal de l’agent et autorisez l’accès dans le navigateur. Les droits par défaut couvrent Gmail, Agenda, Drive et YouTube. Sheets utilise la connexion Drive et nécessite la préversion 1.9.9.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. Lire les commandes en attente

Utilisez une copie nommée `Orders` avec `order` et `status` sur la première ligne. Demandez à OpenCode de lancer uniquement la requête suivante. Le champ `_row` de chaque objet JSON indique la ligne d’origine.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Exemple de demande pour OpenCode

Affiche le statut actuel à côté du changement proposé. Demande mon accord avant toute écriture.

## Questions fréquentes

### Faut-il se reconnecter pour Sheets ?

Avec ConnectOnion, lancez `co auth google` et autorisez l’accès dans le navigateur. Sheets utilise la même connexion que `co gdrive`.

### Quelles commandes modifient la feuille ?

`append` et `update` écrivent immédiatement sans aperçu. Vérifiez à nouveau la commande et `_row` avant de valider.

## Voir aussi

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [OpenCode × Google Drive](/guides/opencode-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
