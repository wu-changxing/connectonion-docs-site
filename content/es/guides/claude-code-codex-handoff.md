---
title: "Pasar sesiones entre Claude Code y Codex | ConnectOnion"
description: "Pasa una sesión de Codex a Claude Code, o al revés. Revisa el borrador con los datos privados ocultos, envíatelo a ti o a alguien de tu equipo y sigue en la carpeta del proyecto."
heading: "Cómo pasar una sesión entre Claude Code y Codex o compartirla con tu equipo"
lead: "Pasa una sesión de Codex a Claude Code, o al revés. Revisa el borrador con los datos privados ocultos, envíatelo a ti o a alguien de tu equipo y sigue en la carpeta del proyecto."
source: "380bf72224ee"
anchors: ["install-the-skill-and-cli","preview-the-session-in-the-project-folder","check-the-redactions-and-approve-the-exact-draft","paste-the-line-and-resume-the-conversation","ask-a-question-or-return-the-result","protect-the-handoff-link","faq","can-i-import-a-codex-session-into-claude-code-on-another-computer","how-do-i-share-a-claude-code-session-with-a-colleague","can-i-export-a-claude-code-conversation-to-markdown","related"]
---

**Para continuar una sesión de Codex en Claude Code, envíatela a ti.** Revisa el borrador con los datos privados ocultos, apruébalo y pega la línea que imprime `send` en una conversación nueva de Claude Code, en la misma carpeta del proyecto. Para ir en el otro sentido, empieza en Claude Code y pega en Codex. Aunque uses un solo equipo, `co handoff`, que es experimental, pasa por el [servicio cifrado de handoff](https://handoff.openonion.ai). No hay importación sin conexión.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala la skill y la CLI

Instala la [skill de handoff](https://github.com/openonion/handoff) en tu agente de programación y actualiza la CLI de ConnectOnion. El comando de pip permite versiones preliminares. Quien lo recibe necesita acceso a la red y tener Codex o Claude Code.

```bash
npx skills add openonion/handoff
pip install --upgrade --pre connectonion
```

## 2. Mira la vista previa de la sesión en la carpeta del proyecto

En la sesión original, pide: “Prepara un handoff para [bob@example.com](mailto:bob@example.com) y enséñame la vista previa”. O usa el ejemplo de terminal de abajo para enviártelo a ti. Sustituye `you@example.com` por tu propio correo o por un contacto guardado. Es obligatorio indicar un destinatario, que también puede ser una dirección `0x` completa de un agente.

Usa `--agent claude` para partir de Claude Code. Sin `--agent`, co elige la sesión compatible más reciente de esta carpeta. Usa `--session` con un ID o una ruta para elegir una anterior.

```bash
co handoff send you@example.com "Continue the slugify tests in Claude Code" --agent codex
```

## 3. Comprueba lo que se ocultó y aprueba ese borrador exacto

El primer comando solo muestra la vista previa. Comprueba el destinatario, tus mensajes, las respuestas citadas (las largas pueden aparecer acortadas), el informe, la ubicación del código y los cambios adjuntos, si los hay. Para corregir algo, genera otra vista previa con `--edit`. Usa `--no-code` para dejar fuera los commits sin subir y los cambios sin confirmar. El informe y la notificación solo admiten `--lang en` o `--lang zh`.

Solo cuando estés conforme, usa el mismo destinatario y sustituye el ID del ejemplo por el del borrador que revisaste. Para enviar hace falta `--draft <id> --yes`.

```bash
co handoff send you@example.com --draft ho-1a2b3c4d --yes
```

## 4. Pega la línea y continúa la conversación

Copia la línea que imprime `send` o la que viene en la notificación. En la misma carpeta, abre una conversación nueva en la otra herramienta y pégala. Si la recibe alguien de tu equipo, debe abrir su propia carpeta del proyecto. El agente ejecuta `co handoff accept <code>` con el código del prompt. Al aceptar, quien lo envió ve la dirección de tu agente.

Busca `Handoff from <sender>: <title>` en la barra lateral de Codex o en `/resume`, o ejecuta `claude --resume` en Claude Code. Si falta la conversación, ejecuta `co handoff thread <id> --agent claude` en la carpeta del proyecto con el ID del handoff aceptado. Para Codex, usa `--agent codex`.

## 5. Haz una pregunta o devuelve el resultado

Quien lo recibe usa el código del prompt en `co handoff ask <code> "Should we keep underscores?"` y `co handoff done <code> "Added slugify tests"`. Añade `--file result.patch` para devolver un parche. Quien lo envió usa el ID del handoff en `co handoff status <id>` y `co handoff answer <id> "Yes, keep them"`.

## 6. Protege el enlace del handoff

Revisa la vista previa aunque los datos privados se oculten automáticamente. Si se detectan credenciales, el envío se bloquea. Las llamadas a herramientas y su salida se quedan en tu equipo. El handoff se cifra en tu equipo, pero la notificación es un correo normal. El enlace contiene la clave, así que mantén en privado el enlace y la línea para pegar. El tiempo de conservación es limitado. Usa `co handoff withdraw <id>` para eliminar la página e impedir antes de tiempo que se recoja. El correo ya entregado y las copias descargadas no desaparecen.

## Preguntas frecuentes

### ¿Puedo importar una sesión de Codex en Claude Code en otro equipo?

Sí. Envíatela a ti y pega la línea en Claude Code, en la carpeta del proyecto del segundo equipo. Los dos dispositivos necesitan acceso al servicio al enviar o recibir.

### ¿Cómo comparto una sesión de Claude Code con alguien de mi equipo?

Ejecuta `co handoff send bob@example.com "Review the slugify tests" --agent claude` con su dirección. Revisa la vista previa y aprueba ese borrador para la misma dirección. Podrá pegar la línea en Codex o en Claude Code.

### ¿Puedo exportar una conversación de Claude Code a Markdown?

No hay ningún comando para exportar a Markdown. Puedes copiar la vista previa en Markdown sin enviarla.

## Relacionado

- [Referencia del comando co handoff](/cli/handoff)

Actualizado el 2026-12-23. Comandos comprobados con la ayuda de co 1.9.8a26+rempages.1.
