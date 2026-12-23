---
title: "Integración con Google para agentes de IA | ConnectOnion"
description: "Envía correos con Gmail y lee eventos del calendario desde tus agentes de IA. Configuración en 30 segundos, con ejemplos en Python y consejos de configuración en ConnectOnion."
heading: "Un único inicio de sesión local con Google"
source: "5e24cf5790c7"
anchors: ["connect-and-choose-a-tool","credentials-stay-on-this-computer","review-before-writing","upgrade-and-recover"]
---

Gmail, Drive, Calendar y YouTube comparten un solo flujo de consentimiento y un solo inicio de sesión guardado en local.

Disponible en ConnectOnion 1.8.3. Actualiza una vez y reutiliza tu inicio de sesión local de Google.

## Conecta y elige una herramienta

```bash
co auth
co auth google
co gmail inbox
co gdrive list
co gcalendar list
co youtube channel
```

| CLI | Python | Scopes predeterminados |
| --- | --- | --- |
| [co gmail](/cli/gmail) | Gmail | gmail.readonly, gmail.send, gmail.modify |
| [co gdrive](/cli/gdrive) | GDrive | drive |
| [co gcalendar](/cli/gcalendar.md) | GoogleCalendar | calendar |
| [co youtube](/cli/youtube.md) | YouTube | youtube |

Para la identidad también se solicitan userinfo.email y userinfo.profile. Son permisos amplios para los servicios admitidos, no para todas las API de Google. Se guardan los scopes que se concedieron realmente; los permisos rechazados nunca se dan por concedidos.

```bash
co auth google --scopes youtube.readonly
```

## Las credenciales se quedan en este equipo

La CLI crea una clave efímera y un callback de loopback. El broker canjea el código de Google, sella el conjunto de credenciales para esa clave y lo envía directamente a la CLI. No se escribe ninguna fila de credenciales de Google ni ninguna columna de scopes.

El token de acceso, el token de actualización, la caducidad, los scopes y el correo de la cuenta se guardan en ~/.co/keys.env, o en AGENT_CONFIG_PATH/keys.env, con permisos solo para el propietario. Si el proyecto ya tiene un .env, también se actualiza. Si cancelas, se conserva el inicio de sesión anterior.

Al renovar, el token de actualización local se envía por TLS al broker, que no guarda estado. El secreto de la aplicación de Google permanece en el servidor; los tokens del usuario solo están allí de forma transitoria durante el canje, no como credenciales duraderas. Las solicitudes de contenido van directamente del equipo a Google.

## Revisa antes de escribir

Los cambios en Calendar se previsualizan en local hasta que uses --yes. Las subidas a YouTube y las ediciones de metadatos exigen el digest exacto de la previsualización con --confirm. Al enviar un borrador de Gmail se pide confirmación. Los envíos y respuestas directos de Gmail y las escrituras en Drive se ejecutan de inmediato, así que invócalos solo para una acción aprobada.

Calendar usa el calendario principal; los huecos libres cubren de 09:00 a 17:00 UTC y no tienen en cuenta a otros asistentes. YouTube lee metadatos, no los bytes del video. El consentimiento no demuestra que la subida esté aprobada, que se vaya a procesar ni que haya cuota. TikTok no está incluido.

## Actualizar y recuperar

El broker necesita la versión de la CLI compatible con tokens locales. Los clientes antiguos que usan polling o que renuevan sin cuerpo en la solicitud deben actualizarse. Las filas que ya existen en la base de datos no se tocan: ni se migran ni se restablecen; los tokens de actualización locales existentes siguen siendo válidos.

```bash
co status
co auth google
```

Usa el navegador y la CLI en el mismo equipo. El consentimiento espera hasta cinco minutos. No imprimas nunca los archivos de tokens. Para revocar el acceso, usa los permisos de tu cuenta de Google y elimina las entradas locales GOOGLE_*; un panel de control no puede borrar las credenciales de este equipo.
