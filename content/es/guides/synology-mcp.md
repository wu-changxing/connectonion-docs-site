---
title: "¿Servidor MCP de Synology o CLI? | ConnectOnion"
description: "Compara un servidor MCP de Synology y co syno al listar carpetas compartidas. Comprueba qué admite tu cliente y qué permisos necesita."
heading: "¿Servidor MCP de Synology o CLI?"
source: "d32b81281fff"
anchors: ["list-shares-through-mcp","run-the-same-check-in-a-terminal","compare-permissions","faq","is-co-syno-a-synology-mcp-server","related"]
---

Si el cliente solo admite herramientas MCP, usa un servidor compatible. Con acceso a la terminal, Claude Code, Codex y tus scripts pueden consultar File Station con `co syno`.

## 1. Listar carpetas con MCP

El proyecto externo [mcp-synology](https://pypi.org/project/mcp-synology/) convierte llamadas a herramientas en solicitudes a la API de DSM. Sigue su guía, activa HTTPS y usa una cuenta dedicada. Revisa las herramientas y pide solo los nombres de las carpetas. Rechaza las escrituras.

## 2. Repetir la consulta en la terminal

Instala el paquete en tu equipo. Introduce la dirección HTTPS o el ID de QuickConnect y usa la misma cuenta. Un script puede leer el resultado en JSON.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 3. Comparar permisos

Si las listas difieren, verifica el NAS, el usuario de DSM y los filtros antes de ampliar permisos. Evita publicar nombres de clientes en registros.

## FAQ

### ¿Es co syno un servidor MCP?

Es una CLI. Para un cliente que solo admite MCP, revisa cómo guarda las credenciales el servidor elegido y qué herramientas expone.

## Guías relacionadas

- [Cómo transferir archivos de Synology NAS sin SSH](/guides/synology-without-ssh)
- [Synology QuickConnect CLI: acceso y diagnóstico](/guides/synology-quickconnect-cli)
- [Codex y Synology NAS: revisa un PDF antes de subirlo](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code y Synology NAS](/guides/claude-code-synology)
