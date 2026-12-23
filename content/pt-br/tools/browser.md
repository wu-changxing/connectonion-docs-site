---
title: "Captura de tela do navegador com co browser | ConnectOnion"
description: "Execute co browser take_screenshot /tmp/full.png --full-page para salvar uma captura da página inteira, ou defina o tamanho da área visível para depurar em telas de celular."
heading: "Capturas de tela do navegador"
lead: "Capturas de tela rápidas do navegador para depurar aplicações web"
source: "c8a64795b503"
anchors: ["quick-start","command-format","examples","basic-screenshots","save-to-specific-path","custom-viewport-sizes","common-viewport-sizes","complete-examples","use-cases","debug-local-development","document-bugs","test-responsive-design","cicd-integration","url-handling","installation","standard-installation","framework-examples","nextjs","fastapi","django","react-dev-server","common-error-messages","tips","quick-debug","organize-screenshots","test-viewports","discover-functions","limitations","summary"]
---

## Início rápido

Faça uma captura de tela com dois comandos, sem escrever código:

```bash
co browser go_to localhost:3000
co browser take_screenshot
```

- Captura instantânea
- Navegador persistente
- Área visível personalizada
- Formato PNG

## Formato do comando

co browser <function> [args...]

<function>Obrigatório. Qualquer função de `co browser help` (por exemplo, go_to, take_screenshot, click), ou `do` para o agente de IA

[args...]Opcional. Argumentos em texto simples para essa função

O primeiro comando inicia um daemon em segundo plano que controla um navegador; todos os comandos seguintes usam esse mesmo navegador até você executar `co browser close`.

## Exemplos

### Capturas básicas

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

### Salvar em um caminho específico

```bash
# Save to temp directory
co browser take_screenshot /tmp/debug.png

# Save with custom name
co browser take_screenshot homepage.png

# Save to subdirectory
co browser take_screenshot screenshots/test.png
```

### Tamanhos personalizados da área visível

```bash
# Phone-sized viewport
co browser set_viewport 390 844

# Tablet-sized viewport
co browser set_viewport 768 1024

# Desktop-sized viewport
co browser set_viewport 1920 1080
```

Não há predefinições com nome de dispositivo: passe a largura e a altura em pixels.

## Tamanhos comuns da área visível

Não há predefinições com nome: passe `set_viewport width height` com as dimensões em pixels que você quer:

| Comando | Equivale aproximadamente a | Ícone |
| --- | --- | --- |
| set_viewport 390 844 | iPhone 14/15 |  |
| set_viewport 360 800 | Android comum |  |
| set_viewport 768 1024 | iPad |  |
| set_viewport 1920 1080 | Desktop Full HD |  |

## Exemplos completos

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

## Casos de uso

### Depurar o desenvolvimento local

Verificações visuais rápidas durante o desenvolvimento

```bash
# Quick check of homepage
co browser go_to localhost:3000
co browser take_screenshot

# Debug specific route
co browser go_to localhost:3000/api/status
co browser take_screenshot
```

### Documentar bugs

Registre provas visuais dos problemas

```bash
# Capture error state
co browser go_to localhost:3000/error
co browser take_screenshot bug.png

# Mobile-specific issue
co browser set_viewport 390 844
co browser go_to localhost:3000/mobile-bug
co browser take_screenshot mobile-issue.png
```

### Testar design responsivo

Verifique layouts em vários tamanhos de tela

```
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot view-mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot view-tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot view-desktop.png
```

### Integração com CI/CD

Testes visuais automatizados

```bash
# In GitHub Actions
co browser go_to $DEPLOY_URL
co browser take_screenshot artifacts/deployed.png
co browser close
```

## Tratamento de URLs

O comando interpreta as URLs de forma inteligente:

- localhost→http://localhost
- localhost:3000→http://localhost:3000
- example.com→https://example.com
- http://example.com→http://example.com (sem alteração)

## Instalação

### Instalação padrão

A automação de navegador usa o Patchright (um fork do Playwright modificado para ser mais discreto):

```bash
pip install patchright
patchright install chrome
```

Se nenhum navegador for encontrado, o Chromium é instalado automaticamente para o usuário, sem precisar de direitos de administrador (v1.2.1+).

## Exemplos com frameworks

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

### Servidor de desenvolvimento do React

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
```

## Mensagens de erro comuns

- **❌ unknown command: frobnicate**: nome de função não encontrado. Execute co browser help para listar as funções válidas
- **❌ Browser tools not installed**: execute pip install patchright && patchright install chrome
- **❌ Cannot reach http://localhost:3000**: seu servidor está rodando?
- **❌ Cannot save to /root/test.png (permission denied)**: verifique as permissões do arquivo

## Dicas

### Depuração rápida

Basta `co browser go_to localhost:3000 && co browser take_screenshot` para ver o resultado na hora

### Organize as capturas

Use caminhos absolutos descritivos, como `/tmp/bugs/issue-123.png`: o daemon resolve caminhos relativos a partir do próprio diretório de trabalho

### Teste vários tamanhos

Use `set_viewport width height` antes da captura: não há predefinições com nome de dispositivo

### Descubra as funções

Execute `co browser help` para listar todas as funções disponíveis e seus argumentos

## Limitações

- Uma janela de navegador por daemon: feche-a antes de iniciar outra com configuração diferente
- Caminhos relativos são resolvidos a partir do diretório de trabalho do daemon, não do diretório atual do seu shell
- Janela do navegador visível por padrão (passe `--headless` para rodar sem ela)
- As capturas são salvas em PNG

Para fluxos mais sofisticados, entregue o navegador ao agente de IA com `co browser "..."` ou crie um agente usando diretamente a ferramenta `BrowserAutomation`.

## Resumo

`co browser` oferece um navegador persistente e programável a partir do shell. Chame as funções diretamente em etapas determinísticas ou passe o controle ao agente de IA com `do "..."`. Perfeito para depurar durante o desenvolvimento.
