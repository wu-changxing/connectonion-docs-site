---
title: "Codex y Synology NAS: revisa un PDF antes de subirlo | ConnectOnion"
description: "Limita Codex a una carpeta de entregas, localiza el PDF aprobado y simula la subida de una revisión al NAS."
heading: "Codex y Synology NAS: revisa un PDF antes de subirlo"
source: "c1c6e88a2526"
anchors: ["check-the-account-yourself","ask-codex-for-a-shortlist","preview-the-revision","faq","why-does-codex-see-no-files","related"]
---

Separa los originales de las entregas. Crea un usuario de DSM con acceso solo a las entregas y pruébalo en la terminal de Codex.

## 1. Verificar la cuenta personalmente

Mantén la contraseña fuera del chat. Si ves carpetas inesperadas, detente. Adapta la ruta al proyecto.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 2. Pedir una lista a Codex

Prueba esta petición. Los nombres pueden llegar al modelo, así que usa datos autorizados.

```text
Usa co syno para buscar PDF en /delivery. Muestra solo rutas y tamaños. No transfieras, borres ni compartas nada. Espera a que elija una ruta.
```

## 3. Simular la subida

Con proof-v2.pdf en tu equipo, revisa el nombre y el destino. La subida real requiere permiso de escritura y se ejecuta aparte tras la aprobación.

```bash
co syno upload ./proof-v2.pdf /delivery --dry-run
```

## FAQ

### ¿Por qué Codex no ve los archivos?

Comprueba que pueda ejecutar la CLI, usar el perfil y alcanzar el NAS. Un entorno remoto puede carecer de acceso. Conserva las credenciales en un equipo de confianza.

## Guías relacionadas

- [¿Servidor MCP de Synology o CLI?](/guides/synology-mcp)
- [Cómo transferir archivos de Synology NAS sin SSH](/guides/synology-without-ssh)
- [Synology QuickConnect CLI: acceso y diagnóstico](/guides/synology-quickconnect-cli)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code y Synology NAS](/guides/claude-code-synology)
