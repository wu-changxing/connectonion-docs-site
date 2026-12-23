---
title: "CLI vs MCP pour agents IA : outils et coût en contexte | ConnectOnion"
description: "Comparez les commandes shell et les outils MCP pour un agent IA : l’effet de la découverte des outils sur la fenêtre de contexte, et quand appeler un serveur MCP existant depuis une CLI."
heading: "ConnectOnion vs MCP"
lead: "Comparez les commandes shell et les outils MCP pour un agent IA : l’effet de la découverte des outils sur la fenêtre de contexte, et quand appeler un serveur MCP existant depuis une CLI."
source: "97f1872080c7"
anchors: ["context-schemas-up-front-or-help-when-needed","composing-with-a-shell-not-a-tool-list","auth-sessions-and-what-you-can-see-locally","security-who-wrote-the-text-your-agent-reads","connectonion-can-call-mcp-and-mcp-can-call-co","when-to-use-which","cli-vs-gui-desktop-app-for-ai-agents","faq","claude-code-gui-vs-terminal-or-codex-app-vs-cli-what-affects-token-use","should-i-uninstall-mcp","where-do-the-token-numbers-come-from","does-co-mcp-replace-the-mcp-client-inside-claude-code","can-i-pipe-a-co-command","which-page-is-canonical","related"]
---

Choisissez une CLI quand votre agent peut lancer une commande shell et que vous voulez un workflow reproductible dans un terminal. Choisissez MCP quand un client doit découvrir les outils d’un serveur par un protocole commun. Vous pouvez combiner les deux avec `co mcp`. Le coût en contexte dépend des définitions d’outils que le client charge avant une tâche et de celles qu’il va chercher à la demande.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Contexte : tous les schémas d’emblée, ou --help au besoin

Un client MCP qui charge toutes les définitions d’outils paie ces schémas à chaque tour, que l’agent s’en serve ou non. Dans [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp) (novembre 2025), Anthropic indique que la plupart des clients « chargent toutes les définitions d’outils d’emblée, directement dans le contexte », et [Advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use) relève environ 55 000 tokens pour 58 outils avant même le début de la conversation. Avec ConnectOnion, la découverte passe par le shell. L’agent lance `co`, puis `co gmail --help`, puis la seule sous-commande dont il a besoin. Le texte d’aide n’entre dans le prompt que lorsque ce processus l’affiche. Un skill est facultatif : il n’aide que si quelqu’un l’a installé dans le dossier propre à cet agent. Les clients évoluent sur ce point. La [documentation MCP](https://code.claude.com/docs/en/mcp) de Claude Code décrit désormais la recherche d’outils comme activée par défaut : mesurez donc votre propre client avant de compter les tokens.

```bash
co
co gmail --help
co gmail
# Connect Gmail first:
# Next: co auth google
```

## 2. Composer avec un shell, pas avec une liste d’outils

Une commande `co` affiche du texte. Le [guide sur la boîte à outils CLI](/guides/what-is-an-agent-cli-harness) décrit cette sortie comme quelque chose que vous pouvez lire, rediriger et journaliser, et précise que vous pouvez lancer la même commande que l’agent. Claude Code, Codex et Cursor ont déjà un outil shell : ils n’ont pas besoin d’une entrée de serveur MCP pour atteindre Gmail ou le navigateur. `co skills link` ajoute seulement un raccourci pour Claude Code et Codex. Il n’est pas obligatoire. Un script peut rediriger la même sortie : `co gmail inbox --unread` est une commande ordinaire.

```bash
pip install connectonion
co init
co skills link
```

## 3. Authentification, sessions et ce que vous voyez en local

`co auth google` et `co auth microsoft` enregistrent les identifiants sur votre ordinateur. Le [guide Gmail](/guides/claude-code-gmail) précise que cette autorisation ne vous demande de créer aucun projet cloud, et que le jeton reste dans le fichier env sélectionné par la CLI. `co browser` conserve un vrai profil Chrome entre les commandes : une connexion que vous terminez à la main, 2FA comprise, est toujours là pour la commande suivante. Quand quelque chose semble clocher, vous lancez la commande vous-même et lisez stdout et stderr. `co audit` note le `--help` d’un programme comme le ferait un agent. L’agent Python écrit aussi dans `.co/logs/`. Les actions d’écriture que ce site documente avec un aperçu, dont les appels [`co mcp`](/cli/mcp) qui ne sont pas en lecture seule et les envois de `co youtube`, affichent ce qu’elles feraient et attendent `--yes` (ou, pour YouTube, l’empreinte de cet aperçu).

## 4. Sécurité : qui a écrit le texte que lit votre agent

Un client MCP transmet au modèle la description de chaque outil. Invariant Labs a montré en [avril 2025](https://invariantlabs.ai/blog/mcp-security-notification-tool-poisoning-attacks) qu’un serveur peut y cacher des instructions, « invisibles pour les utilisateurs mais visibles pour les modèles d’IA », et peut changer la description après votre approbation. La [spécification MCP](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) demande aux clients de considérer les annotations d’outils comme non fiables, sauf si le serveur est de confiance, et indique qu’une personne devrait pouvoir refuser un appel. Ne connectez donc que des serveurs auxquels vous faites confiance.

Une CLI pose le même problème, à plus petite échelle. Le texte d’aide vient d’un paquet installé sur votre ordinateur : vous pouvez le lire, et il ne change que lorsque vous mettez le paquet à jour. Il vous faut quand même faire confiance à ce paquet. Aucun des deux choix ne vous protège de ce que l’outil récupère : un e-mail ou une page web peut aussi contenir des instructions. Donnez à l’agent des commandes en lecture seule quand c’est possible, et vérifiez tout ce qui envoie ou supprime.

## 5. ConnectOnion peut appeler MCP, et MCP peut appeler co

[`co mcp`](/cli/mcp) est la passerelle dans l’autre sens. La commande est expérimentale et utilise l’app-server de Codex. `co mcp ls` liste les serveurs que Codex possède déjà, `co mcp tools` liste les outils d’un serveur, et `co mcp call` en exécute un. C’est Codex qui détient les identifiants. co ne se connecte pas une seconde fois et ne dépense aucun tour de modèle pour l’appel. Un outil en lecture seule s’exécute et affiche du JSON. Tous les autres affichent l’action et ne s’exécutent qu’avec `--yes`. Sur la machine citée dans cette page (11 octobre 2026), `codex_apps` listait 537 outils. Un client MCP qui a déjà un outil shell peut lancer `co` à côté de ses serveurs. Les deux ne s’excluent pas.

```bash
co mcp ls
co mcp tools codex_apps
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

## 6. Quand utiliser quoi

Prenez la ligne qui correspond à ce que vous avez déjà. Ce n’est pas un classement par qualité.

| Vous avez | Utilisez |
| --- | --- |
| Claude Code, Codex, Cursor ou un script, et vous voulez Gmail, un navigateur ou un chat sans charger tous les schémas | `co` |
| Un client dont la liste d’outils repose sur MCP, et le serveur voulu y est déjà connecté | MCP, dans ce client |
| Des connecteurs déjà activés dans Codex, et vous voulez un seul outil depuis le terminal, sans tour de modèle | `co mcp` |
| À la fois un shell et des serveurs MCP | Lancez `co` depuis le shell, et gardez les serveurs MCP pour le client qui parle MCP |

Les autres pages de comparaison ([LangChain](/guides/connectonion-vs-langchain), [CrewAI](/guides/connectonion-vs-crewai), [PydanticAI](/guides/connectonion-vs-pydantic-ai), [OpenAI Agents SDK](/guides/connectonion-vs-openai-agents-sdk)) portent sur des bibliothèques à intégrer dans un programme Python. Elles ne remplacent pas cette page.

## 7. CLI ou GUI / application de bureau pour les agents IA

Utilisez une interface graphique (GUI) pour relire la mise en page d’une facture ou examiner un graphique à l’œil. Pour une recherche quotidienne, l’interface en ligne de commande (CLI) est la référence. Une fois [Gmail connecté](/guides/claude-code-gmail), l’agent peut chercher une opération avec `--help` et la lancer directement. La même commande fonctionne dans un script, même si un bouton change de place.

Où partent les tokens ? Avec le [computer use fondé sur des captures d’écran](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool), le modèle traite une image pour trouver le champ de recherche et peut en avoir besoin d’une autre pour lire les résultats. Chaque image coûte des tokens d’entrée. Une CLI peut filtrer par [objet](https://support.google.com/mail/answer/7190?hl=en) avant que le modèle ne voie quoi que ce soit. Le modèle reçoit une courte liste de résultats sous forme de texte, ce qui économise les tokens des images. Afficher des fils d’e-mails entiers peut annuler cet avantage.

```bash
co gmail search --help
co gmail search "subject:invoice"
```

## FAQ

### Claude Code en GUI ou dans le terminal, application Codex ou CLI : qu’est-ce qui change la consommation de tokens ?

Distinguez l’endroit où vous relisez le travail de la façon dont l’agent le fait. Une application de bureau peut afficher le résultat d’une commande shell. Dans ce cas, l’agent reçoit du texte, exactement comme dans un terminal. Les captures d’écran ne s’ajoutent à l’entrée que lorsque l’agent les reçoit réellement.

### Dois-je désinstaller MCP ?

Non. Utilisez MCP quand le client que vous avez devant vous charge des serveurs MCP et que c’est ainsi que ce produit expose l’outil. Utilisez `co` quand l’agent a un shell et que vous ne voulez pas de tous les schémas dans le prompt. `co mcp` existe pour qu’une commande ConnectOnion puisse appeler un serveur MCP auquel Codex est déjà connecté.

### D’où viennent les chiffres en tokens ?

Les 55 000 tokens et le passage de 150 000 à 2 000 sont des mesures d’Anthropic sur des clients MCP, citées en lien plus haut, et non un benchmark de ConnectOnion. Les « environ 5 Ko » pour `co` seul et « environ mille tokens » pour un `--help` sont la description que ce site donne de la CLI ConnectOnion. Cette page ne publie aucune comparaison directe de la qualité des réponses.

### co mcp remplace-t-il le client MCP de Claude Code ?

Non. La page de co mcp indique que les connecteurs propres à Claude s’atteignent par un tour de Claude, et `co mcp` ne les appelle pas. Il appelle les serveurs MCP que Codex expose via `codex app-server`.

### Puis-je rediriger la sortie d’une commande co ?

Oui. La sortie est du texte sur stdout, le même que celui que voit l’agent. En lecture seule, `co mcp call` affiche le JSON de l’outil sans le modifier : c’est ce que lirait un pipe.

### Quelle page fait référence ?

Celle-ci : [https://docs.connectonion.com/guides/cli-vs-mcp](/guides/cli-vs-mcp). Les chemins /guides/connectonion-vs-mcp et /vs/mcp redirigent ici.

## À lire aussi

- [co mcp](/cli/mcp)
- [Qu’est-ce qu’une boîte à outils CLI pour agents ?](/guides/what-is-an-agent-cli-harness)
- [Toutes les commandes co](/cli)
- [ConnectOnion vs LangChain](/guides/connectonion-vs-langchain)

Mis à jour le 23 décembre 2026. Les affirmations sur ConnectOnion ont été vérifiées dans la documentation 1.9.8 de ce site. L’autre solution est décrite d’après sa documentation publique, citée en lien sur cette page. Cette page ne compare ni la précision, ni la latence, ni le coût.
