---
title: "¿Sirve tu CLI para agentes de IA? Compruébalo con co audit | ConnectOnion"
description: "Un agente de IA solo tiene lo que imprime una CLI. co audit ejecuta las páginas --help de un comando y sus subcomandos y las puntúa: imprime, no se cuelga, no escribe archivos, uso, ejemplos y opciones documentadas."
heading: "Cómo saber si una CLI le sirve a un agente de IA"
lead: "Un agente de IA solo tiene lo que imprime una CLI. co audit ejecuta las páginas --help de un comando, con todos sus subcomandos, y las puntúa: imprime, no se cuelga, no escribe archivos, uso, ejemplos y opciones documentadas."
source: "ae4f9157eae9"
anchors: ["install-connectonion","audit-a-cli","read-the-result","ask-a-model-to-review-the-pages-optional","check-only-what-changed","faq","what-makes-a-cli-usable-by-an-ai-agent","does-co-audit-read-the-source-code","what-does-it-run-on-my-machine","which-help-formats-does-it-understand","is-it-in-the-stable-release","related"]
---

Un agente que maneja una herramienta de línea de comandos solo tiene lo que la herramienta imprime, así que revisa sus páginas de ayuda como lo haría un agente. `co audit <command>` ejecuta `--help` en el comando y en cada subcomando que este lista, cada uno con la carpeta personal y el directorio de trabajo vacíos y sin entrada, y puntúa cada página: imprime y termina, responde en menos de 20 segundos, leerla no escribe ningún archivo, tiene una línea de uso y un ejemplo, y sus ejemplos usan solo opciones documentadas. Nunca lee el código fuente. Viene en ConnectOnion 1.8.9.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala ConnectOnion

`co audit` está en la 1.8.9, la versión estable.

```bash
pip install --upgrade connectonion
```

## 2. Audita una CLI

Escribe el nombre del comando tal como lo teclearías. Funciona con cualquier programa de tu PATH, no solo con co.

```bash
co audit yt-dlp
co audit gh pr
co audit co gmail
```

## 3. Lee el resultado

Un código de salida 0 significa que sirve. Un código de salida 1 lista cada problema con su solución, y una tabla puntúa cada regla en todas las páginas que encontró.

```bash
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
✗ not yet fit for an agent harness: 329 problems
```

## 4. Pídele a un modelo que revise las páginas (opcional)

Las páginas que cumplen todas las reglas pasan a un modelo, que juzga lo que una regla no puede: si la primera línea es clara, si la página dice qué lee o cambia el comando, si el ejemplo es realista y sencillo. Devuelve una propuesta concreta de reescritura. Esto llama a un modelo.

```bash
co audit gh pr --review
```

## 5. Comprueba solo lo que cambió

Guarda un inventario de huellas de las páginas de ayuda y después audita solo los comandos añadidos o modificados desde entonces.

```bash
co audit co --inventory > before.json
co audit co --since before.json
```

## Preguntas frecuentes

### ¿Qué hace que un agente de IA pueda usar una CLI?

Su ayuda debe imprimirse y terminar, responder rápido sin esperar entrada, no escribir archivos y mostrar una línea de uso y un ejemplo que funcione y use solo opciones documentadas. Se debe poder llegar a cada subcomando desde la ayuda del comando superior. Esas son las reglas que comprueba co audit.

### ¿Lee co audit el código fuente?

No. Juzga cada comando solo por lo que imprime su ayuda, la misma información que tiene un agente.

### ¿Qué ejecuta en mi equipo?

Solo `<command> --help` (o `-h`) para el comando y cada subcomando que este lista, cada uno con la carpeta personal y el directorio de trabajo vacíos y sin entrada. Si leer la ayuda crea un archivo, la regla `writes` lo señala.

### ¿Qué formatos de ayuda entiende?

Los paneles de Typer y Rich, las secciones tipo `Commands:` (uv, click, kubectl), las filas `CORE COMMANDS` (gh) y el `{build,serve}` de argparse.

### ¿Está en la versión estable?

Todavía no. co audit viene en la preview 1.8.9; instálala con `pip install --pre connectonion`.

## Relacionado

- [Referencia de co audit](/cli/audit)
- [¿Qué es un kit CLI para agentes?](/guides/what-is-an-agent-cli-harness)
- [Todos los comandos co](/cli)

Actualizado el 2026-09-26. Comandos comprobados con ConnectOnion 1.8.8.
