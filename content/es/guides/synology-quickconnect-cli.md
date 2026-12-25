---
title: "Synology QuickConnect CLI: acceso y diagnóstico | ConnectOnion"
description: "Conecta el NAS por ID de QuickConnect, verifica el perfil y resuelve listas vacías o conexiones que agotan el tiempo de espera."
heading: "Synology QuickConnect CLI: acceso y diagnóstico"
source: "0a81d1866ed2"
anchors: ["save-a-named-profile","check-the-right-nas","diagnose-a-timeout","faq","does-traffic-always-take-a-direct-route","related"]
---

Copia el ID de DSM. La CLI usa ese ID para localizar un servidor HTTPS en vez de abrir la página de acceso web.

## 1. Guardar un perfil

Activa QuickConnect en DSM y comprueba el acceso a File Station. Sustituye YOUR_ID y alice. Introduce la contraseña y el código si se solicita.

```bash
pip install 'connectonion[synology]'
co syno login --name studio --quickconnect YOUR_ID --username alice
```

## 2. Verificar el NAS

Indica el perfil para evitar el predeterminado anterior. Si solo falta un proyecto, revisa sus permisos en DSM.

```bash
co syno --nas studio ls --json
```

## 3. Diagnosticar la espera

Prueba la dirección HTTPS en la red local. Si funciona, revisa el ID y la disponibilidad del servicio de retransmisión. Para una autoridad privada, consulta la opción de archivo CA.

```bash
co syno login --help
```

## FAQ

### ¿La conexión siempre es directa?

Si falla el acceso directo por HTTPS, QuickConnect puede usar un relé de Synology. Se sigue verificando el certificado.

## Guías relacionadas

- [¿Servidor MCP de Synology o CLI?](/guides/synology-mcp)
- [Cómo transferir archivos de Synology NAS sin SSH](/guides/synology-without-ssh)
- [Codex y Synology NAS: revisa un PDF antes de subirlo](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code y Synology NAS](/guides/claude-code-synology)
