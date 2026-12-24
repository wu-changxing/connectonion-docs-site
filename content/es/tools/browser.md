---
title: "Capturas de pantalla del navegador con co browser | ConnectOnion"
description: "Ejecuta co browser take_screenshot /tmp/full.png --full-page para guardar una captura de la página completa, o ajusta el viewport para depurar la vista móvil."
heading: "Capturas del navegador"
lead: "Capturas rápidas del navegador para depurar aplicaciones web"
source: "c8a64795b503"
anchors: ["quick-start","command-format","examples","basic-screenshots","save-to-specific-path","custom-viewport-sizes","common-viewport-sizes","complete-examples","use-cases","debug-local-development","document-bugs","test-responsive-design","cicd-integration","url-handling","installation","standard-installation","framework-examples","nextjs","fastapi","django","react-dev-server","common-error-messages","tips","quick-debug","organize-screenshots","test-viewports","discover-functions","limitations","summary"]
---

## Inicio rápido

Toma una captura de pantalla con dos comandos, sin escribir código:

```bash
co browser go_to localhost:3000
co browser take_screenshot
```

- Captura instantánea
- Navegador persistente
- Viewports a medida
- Formato PNG

## Formato del comando

co browser <function> [args...]

<function>Obligatorio. Cualquier función de `co browser help` (por ejemplo, go_to, take_screenshot, click), o `do` para el agente de IA

[args...]Opcional. Argumentos de texto para esa función

El primer comando inicia un daemon en segundo plano que controla un navegador; todos los comandos posteriores manejan ese mismo navegador hasta que ejecutes `co browser close`.

## Ejemplos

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

### Guardar en una ruta concreta

```bash
# Save to temp directory
co browser take_screenshot /tmp/debug.png

# Save with custom name
co browser take_screenshot homepage.png

# Save to subdirectory
co browser take_screenshot screenshots/test.png
```

### Tamaños de viewport a medida

```bash
# Phone-sized viewport
co browser set_viewport 390 844

# Tablet-sized viewport
co browser set_viewport 768 1024

# Desktop-sized viewport
co browser set_viewport 1920 1080
```

No hay perfiles de dispositivo con nombre: indica el ancho y el alto en píxeles.

## Tamaños de viewport habituales

No hay perfiles con nombre: usa `set_viewport width height` con las dimensiones en píxeles que quieras:

| Comando | Equivale más o menos a | Icono |
| --- | --- | --- |
| set_viewport 390 844 | iPhone 14/15 |  |
| set_viewport 360 800 | Android habitual |  |
| set_viewport 768 1024 | iPad |  |
| set_viewport 1920 1080 | Escritorio Full HD |  |

## Ejemplos completos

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

### Depurar el desarrollo local

Comprobaciones visuales rápidas mientras desarrollas

```bash
# Quick check of homepage
co browser go_to localhost:3000
co browser take_screenshot

# Debug specific route
co browser go_to localhost:3000/api/status
co browser take_screenshot
```

### Documentar errores

Captura pruebas visuales de los problemas

```bash
# Capture error state
co browser go_to localhost:3000/error
co browser take_screenshot bug.png

# Mobile-specific issue
co browser set_viewport 390 844
co browser go_to localhost:3000/mobile-bug
co browser take_screenshot mobile-issue.png
```

### Probar el diseño responsive

Comprueba los diseños en distintos tamaños de viewport

```
co browser go_to localhost:3000
co browser set_viewport 390 844 && co browser take_screenshot view-mobile.png
co browser set_viewport 768 1024 && co browser take_screenshot view-tablet.png
co browser set_viewport 1920 1080 && co browser take_screenshot view-desktop.png
```

### Integración con CI/CD

Pruebas visuales automatizadas

```bash
# In GitHub Actions
co browser go_to $DEPLOY_URL
co browser take_screenshot artifacts/deployed.png
co browser close
```

## Tratamiento de las URL

El comando interpreta las URL de forma inteligente:

- localhost→http://localhost
- localhost:3000→http://localhost:3000
- example.com→https://example.com
- http://example.com→http://example.com (sin cambios)

## Instalación

### Instalación estándar

La automatización del navegador se basa en Patchright (un fork de Playwright con parches para pasar desapercibido):

```bash
pip install patchright
patchright install chrome
```

Si no se encuentra ningún navegador, Chromium se instala automáticamente para el usuario, sin permisos de administrador (v1.2.1+).

## Ejemplos con frameworks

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

### Servidor de desarrollo de React

```bash
co browser go_to localhost:3000
co browser take_screenshot
co browser set_viewport 390 844 && co browser take_screenshot mobile.png
```

## Mensajes de error habituales

- **❌ unknown command: frobnicate**: No se encontró el nombre de la función; ejecuta co browser help para ver las funciones válidas
- **❌ Browser tools not installed**: Ejecuta: pip install patchright && patchright install chrome
- **❌ Cannot reach http://localhost:3000**: ¿Está en marcha tu servidor?
- **❌ Cannot save to /root/test.png (permission denied)**: Revisa los permisos del archivo

## Consejos

### Depuración rápida

Basta con `co browser go_to localhost:3000 && co browser take_screenshot` para verlo al instante

### Organiza las capturas

Usa rutas absolutas descriptivas como `/tmp/bugs/issue-123.png`: el daemon resuelve las rutas relativas respecto a su propio directorio de trabajo

### Prueba distintos viewports

Usa `set_viewport width height` antes de la captura: no hay perfiles de dispositivo con nombre

### Descubre las funciones

Ejecuta `co browser help` para ver todas las funciones disponibles y sus argumentos

## Limitaciones

- Una sola ventana de navegador por daemon: ciérrala antes de iniciar otra con una configuración distinta
- Las rutas relativas se resuelven respecto al directorio de trabajo del daemon, no al directorio actual de tu shell
- La ventana del navegador es visible de forma predeterminada (usa `--headless` para ejecutarlo sin ventana)
- Las capturas se guardan en PNG

Para flujos más elaborados, deja el navegador en manos del agente de IA con `co browser "..."`, o crea un agente directamente con la herramienta `BrowserAutomation`.

## Resumen

`co browser` te da un navegador persistente y programable desde la shell. Llama a las funciones directamente para los pasos deterministas o cédele el control al agente de IA con `do "..."`. Perfecto para depurar durante el desarrollo.
