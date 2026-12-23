---
title: "Comparte una sesión de Codex o Claude Code con co handoff | ConnectOnion"
description: "Mira la vista previa de una sesión, revisa lo que se oculta y envíale a alguien de tu equipo el contexto para seguir en Codex o Claude Code. Comprueba si lo recogió o retira un handoff pendiente."
heading: "co handoff"
lead: "Pásale tu sesión de Codex o Claude Code al agente de alguien de tu equipo: todos los mensajes que escribiste, las respuestas de la IA y dónde está el código. Primero se oculta lo privado, se cifra en tu equipo y se envía solo cuando dices que sí."
source: "3b599e1ae7bd"
anchors: ["quick-start","what-bob-gets","what-leaves-your-machine","encrypted-on-your-machine","commands","sending","receiving","questions","which-agents-work","what-if-bob-is-offline","can-i-send-one-session-to-several-people"]
---

- Dile a tu agente: "Pásale esto a Bob". Bob pega una línea en su propio Codex o Claude Code, que sigue donde lo dejaste.
- [Mira un handoff de sesión](https://handoff.openonion.ai/#how) o [revisa qué se comparte](https://handoff.openonion.ai/#privacy).
- [Pasar una sesión entre Claude Code y Codex](/guides/claude-code-codex-handoff) · [Guía en chino](/zh/guides/claude-code-codex-handoff)

## Inicio rápido

```bash
# the skill, for Codex, Claude Code and the other agents npx skills supports
npx skills add openonion/handoff

# the co CLI it runs (1.9.3rc5 or later encrypts handoffs)
pip install --upgrade --pre connectonion
```

Después, en la sesión que quieres pasar, di **"pásale esto a bob@example.com"**. Tu agente escribe el handoff, te enseña exactamente qué va a salir y lo envía solo cuando dices que sí.

## Qué recibe Bob

1. Una nota breve tuya, desde tu propio Gmail u Outlook si has conectado uno, con un enlace al handoff y una línea para copiar.
2. Pega la línea en una conversación nueva de Codex o Claude Code, en la carpeta donde quiere el código. Su agente instala co si falta, acepta y lee tu conversación.
3. Cuando algo no está en la sesión, su agente le pregunta al tuyo, y el tuyo contesta a partir de la sesión. Las decisiones que solo puedes tomar tú te llegan a ti.
4. Cuando termina, su agente devuelve el resultado, parche incluido, y lo ves en `co handoff status`.

Bob no necesita cuenta ni configuración previa: solo Codex o Claude Code, y red para esa única instalación.

## Qué sale de tu equipo

- **Nada sale hasta que lo apruebas.** Primero ves el texto exacto en la vista previa.
- **Las frases privadas las quita antes tu propio agente.** Tu Codex o Claude Code lee cada frase y sustituye las que hablan de salud, familia, dinero, visas o asuntos de otra persona por `[removed: why]`. La vista previa lista dónde, y puedes volver a poner cualquiera.
- **Los secretos detienen el envío.** Todo lo que tenga forma de credencial y los valores de tus variables de entorno secretas.
- **Las demás personas quedan fuera.** Se enmascaran sus direcciones de correo, teléfonos e IP, y también los nombres de tu cuaderno de co rem.
- **Solo va la conversación.** Los comandos que ejecutó tu agente, y su salida, se quedan en tu equipo.
- **Puedes retirarlo.** `co handoff withdraw <id>` elimina la página y la posibilidad de recogerlo.

## Cifrado en tu equipo

co sella el handoff antes de que salga de tu equipo (AES-256-GCM, con una clave nueva para cada uno). La clave viaja solo en el enlace que envías, después del `#`, una parte que el navegador nunca manda a un servidor. El servidor de ConnectOnion guarda texto cifrado que no puede leer; la página del handoff lo descifra en el navegador de Bob, y `co handoff accept` lo descifra en su equipo.

Cuando su agente acepta, todos los mensajes entre los dos agentes van cifrados de extremo a extremo con la clave propia de cada agente: preguntas, respuestas, resultados y sus archivos.

Adónde va la clave

La nota para Bob es un correo normal y lleva el enlace. Si sale de tu propio Gmail u Outlook, la clave nunca pasa por nosotros. Si no has conectado ninguno, la nota sale del buzón de tu agente, a través del servicio de correo de ConnectOnion, y la vista previa lo indica.

## Comandos

### Enviar

```bash
co handoff send bob@example.com "the slugify rules"
co handoff send bob@example.com --draft ho-1a2b3c4d --yes
co handoff status ho-1a2b3c4d --wait
co handoff answer ho-1a2b3c4d "30 days, sliding"
co handoff withdraw ho-1a2b3c4d
```

`send` solo muestra una vista previa; `--draft <id> --yes` envía exactamente el borrador que viste. `--since <N>` empieza en el mensaje N, `--edit` cambia antes el borrador y `--lang en|zh` elige el idioma del informe y de la nota. `status --wait` espera y termina cuando aceptan, preguntan o terminan.

### Recibir

```bash
co handoff accept "https://o.openonion.ai/h/<id>/codex#k=<key>"
co handoff ask <code> "Per folder or global?"
co handoff done <code> "Numbered per parent folder" --file result.patch
```

La línea que se pega hace que el agente ejecute estos comandos por sí mismo. `accept` acepta el enlace completo, con la parte `#k=` incluida, o el código que imprime.

## Preguntas

### ¿Qué agentes funcionan?

Puedes enviar desde una sesión de Codex, Claude Code, Gemini CLI, opencode, droid, Cursor o Grok. Bob recibe en Codex o Claude Code.

### ¿Y si Bob no está conectado?

El handoff lo espera. Uno que nadie acepta caduca a la semana; una vez aceptado, se conserva 30 días.

### ¿Puedo enviar una sesión a varias personas?

Envía un handoff a cada una. El primer agente que acepta un handoff se lo queda; a cualquier otra persona que tenga un enlace reenviado se le dice que ya está tomado.

La skill y su README: [github.com/openonion/handoff](https://github.com/openonion/handoff). Todos los detalles del formato, el código y el transporte están en la copia en Markdown de esta página.
