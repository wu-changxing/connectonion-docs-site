---
title: "OpenAI Skydive vs CLI : coût en tokens de l’automatisation"
description: "Comparez la vidéo en direct du bureau au résultat filtré d’une commande. Essayez un exemple avec Gmail et décidez quand guider Skydive à l’écran ou enregistrer un script pour votre équipe."
heading: "Skydive vs CLI : qu’est-ce que le modèle a besoin de voir ?"
lead: "Comparez la vidéo en direct du bureau au résultat filtré d’une commande. Essayez un exemple avec Gmail et décidez quand guider Skydive à l’écran ou enregistrer un script pour votre équipe."
source: "928f1b0ce921"
anchors: ["skydive-vs-command-line-where-the-tokens-go","give-a-coding-agent-access-to-the-apps-it-needs","build-the-recurring-workflow-at-the-command-line","faq","what-is-openai-skydive","how-to-use-skydive-with-someone-supervising","what-are-the-skydive-alternatives-for-app-automation","skydive-vs-codex-or-skydive-vs-claude-for-inbox-work","skydive-vs-muse-or-skydive-vs-duet-for-a-team-workflow","how-do-skydive-pricing-and-usage-limits-work","is-the-command-line-cheaper-in-tokens-than-computer-use","related"]
---

Supposons que vous deviez consulter le dernier e-mail non lu. Une commande peut limiter le résultat à une seule entrée de la boîte de réception avant que le modèle ne la voie. Pour les tâches répétitives, ce contrôle du prompt fait de la CLI notre premier choix pour économiser des tokens. Si vous avez besoin de voir une mise en page et de l’ajuster au fur et à mesure, l’écran lui-même est un contexte utile.

## 1. Skydive vs ligne de commande : où vont les tokens

[OpenAI explique](https://openai.com/index/meet-skydive/) que Skydive transmet au modèle la vidéo en direct de tout le bureau, même pendant qu’il clique et saisit du texte. La voix ajoute un flux de tokens audio. Avec les offres Pro et Business Premium, Skydive puise dans le quota partagé avec ChatGPT Work et Codex. [L’écoute en arrière-plan compte même pendant les silences](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows). Ce quota vous indique quand vous risquez d’atteindre une limite. Il ne vous dit pas combien de tokens coûte une consultation de la boîte de réception.

Avec un shell, le modèle écrit une commande courte. L’ordinateur peut chercher, trier et écarter des lignes en local avant que le modèle ne voie le résultat. Essayez ceci dans un shell Unix où [ConnectOnion est installé](/quickstart). La commande cherche dans la liste des commandes sans ouvrir votre boîte de réception. La seule ligne renvoyée à l’agent devrait être `co gmail inbox List recent inbox emails, numbered for read/reply.`

```bash
co commands | grep '^co gmail inbox '
```

## 2. Donnez à un agent de code l’accès aux applications dont il a besoin

Un shell seul ne peut pas lire votre boîte de réception. Une fois [Gmail connecté](/guides/claude-code-gmail), le même agent peut demander un seul message non lu avec `co gmail inbox --unread -n 1`. Attendez-vous à une entrée au maximum, plus les informations de liste. Si l’entrée semble pertinente, utilisez la [CLI Gmail](/cli/gmail) pour lire ce message par son ID. Sinon, le corps du message reste hors du prompt.

Choisissez la commande la plus ciblée que permet votre compte.

| Tâche | Commande et accès |
| --- | --- |
| Trouver un fichier ou consulter les réunions du jour | [`co gdrive search invoice`](/guides/claude-code-google-drive) cherche dans les noms de fichiers. [`co gcalendar today`](/guides/claude-code-google-calendar) liste les événements du jour. |
| Consulter la boîte de réception d’un bot | [`co feishu`](/guides/claude-code-feishu) et `co lark` utilisent le [SDK officiel des bots](https://github.com/larksuite/oapi-sdk-python). Ils passent par le bot configuré. |
| Lire des discussions locales | [`co wechat`](/guides/claude-code-wechat) ne fonctionne que sur macOS, en lecture seule. Vous pouvez lister les discussions, lire, chercher et consulter les contacts. Vous ne pouvez ni envoyer, ni répondre, ni supprimer. |
| Associer une boîte de réception WhatsApp | [`co whatsapp`](/guides/ai-agent-whatsapp) associe un appareil connecté. Utilisez un numéro réservé à cet usage. Lisez la [politique WhatsApp Business Messaging](https://business.whatsapp.com/policy) avant d’automatiser des messages. Une infraction peut vous coûter l’accès. |

## 3. Construisez le workflow récurrent en ligne de commande

Un forward deployed engineer (FDE) chez un distributeur pourrait commencer par observer un employé qui rapproche les commandes clients reçues par e-mail des données d’un ERP interne. Si l’ERP n’a ni API ni CLI, essayez Skydive sous la supervision de cet employé, qui peut signaler quelle commande client est une correction et interrompre Skydive avant une modification.

Pour l’exécution quotidienne, construisez une consultation des commandes clients, en lecture seule, sur une source de données interne approuvée. Donnez-lui un ID de commande client et faites-lui renvoyer l’état. C’est là que la CLI mérite sa place de standard d’ingénierie.

- **Atomique.** Testez la consultation des commandes clients séparément de la recherche dans la boîte de réception.
- **Ultra-économe en tokens.** Comparez les enregistrements en local et ne montrez au modèle que les écarts.
- **`--help` est le prompt.** L’agent peut demander les arguments et les exemples au moment où il en a besoin.
- **La CLI elle-même est du code exécutable.** Enregistrez les commandes testées dans un script. Relisez le diff, versionnez-le, relancez-le sur une commande client connue et planifiez-le.

Une suite de clics dans une session en direct ne laisse à l’ingénieur suivant aucune procédure exécutable. Un script versionné lui permet de reproduire l’exception et de modifier la règle de rapprochement à un seul endroit.

## FAQ

### Qu’est-ce qu’OpenAI Skydive ?

C’est une [interface de ChatGPT pour ordinateur, sur Mac et Windows](https://learn.chatgpt.com/docs/features/skydive). Vous pouvez parler ou écrire pendant qu’il navigue dans les applications, et le guider en le regardant faire.

### Comment utiliser Skydive sous supervision

Mettez ChatGPT à jour, sélectionnez Skydive à côté de votre profil et suivez les demandes d’autorisation. Demandez-lui par exemple de montrer le bouton d’export avant de lui demander de cliquer. Sélectionnez Stop pour mettre fin à la tâche. Voir les [instructions d’installation d’OpenAI](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) pour les conditions de compte et de système.

### Quelles sont les alternatives à Skydive pour automatiser des applications ?

Si la tâche consiste à accéder à des données, [ConnectOnion](https://github.com/openonion/connectonion) est une alternative open source qui donne des commandes shell aux agents. Il couvre la consultation de la boîte de réception décrite plus haut. Pour une décision visuelle, comme choisir où placer un graphique sur une diapositive, gardez une personne devant l’écran.

### Skydive vs Codex ou Skydive vs Claude pour la boîte de réception ?

Pour un résumé récurrent, donnez à [Codex](/guides/connect-codex-to-apps) ou à [Claude Code](/guides/connect-claude-code-to-apps) une commande testée qui renvoie les e-mails pertinents. Choisissez Skydive quand vous voulez guider un changement ponctuel de la disposition de la boîte de réception.

### Skydive vs Muse ou Skydive vs Duet pour un workflow d’équipe ?

Faites le même test de passage de relais avec chaque outil. Une fois que vous avez terminé, un collègue peut-il relancer la vérification avec un nouvel ID de commande client et examiner exactement ce qui a été transmis au modèle ? Si cela compte pour vous, gardez la consultation dans un script, quel que soit l’assistant que vous utilisez.

### Comment fonctionnent les prix et les limites d’utilisation de Skydive ?

Consultez le [guide d’accès d’OpenAI](https://learn.chatgpt.com/docs/features/skydive) pour savoir quelles offres y donnent droit et [le centre d’aide](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) pour l’utilisation partagée et les crédits. Une tâche peut continuer avec les crédits disponibles une fois l’utilisation incluse épuisée.

### La ligne de commande coûte-t-elle moins de tokens que l’utilisation de l’ordinateur par le modèle ?

C’est possible. Le filtrage local garde les données inutiles hors du prompt. Déverser toute la boîte mail dans le contexte peut annuler cet avantage. Nous n’avons pas de comparaison mesurée des tokens pour cette tâche.

## À lire aussi

- [CLI vs MCP](/guides/cli-vs-mcp)
- [Qu’est-ce qu’une boîte à outils CLI pour agents ?](/guides/what-is-an-agent-cli-harness)

Mis à jour le 23 décembre 2026. Commandes vérifiées avec ConnectOnion 1.9.8. L’exemple avec la liste des commandes fonctionne sans compte connecté.
