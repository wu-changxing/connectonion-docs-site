---
title: "BrowserAutomation: Browser per KI steuern | ConnectOnion"
description: "Browser-Automatisierung in natürlicher Sprache über Playwright. Navigieren, klicken, tippen, Screenshots machen: Beschreib, was du willst, ganz ohne CSS-Selektoren."
heading: "BrowserAutomation"
lead: "Browser-Automatisierung in natürlicher Sprache über Playwright. Navigieren, klicken, tippen, Screenshots machen: Beschreib, was du willst, ganz ohne CSS-Selektoren."
source: "85e38aa5945a"
anchors: ["installation","quick-start","with-an-agent","direct-usage","api-reference","navigation","interaction","screenshot","waiting","forms","persistent-sessions","screenshots","hover-advanced-mouse","system-info","humanized-input","typing","scrolling","reading-page-content","forms-2","file-uploads","waiting-2","viewport","use-with-agent","common-patterns","login-once-reuse-session","screenshot-workflow","data-extraction","notes"]
---

Melde dich einmal an, Sitzungen bleiben in `~/.co/browser_profile/` erhalten. Ein Vision-LLM findet Elemente anhand deiner Beschreibung.

## Installation

```bash
pip install playwright
playwright install chromium
```

## Schnellstart

### Mit einem Agenten

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation()
agent = Agent("web", tools=[browser], model="co/gemini-3.7-flash")

agent.input("go to news.ycombinator.com and get the top 5 story titles")
```

### Direkt verwenden

```python
from connectonion.useful_tools.browser_tools import BrowserAutomation

with BrowserAutomation() as browser:
    browser.go_to("https://example.com")
    browser.click("the contact button")
    browser.keyboard_type("hello@example.com")
    browser.keyboard_press("Enter")
    browser.take_screenshot("result.png")
```

## API-Referenz

### Navigation

- go_to(url)
- get_current_url()
- get_text()
- get_links_from_page(filter?)

### Interaktion

- click(description)
- hover(description)
- mouse_click(x, y)
- right_click(description)
- double_click(description)
- keyboard_type(text)
- keyboard_press(key)
- scroll(times?, description?)

### Screenshot

- take_screenshot(path?, full_page?)
- set_viewport(width, height)

### Warten

- wait(seconds)
- wait_for_element(description)
- wait_for_text(text)
- wait_for_manual_login(site)

### Formulare

- select_option(field, option)
- check_checkbox(description, checked?)
- upload_file_by_selector(selector, file_path)
- upload_file_after_click_by_selector(selector, file_path)

## Dauerhafte Sitzungen

Melde dich einmal an. Cookies und Sitzungen bleiben automatisch in `~/.co/browser_profile/` erhalten:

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

## Screenshots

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

## Hover und erweiterte Maussteuerung

Öffne Hover-Menüs und Kontextmenüs oder klick auf genaue Pixelkoordinaten:

```python
browser.hover("the Like button")         # Hover to reveal menus/tooltips
browser.take_screenshot()                # See what appeared
browser.mouse_click(x, y)                # Click exact coordinates (for hover menus)

browser.right_click("the file icon")     # Open context menu
browser.double_click("the file name")    # Double-click to open/select
```

`mouse_click(x, y)` ist nach `hover()` nützlich. Ein Klick per Beschreibung würde das DOM neu durchsuchen und das Hover-Menü schließen.

## Systeminformationen

Ruf vor Tastenkürzeln `get_system_info()` auf, um die richtige Zusatztaste für das aktuelle Betriebssystem zu bekommen:

```python
info = browser.get_system_info()
# → "OS: macOS. Use Meta for shortcuts (Meta+a select all, Meta+c copy...)"
# → "OS: Windows. Use Control for shortcuts..."
```

## Menschenähnliche Eingaben

Jeder Aufruf von `click()`, `hover()`, `keyboard_type()` und `scroll()` wirkt automatisch menschlich. Dafür gibt es keine eigene API, es steckt in den Tools, die du ohnehin nutzt. Patchright verbirgt bereits verräterische Zeichen auf Treiberebene (`navigator.webdriver`). Diese Schicht korrigiert die Form der Events selbst, denn darauf achten verhaltensbasierte Erkennungssysteme:

- Die Maus bewegt sich auf einer gekrümmten Bahn (Bézier) mit menschlichem Geschwindigkeitsprofil und springt nicht in gerader Linie ans Ziel
- Der Cursor merkt sich seine letzte Position pro Seite. Die nächste Aktion beginnt dort, statt direkt auf dem Zielpixel aufzutauchen
- Die Abstände der Tastenanschläge folgen einem log-normalen Rhythmus statt festen Intervallen
- Scroll-Events ahmen ein echtes Mausrad oder Trackpad nach (eine „Persona“ pro Seite wählt eines und bleibt in dieser Sitzung dabei)
- CJK-Text wird über die echte Zwischenablage des Betriebssystems eingefügt (deine Zwischenablage wird gesichert und wiederhergestellt). Ist Einfügen blockiert, dient die IME-Eingabe über CDP als Ausweichweg

Keine Tool-Signatur ändert sich. Das passiert bei jedem Aufruf im Hintergrund.

## Tippen

```python
browser.click("the email input")
browser.keyboard_type("user@example.com")

browser.keyboard_press("Enter")
browser.keyboard_press("Control+Enter")
browser.keyboard_press("Escape")
browser.keyboard_press("Tab")
```

Ruf nach `keyboard_type()` `take_screenshot()` auf, um zu prüfen, ob der Text im richtigen Feld gelandet ist.

## Scrollen

```python
browser.scroll()                                     # 5 scrolls on main content
browser.scroll(times=3, description="the sidebar")  # Scroll a specific area
```

Wählt per KI die beste Art zu scrollen (Element, Seite oder Mausrad).

## Seiteninhalte lesen

```python
browser.get_text()                           # All visible text from the page
browser.get_links_from_page()                # All unique URLs
browser.get_links_from_page("github.com")   # URLs containing "github.com"
```

## Formulare

```python
browser.select_option("country dropdown", "Australia")
browser.check_checkbox("I agree to terms")
browser.check_checkbox("newsletter", checked=False)  # Uncheck
```

## Datei-Uploads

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

Beide Upload-Funktionen nehmen `frame_url_contains` und `frame_name` für Upload-Felder in iframes an. Übergib `index`, wenn ein Selektor auf mehrere Felder passt.

## Warten

```python
browser.wait(2)                              # Wait 2 seconds
browser.wait_for_element("the save button") # Wait for element to appear
browser.wait_for_text("Payment successful") # Wait for text on page
browser.wait_for_manual_login("Gmail")      # Pause for 2FA/CAPTCHA
```

## Viewport

```python
browser.set_viewport(1920, 1080)
browser.set_viewport(375, 812)   # iPhone
```

## Mit einem Agenten verwenden

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation(headless=False)  # Visible for debugging
agent = Agent("scraper", tools=[browser], model="co/gemini-3.7-flash")

agent.input("Go to news.ycombinator.com, get the top 5 story titles")
agent.input("Navigate to github.com/trending and screenshot the page")
agent.input("Fill in the contact form on example.com with test data")
```

## Häufige Muster

### Einmal anmelden, Sitzung wiederverwenden

```python
browser = BrowserAutomation()
browser.go_to("https://app.example.com/login")
browser.wait_for_manual_login("example.com")  # Log in once

# Every run after: session is restored from ~/.co/browser_profile/
```

### Ablauf mit Screenshots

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

### Daten auslesen

```python
browser.go_to("https://example.com/products")
text = browser.get_text()
links = browser.get_links_from_page("/product/")
```

## Hinweise

- Nutzt Google Chrome, wenn es installiert ist (bessere Kompatibilität mit Websites). Gibt es keinen Browser, wird chromium automatisch für den aktuellen Nutzer installiert (ohne Administratorrechte, v1.2.1+)
- Der Viewport ist standardmäßig 1920×1200 groß, damit möglichst viel Inhalt sichtbar ist
- Als Agent-Tool wird die Ausgabe gekürzt, damit das Token-Limit nicht überläuft
- Läuft seit v1.2.1 nativ unter Windows (Übertragung per Named Pipe, ohne WSL), außerdem unter macOS und Linux
