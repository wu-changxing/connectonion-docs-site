---
title: "co sub : s’abonner aux skills d’un autre agent | ConnectOnion"
description: "Suivez l’adresse d’un autre agent, copiez sur votre machine les skills qu’il publie et rendez-les disponibles dans tous les agents de code de votre système (Claude Code, Codex, OpenClaw, Cursor, Kiro)."
heading: "co sub"
lead: "Suivez l’adresse d’un autre agent, copiez sur votre machine les skills qu’il publie et rendez-les disponibles dans tous les agents de code de votre système (Claude Code, Codex, OpenClaw, Cursor, Kiro)."
source: "751d388afd44"
anchors: ["quick-start","how-the-fan-out-works","commands","co-sub-sync-0xaddress-sync-one-publisher","co-sub-sync-every-subscription","co-sub-list-local-view-only","co-sub-remove-alias0xaddress","address-vs-alias","current-limits","see-also"]
---

## Démarrage rapide

```bash
# Subscribe to a publisher (first time needs the full 0x address)
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1

# Re-sync every publisher you follow (refresh after they push new versions)
co sub

# Show who you follow (local only, no relay calls)
co sub list

# Stop following
co sub remove changxing
```

Redémarrez un agent de code quand la synchronisation annonce pour lui un nombre d’installations supérieur à zéro. Un abonnement enregistré sans skill copié ni installé ne demande aucun redémarrage.

## Comment se fait la distribution

Un abonnement signé, avec les fichiers annexes publiés, est copié dans `~/.co/subs/<alias>/` puis distribué aux agents de code détectés. L’alias local reste fixe si l’éditeur renomme le sien. Les skills actifs sont aussi disponibles dans `co ai` sous le nom `<alias>-<skill>`.

| Outil | Destination | Mécanisme |
| --- | --- | --- |
| Claude Code | ~/.claude/plugins/<alias>/ | Lien symbolique vers l’ensemble |
| Codex | ~/.codex/skills/<alias>-<skill>/ | Un lien symbolique par skill |
| OpenClaw | ~/.openclaw/skills/<alias>-<skill>/ | Un lien symbolique par skill |
| Cursor | ~/.cursor/rules/<alias>-<skill>.mdc | Copie du fichier avec front matter réécrit |
| Kiro | ~/.kiro/steering/<alias>-<skill>.md | Simple copie du fichier |

Seuls les outils présents sur votre machine (ceux qui ont un dossier `~/.<tool>/`) sont concernés.

## Commandes

`co sub sync <target>` suit un éditeur ou l’actualise. `co sub` seul actualise toutes les entrées de `~/.co/subscriptions.txt`. Une actualisation aligne les installations gérées par co sur la publication signée actuelle, skills retirés compris.

### co sub sync <0xaddress> : synchroniser un éditeur

```bash
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1
```

```text
Fetching profile 0xcd92510bb6cc...
✓ Subscribed to changxing (0xcd92510bb6cc...)
  mirrored 18 skill(s) → /Users/you/.co/subs/changxing
  claude: installed 18 skill(s)
  codex: installed 18 skill(s)
  openclaw: installed 18 skill(s)
  cursor: installed 17 skill(s)

→ Restart your coding agent to load the new skills.
```

Relancer la commande actualise. Une fois l’éditeur dans `subscriptions.txt`, l’alias local fixé sert de raccourci : `co sub sync changxing`. `--relay <url>` remplace le relais configuré. Un fichier ou un dossier de l’utilisateur en conflit est conservé et signalé.

### co sub : synchroniser tous les abonnements

```bash
co sub
```

Parcourt `~/.co/subscriptions.txt` et resynchronise chaque éditeur dans l’ordre. Si l’un d’eux est injoignable, la commande s’arrête à cet échec (c’est voulu).

### co sub list : vue locale uniquement

```bash
co sub list
```

```text
                              Subscriptions
┏━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━┓
┃ Alias     ┃ Address            ┃ Version ┃ Listed/Mirrored ┃ Installed ┃
┡━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━╇━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━┩
│ changxing │ 0xcd92510bb6cc…  │ v0.1.0  │           18/18 │ codex:18  │
└───────────┴────────────────────┴─────────┴─────────────────┴───────────┘

Stored in: /Users/you/.co/subscriptions.txt
```

Aucun appel réseau. Le premier nombre est celui des noms du profil signé ; le second, celui des contenus disponibles en local. Le nombre d’installations reflète les agents de code détectés.

### co sub remove <alias|0xaddress>

```bash
co sub remove changxing
```

L’inverse de sync : retire la ligne de `subscriptions.txt`, supprime les liens et les copies gérés par co dans chaque outil et efface `~/.co/subs/<alias>/`. Les chemins de l’utilisateur qui portent le même nom ne sont pas touchés.

## Adresse ou alias

**Un premier abonnement exige une adresse 0x.** Les alias peuvent changer : un éditeur peut modifier le sien, le relais pourrait servir le mauvais agent sous un nom familier, et l’abonné n’aurait aucun moyen de s’en apercevoir après coup. S’abonner par alias ouvrirait la porte à une attaque de l’homme du milieu (MITM).

Une fois l’abonnement fait par adresse, son alias local est fixé à côté d’elle. Si l’éditeur se renomme plus tard, vos chemins d’installation ne changent pas. L’alias fixé fonctionne pour actualiser ; un nouvel alias absent de `subscriptions.txt` exige l’adresse complète.

`~/.co/subscriptions.txt` est un fichier texte simple. Laissez `co sub sync` et `co sub remove` le tenir à jour, avec la copie locale et l’état de révision authentifié :

```
# ~/.co/subscriptions.txt — agents you follow
# Format: <address> <alias>
0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1 changxing
0xabc...                                                           alice
```

## Limites actuelles

- **Éditeur signé obligatoire.** L’abonné vérifie la signature profile-v2 de l’éditeur, le contenu et les fichiers annexes avant de les écrire. Un ancien relais qui omet les octets signés des fichiers fait échouer la synchronisation.
- **Pas de contrôle de version allégé.** Chaque synchronisation retélécharge le profil complet et le contenu de tous les skills, même si rien n’a changé. Un futur point d’accès `profile-head` du relais permettra d’ignorer les éditeurs inchangés ; les commandes de la CLI ne changeront pas.

### Voir aussi

- [co setup](/cli/setup) : le côté éditeur, pour mettre en place l’identité ~/.co/ et la bibliothèque de skills
- [co skills](/cli/skills) : découvrir et importer les skills que vous avez écrits vous-même
- [Réseau multi-agent](/connect) : la vue d’ensemble du relais, de host et de connect
