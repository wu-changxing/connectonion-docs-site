---
title: "co copy | ConnectOnion"
description: "Copiez dans votre projet les outils, plugins et modèles de prompts intégrés pour les personnaliser, vous en inspirer ou déboguer leur comportement."
heading: "co copy"
lead: "Copiez dans votre projet les outils, plugins et modèles de prompts intégrés pour les personnaliser, vous en inspirer ou déboguer leur comportement."
source: "7087fad52e72"
anchors: ["quick-start","why-copy","add-features","modify-behavior","learn","debug","usage","list-available-items","copy-a-tool","copy-a-plugin","copy-a-prompt-template","copy-multiple-items","custom-destination","force-overwrite","available-tools","available-plugins","plugins-with-prompts","after-copying","update-your-imports","customize-the-code","options","examples","customize-gmail-tool","create-custom-plugin","copy-all-email-tools","available-tui-components","available-prompts","available-trust-policies"]
---

**Démarrage rapide :** `co copy --list` pour voir ce qui est disponible, puis `co copy Gmail` pour déposer un outil dans votre projet.

## Démarrage rapide

```bash
# See what is available
co copy --list
# Copy a tool
co copy Gmail
# Copy a plugin
co copy re_act
# Copy a prompt template
co copy coding_agent
```

## Pourquoi copier ?

Les outils intégrés fonctionnent très bien tels quels. Mais vous avez parfois besoin de :

### Ajouter des fonctionnalités

Étendez un outil pour votre cas d’usage précis.

### Modifier le comportement

Changez le fonctionnement d’un outil sans forker tout le paquet.

### Apprendre

Étudiez comment sont construits des outils bien testés.

### Déboguer

Remontez à la source d’un problème en entrant dans un code que vous contrôlez.

La copie vous donne un contrôle total sur le code source.

## Utilisation

### Lister les éléments disponibles

```bash
co copy --list
```

```text
                    Available Items to Copy
┏━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ Name                   ┃ Type   ┃ Path                      ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ gmail                  │ tool   │ gmail.py                  │
│ memory                 │ tool   │ memory.py                 │
│ shell                  │ tool   │ shell.py                  │
│ ...                    │        │                           │
│ re_act                 │ plugin │ re_act.py                 │
│ shell_approval         │ plugin │ shell_approval.py         │
│ coding_agent           │ prompt │ coding_agent/             │
└────────────────────────┴────────┴───────────────────────────┘
```

### Copier un outil

```bash
co copy Gmail
```

```text
Creates ./tools/gmail.py in your project.
```

### Copier un plugin

```bash
co copy re_act
```

```text
Creates ./plugins/re_act.py in your project.
```

### Copier un modèle de prompt

```bash
co copy coding_agent
```

```text
prompts/coding_agent/
├── prompts/
│   ├── main.md           # Core agent behavior
│   └── tools/            # Per-tool guidance
│       ├── shell.md
│       ├── read.md
│       ├── write.md
│       └── todo.md
├── assembler.py          # Prompt assembly utility
└── README.md
```

### Copier plusieurs éléments

```bash
co copy Gmail Shell memory re_act
```

### Choisir la destination

```bash
co copy Gmail --path ./my_tools/
```

### Forcer l’écrasement

```bash
co copy Gmail --force
```

## Outils disponibles

| Nom | Fichier | Description |
| --- | --- | --- |
| ask_user | ask_user.py | Demande une saisie à l’utilisateur pendant l’exécution de l’agent |
| bash | bash.py | Exécution de commandes Bash (Unix/Mac) |
| diff_writer | diff_writer.py | Modification de fichiers avec diffs |
| get_emails | get_emails.py | Récupère les e-mails de la boîte de réception |
| gmail | gmail.py | Intégration Gmail (OAuth, envoi et réception) |
| google_calendar | google_calendar.py | Événements Google Agenda |
| memory | memory.py | Mémoire persistante de l’agent |
| microsoft_calendar | microsoft_calendar.py | Calendrier Microsoft |
| outlook | outlook.py | E-mail Outlook/Microsoft |
| send_email | send_email.py | Envoie des e-mails |
| shell | shell.py | Exécution de commandes shell (multiplateforme) |
| slash_command | slash_command.py | Extension par commandes personnalisées |
| terminal | terminal.py | Sessions de terminal interactives |
| todo_list | todo_list.py | Gestion d’une liste de tâches |
| web_fetch | web_fetch.py | Outil d’extraction de pages web |

## Plugins disponibles

| Nom | Fichier | Description |
| --- | --- | --- |
| auto_compact | auto_compact.py | Compresse automatiquement le contexte à l’approche de la limite |
| calendar_plugin | calendar_plugin.py | Intégration Google Agenda |
| eval | eval.py | Évaluation de l’accomplissement des tâches |
| gmail_plugin | gmail_plugin.py | Parcours OAuth de Gmail |
| image_result_formatter | image_result_formatter.py | Traitement des images en base64 |
| prefer_write_tool | prefer_write_tool.py | Incite l’agent à préférer l’outil d’écriture au shell |
| re_act | re_act.py | Modèle de prompting ReAct |
| shell_approval | shell_approval.py | Confirmation de l’utilisateur pour les commandes shell |
| skills | skills.py | Détecte et charge automatiquement les skills (.co/skills/, .claude/skills/) |
| subagents | subagents.py | Délégation de tâches à des sous-agents |
| system_reminder | system_reminder.py | Insère des rappels contextuels dans les résultats d’outils |
| ui_stream | ui_stream.py | Transmet en continu la sortie de l’agent à l’interface |
| ulw | ulw.py | Ultra Light Work : exécution autonome en continu |

### Plugins avec prompts

Certains plugins contiennent des fichiers de prompts. Ils sont copiés automatiquement avec le plugin :

```bash
co copy system_reminder
```

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

## Après la copie

### Mettez à jour vos imports

```python
# Before (from package)
from connectonion import Gmail

# After (from your copy)
from tools.gmail import Gmail
```

### Personnalisez le code

Vous avez maintenant un contrôle total :

```python
# tools/gmail.py — your copy, modify freely!

class Gmail:
    def send(self, to, subject, body):
        # Add your custom logic here
        self.log_to_my_system(to, subject)  # Your addition
        # ... rest of original code
```

## Options

| Option | Forme courte | Description |
| --- | --- | --- |
| --list | -l | Liste les outils et plugins disponibles |
| --path | -p | Chemin de destination personnalisé |
| --force | -f | Écrase les fichiers existants |

## Exemples

### Personnaliser l’outil Gmail

```bash
# Copy Gmail tool
co copy gmail

# Edit your copy at tools/gmail.py
```

```python
# agent.py
from tools.gmail import Gmail  # Use your customized version

agent = Agent("emailer", tools=[Gmail()])
```

### Créer un plugin personnalisé

```bash
# Copy re_act as a starting point
co copy re_act

# Modify plugins/re_act.py for your needs
```

### Copier tous les outils d’e-mail

```bash
co copy gmail outlook
```

## Composants TUI disponibles

| Nom | Fichier | Description |
| --- | --- | --- |
| chat | chat.py | Composant d’interface de chat |
| divider | divider.py | Composant de séparation visuelle |
| dropdown | dropdown.py | Liste déroulante |
| footer | footer.py | Composant de barre de pied de page |
| fuzzy | fuzzy.py | Composant de recherche approximative |
| input | input.py | Composant de saisie de texte |
| keys | keys.py | Gestionnaire de raccourcis clavier |
| pick | pick.py | Composant de sélection d’éléments |
| providers | providers.py | Sélecteur de fournisseur de modèles |
| status_bar | status_bar.py | Composant de barre d’état |

## Prompts disponibles

| Nom | Dossier | Description |
| --- | --- | --- |
| coding_agent | coding_agent/ | Modèle de prompt modulaire pour assistants de code |
| cc_prompt | cc_prompt/ | Prompt système de Claude Code : 250 fragments classés par catégorie |

## Politiques de confiance disponibles

| Nom | Fichier | Description |
| --- | --- | --- |
| trust/open | open.md | Développement : autorise toutes les requêtes |
| trust/careful | careful.md | Test : liste blanche + LLM pour les inconnus |
| trust/strict | strict.md | Production : liste blanche uniquement |

Précédent

CLI

co init

Suivant

CLI

co browser
