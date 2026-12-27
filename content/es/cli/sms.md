---
title: "CLI de SMS: leer los mensajes de un Android (co sms) | ConnectOnion"
description: "Vincula un teléfono Android y lee sus SMS desde la línea de comandos. Los mensajes se descifran en tu equipo, para ti o para un agente de IA."
heading: "CLI de SMS (`co sms`)"
source: "ae4b0b1cff7f"
---

`co sms` vincula OpenOnion Messages, lee SMS descifrados en tu equipo y gestiona credenciales de teléfono que puedes revocar.

```bash
co sms pair                         # signed QR + human code comparison
co sms inbox -n 20 --pending        # unacknowledged messages
co sms inbox --json                 # machine-readable, no terminal styling
co sms devices                      # security inventory
co sms devices revoke <device-id>   # revoke one phone
```

`co sms pair` firma un desafío de corta duración con la identidad Ed25519 del proyecto actual. Escanea el QR con el Android, compara los seis dígitos de las dos pantallas y confirma. El teléfono recibe una credencial que solo permite subir; la clave privada del Agent y las palabras de recuperación nunca salen del proyecto.

En la vinculación, `--json` implica `--no-wait`, porque un script no puede tomar con seguridad la decisión humana sobre la clave del dispositivo. Usa las API de vinculación de Python solo cuando quien llama dispone de un canal de aprobación autenticado equivalente.

La salida de la bandeja se descifra dentro del proceso actual. El cuerpo y el remitente de los SMS siguen siendo una entrada no fiable aunque su texto cifrado fuera auténtico. El modo JSON conserva `trusted: false`; el modo terminal elimina los caracteres de control antes de mostrar el contenido.

Consulta [Herramientas de la bandeja de SMS](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/sms.md) para conocer las API de Python, los límites del cifrado de extremo a extremo, la confirmación, la eliminación y las limitaciones de seguridad.
