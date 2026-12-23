---
title: "BrowserAutomation : automatiser le navigateur par IA | ConnectOnion"
description: "Automatisez un navigateur en langage naturel avec Playwright. Naviguez, cliquez, tapez, capturez l’écran : décrivez ce que vous voulez, sans sélecteurs CSS."
heading: "BrowserAutomation"
lead: "Automatisez un navigateur en langage naturel avec Playwright. Naviguez, cliquez, tapez, capturez l’écran : décrivez ce que vous voulez, sans sélecteurs CSS."
source: "85e38aa5945a"
anchors: ["installation","quick-start","with-an-agent","direct-usage","api-reference","navigation","interaction","screenshot","waiting","forms","persistent-sessions","screenshots","hover-advanced-mouse","system-info","humanized-input","typing","scrolling","reading-page-content","forms-2","file-uploads","waiting-2","viewport","use-with-agent","common-patterns","login-once-reuse-session","screenshot-workflow","data-extraction","notes"]
---

Connectez-vous une fois : les sessions sont conservées dans `~/.co/browser_profile/`. Un LLM de vision retrouve les éléments d’après leur description.

## Installation

```bash
pip install playwright
playwright install chromium
```

## Démarrage rapide

### Avec un agent

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation()
agent = Agent("web", tools=[browser], model="co/gemini-3.7-flash")

agent.input("go to news.ycombinator.com and get the top 5 story titles")
```

### Utilisation directe

```python
from connectonion.useful_tools.browser_tools import BrowserAutomation

with BrowserAutomation() as browser:
    browser.go_to("https://example.com")
    browser.click("the contact button")
    browser.keyboard_type("hello@example.com")
    browser.keyboard_press("Enter")
    browser.take_screenshot("result.png")
```

## Référence de l’API

### Navigation

- go_to(url)
- get_current_url()
- get_text()
- get_links_from_page(filter?)

### Interaction

- click(description)
- hover(description)
- mouse_click(x, y)
- right_click(description)
- double_click(description)
- keyboard_type(text)
- keyboard_press(key)
- scroll(times?, description?)

### Captures d’écran

- take_screenshot(path?, full_page?)
- set_viewport(width, height)

### Attente

- wait(seconds)
- wait_for_element(description)
- wait_for_text(text)
- wait_for_manual_login(site)

### Formulaires

- select_option(field, option)
- check_checkbox(description, checked?)
- upload_file_by_selector(selector, file_path)
- upload_file_after_click_by_selector(selector, file_path)

## Sessions persistantes

Connectez-vous une fois : les cookies et les sessions sont conservés automatiquement dans `~/.co/browser_profile/` :

```python
# First run — log in manually
browser = BrowserAutomation()
browser.go_to("https://x.com")
browser.wait_for_manual_login("X.com")  # You handle 2FA/CAPTCHA
# Session saved automatically

# Every run after — already logged in
browser = BrowserAutomation()
browser.go_to("https://x.com")  # Session restored
```

## Captures d’écran

```python
# Returns base64 image (saved to .tmp/ automatically)
browser.take_screenshot()

# Custom filename
browser.take_screenshot("login_page.png")

# Full page capture
browser.take_screenshot(full_page=True)

# Headless vs visible
BrowserAutomation(headless=False)  # Default — opens visible window
BrowserAutomation(headless=True)   # Runs in background (faster, no window)
```

## Survol et souris avancée

Faites apparaître des menus au survol, cliquez à des coordonnées précises au pixel près ou ouvrez des menus contextuels :

```python
browser.hover("the Like button")         # Hover to reveal menus/tooltips
browser.take_screenshot()                # See what appeared
browser.mouse_click(x, y)                # Click exact coordinates (for hover menus)

browser.right_click("the file icon")     # Open context menu
browser.double_click("the file name")    # Double-click to open/select
```

`mouse_click(x, y)` est utile après `hover()` : un clic par description réanalyserait le DOM et ferait disparaître le menu de survol.

## Informations système

Appelez `get_system_info()` avant d’utiliser des raccourcis clavier, pour obtenir la bonne touche de modification selon le système :

```python
info = browser.get_system_info()
# → "OS: macOS. Use Meta for shortcuts (Meta+a select all, Meta+c copy...)"
# → "OS: Windows. Use Control for shortcuts..."
```

## Saisie humanisée

Chaque appel à `click()`, `hover()`, `keyboard_type()` et `scroll()` est automatiquement humanisé : pas d’API à part, c’est intégré aux outils que vous utilisez déjà. Patchright masque déjà les indices au niveau du pilote (`navigator.webdriver`) ; cette couche corrige la forme des événements eux-mêmes, ce que regardent les détecteurs comportementaux :

- La souris suit une trajectoire courbe (Bézier) avec un profil de vitesse humain, au lieu de sauter en ligne droite
- Le curseur retient sa dernière position sur chaque page : l’action suivante part de là, au lieu de réapparaître sur le pixel visé
- Le rythme de frappe suit une loi log-normale plutôt qu’un intervalle fixe
- Les événements de défilement imitent une vraie molette ou un vrai trackpad (un « persona » par page en choisit un et le garde pour toute la session)
- Le texte CJK est saisi par un vrai collage depuis le presse-papiers du système (le vôtre est sauvegardé puis restauré), avec repli sur la composition IME via CDP si le collage est bloqué

Aucune signature d’outil ne change : tout cela se passe en coulisses à chaque appel.

## Saisie de texte

```python
browser.click("the email input")
browser.keyboard_type("user@example.com")

browser.keyboard_press("Enter")
browser.keyboard_press("Control+Enter")
browser.keyboard_press("Escape")
browser.keyboard_press("Tab")
```

Après `keyboard_type()`, appelez `take_screenshot()` pour vérifier que le texte est arrivé dans le bon champ.

## Défilement

```python
browser.scroll()                                     # 5 scrolls on main content
browser.scroll(times=3, description="the sidebar")  # Scroll a specific area
```

Une IA choisit la meilleure stratégie de défilement (dans l’élément, dans la page ou avec la molette).

## Lire le contenu d’une page

```python
browser.get_text()                           # All visible text from the page
browser.get_links_from_page()                # All unique URLs
browser.get_links_from_page("github.com")   # URLs containing "github.com"
```

## Formulaires

```python
browser.select_option("country dropdown", "Australia")
browser.check_checkbox("I agree to terms")
browser.check_checkbox("newsletter", checked=False)  # Uncheck
```

## Envoi de fichiers

```python
# Upload to an existing file input. Hidden inputs are supported.
browser.upload_file_by_selector('input[type="file"]', "cover.png")

# Click an upload button that opens the OS file picker, then attach the file.
browser.upload_file_after_click_by_selector(
    "button",
    "cover.png",
    text="Upload from computer",
)
```

Les deux fonctions d’envoi acceptent `frame_url_contains` et `frame_name` pour les champs situés dans des iframes. Passez `index` quand un sélecteur correspond à plusieurs champs.

## Attente

```python
browser.wait(2)                              # Wait 2 seconds
browser.wait_for_element("the save button") # Wait for element to appear
browser.wait_for_text("Payment successful") # Wait for text on page
browser.wait_for_manual_login("Gmail")      # Pause for 2FA/CAPTCHA
```

## Taille d’affichage

```python
browser.set_viewport(1920, 1080)
browser.set_viewport(375, 812)   # iPhone
```

## Utilisation avec Agent

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation(headless=False)  # Visible for debugging
agent = Agent("scraper", tools=[browser], model="co/gemini-3.7-flash")

agent.input("Go to news.ycombinator.com, get the top 5 story titles")
agent.input("Navigate to github.com/trending and screenshot the page")
agent.input("Fill in the contact form on example.com with test data")
```

## Patterns courants

### Se connecter une fois, réutiliser la session

```python
browser = BrowserAutomation()
browser.go_to("https://app.example.com/login")
browser.wait_for_manual_login("example.com")  # Log in once

# Every run after: session is restored from ~/.co/browser_profile/
```

### Workflow de captures d’écran

```python
browser.go_to("https://example.com")
browser.click("Login")
browser.keyboard_type("user@example.com")
browser.keyboard_press("Tab")
browser.keyboard_type("password123")
browser.take_screenshot("before_submit.png")
browser.keyboard_press("Enter")
browser.wait(2)
browser.take_screenshot("after_login.png")
```

### Extraction de données

```python
browser.go_to("https://example.com/products")
text = browser.get_text()
links = browser.get_links_from_page("/product/")
```

## Remarques

- Utilise Google Chrome s’il est installé (meilleure compatibilité avec les sites) ; s’il n’y a aucun navigateur, chromium est installé automatiquement pour l’utilisateur (sans droits d’administrateur, v1.2.1+)
- La taille d’affichage par défaut est 1920×1200, pour voir le plus de contenu possible
- Utilisé comme outil d’agent, sa sortie est tronquée pour éviter de dépasser la limite de tokens
- Fonctionne nativement sous Windows depuis la v1.2.1 (transport par named pipe, sans WSL), ainsi que sous macOS et Linux
