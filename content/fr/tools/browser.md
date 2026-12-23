---
title: "Captures d’écran de sites web avec co browser | ConnectOnion"
description: "Lancez co browser take_screenshot /tmp/full.png --full-page pour capturer une page entière, ou réglez la taille d’affichage pour déboguer la version mobile."
heading: "Captures d’écran du navigateur"
lead: "Des captures d’écran rapides du navigateur pour déboguer des applications web"
source: "c8a64795b503"
anchors: ["quick-start","command-format","examples","basic-screenshots","save-to-specific-path","custom-viewport-sizes","common-viewport-sizes","complete-examples","use-cases","debug-local-development","document-bugs","test-responsive-design","cicd-integration","url-handling","installation","standard-installation","framework-examples","nextjs","fastapi","django","react-dev-server","common-error-messages","tips","quick-debug","organize-screenshots","test-viewports","discover-functions","limitations","summary"]
---

## Démarrage rapide

Prenez une capture d’écran en deux commandes, sans écrire de code :

```bash
co browser go_to localhost:3000
co browser take_screenshot
```

- Capture instantanée
- Navigateur persistant
- Tailles d’affichage personnalisées
- Format PNG

## Format de la commande

co browser <function> [args...]

<function> Obligatoire. N’importe quelle fonction de `co browser help` (par ex. go_to, take_screenshot, click), ou `do` pour l’agent IA

[args...] Facultatif. Arguments en texte simple pour cette fonction

La première commande démarre un daemon en arrière-plan qui possède un navigateur ; toutes les commandes suivantes pilotent ce même navigateur jusqu’à ce que vous lanciez `co browser close`.

## Exemples

### Captures d’écran de base

```bash
# Screenshot local development
co browser go_to localhost:3000
co browser take_screenshot

# With specific port
co browser go_to localhost:8080
co browser take_screenshot

# External site
co browser go_to example.com
co browser take_screenshot
```

### Enregistrer à un emplacement précis

```bash
# Save to temp directory
co browser take_screenshot /tmp/debug.png

# Save with custom name
co browser take_screenshot homepage.png

# Save to subdirectory
co browser take_screenshot screenshots/test.png
```

### Tailles d’affichage personnalisées

```bash
# Phone-sized viewport
co browser set_viewport 390 844

# Tablet-sized viewport
co browser set_viewport 768 1024

# Desktop-sized viewport
co browser set_viewport 1920 1080
```

Il n’y a pas de préréglages par appareil : indiquez la largeur et la hauteur en pixels.

## Tailles d’affichage courantes

Il n’y a pas de préréglages nommés : passez `set_viewport width height` avec les dimensions voulues en pixels :

| Commande | Correspond à peu près à | Icône |
| --- | --- | --- |
| set_viewport 390 844 | iPhone 14/15 |  |
| set_viewport 360 800 | Android courant |  |
| set_viewport 768 1024 | iPad |  |
| set_viewport 1920 1080 | Ordinateur Full HD |  |

## Exemples complets

```bash
co browser set_viewport 390 844
co browser go_to localhost:3000/checkout
co browser take_screenshot /tmp/checkout-mobile.png
```

```bash
co browser set_viewport 1920 1080
co browser go_to localhost:3000/xray
co browser take_screenshot bug-report.png
```

```bash
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot desktop.png
```

## Cas d’usage

### Déboguer en développement local

Des vérifications visuelles rapides pendant le développement

```bash
# Quick check of homepage
co browser go_to localhost:3000
co browser take_screenshot

# Debug specific route
co browser go_to localhost:3000/api/status
co browser take_screenshot
```

### Documenter des bugs

Gardez une preuve visuelle des problèmes

```bash
# Capture error state
co browser go_to localhost:3000/error
co browser take_screenshot bug.png

# Mobile-specific issue
co browser set_viewport 390 844
co browser go_to localhost:3000/mobile-bug
co browser take_screenshot mobile-issue.png
```

### Tester le responsive design

Vérifiez la mise en page à différentes tailles d’affichage

```
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot view-mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot view-tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot view-desktop.png
```

### Intégration CI/CD

Tests visuels automatisés

```bash
# In GitHub Actions
co browser go_to $DEPLOY_URL
co browser take_screenshot artifacts/deployed.png
co browser close
```

## Gestion des URL

La commande interprète les URL intelligemment :

- localhost→http://localhost
- localhost:3000→http://localhost:3000
- example.com→https://example.com
- http://example.com→http://example.com (inchangée)

## Installation

### Installation standard

L’automatisation du navigateur repose sur Patchright (un fork de Playwright modifié pour être plus discret) :

```bash
pip install patchright
patchright install chrome
```

Si aucun navigateur n’est trouvé, Chromium est installé automatiquement pour l’utilisateur, sans droits d’administrateur (v1.2.1+).

## Exemples par framework

### Next.js

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser go_to localhost:3000/_error
co browser take_screenshot error.png
```

### FastAPI

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/docs
co browser take_screenshot api-docs.png
```

### Django

```bash
co browser go_to localhost:8000
co browser take_screenshot
co browser go_to localhost:8000/admin
co browser take_screenshot admin.png
```

### Serveur de développement React

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
```

## Messages d’erreur courants

- **❌ unknown command: frobnicate** : nom de fonction introuvable. Lancez co browser help pour lister les fonctions valides
- **❌ Browser tools not installed** : lancez pip install patchright && patchright install chrome
- **❌ Cannot reach http://localhost:3000** : votre serveur est-il lancé ?
- **❌ Cannot save to /root/test.png (permission denied)** : vérifiez les droits du fichier

## Conseils

### Débogage rapide

Lancez simplement `co browser go_to localhost:3000 && co browser take_screenshot` pour un retour immédiat

### Organiser les captures

Utilisez des chemins absolus et descriptifs comme `/tmp/bugs/issue-123.png` : le daemon résout les chemins relatifs à partir de son propre dossier de travail

### Tester les tailles d’affichage

Utilisez `set_viewport width height` avant la capture : il n’y a pas de préréglages par appareil

### Découvrir les fonctions

Lancez `co browser help` pour lister toutes les fonctions disponibles et leurs arguments

## Limites

- Une seule fenêtre de navigateur par daemon : fermez-la avant d’en démarrer une avec une autre configuration
- Les chemins relatifs partent du dossier de travail du daemon, pas du dossier courant de votre shell
- La fenêtre du navigateur est visible par défaut (passez `--headless` pour vous en passer)
- Les captures sont enregistrées en PNG

Pour des parcours plus élaborés, confiez le navigateur à l’agent IA avec `co browser "..."`, ou créez un agent directement avec l’outil `BrowserAutomation`.

## Résumé

`co browser` vous donne un navigateur persistant et scriptable depuis le shell. Appelez directement des fonctions pour des étapes déterministes, ou laissez le volant à l’agent IA avec `do "..."`. Parfait pour déboguer pendant le développement.
