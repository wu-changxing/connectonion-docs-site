---
title: "Connecter Claude Code ou Codex à OneNote | ConnectOnion"
description: "Claude Code ou Codex liste vos blocs-notes OneNote, lit les pages en texte brut et en crée de nouvelles depuis le terminal. Les pages existantes ne sont jamais modifiées."
heading: "Comment connecter Claude Code ou Codex à OneNote"
lead: "Claude Code ou Codex liste vos blocs-notes OneNote, lit les pages en texte brut et en crée de nouvelles depuis le terminal. Les pages existantes ne sont jamais modifiées."
source: "d6a669739d73"
anchors: ["install-co-and-sign-in","find-a-section","read-a-page","create-a-page","ask-your-agent","faq","can-it-edit-a-page","onenote-refuses-my-sign-in-what-should-i-do","how-does-an-agent-confirm-a-new-page","creating-a-page-timed-out-is-it-lost","do-i-need-a-onenote-mcp-server","is-there-a-skill-for-onenote","related"]
---

Lancez `co auth microsoft` une fois. Claude Code ou Codex peut alors utiliser `co onenote` pour lister les blocs-notes et les sections, lire une page en texte brut et créer une page. Il ne modifie jamais une page existante. Les comptes personnels et professionnels fonctionnent tous les deux. La recherche dans le contenu des pages n’est pas possible : indiquez donc une section à l’agent.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et connectez-vous

Utilisez la connexion complète. `--core` exclut OneNote.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. Trouvez une section

Les sections sont numérotées sur l’ensemble de vos blocs-notes. Les numéros sont valables 15 minutes.

```bash
co onenote ls
co onenote pages 2
```

![co onenote --help liste ls, pages, read et create, et précise que create ne modifie jamais une page existante](/guides-img/onenote.png)

## 3. Lisez une page

Vous obtenez le texte. Les images et les pièces jointes sont nommées, pas téléchargées.

```bash
co onenote read 1
```

## 4. Créez une page

Avec un numéro de section, la commande affiche le bloc-notes et la section, puis vous demande de confirmer.

```bash
co onenote create 2 "Week 5" "Results went here."
```

## 5. Demandez à votre agent

Par exemple : « Lis les pages de ce mois-ci dans ma section Notes de labo et écris une page qui liste toutes les questions ouvertes. »

## FAQ

### Peut-il modifier une page ?

Non. Il crée uniquement de nouvelles pages.

### OneNote refuse ma connexion. Que faire ?

Relancez `co auth microsoft`. Les anciennes connexions n’incluent pas toujours OneNote.

### Comment un agent confirme-t-il une nouvelle page ?

Il ne peut pas répondre à la question. Demandez-lui d’utiliser l’ID de la section fourni par `co onenote ls --ids`, qui évite la question.

### La création d’une page a expiré. Est-elle perdue ?

Regardez dans la section avant de réessayer. Microsoft peut être lent, et la page s’y trouve peut-être.

### Me faut-il un serveur MCP OneNote ?

Non. `co onenote` est une commande ordinaire. `co onenote --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour OneNote ?

Pas encore. Demandez à votre agent de lire `co onenote --help`, qui explique toutes les options.

## À lire aussi

- [Référence de co onenote](/cli/onenote)
- [Connecter Claude Code ou Codex à Outlook](/guides/claude-code-outlook)
- [Connecter Claude Code ou Codex à Obsidian](/guides/claude-code-obsidian)

Mis à jour le 23 décembre 2026. Nous avons listé les blocs-notes d’un compte personnel avec ConnectOnion 1.9.9a5. Les autres commandes ont été vérifiées dans l’aide.
