---
title: "Exécuter une commande sur un agent IA distant (co call) | ConnectOnion"
description: "Exécutez une commande sur un agent distant depuis le shell et affichez le résultat. Sans LLM ni session, comme une ligne de commande à distance."
heading: "co call"
lead: "Exécutez une commande sur un agent distant depuis le shell et affichez le résultat. Sans LLM ni session, comme une ligne de commande à distance."
source: "ef21f3611bd6"
anchors: ["quick-start","how-it-works","gated-by-the-remotes-whitelist","driving-a-remote-browser","options","scripting","identity","when-to-use","see-also"]
---

## Démarrage rapide

```bash
co call 0x3d40... co status
co call 0x3d40... co browser go_to https://example.com
co call --out shot.png 0x3d40... co browser take_screenshot
co call 0x3d40... uptime
```

`co call` est le **jumeau distant de `co browser`** : ce que `co browser take_screenshot` fait sur cette machine, `co call <address> co browser take_screenshot` le fait sur un agent distant. Les verbes sont les mêmes, avec une adresse en plus au début.

## Fonctionnement

```text
co call <address> <command...>
        │           │
        │           └── runs on the REMOTE agent, verbatim
        └────────────── the agent's 0x address (or an announced alias)
```

La commande passe par le même WebSocket authentifié que le client Python `connect()` (en direct ou via le relais). Elle est exécutée sur l’agent distant par sa voie d’exécution directe, et la sortie brute revient immédiatement. En interne, cela revient à :

```python
connect(address).call("bash", command="<command...>")
```

## Contrôlé par la liste blanche de l’agent distant

C’est l’agent distant qui décide de ce qui peut s’exécuter : chaque `co call` est comparé à la liste blanche **`permissions` du `.co/host.yaml` de cet agent**, celle que son propre LLM utilise pour lancer une commande sans demander. Les commandes `co ...` (y compris `co browser <verb>`) y figurent par défaut, tout comme les commandes shell en lecture seule. Tout ce qui n’est pas sur la liste renvoie une erreur :

```bash
$ co call 0x3d40... rm -rf /
blocked: command not in the permission whitelist. Allow it by adding a rule to .co/host.yaml permissions.
$ echo $?
1
```

Pour en autoriser davantage, modifiez la liste blanche **sur l’agent distant** (`.co/host.yaml`), par exemple en ajoutant `"Bash(git status)"`.

## Piloter un navigateur distant

Le contrôle du navigateur passe par `co browser`, qui dialogue sur l’agent distant avec son **daemon** de navigateur persistant (un processus distinct qui gère lui-même les onglets et leur cycle de vie) :

```bash
co call 0x3d40... co browser go_to https://news.ycombinator.com
co call 0x3d40... co browser click "text=login"
co call --out home.png 0x3d40... co browser take_screenshot
```

Une capture d’écran revient en base64 ; `co call` reconnaît un résultat de type image et l’enregistre, dans `--out PATH` si vous l’indiquez, sinon dans `./screenshot.png`, puis affiche le chemin.

## Options

Les options se placent **avant** l’adresse ; tout ce qui suit l’adresse est la commande distante, telle quelle (elle garde donc ses propres options : `co call 0x.. ls -la` fonctionne).

| Option | Par défaut | Description |
| --- | --- | --- |
| --out PATH | ./screenshot.png | Enregistre une image reçue (capture d’écran) dans PATH |
| --timeout SEC | 60 | Nombre de secondes d’attente du résultat |
| --relay URL | wss://oo.openonion.ai | Serveur de relais |

## Scripts

Un stdout propre et des codes de sortie standard : vous pouvez l’utiliser dans un pipe ou dans une condition sans surprise :

```bash
status=$(co call 0x3d40... co status)
co call 0x3d40... co browser get_links_from_page | grep github
co call --out /tmp/s.png 0x3d40... co browser take_screenshot && open /tmp/s.png
```

Codes de sortie : `0` réussite · `1` échec (erreur d’outil, commande absente de la liste blanche ou problème de connexion) · `2` erreur d’usage.

## Identité

`co call` signe la requête avec votre identité locale (`.co` dans le projet, sinon `~/.co`), dont l’agent distant a besoin s’il applique un niveau de confiance strict. Pour les agents en mode open ou careful, aucune clé n’est requise : cela fonctionne sans configuration.

## Quand l’utiliser

- **co call** : vous connaissez la commande exacte et voulez le résultat tout de suite (scripts, agent qui pilote un autre agent, étapes de contrôle à distance).
- **Python `connect().input(prompt)`** : confiez à l’agent distant une tâche ouverte et laissez son LLM décider des étapes. Voir [Réseau multi-agent](/connect).

### Voir aussi

- [connect() et remote.call()](/connect) : l’API Python sur laquelle repose cette CLI
- [co browser](/tools/browser) : la CLI de navigateur locale dont celle-ci est le pendant
- [host()](/host) : configurez la liste blanche qui contrôle chaque appel
