---
title: "Exemples d’agents IA en Python | ConnectOnion"
description: "Clonez des agents d’automatisation de navigateur prêts à l’emploi, ou créez une calculatrice avec validation des entrées, exécution d’outils et gestion des erreurs."
heading: "Exemples"
source: "f4543e6379a9"
anchors: ["browser-agent","email-agent","co-ai","build-your-own-agent"]
---

De vrais agents construits avec ConnectOnion, open source et prêts à cloner.

## Agent navigateur

`openonion/browser-agent`

[Voir sur GitHub](https://github.com/openonion/browser-agent)

Un agent d’automatisation de navigateur entièrement autonome. Il pilote Chromium en langage naturel : navigation, clics, scraping, captures d’écran et formulaires à remplir.

- Playwright
- Web scraping
- Captures d’écran
- Automatisation

```
from connectonion import Agent
from connectonion.useful_tools import BrowserAutomation

agent = Agent("browser", tools=[BrowserAutomation()])
agent.input("Go to github.com and screenshot the trending page")
```

## Agent e-mail

`openonion/email-agent`

[Voir sur GitHub](https://github.com/openonion/email-agent)

Un agent intelligent de gestion des e-mails. Il lit, répond, classe et rédige des brouillons via Gmail ou IMAP : votre boîte de réception est gérée en toute autonomie.

- Gmail
- IMAP
- Boîte de réception
- Brouillons

```
from connectonion import Agent
from connectonion.useful_tools import GmailPlugin

agent = Agent("email", tools=[GmailPlugin()])
agent.input("Summarise my unread emails from today")
```

## co ai

`openonion/co_ai`

[Voir sur GitHub](https://github.com/openonion/co_ai)

L’assistant de code IA livré avec la CLI ConnectOnion. Génération de code en une seule commande, débogage interactif et création de la structure d’un serveur web, depuis le terminal.

- CLI
- Génération de code
- Débogage
- Interactif

```
# From your terminal
co ai "write a FastAPI server with auth"
co ai --interactive   # start a conversation
co ai --server        # spin up a dev server
```

### Créez votre propre agent

Commencez par le guide de démarrage rapide ou parcourez la référence complète de l’API.

[Démarrage rapide](/quickstart) [Référence de l’API Agent](/agent)
