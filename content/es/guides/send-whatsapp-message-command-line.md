---
title: "CLI de WhatsApp: envía un mensaje desde la terminal de Linux o Mac | ConnectOnion"
description: "Envía mensajes y archivos de WhatsApp desde la terminal de Linux o Mac con co whatsapp, o usa la Cloud API de Meta. Compara ambas opciones y conoce el riesgo de bloqueo."
heading: "Cómo enviar un mensaje de WhatsApp desde la línea de comandos"
lead: "co whatsapp send envía un mensaje desde un número de WhatsApp vinculado."
source: "8cc0e831f71b"
anchors: ["1-choose-the-account", "2-install", "3-link-the-dedicated-number", "4-check-the-recipient", "5-send-text-a-photo-or-a-file", "6-send-to-a-group-by-name-preview-199a12-only", "faq", "can-i-use-my-personal-number", "does-the-phone-have-to-stay-on", "can-i-message-many-people", "can-claude-code-or-another-ai-agent-send-these-messages", "what-was-checked-for-this-guide", "related"]
---

**Riesgo de bloqueo:** `co whatsapp` es un cliente no oficial que vincula tu ordenador mediante neonize y whatsmeow, con el mismo mecanismo que WhatsApp Web. Los términos de WhatsApp no cubren este uso. Automatizar una cuenta personal va en contra de la Business Messaging Policy, y Meta bloquea números por hacerlo. **Usa únicamente un número dedicado.** Para escribir a clientes, utiliza la WhatsApp Cloud API de Meta.

## 1. Elige cómo enviar los mensajes

| | `co whatsapp` | WhatsApp Cloud API |
|---|---|---|
| Número | Un número dedicado que vinculas con un código QR | Un número de empresa registrado en Meta |
| Grupos creados por personas | Sí | No |
| Primer mensaje a una persona | Cualquier texto | Una plantilla aprobada por Meta |
| Permitido por WhatsApp | No, hay riesgo de bloqueo | Sí |

## 2. Instala ConnectOnion

Estos pasos corresponden a la versión estable 1.9.8.post1 de ConnectOnion. En Linux, cambia la segunda línea por `sudo apt install libmagic1`.

```bash
pip install 'connectonion[whatsapp]'
brew install libmagic
```

Si ConnectOnion te pide inicializarlo, ejecuta `co init --no-host --no-rem`. Un `co init` sin opciones también inicia un Host en segundo plano y crea un cuaderno de REM; con estas dos opciones se omiten ambos.

## 3. Vincula el número dedicado

En el teléfono, abre Ajustes, Dispositivos vinculados, Vincular un dispositivo, y escanea el código QR. Si no puedes ver esta terminal, usa `--phone` con el número dedicado para vincularlo con un código de emparejamiento. Deja el proceso en ejecución y abre otra terminal.

```bash
co whatsapp listen
# o bien:
co whatsapp listen --phone +61412345678
```

## 4. Comprueba el destinatario

`lookup` indica si un número tiene WhatsApp, sin avisar a esa persona.

```bash
co whatsapp lookup +61412345678
```

## 5. Envía texto, una foto o un archivo

Cada uno de estos comandos envía el mensaje al instante, sin pedir confirmación, y muestra el ID del nuevo mensaje. Indica el número completo con el prefijo del país, el nombre de un contacto guardado o el ID de un chat. Para enviar algo a un grupo, ejecuta `co whatsapp chats` y copia el ID del grupo, que termina en `@g.us`. La lista incluye los chats que ha registrado esta bandeja de entrada.

```bash
co whatsapp chats
co whatsapp send +61412345678 "La copia de seguridad ha terminado"
co whatsapp send 1203630000000@g.us "La copia de seguridad ha terminado"
co whatsapp send +61412345678 --file report.pdf
co whatsapp send +61412345678 --image chart.png "Gráfico de hoy"
```

`--file` envía un documento de hasta 100 MB. `--image` envía una imagen JPEG, PNG o WebP de hasta 16 MB. Añade `--plain` para enviar el texto tal cual, sin interpretar Markdown. Si solo indicas el destinatario, el comando lee el mensaje de la entrada estándar, así que puedes pasarle avisos desde un script. En ese caso, fija un destinatario que ya hayas comprobado y evita que un error o una repetición del script envíe mensajes no deseados.

```bash
echo "Despliegue terminado" | co whatsapp send 1203630000000@g.us
```

## 6. Envía a un grupo por su nombre (solo versión preliminar 1.9.9a12)

Enviar a un grupo indicando su nombre solo está disponible en la **versión preliminar**, comprobada en la 1.9.9a12. La versión estable 1.9.8.post1 necesita el ID del grupo, como se explica arriba. Para probar la versión preliminar, instálala en un entorno de Python aparte:

```bash
pip install --pre 'connectonion[whatsapp]'
co whatsapp group ls --search onboarding
co whatsapp send "Acme onboarding" "Los archivos están listos"
```

Consulta los demás comandos en la [tabla de la versión estable](/es/cli/whatsapp#stable-commands-198post1).

## Preguntas frecuentes

### ¿Puedo usar mi número personal?

Es mejor usar un número dedicado. El dispositivo vinculado ve todos los chats de ese número, y Meta puede bloquearlo.

### ¿El teléfono tiene que estar encendido?

Funciona como WhatsApp Web: la cuenta reside en el teléfono. Abre WhatsApp en el teléfono de vez en cuando para que la vinculación no caduque.

### ¿Puedo enviar mensajes a muchas personas?

Para eso usa la Cloud API y escribe solo a clientes que hayan aceptado recibir tus mensajes.

### ¿Puede Claude Code u otro agente de IA enviar estos mensajes?

Sí. En [Claude Code y WhatsApp](/guides/claude-code-whatsapp) (en inglés) se explica cómo hacer que Claude Code redacte respuestas y espere tu aprobación antes de enviarlas. Para otros agentes, consulta [cómo conectar un agente de IA a WhatsApp](/es/guides/ai-agent-whatsapp).

### ¿Qué se comprobó en esta guía?

Comprobamos los comandos con la ayuda de ConnectOnion estable 1.9.8.post1 y de la versión preliminar 1.9.9a12 en Linux. No vinculamos ninguna cuenta de WhatsApp ni enviamos mensajes.

## Páginas relacionadas

- [Referencia de co whatsapp](/es/cli/whatsapp)
- [Claude Code y WhatsApp](/guides/claude-code-whatsapp)
- [Conectar un agente de IA a WhatsApp](/es/guides/ai-agent-whatsapp)
