---
title: "BrowserAutomation: automatizar el navegador con IA | ConnectOnion"
description: "Automatización del navegador en lenguaje natural con Playwright. Navega, haz clic, escribe y toma capturas: describe lo que quieres, sin selectores CSS."
heading: "BrowserAutomation"
lead: "Automatización del navegador en lenguaje natural con Playwright. Navega, haz clic, escribe y toma capturas: describe lo que quieres, sin selectores CSS."
source: "85e38aa5945a"
anchors: ["installation","quick-start","with-an-agent","direct-usage","api-reference","navigation","interaction","screenshot","waiting","forms","persistent-sessions","screenshots","hover-advanced-mouse","system-info","humanized-input","typing","scrolling","reading-page-content","forms-2","file-uploads","waiting-2","viewport","use-with-agent","common-patterns","login-once-reuse-session","screenshot-workflow","data-extraction","notes"]
---

Inicia sesión una vez y las sesiones se conservan en `~/.co/browser_profile/`. Usa un LLM con visión para encontrar los elementos por su descripción.

## Instalación

```bash
pip install playwright
playwright install chromium
```

## Inicio rápido

### Con un agente

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation()
agent = Agent("web", tools=[browser], model="co/gemini-3.7-flash")

agent.input("go to news.ycombinator.com and get the top 5 story titles")
```

### Uso directo

```python
from connectonion.useful_tools.browser_tools import BrowserAutomation

with BrowserAutomation() as browser:
    browser.go_to("https://example.com")
    browser.click("the contact button")
    browser.keyboard_type("hello@example.com")
    browser.keyboard_press("Enter")
    browser.take_screenshot("result.png")
```

## Referencia de la API

### Navegación

- go_to(url)
- get_current_url()
- get_text()
- get_links_from_page(filter?)

### Interacción

- click(description)
- hover(description)
- mouse_click(x, y)
- right_click(description)
- double_click(description)
- keyboard_type(text)
- keyboard_press(key)
- scroll(times?, description?)

### Capturas de pantalla

- take_screenshot(path?, full_page?)
- set_viewport(width, height)

### Esperas

- wait(seconds)
- wait_for_element(description)
- wait_for_text(text)
- wait_for_manual_login(site)

### Formularios

- select_option(field, option)
- check_checkbox(description, checked?)
- upload_file_by_selector(selector, file_path)
- upload_file_after_click_by_selector(selector, file_path)

## Sesiones persistentes

Inicia sesión una vez: las cookies y las sesiones se guardan automáticamente en `~/.co/browser_profile/`:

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

## Capturas de pantalla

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

## Hover y ratón avanzado

Despliega menús al pasar el ratón, haz clic en coordenadas exactas de píxeles o abre menús contextuales:

```python
browser.hover("the Like button")         # Hover to reveal menus/tooltips
browser.take_screenshot()                # See what appeared
browser.mouse_click(x, y)                # Click exact coordinates (for hover menus)

browser.right_click("the file icon")     # Open context menu
browser.double_click("the file name")    # Double-click to open/select
```

`mouse_click(x, y)` es útil después de `hover()`: hacer clic por descripción volvería a analizar el DOM y cerraría el menú desplegado.

## Información del sistema

Llama a `get_system_info()` antes de usar atajos de teclado para obtener la tecla modificadora correcta del sistema operativo actual:

```python
info = browser.get_system_info()
# → "OS: macOS. Use Meta for shortcuts (Meta+a select all, Meta+c copy...)"
# → "OS: Windows. Use Control for shortcuts..."
```

## Entrada humanizada

Cada llamada a `click()`, `hover()`, `keyboard_type()` y `scroll()` se humaniza automáticamente: no hay una API aparte, está integrado en las herramientas que ya usas. Patchright ya oculta las señales a nivel de driver (`navigator.webdriver`); esta capa corrige la forma de los propios eventos, que es lo que observan los detectores de comportamiento:

- El ratón se mueve por una trayectoria curva (Bézier) con un perfil de velocidad humano, no salta en línea recta
- El cursor recuerda su última posición en cada página, así que la siguiente acción parte de ahí en lugar de aparecer de golpe en el píxel de destino
- El ritmo de las pulsaciones sigue una distribución log-normal, no un intervalo fijo
- Los eventos de desplazamiento imitan una rueda o un trackpad reales (una "persona" por página elige uno y lo mantiene durante esa sesión)
- El texto CJK se introduce pegándolo desde el portapapeles real del sistema (tu portapapeles se guarda y se restaura) y, si pegar está bloqueado, se recurre a la composición IME por CDP

La firma de las herramientas no cambia: todo ocurre por dentro en cada llamada.

## Escribir texto

```python
browser.click("the email input")
browser.keyboard_type("user@example.com")

browser.keyboard_press("Enter")
browser.keyboard_press("Control+Enter")
browser.keyboard_press("Escape")
browser.keyboard_press("Tab")
```

Después de `keyboard_type()`, llama a `take_screenshot()` para comprobar que el texto quedó en el campo correcto.

## Desplazamiento

```python
browser.scroll()                                     # 5 scrolls on main content
browser.scroll(times=3, description="the sidebar")  # Scroll a specific area
```

Usa IA para elegir la mejor estrategia de desplazamiento (del elemento, de la página o con la rueda del ratón).

## Leer el contenido de la página

```python
browser.get_text()                           # All visible text from the page
browser.get_links_from_page()                # All unique URLs
browser.get_links_from_page("github.com")   # URLs containing "github.com"
```

## Formularios

```python
browser.select_option("country dropdown", "Australia")
browser.check_checkbox("I agree to terms")
browser.check_checkbox("newsletter", checked=False)  # Uncheck
```

## Subir archivos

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

Las dos funciones de subida aceptan `frame_url_contains` y `frame_name` para los controles que están dentro de iframes. Pasa `index` cuando un selector coincida con varios controles.

## Esperas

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

## Uso con Agent

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation(headless=False)  # Visible for debugging
agent = Agent("scraper", tools=[browser], model="co/gemini-3.7-flash")

agent.input("Go to news.ycombinator.com, get the top 5 story titles")
agent.input("Navigate to github.com/trending and screenshot the page")
agent.input("Fill in the contact form on example.com with test data")
```

## Patrones comunes

### Iniciar sesión una vez y reutilizar la sesión

```python
browser = BrowserAutomation()
browser.go_to("https://app.example.com/login")
browser.wait_for_manual_login("example.com")  # Log in once

# Every run after: session is restored from ~/.co/browser_profile/
```

### Flujo con capturas de pantalla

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

### Extracción de datos

```python
browser.go_to("https://example.com/products")
text = browser.get_text()
links = browser.get_links_from_page("/product/")
```

## Notas

- Usa Google Chrome si está instalado (mejor compatibilidad con los sitios); si no hay ningún navegador, Chromium se instala automáticamente para el usuario (sin permisos de administrador, v1.2.1+)
- El viewport predeterminado es de 1920×1200 para ver el máximo contenido posible
- La salida se recorta cuando se usa como herramienta de un agente para no superar el límite de tokens
- Funciona de forma nativa en Windows desde la v1.2.1 (transporte por named pipes, sin WSL), además de macOS y Linux
