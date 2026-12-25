---
title: "Connecter Claude Code ou Codex à Google Sheets | ConnectOnion"
description: "Claude Code ou Codex lit les lignes d’un Google Sheet, ajoute une ligne ou change une cellule depuis le terminal, sans télécharger puis renvoyer le fichier."
heading: "Comment connecter Claude Code ou Codex à Google Sheets"
lead: "Claude Code ou Codex lit les lignes d’un Google Sheet, ajoute une ligne ou change une cellule depuis le terminal, sans télécharger puis renvoyer le fichier."
source: "dedad308f188"
anchors: ["install-the-preview-and-connect-google","find-the-sheet-and-read-it","filter-the-rows","add-a-row-or-change-a-cell","ask-your-agent-and-keep-approval-on-for-writes","faq","can-i-undo-a-change","are-formulas-kept","can-it-create-a-new-sheet","the-stable-release-does-not-have-it-what-can-i-use","do-i-need-a-google-sheets-mcp-server","is-there-a-skill-for-google-sheets","related"]
---

Lancez `co auth google`, puis utilisez `co gsheet`. La commande lit une feuille sous forme d’un objet JSON par ligne, avec la première ligne comme noms de colonnes : un agent peut donc la filtrer facilement. Elle peut aussi ajouter une ligne ou modifier des cellules précises pendant que d’autres personnes travaillent dans le fichier. Les ajouts et les modifications sont immédiats, sans aperçu. `co gsheet` fait partie de la préversion 1.9.9, pas encore de la version stable.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez la préversion et connectez Google

`--pre` autorise pip à installer une préversion. La connexion couvre aussi Gmail, Drive, Agenda et YouTube.

```bash
pip install --pre connectonion
co init
co skills link
co auth google
```

## 2. Trouvez le Sheet et lisez-le

Utilisez un lien, un ID ou le titre exact. La première ligne doit contenir les noms de colonnes.

```bash
co gsheet list
co gsheet read "Video tracker"
```

![co gsheet --help présente list et read comme étant en lecture seule, et append et update comme écrivant immédiatement dans le Sheet](/guides-img/google-sheets.png)

## 3. Filtrez les lignes

Dans chaque résultat, `_row` est le numéro de ligne dont `update` a besoin.

```bash
co gsheet read "Video tracker" --where status=filming
```

## 4. Ajoutez une ligne ou changez une cellule

Une colonne inconnue est refusée et rien n’est écrit. Faites d’abord un essai sur une copie du Sheet.

```bash
co gsheet append "Video tracker" --row '{"topic":"Launch","status":"to film"}'
co gsheet update "Video tracker" --row 7 --set status=published
```

## 5. Demandez à votre agent, et gardez l’approbation pour l’écriture

Avec ces deux règles, Claude Code lit de lui-même et demande toujours avant d’écrire.

```json
{
  "permissions": {
    "allow": ["Bash(co gsheet list *)", "Bash(co gsheet read *)"]
  }
}
```

## FAQ

### Puis-je annuler une modification ?

Dans Google Sheets, passez par Fichier, puis Historique des versions. `co gsheet` n’a pas de fonction d’annulation.

### Les formules sont-elles conservées ?

Les valeurs sont saisies comme si vous les tapiez : `=SUM(B2:B9)` reste une formule et `1200` devient un nombre.

### Peut-il créer un nouveau Sheet ?

Non. Créez-le d’abord dans Google Sheets.

### La version stable ne l’inclut pas. Que puis-je utiliser ?

[co gdrive](/guides/claude-code-google-drive) télécharge le premier onglet d’un Sheet en CSV, ce qui suffit pour la lecture.

### Me faut-il un serveur MCP Google Sheets ?

Non. `co gsheet` est une commande ordinaire. `co gsheet --help` l’explique, et tout agent doté d’un shell peut la lancer. Si vous utilisez déjà un serveur MCP, vous pouvez le garder. Voir [CLI vs MCP](/guides/cli-vs-mcp).

### Existe-t-il un skill pour Google Sheets ?

Pas encore. Demandez à votre agent de lire `co gsheet --help`, qui explique toutes les options.

## À lire aussi

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
- [Référence de co gsheet](/cli/gsheet)
- [Connecter Claude Code ou Codex à Google Drive](/guides/claude-code-google-drive)
- [Connecter Claude Code ou Codex à Gmail](/guides/claude-code-gmail)

Mis à jour le 23 décembre 2026. Nous avons lancé list avec ConnectOnion 1.9.9a5. Les autres commandes ont été vérifiées dans son aide.
