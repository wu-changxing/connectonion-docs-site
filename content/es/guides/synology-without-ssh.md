---
title: "Cómo transferir archivos de Synology NAS sin SSH | ConnectOnion"
description: "Busca una factura con File Station por HTTPS, descarga el PDF y simula la subida de una revisión desde la terminal."
heading: "Cómo transferir archivos de Synology NAS sin SSH"
source: "2a5976267e2c"
anchors: ["sign-in-to-file-station","find-the-exact-path","download-and-preview-a-return-upload","faq","can-ssh-stay-off-for-every-command","related"]
---

Usa Python 3.11 o posterior en tu equipo. Para descargar basta el permiso de lectura. Para subir necesitas escritura en el destino.

## 1. Entrar en File Station

Sustituye la URL y el usuario. Escribe la contraseña cuando se solicite. Elige una carpeta de la lista en lugar de `/home/docs`.

```bash
pip install 'connectonion[synology]'
co syno login --url https://nas.example:5001 --username alice
co syno ls --json
```

## 2. Localizar la ruta completa

La búsqueda por nombre incluye subcarpetas. Comprueba el año en la ruta si hay varias copias de invoice.pdf.

```bash
co syno search invoice --in /home/docs --type file --json
```

## 3. Descargar y simular la subida

Usa la ruta encontrada. El punto indica el directorio local actual. Comprueba el destino de la revisión antes de quitar `--dry-run`.

```bash
co syno download /home/docs/invoice.pdf --to .
co syno upload ./invoice-v2.pdf /home/docs --dry-run
```

## FAQ

### ¿Puedo dejar SSH desactivado siempre?

Estas operaciones usan HTTPS. Para consultar servicios con `co syno service list` sí necesitas SSH.

## Guías relacionadas

- [¿Servidor MCP de Synology o CLI?](/guides/synology-mcp)
- [Synology QuickConnect CLI: acceso y diagnóstico](/guides/synology-quickconnect-cli)
- [Codex y Synology NAS: revisa un PDF antes de subirlo](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code y Synology NAS](/guides/claude-code-synology)
