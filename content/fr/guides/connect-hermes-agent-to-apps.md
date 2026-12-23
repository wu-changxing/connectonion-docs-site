---
title: "Connecter Hermes Agent à vos applications via la CLI | ConnectOnion"
description: "Indiquez les skills co à Hermes Agent avec un seul réglage, et il utilise Gmail, Slack, Notion et d’autres depuis son shell. Avec ce qu’il faut savoir avant de lancer des tâches cron."
heading: "Comment connecter Hermes Agent à Gmail, Slack, Notion et d’autres applications"
lead: "Indiquez les skills co à Hermes Agent avec un seul réglage, et il utilise Gmail, Slack, Notion et d’autres depuis son shell. Avec ce qu’il faut savoir avant de lancer des tâches cron."
source: "b292777e4ad8"
anchors: ["install-co-and-link-its-skills","tell-hermes-where-the-skills-are","check-that-they-appear","ask-for-something","keep-scheduled-jobs-careful","faq","can-hermes-change-the-co-skills","hermes-already-connects-to-whatsapp-and-slack-why-use-co","which-model-does-it-need","related"]
---

Hermes Agent garde ses skills dans `~/.hermes/skills` et ne regarde pas dans le dossier de Claude Code. Installez ConnectOnion, lancez `co skills link`, puis ajoutez `~/.claude/skills` à `skills.external_dirs` dans `~/.hermes/config.yaml`. Hermes liste alors les skills `co` et peut lancer `co` pour vos applications depuis son outil de terminal.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez co et liez ses skills

Connectez aussi une application, par exemple avec `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Indiquez à Hermes où sont les skills

Ajoutez ceci à `~/.hermes/config.yaml`. Si le fichier contient déjà une section `skills:`, n’y ajoutez que les deux dernières lignes.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 3. Vérifiez qu’ils apparaissent

La colonne source affiche `external` pour les skills que Hermes lit dans un autre dossier.

```bash
hermes skills list | grep co-
```

![hermes skills list affiche seize skills co avec la source external et l’état enabled](/guides-img/hermes.png)

## 4. Demandez quelque chose

Dans un terminal, `-q` ouvre un chat avec votre question. Ajoutez `--oneshot` pour répondre puis quitter.

```bash
hermes chat --oneshot -q "Use co to list my unread Gmail and tell me what needs a reply."
```

## 5. Restez prudent avec les tâches planifiées

Hermes peut lancer des tâches selon un planning. Par défaut, il refuse les commandes qu’il juge dangereuses quand personne n’est là pour les approuver. Ce contrôle cherche les commandes shell risquées : ne comptez pas dessus pour bloquer un e-mail. Donnez à une tâche planifiée des instructions en lecture seule.

## FAQ

### Hermes peut-il modifier les skills co ?

Oui. Sa documentation indique qu’un dossier externe n’est pas protégé en écriture. S’il en modifie un, relancez `co skills link` ou réinstallez ConnectOnion pour retrouver l’original.

### Hermes se connecte déjà à WhatsApp et Slack. Pourquoi utiliser co ?

La messagerie de Hermes vous permet de parler à Hermes depuis ces applications. `co` permet à Hermes de travailler avec vos comptes : chercher dans vos e-mails, lire un fichier Drive ou consulter votre calendrier.

### De quel modèle a-t-il besoin ?

N’importe quel modèle configuré dans Hermes et capable d’utiliser son outil de terminal.

## À lire aussi

- [DeepSeek Harness avec Telegram et GitHub](/guides/deepseek-harness-integrations)
- [Connecter Hermes Agent à WeChat](/guides/hermes-agent-wechat)
- [Connecter Hermes Agent à Feishu](/guides/hermes-agent-feishu)
- [Connecter Hermes Agent à Gmail](/guides/hermes-agent-gmail)
- [Connecter OpenCode à vos applications](/guides/connect-opencode-to-apps)
- [Tous les guides par application](/guides)
- [Qu’est-ce qu’une boîte à outils CLI pour agents ?](/guides/what-is-an-agent-cli-harness)

Mis à jour le 22 décembre 2026. La détection des skills a été vérifiée avec Hermes Agent 0.23.4. Nous n’avons pas encore enregistré d’exécution complète avec un modèle sur Hermes.
