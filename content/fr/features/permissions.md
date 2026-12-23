---
title: "Permissions : un système unifié pour vos agents IA | ConnectOnion"
description: "Contrôlez les outils et les commandes que votre agent peut utiliser. Le système de permissions unifié de ConnectOnion, avec listes d’autorisation et de refus et workflows d’approbation."
heading: "Permissions"
lead: "Trouvez l’équilibre entre sécurité et automatisation grâce à un système de permissions unifié"
source: "052c82cd3b2f"
anchors: ["permission-layers","quick-start","unified-permission-structure","config-files-use-bash-pattern","user-facing-config-cohostyaml","runtime-format-internal","tool-level-vs-granular-permissions","critical-difference","configskill-permissions-granular","user-approvals-tool-level","why-tool-level","security","snapshotrestore-preserving-user-approvals","turn-3-user-approves","turn-5-commit-skill","turn-6-continue","security-benefits","1-safe-tools-always-auto-approved","example","2-skills-temporary-scoped-permissions","turn-based","auto-cleanup","secure","4-session-memory-remember-user-decisions","related","skills-plugin","skills-concepts"]
---

## Niveaux de permissions

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Safe tools - Always auto-approved                        │
│    Any tool NOT in DANGEROUS_TOOLS (read, glob, grep, ls...) │
│    Classification is implicit — safety is the default        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Config Permissions - Project-level auto-approve         │
│    host.yaml: Bash(git status), write(*.md), etc.          │
│    Stored as: source='config', expires='never'             │
│    Pattern: Bash() → 'bash' with when:{command: '...'}     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Skills - Temporary scoped permissions (one turn)         │
│    /commit → auto-approve git commands for this turn only  │
│    Stored as: source='skill', expires='turn_end'           │
│    Preserves user approvals via snapshot/restore           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. User Approvals - Tool-level session memory              │
│    User approves 'bash' once → ALL bash commands allowed   │
│    Stored as: source='user', expires='session_end'         │
│    TOOL-LEVEL: Approving "bash npm" = approve ALL bash     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Tool Approval - Ask user for dangerous operations       │
│    bash, edit, write → require explicit user approval      │
│    If no permission in unified dict → ask user             │
└─────────────────────────────────────────────────────────────┘
```

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]
)

# Safe tools - auto-approved
agent.input("Read the README")
# → read_file auto-approved ✓

# Skills - scoped permissions
# User types: /commit
# → git commands auto-approved for this turn only ✓
# → Turn ends, permissions cleared ✓
```

## Structure de permission unifiée

Toutes les permissions utilisent la même structure à 4 champs, stockée dans `session['permissions']`

- **allowed** : True/False - Cet outil est-il autorisé ?
- **source** : "safe" | "skill" | "user"
- **reason** : une explication lisible par un humain
- **expires** : "never" | "turn_end" | "session_end"

```python
# Unified permission format - all sources use same structure:
session['permissions'] = {
    "read_file": {
        "allowed": True,
        "source": "safe",
        "reason": "read-only operation",
        "expires": {"type": "never"}
    },
    "bash": {
        "allowed": True,
        "source": "skill",
        "reason": "commit skill (turn 5)",
        "when": {"command": "git *"},  # Granular: only git commands
        "expires": {"type": "turn_end"}
    },
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → matches ALL write calls (tool-level)
        "expires": {"type": "session_end"}
    }
}
```

## Les fichiers de configuration utilisent le motif Bash()

Les fichiers de configuration destinés à l’utilisateur (`.co/host.yaml`) utilisent un motif `Bash()` facile à lire, converti automatiquement au format unifié à l’exécution :

### Configuration côté utilisateur (.co/host.yaml)

```yaml
permissions:
  "Bash(git status)":  # ← Natural pattern
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never
```

### Format à l’exécution (interne)

```python
session['permissions']['bash'] = {
    "allowed": True,
    "source": "config",
    "reason": "safe git read",
    "when": {"command": "git status"},
    "expires": {"type": "never"}
}
```

**Conversion automatique :** vous écrivez `Bash(git status)` dans la configuration ; à l’exécution, cela devient `bash` avec `when:{command: "git status"}`.

## Permissions par outil et permissions fines

### Une différence essentielle

Les approbations de l’utilisateur portent sur **l’outil entier**, et non sur une commande précise. C’est différent des permissions issues de la configuration ou d’un skill.

#### Permissions de configuration ou de skill : fines

```python
# Can use 'when' field for parameter matching
session['permissions']['bash'] = {
    "source": "config",
    "when": {"command": "git status"}  # Only "git status"
}
```

#### Approbations de l’utilisateur : par outil

```python
# When user approves "bash npm install" → Stored as:
session['permissions']['bash'] = {
    "source": "user",
    "reason": "approved for session"
    # NO 'when' field → matches ALL bash commands
}
```

### Pourquoi par outil ?

- Pratique pour les workflows de développement
- Pas besoin de réapprouver chaque commande npm/pytest/git
- L’intention est claire : « Je fais confiance à bash pour cette session »

### Sécurité

- La configuration utilise le champ 'when', plus fin
- Les skills utilisent le champ 'when', plus fin
- Les approbations de l’utilisateur sont plus simples

## Instantané et restauration : préserver les approbations de l’utilisateur

Les skills suivent le schéma **instantané → octroi → restauration** pour que les approbations de l’utilisateur ne soient jamais perdues :

1

### Tour 3 : l’utilisateur approuve

L’utilisateur approuve `write` pour la session (approbation par outil)

2

### Tour 5 : skill /commit

- 📸 **Instantané** des permissions actuelles (write est sauvegardé)
- ➕ **Octroi** des permissions du skill (bash avec when:{command: "git *"} est ajouté)
- ⚡ **Exécution** des outils avec les permissions de l’utilisateur et du skill
- 🔄 **Restauration** de l’instantané à la fin du tour

3

### Tour 6 : la suite

`write` fonctionne toujours (approbation de l’utilisateur préservée)

`bash` demande une approbation (permission du skill effacée)

```python
# Turn 3: User approved write for session (tool-level)
session['permissions'] = {
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → all write calls allowed
        "expires": {"type": "session_end"}
    }
}

# Turn 5: User types /commit
# Step 1: Take snapshot
snapshot = deepcopy(session['permissions'])  # write saved ✓

# Step 2: Grant skill permissions (with 'when' field for granular matching)
session['permissions']['bash'] = {
    "allowed": True,
    "source": "skill",
    "reason": "commit skill (turn 5)",
    "when": {"command": "git *"},  # Only git commands
    "expires": {"type": "turn_end"}
}

# During turn 5:
# → git status - auto-approved ✓ (skill permission matches "git *")
# → write("foo.txt") - auto-approved ✓ (user permission, no 'when' field)
# → pytest - BLOCKED ✗ (no permission for pytest)

# Turn 5 ends
# Step 3: Restore snapshot
session['permissions'] = snapshot  # User's write preserved ✓
```

### Avantages pour la sécurité

- Les skills n’écrasent jamais les approbations de l’utilisateur
- Les skills ajoutent des permissions temporaires, ils ne remplacent rien
- Un cycle de vie propre : instantané et restauration sont prévisibles
- Pas d’élévation de permissions d’un tour à l’autre

## 1. Outils sûrs : toujours approuvés automatiquement

Il n’existe pas de liste explicite d’outils « sûrs » : la sécurité est l’état par défaut. Tout outil qui n’est *pas* dans `DANGEROUS_TOOLS` est approuvé automatiquement :

```python
DANGEROUS_TOOLS = {
    # Shell execution
    'bash', 'shell', 'run', 'run_in_dir',
    # File modification
    'write', 'edit', 'multi_edit',
    # Background tasks
    'run_background',
    # Task control
    'kill_task',
    # External communication
    'send_email', 'post',
    # Deletion
    'delete', 'remove',
}
# Everything else — read, glob, grep, ls, etc. — is auto-approved
```

**Aucune approbation nécessaire** : les outils absents de `DANGEROUS_TOOLS` peuvent toujours être exécutés sans risque.

### Exemple

```python
agent.input("Find all Python files and read main.py")
# → glob("**/*.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
# → read("main.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
```

## 2. Skills : des permissions temporaires et ciblées

Les skills donnent une approbation automatique pour un seul tour, avec nettoyage automatique. Parfait pour des workflows comme les commits git, les déploiements ou les revues.

### Liées au tour

Les permissions sont rattachées à un numéro de tour précis

### Nettoyage automatique

Effacées à la fin du tour

### Sûres

Pas d’élévation de permissions d’un tour à l’autre

[En savoir plus sur les skills →](/useful-plugins/skills)

## 4. Mémoire de session : retenir les décisions de l’utilisateur

Quand vous approuvez un outil, vous pouvez choisir de retenir cette décision pour la session :

```python
agent.input("Run tests")
# → bash approval needed (first time)
# → User approves for "session"
# → Future bash calls auto-approved ✓
```

## Voir aussi

### Plugin skills

Des workflows prêts à l’emploi avec permissions automatiques

### Concepts des skills

La documentation complète des skills
