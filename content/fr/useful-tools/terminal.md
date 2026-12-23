---
title: "Menus et questions interactifs en terminal Python | ConnectOnion"
description: "Créez des menus de sélection, des questions oui/non et une autocomplétion en ligne avec les utilitaires Terminal disponibles pour les agents."
heading: "Terminal"
lead: "Utilitaires de terminal interactifs : menus de sélection, questions oui/non et autocomplétion en ligne."
source: "91502b212057"
anchors: ["usage","quick-start","pick","yesno","autocomplete","keyboard-controls","customizing"]
---

## Utilisation

Option 1 : importer directement

```python
from connectonion import pick, yes_no, autocomplete
```

Option 2 : copier et personnaliser

```bash
co copy terminal
```

```python
from tools.terminal import pick, yes_no, autocomplete  # Your local copy
```

## Démarrage rapide

```python
from connectonion import pick, yes_no, autocomplete

# Selection menu
choice = pick("Pick a color", ["Red", "Green", "Blue"])

# Yes/No confirmation
ok = yes_no("Are you sure?")

# Inline autocomplete dropdown (you supply the candidates)
files = ["agent.py", "main.py", "utils.py"]
selected = autocomplete(files)
if selected:
    print(f"Selected: {selected}")
```

Vous voulez le personnaliser ? Lancez [`co copy terminal`](/cli) pour obtenir une copie modifiable.

## pick()

Menu à choix unique avec navigation au clavier.

```python
# List options (press 1, 2, 3 or arrow keys)
choice = pick("Apply this command?", [
    "Yes, apply",
    "Yes for same command",
    "No, tell agent how"
])

# Dict options (returns key)
choice = pick("Continue?", {
    "y": "Yes, continue",
    "n": "No, cancel",
})
```

## yes_no()

Simple confirmation oui/non.

```python
ok = yes_no("Delete this file?")
# Press y → True, n → False
```

## autocomplete()

Liste déroulante en ligne, à parcourir avec les flèches, à partir d’une liste que vous fournissez. C’est un pur composant d’interface : le filtrage et la recherche sont à la charge de l’appelant.

```python
selected = autocomplete(["agent.py", "main.py", "utils.py"], max_visible=5)
# Arrow keys to navigate, Enter to select
# Returns the chosen string, or None if cancelled (Esc)
```

Associez-la à `connectonion.tui.Input` pour un champ de texte avec autocomplétion de fichiers intégrée, déclenchée par `@`.

## Commandes au clavier

| Touche | Action |
| --- | --- |
| ↑/↓ | Parcourir les options (pick, autocomplete) |
| 1-9 / lettres | Sélection rapide par touche (pick, options en liste ou en dictionnaire) |
| Entrée | Confirmer la sélection |
| Échap | Annuler (autocomplete uniquement ; pick() ne gère pas Échap, utilisez Ctrl+C) |
| Ctrl+C / Ctrl+D | Annuler avec KeyboardInterrupt (pick, yes_no) |
| y / n | Répondre directement (yes_no) |

## Personnaliser

Besoin de modifier les utilitaires de terminal ? Copiez le code source dans votre projet :

```bash
co copy terminal
```

Importez-le ensuite depuis votre copie locale :

```python
# from connectonion import pick, yes_no  # Before
from tools.terminal import pick, yes_no   # After - customize freely!
```
