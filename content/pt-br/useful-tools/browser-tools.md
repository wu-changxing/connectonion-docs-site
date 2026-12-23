---
title: "BrowserAutomation: navegador em linguagem natural | ConnectOnion"
description: "Automação de navegador em linguagem natural com o Playwright. Navegue, clique, digite e capture a tela: descreva o que você quer, sem seletores CSS."
heading: "BrowserAutomation"
lead: "Automação de navegador em linguagem natural com o Playwright. Navegue, clique, digite e capture a tela: descreva o que você quer, sem seletores CSS."
source: "85e38aa5945a"
anchors: ["installation","quick-start","with-an-agent","direct-usage","api-reference","navigation","interaction","screenshot","waiting","forms","persistent-sessions","screenshots","hover-advanced-mouse","system-info","humanized-input","typing","scrolling","reading-page-content","forms-2","file-uploads","waiting-2","viewport","use-with-agent","common-patterns","login-once-reuse-session","screenshot-workflow","data-extraction","notes"]
---

Faça login uma vez e as sessões ficam salvas em `~/.co/browser_profile/`. Usa um LLM de visão para encontrar elementos pela descrição.

## Instalação

```bash
pip install playwright
playwright install chromium
```

## Início rápido

### Com um agente

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation()
agent = Agent("web", tools=[browser], model="co/gemini-3.7-flash")

agent.input("go to news.ycombinator.com and get the top 5 story titles")
```

### Uso direto

```python
from connectonion.useful_tools.browser_tools import BrowserAutomation

with BrowserAutomation() as browser:
    browser.go_to("https://example.com")
    browser.click("the contact button")
    browser.keyboard_type("hello@example.com")
    browser.keyboard_press("Enter")
    browser.take_screenshot("result.png")
```

## Referência da API

### Navegação

- go_to(url)
- get_current_url()
- get_text()
- get_links_from_page(filter?)

### Interação

- click(description)
- hover(description)
- mouse_click(x, y)
- right_click(description)
- double_click(description)
- keyboard_type(text)
- keyboard_press(key)
- scroll(times?, description?)

### Captura de tela

- take_screenshot(path?, full_page?)
- set_viewport(width, height)

### Espera

- wait(seconds)
- wait_for_element(description)
- wait_for_text(text)
- wait_for_manual_login(site)

### Formulários

- select_option(field, option)
- check_checkbox(description, checked?)
- upload_file_by_selector(selector, file_path)
- upload_file_after_click_by_selector(selector, file_path)

## Sessões persistentes

Faça login uma vez: os cookies e as sessões são salvos automaticamente em `~/.co/browser_profile/`:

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

## Capturas de tela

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

## Hover e mouse avançado

Abra menus que aparecem ao passar o mouse, clique em coordenadas exatas de pixel ou abra menus de contexto:

```python
browser.hover("the Like button")         # Hover to reveal menus/tooltips
browser.take_screenshot()                # See what appeared
browser.mouse_click(x, y)                # Click exact coordinates (for hover menus)

browser.right_click("the file icon")     # Open context menu
browser.double_click("the file name")    # Double-click to open/select
```

`mouse_click(x, y)` é útil depois de `hover()`: clicar pela descrição faria uma nova varredura do DOM e fecharia o menu.

## Informações do sistema

Chame `get_system_info()` antes de usar atalhos de teclado para obter a tecla modificadora certa para o sistema operacional atual:

```python
info = browser.get_system_info()
# → "OS: macOS. Use Meta for shortcuts (Meta+a select all, Meta+c copy...)"
# → "OS: Windows. Use Control for shortcuts..."
```

## Entrada humanizada

Cada chamada de `click()`, `hover()`, `keyboard_type()` e `scroll()` é humanizada automaticamente. Não há uma API separada: isso já faz parte das ferramentas que você usa. O Patchright já esconde os sinais no nível do driver (`navigator.webdriver`); esta camada corrige o formato dos próprios eventos, que é o que os detectores de comportamento observam:

- O mouse se move por uma curva (Bezier) com um perfil de velocidade humano, em vez de se teletransportar em linha reta
- O cursor lembra a última posição em cada página, então a próxima ação começa dali em vez de reaparecer no pixel de destino
- O ritmo da digitação segue uma cadência log-normal, não intervalos fixos
- Os eventos de rolagem imitam uma roda de mouse ou um trackpad real (uma "persona" por página escolhe um deles e o mantém durante a sessão)
- Texto em CJK é inserido colando da área de transferência real do sistema (com seu conteúdo salvo e restaurado), e a composição IME via CDP é usada como alternativa se a colagem for bloqueada

Nenhuma assinatura de ferramenta muda: isso acontece nos bastidores em cada chamada.

## Digitação

```python
browser.click("the email input")
browser.keyboard_type("user@example.com")

browser.keyboard_press("Enter")
browser.keyboard_press("Control+Enter")
browser.keyboard_press("Escape")
browser.keyboard_press("Tab")
```

Depois de `keyboard_type()`, chame `take_screenshot()` para verificar se o texto foi parar no campo certo.

## Rolagem

```python
browser.scroll()                                     # 5 scrolls on main content
browser.scroll(times=3, description="the sidebar")  # Scroll a specific area
```

Usa IA para escolher a melhor estratégia de rolagem (rolar o elemento, rolar a página ou usar a roda do mouse).

## Ler o conteúdo da página

```python
browser.get_text()                           # All visible text from the page
browser.get_links_from_page()                # All unique URLs
browser.get_links_from_page("github.com")   # URLs containing "github.com"
```

## Formulários

```python
browser.select_option("country dropdown", "Australia")
browser.check_checkbox("I agree to terms")
browser.check_checkbox("newsletter", checked=False)  # Uncheck
```

## Envio de arquivos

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

As duas funções de upload aceitam `frame_url_contains` e `frame_name` para controles de upload dentro de iframes. Passe `index` quando um seletor corresponder a vários controles.

## Espera

```python
browser.wait(2)                              # Wait 2 seconds
browser.wait_for_element("the save button") # Wait for element to appear
browser.wait_for_text("Payment successful") # Wait for text on page
browser.wait_for_manual_login("Gmail")      # Pause for 2FA/CAPTCHA
```

## Área visível

```python
browser.set_viewport(1920, 1080)
browser.set_viewport(375, 812)   # iPhone
```

## Uso com um agente

```python
from connectonion import Agent
from connectonion.useful_tools.browser_tools import BrowserAutomation

browser = BrowserAutomation(headless=False)  # Visible for debugging
agent = Agent("scraper", tools=[browser], model="co/gemini-3.7-flash")

agent.input("Go to news.ycombinator.com, get the top 5 story titles")
agent.input("Navigate to github.com/trending and screenshot the page")
agent.input("Fill in the contact form on example.com with test data")
```

## Padrões comuns

### Fazer login uma vez e reutilizar a sessão

```python
browser = BrowserAutomation()
browser.go_to("https://app.example.com/login")
browser.wait_for_manual_login("example.com")  # Log in once

# Every run after: session is restored from ~/.co/browser_profile/
```

### Fluxo com capturas de tela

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

### Extração de dados

```python
browser.go_to("https://example.com/products")
text = browser.get_text()
links = browser.get_links_from_page("/product/")
```

## Notas

- Usa o Google Chrome se estiver instalado (melhor compatibilidade com sites); se não houver navegador, o chromium é instalado automaticamente para o usuário (sem direitos de administrador, v1.2.1+)
- A área visível padrão é de 1920×1200, para mostrar o máximo de conteúdo
- A saída é truncada quando usada como ferramenta do agente, para evitar o estouro de tokens
- Roda nativamente no Windows desde a v1.2.1 (transporte por named pipe, sem WSL), além de macOS e Linux
