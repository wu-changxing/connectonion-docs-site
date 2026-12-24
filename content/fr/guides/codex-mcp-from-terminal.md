---
title: "Utiliser les serveurs MCP de Codex dans le terminal | ConnectOnion"
description: "Utilisez les serveurs MCP et les connecteurs que vous avez déjà dans Codex depuis n’importe quel shell, script ou agent avec co mcp. Sans seconde connexion ni appel de modèle."
heading: "Comment appeler vos serveurs MCP Codex depuis le terminal"
lead: "Utilisez les serveurs MCP et les connecteurs que vous avez déjà dans Codex depuis n’importe quel shell, script ou agent avec co mcp. Sans seconde connexion ni appel de modèle."
source: "721ae7a70ae3"
anchors: ["install-co-and-sign-in-to-codex","list-your-servers","find-a-tool","call-it","use-it-from-another-agent","faq","can-it-call-the-mcp-servers-i-set-up-in-claude-code","does-it-cost-model-tokens","a-server-shows-notloggedin-what-now","should-i-use-co-mcp-or-co-gmail","related"]
---

Lancez `co mcp ls` pour voir les serveurs MCP et les connecteurs déjà configurés dans Codex, et `co mcp call` pour exécuter l’un de leurs outils depuis n’importe quel terminal. Codex conserve les identifiants : vous n’avez pas à vous reconnecter, et aucun modèle ne tourne. Les outils qui ne font que lire s’exécutent immédiatement. Ceux qui modifient quelque chose affichent un aperçu et exigent `--yes`. `co mcp` est expérimental.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et connectez-vous à Codex

Il vous faut la commande `codex` et au moins un connecteur ou serveur MCP dans Codex.

```bash
pip install connectonion
npm install -g @openai/codex
codex login
```

## 2. Listez vos serveurs

`codex_apps` regroupe les connecteurs activés dans Codex ou ChatGPT. Les serveurs que vous avez ajoutés vous-même apparaissent sous leur propre nom.

```bash
co mcp ls
```

## 3. Trouvez un outil

Chaque ligne indique `read-only` ou `acts`.

```bash
co mcp tools codex_apps | grep google_calendar
```

## 4. Appelez-le

Les arguments sont en JSON. La première commande lit et s’exécute immédiatement. La seconde enverrait un e-mail : elle montre donc ce qu’elle ferait, puis s’arrête.

```bash
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
```

![co mcp liste les outils Google Calendar marqués read-only ou acts, puis affiche l’aperçu d’un e-mail au lieu de l’envoyer](/guides-img/mcp.png)

## 5. Utilisez-le depuis un autre agent

Claude Code, OpenCode ou un script shell peuvent lancer la même commande : un connecteur configuré dans Codex fonctionne ainsi en dehors de Codex.

## FAQ

### Peut-il appeler les serveurs MCP configurés dans Claude Code ?

Non. Il lit les serveurs de Codex. Ajoutez le serveur avec `codex mcp add` pour l’utiliser ici.

### Est-ce que cela coûte des tokens ?

Non. La commande démarre l’app-server de Codex et exécute un outil sans tour de modèle.

### Un serveur affiche notLoggedIn. Que faire ?

Lancez `codex mcp login <server>`.

### Faut-il utiliser co mcp ou co gmail ?

Utilisez `co gmail` quand une commande `co` existe pour l’application ; elle n’a pas besoin de Codex. Utilisez `co mcp` pour un connecteur que `co` ne couvre pas.

## À lire aussi

- [Référence de co mcp](/cli/mcp)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [Connecter Codex à vos applications](/guides/connect-codex-to-apps)

Mis à jour le 22 décembre 2026. Captures d’écran réalisées avec ConnectOnion 1.9.9a5 sur un Mac. Commandes vérifiées dans l’aide de la version stable 1.9.8.
