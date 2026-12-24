---
title: "Skills : des workflows réutilisables pour agents | ConnectOnion"
description: "Les skills de ConnectOnion : des workflows réutilisables lancés par /commande, avec des permissions d’outils limitées automatiquement. Compatibles avec Claude Code. Copiez-les avec co copy ship-feature, lancez-les avec /skill-name."
heading: "Skills"
lead: "Des workflows prêts à l’emploi, avec sauvegarde et restauration des permissions"
source: "f68821263866"
anchors: ["quick-start","what-skills-do","instant-invocation","snapshotrestore","security","unified-permission-structure","snapshotrestore-flow","snapshot","grant","execute","restore","result-user-approvals-never-lost","example-skill","permission-patterns","exact-match","wildcard-args","command-prefix","tool-name","security-model-one-turn-only","turn-based-expiration","creating-skills","project-level-coskills","user-level-coskills","related","permissions","skills-concepts"]
---

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]  # skills must come before tool_approval
)

# User types: /commit
# → Skills plugin loads commit skill
# → Takes snapshot of current permissions
# → Grants temporary git permissions
# → Agent executes with auto-approved tools
# → Restores snapshot when turn ends
```

## Ce que font les skills

### Lancement instantané

La /commande est détectée dans @after_user_input, sans passer par le LLM

### Instantané et restauration

Préserve les approbations de l’utilisateur tout en accordant des permissions temporaires

### Sécurité

Les permissions s’effacent automatiquement à la fin du tour

## Structure de permission unifiée

Les skills utilisent la même structure de permission à 4 champs que toutes les autres sources de permissions :

- **allowed** : True - L’outil est autorisé
- **source** : "skill" - Provient du lancement d’un skill
- **reason** : "commit skill (turn 5)"
- **expires** : {"type": "turn_end"}

```python
# Skills grant permissions like this:
session['permissions']['Bash(git status)'] = {
    'allowed': True,
    'source': 'skill',
    'reason': 'commit skill (turn 5)',
    'expires': {'type': 'turn_end'}
}
```

## Déroulement de l’instantané et de la restauration

Les skills préservent les approbations de l’utilisateur grâce au schéma **instantané → octroi → restauration** :

1

### 📸 Instantané

Avant d’accorder les permissions du skill, l’état actuel est sauvegardé :

snapshot = deepcopy(session['permissions'])

2

### ➕ Octroi

Les permissions du skill s’ajoutent aux permissions existantes :

session['permissions']['Bash(git *)'] = {...}

3

### ⚡ Exécution

L’agent travaille avec les permissions de l’utilisateur et celles du skill

4

### 🔄 Restauration

À la fin du tour, l’instantané est restauré :

session['permissions'] = snapshot

### Résultat : les approbations de l’utilisateur ne sont jamais perdues

- Les approbations de session de l’utilisateur sont préservées d’un skill à l’autre
- Les permissions du skill sont ajoutées puis retirées proprement
- Aucune permission ne déborde d’un tour sur l’autre
- Un cycle de vie des permissions prévisible et testable

## Exemple de skill

```yaml
---
name: commit
description: Create git commits with good messages
tools:
  - Bash(git status)
  - Bash(git diff *)
  - Bash(git commit *)
  - Bash(git add *)
  - read_file
  - glob
---

Create a well-formatted git commit for staged changes.

1. Check status: `git status`
2. Review changes: `git diff --staged`
3. Create commit with descriptive message
```

L’utilisateur tape `/commit` → les commandes git sont approuvées automatiquement → le commit est créé → les permissions sont restaurées

## Motifs de permission

Les skills acceptent des motifs souples pour les permissions d’outils :

### Correspondance exacte

`Bash(git status)`

Ne correspond qu’à « git status »

### Arguments libres

`Bash(git diff *)`

N’importe quelle commande git diff

### Préfixe de commande

`Bash(git *)`

Toutes les commandes git

### Nom d’outil

`read_file`

N’importe quel appel à read_file

```yaml
tools:
  - Bash(git status)         # Exact: only "git status"
  - Bash(git diff *)         # Wildcard: any git diff command
  - Bash(git *)              # Prefix: all git commands
  - read_file                # Tool name (any arguments)
  - glob                     # Tool name
  - grep                     # Tool name
```

## Modèle de sécurité : un seul tour

### Expiration à la fin du tour

Tour 3 : l’utilisateur approuve write pour la session (par outil)

permissions['write'] = {source: 'user', expires: 'session_end'}

- Tour 5 : le skill /commit est lancé
- → Instantané pris (write est sauvegardé)
- → Octroi : permissions['bash'] = {source: 'skill', when: {command: 'git *'}, expires: 'turn_end'}

- Pendant le tour 5 :
- → git status ✓ (permission du skill avec when:{command: 'git *'})
- → write("foo.txt") ✓ (permission de l’utilisateur, par outil)

- Fin du tour 5 (@on_complete) :
- → Restauration de l’instantané
- → permissions bash effacées ✓
- → write conservé ✓

- Tour 6 : fonctionnement normal
- → les commandes bash demandent une approbation ✗
- → write fonctionne toujours ✓

## Créer des skills

### Au niveau du projet (.co/skills/)

```bash
mkdir -p .co/skills/deploy
cat > .co/skills/deploy/SKILL.md <<'EOF'
---
name: deploy
description: Deploy to PyPI
tools:
  - Bash(pytest *)
  - Bash(python -m build)
  - Bash(python -m twine *)
---

Deploy package to PyPI after running tests.

1. Run tests to ensure quality
2. Build the package
3. Upload to PyPI
EOF
```

### Au niveau de l’utilisateur (~/.co/skills/)

```bash
mkdir -p ~/.co/skills/review
cat > ~/.co/skills/review/SKILL.md <<'EOF'
---
name: review
description: Code review workflow
tools:
  - Bash(git diff *)
  - Bash(git log *)
  - read_file
  - glob
  - grep
---

Review recent code changes and provide feedback.

1. Check recent commits
2. Review diffs
3. Identify issues and suggestions
EOF
```

## Voir aussi

### Permissions

Vue d’ensemble complète du système de permissions

### Concepts des skills

La documentation détaillée des skills
