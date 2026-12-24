---
title: "Protocolo WebSocket OIP | ConnectOnion"
description: "Una sola conexión autenticada desde el navegador para la incorporación, las sesiones, los prompts, las aprobaciones, los modos, los planes y la actividad de los proveedores."
heading: "Protocolo WebSocket OIP"
lead: "Una sola conexión autenticada desde el navegador para la incorporación, las sesiones, los prompts, las aprobaciones, los modos, los planes y la actividad de los proveedores."
source: "7c9a1b4bedbe"
anchors: ["connect","rolling-compatibility","core-frames"]
---

## Conexión

El cliente firma `CONNECT`. Después de las comprobaciones de confianza, el Host devuelve el descriptor exacto del protocolo y los perfiles de permisos que tienen autoridad.

```
{
  "type": "CONNECTED",
  "session_id": "550e8400-...",
  "status": "new",
  "protocol": {
    "name": "oip",
    "version": "0.1",
    "min_version": "0.1",
    "max_version": "0.1",
    "websocket_path": "/ws"
  },
  "session_modes": {
    "currentModeId": ":read-only",
    "availableModes": [
      {"id": ":read-only", "name": "Read only"},
      {"id": ":workspace", "name": "Auto"}
    ]
  }
}
```

## Compatibilidad progresiva

El Host publica el mismo descriptor acotado en el endpoint público `/info` con `Cache-Control: no-store`, y React envía su descriptor en `CONNECT`. Un par estable sin descriptor se trata como OIP 0.1 heredado durante la serie de versiones preview 1.7.

Los eventos adicionales desconocidos que no tienen autoridad se ignoran. Si se anuncia una versión incompatible, se genera un único error tipado, que no admite reintentos, y el socket se cierra; así la interfaz ofrece actualizar la página o la versión en lugar de entrar en un bucle de reconexión.

## Tramas principales

| CONNECT | Autentica e inicia o reanuda una sesión |
| --- | --- |
| INPUT | Envía el siguiente prompt del usuario |
| APPROVAL_RESPONSE | Responde a la aprobación de herramienta actual |
| mode_change | Solicita un perfil de permisos del Host |
| INTERRUPT | Detiene el turno activo de forma cooperativa |
| OUTPUT | Completa un turno y mantiene viva la sesión |
| plan | Sustituye el plan de observación completo |
| provider_invocation | Agrupa la actividad nativa de Codex o Claude Code |
