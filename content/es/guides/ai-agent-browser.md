---
title: "Dale a un agente de IA un navegador con sesión iniciada | ConnectOnion"
description: "co browser mantiene abierto un Chrome real entre comandos. Inicia sesión a mano una vez, 2FA incluida, y cada comando o tarea posterior de co browser usa esa sesión. Sin scripts de Playwright."
heading: "Cómo darle a un agente de IA un navegador real con la sesión iniciada"
lead: "co browser mantiene abierto un Chrome real entre comandos. Inicia sesión a mano una vez, 2FA incluida, y cada comando o tarea entre comillas que lances después con co browser se ejecuta en esa sesión. Sin scripts de Playwright."
source: "e38d02f78eac"
anchors: ["open-a-page","log-in-by-hand","read-and-act","hand-over-a-whole-task","share-it-between-agents","faq","which-browser-does-it-use","does-the-login-survive-between-commands","can-claude-code-or-codex-drive-it","can-i-export-the-login","related"]
---

Usa `co browser`. Mantiene abierto un navegador real entre comandos: por defecto, el Chrome de tu sistema con un perfil persistente. Inicias sesión a mano en un sitio una sola vez, incluida la 2FA, y todos los comandos posteriores se ejecutan en esa sesión: `co browser go_to`, `co browser get_text`, `co browser take_screenshot` o `co browser "…"` para encargarle una tarea completa a un agente de IA. No tienes que escribir un script de Playwright.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Abre una página

El primer comando arranca el navegador. Por defecto es visible; añade `--headless` para los scripts.

```bash
pip install connectonion
co browser go_to https://example.com
```

## 2. Inicia sesión a mano

Escribe tú la contraseña y el código 2FA en la ventana. El perfil es persistente, así que la sesión sigue siendo válida para los comandos posteriores.

## 3. Lee y actúa

`co browser help` lista más de cuarenta funciones: hacer clic, escribir, extraer datos, capturas, subida de archivos, red y cookies.

```bash
co browser get_text
co browser click "the Export button"
co browser take_screenshot page.png
```

## 4. Encárgale una tarea completa

Una instrucción entre comillas pone al agente de navegador de ConnectOnion a trabajar en ese mismo navegador. Se cobra a tu cuenta de OpenOnion.

```bash
co browser "export every overdue row to arrears.csv"
```

## 5. Compártelo entre agentes

Cada agente abre su propia pestaña y pasa `-t` en todos los comandos, así que varios agentes pueden usar un mismo navegador sin estorbarse.

```bash
co browser tab open research --who claude --for "pricing research"
co browser -t research go_to https://example.com
co browser tab ls
```

## Preguntas frecuentes

### ¿Qué navegador usa?

Por defecto, el Chrome de tu sistema, a través de Patchright y sin costo. Hay un motor de pago opcional con `--engine wtf`.

### ¿Se conserva la sesión entre comandos?

Sí. Un daemon controla el navegador y su perfil es persistente, así que las cookies y las sesiones siguen ahí para los comandos posteriores.

### ¿Pueden controlarlo Claude Code o Codex?

Sí. `co skills link` enlaza la skill co-browser en ambos, y ellos ejecutan `co browser` desde su shell.

### ¿Puedo exportar la sesión?

Sí. `co browser save_state <path>` guarda un JSON storage_state de Playwright portátil, y `co browser cookies save` guarda las cookies del sitio actual.

## Relacionado

- [Referencia de co browser](/cli/browser-command)
- [co proxy (usa tu red)](/cli/proxy)

Actualizado el 2026-09-26. Comandos comprobados con ConnectOnion 1.8.8.
