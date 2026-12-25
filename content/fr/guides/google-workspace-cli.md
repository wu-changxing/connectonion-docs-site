---
title: "Google Workspace CLI avec une seule connexion pour Gmail, Drive, Agenda et Sheets | ConnectOnion"
description: "Lancez co auth google une fois pour Gmail, Drive, Agenda et Sheets. Comparez la configuration avec gws et gwscli avant de donner accès à un agent."
heading: "Google Workspace CLI avec une seule connexion pour Gmail, Drive, Agenda et Sheets"
lead: "Lancez co auth google une fois pour Gmail, Drive, Agenda et Sheets. Comparez la configuration avec gws et gwscli avant de donner accès à un agent."
source: "d5f130e6af8f"
anchors: ["sign-in-once","commands-by-app","how-setup-compares-with-gws-and-gwscli","which-google-workspace-cli-is-best-for-you","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Avec ConnectOnion, lancez `co auth google` et autorisez l’accès dans le navigateur. Sheets utilise la même connexion que `co gdrive`.

## 1. Connexion unique à Google

Exécutez ces commandes dans le terminal de l’agent et autorisez l’accès dans le navigateur. Les droits par défaut couvrent Gmail, Agenda, Drive et YouTube. Sheets utilise la connexion Drive et nécessite la préversion 1.9.9.

```bash
pip install --pre connectonion
co auth google
```

## 2. Commandes par application

| Application | Exemple | Guide pour les agents |
|---|---|---|
| [Gmail](/cli/gmail) | `co gmail` | [Claude Code × Gmail](/guides/claude-code-gmail) |
| [Google Drive](/cli/gdrive) | `co gdrive` | [Claude Code × Google Drive](/guides/claude-code-google-drive) |
| [Google Calendar](/cli/gcalendar) | `co gcalendar` | [Claude Code × Google Calendar](/guides/claude-code-google-calendar) |
| [Google Sheets](/cli/gsheet) | `co gsheet list` | [Claude Code × Google Sheets](/guides/claude-code-google-sheets) |

## 3. Configuration de gws et gwscli

L’outil communautaire `gws` nécessite un projet Google Cloud pour OAuth. La commande `gws auth setup` requiert la CLI gcloud. Pour la configuration manuelle, réglez l’écran de consentement et le client OAuth, obtenez `client_secret.json` et ajoutez-vous comme utilisateur test.

L’outil officiel `gwscli` exige un projet Google Cloud et les services de projet requis par chaque application.

## 4. Quelle CLI Google Workspace choisir ?

Si vous cherchez une alternative à gws, vérifiez qui peut créer un projet Cloud et quelles étapes sont nécessaires. L’agent peut-il utiliser le terminal ? Pouvez-vous vérifier la ligne avant l’écriture ?

## Questions fréquentes

### Faut-il se reconnecter pour Sheets ?

Avec ConnectOnion, lancez `co auth google` et autorisez l’accès dans le navigateur. Sheets utilise la même connexion que `co gdrive`.

### Quelles commandes modifient la feuille ?

`append` et `update` écrivent immédiatement sans aperçu. Vérifiez à nouveau la commande et `_row` avant de valider.

## Voir aussi

- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
