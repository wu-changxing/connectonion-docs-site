---
title: "Votre CLI convient-elle à un agent IA ? Testez avec co audit | ConnectOnion"
description: "Un agent IA ne dispose que de ce qu’une CLI affiche. co audit exécute les pages --help d’une commande, sous-commandes comprises, et les note : affichage, pas de blocage, aucun fichier écrit, usage, exemples, options documentées."
heading: "Comment savoir si une CLI convient à un agent IA"
lead: "Un agent IA ne dispose que de ce qu’une CLI affiche. co audit exécute les pages --help d’une commande, sous-commandes comprises, et les note : affichage, pas de blocage, aucun fichier écrit, usage, exemples, options documentées."
source: "ae4f9157eae9"
anchors: ["install-connectonion","audit-a-cli","read-the-result","ask-a-model-to-review-the-pages-optional","check-only-what-changed","faq","what-makes-a-cli-usable-by-an-ai-agent","does-co-audit-read-the-source-code","what-does-it-run-on-my-machine","which-help-formats-does-it-understand","is-it-in-the-stable-release","related"]
---

Un agent qui pilote un outil en ligne de commande ne dispose que de ce que l’outil affiche : vérifiez donc ses pages d’aide comme le ferait un agent. `co audit <command>` lance `--help` sur la commande et sur chaque sous-commande qu’elle liste, chaque fois dans un dossier personnel et un dossier de travail vides, sans aucune entrée, et note chaque page : elle s’affiche et se termine, elle répond en moins de 20 secondes, sa lecture n’écrit aucun fichier, elle contient une ligne d’usage et un exemple, et ses exemples n’emploient que des options documentées. Le code source n’est jamais lu. La commande est livrée avec ConnectOnion 1.8.9.

Il vous faut Python 3.11 ou une version plus récente ; `python3 --version` affiche la vôtre.

## 1. Installez ConnectOnion

`co audit` est dans la 1.8.9, la version stable.

```bash
pip install --upgrade connectonion
```

## 2. Auditez une CLI

Indiquez la commande comme vous la taperiez. Cela fonctionne avec n’importe quel programme de votre PATH, pas seulement co.

```bash
co audit yt-dlp
co audit gh pr
co audit co gmail
```

## 3. Lisez le résultat

Le code de sortie 0 signifie que la CLI convient. Le code 1 liste chaque problème avec sa correction, et un tableau note chaque règle sur l’ensemble des pages trouvées.

```bash
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
✗ not yet fit for an agent harness: 329 problems
```

## 4. Faites relire les pages par un modèle (facultatif)

Les pages qui respectent toutes les règles sont soumises à un modèle, qui juge ce qu’une règle ne peut pas juger : la première ligne est-elle claire, la page dit-elle ce que la commande lit ou modifie, l’exemple est-il réaliste et simple ? Il propose une réécriture concrète. Cette étape appelle un modèle.

```bash
co audit gh pr --review
```

## 5. Ne vérifiez que ce qui a changé

Enregistrez un inventaire des empreintes d’aide, puis n’auditez que les commandes ajoutées ou modifiées depuis.

```bash
co audit co --inventory > before.json
co audit co --since before.json
```

## FAQ

### Qu’est-ce qui rend une CLI utilisable par un agent IA ?

Son aide doit s’afficher et se terminer, répondre vite sans attendre d’entrée, n’écrire aucun fichier, et montrer une ligne d’usage ainsi qu’un exemple fonctionnel qui n’emploie que des options documentées. Chaque sous-commande doit être accessible depuis l’aide de sa commande parente. Ce sont les règles que co audit vérifie.

### co audit lit-il le code source ?

Non. Il juge chaque commande uniquement d’après ce que son aide affiche, soit la même information que celle dont dispose un agent.

### Qu’exécute-t-il sur ma machine ?

Uniquement `<command> --help` (ou `-h`) pour la commande et chaque sous-commande qu’elle liste, chaque fois dans un dossier personnel et un dossier de travail vides, sans aucune entrée. Si la lecture de l’aide crée un fichier, la règle `writes` le signale.

### Quels formats d’aide comprend-il ?

Les panneaux Typer et Rich, les sections de type `Commands:` (uv, click, kubectl), les lignes `CORE COMMANDS` (gh) et le format `{build,serve}` d’argparse.

### Est-il dans la version stable ?

Pas encore. co audit est livré dans la préversion 1.8.9 ; installez-la avec `pip install --pre connectonion`.

## À lire aussi

- [Référence de co audit](/cli/audit)
- [Qu’est-ce qu’une boîte à outils CLI pour agents ?](/guides/what-is-an-agent-cli-harness)
- [Toutes les commandes co](/cli)

Mis à jour le 26 septembre 2026. Commandes vérifiées avec ConnectOnion 1.8.8.
