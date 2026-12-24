---
title: "Cuaderno de notas con IA: correo y sesiones de código | ConnectOnion"
description: "Usa REM para convertir en notas locales el correo y las sesiones de programación que apruebes. Explora un proyecto de ejemplo, sigue una decisión hasta su fuente y configura tu primer cuaderno."
heading: "Crea tu cuaderno personal."
source: "6bdd2ff8b609"
anchors: ["experience-title","truth-title","start","sources-and-storage","stable-channel"]
---

co rem convierte tu correo y tus sesiones de programación en notas locales sobre personas, proyectos y decisiones, y cada una se puede rastrear hasta su fuente. Las crea usando solo tu cuota de Codex. De código abierto y gratis.

[Explorar un cuaderno de ejemplo](/rem/demo) [Empezar](#start)

El lector de la mañana Copia local · cuaderno inventado

![El lector de co rem con el resumen de la mañana, un recuerdo antiguo para repasar y los hilos abiertos](/rem/reader-desktop.png)![El lector de la mañana de co rem en un teléfono, con el contexto de hoy y los hilos abiertos](/rem/reader-phone.png)

Una pantalla del lector de la versión estable 1.9.0. Los nombres y las fuentes de la imagen son inventados para la revisión.

[Abrir el lector de ejemplo a tamaño completo →](/rem/demo)

El ciclo

## La memoria debe acompañarte.

co rem está pensado para el momento de volver al trabajo, cuando el contexto vuelve a ser útil.

1. 01 / Durante la noche
   ### No pierdas el hilo.
   Un proceso programado lee las fuentes que aprobaste y actualiza las páginas locales de personas y proyectos.
2. 02 / Por la mañana
   ### Mira qué sigue en marcha.
   El lector separa los cambios en datos con cita de las páginas reescritas, y luego muestra qué necesita tu respuesta y qué sigue conectado.
3. 03 / Cuando importa
   ### Intenta recordar.
   Una página antigua se convierte en una pregunta. Haz una pausa antes de revelar la respuesta que co rem ya escribió.

En qué puedes confiar

## Un recuerdo tiene que mostrar en qué se basa.

Una tarjeta de la mañana enlaza con su página y sus fuentes. El lector etiqueta de forma distinta los enlaces directos, las menciones con cita y los enlaces entrantes. La mención de un nombre ayuda a navegar; no es una relación verificada.

Antes de guardar una página, cada cita que contiene debe coincidir palabra por palabra con la fuente citada, y un segundo modelo audita sus afirmaciones con cita. Lo que falla vuelve dos veces al redactor; después se eliminan solo las frases refutadas. Un teléfono o una dirección de correo se conserva solo cuando los mensajes demuestran que es de esa persona; si no, dice Unknown.

Los procesos nocturnos terminados pueden comparar los campos Facts y Contact con cita antes y después de la ejecución. Los demás cambios de texto se registran a nivel de página, y los registros de ejecuciones antiguas no tienen comparación de campos. Que una página se haya reescrito no significa por sí solo que haya un dato nuevo, y revelar una respuesta antigua no mide cuánto recuerdas. Estos límites se siguen en la [auditoría del producto](https://github.com/openonion/connectonion/blob/main/docs/design-evidence/rem-product-audit-2026-10-01.md).

Empieza con tu propio cuaderno

## Prueba co rem en tu equipo.

El lector es una copia local. Las instalaciones normales reciben ahora la versión estable 1.9.8.

`co rem init` investiga las fuentes aprobadas con el modelo que hayas configurado. Las páginas de proyecto que escribe empiezan por los hallazgos respaldados y enlazan con sus pruebas. La [guía de la CLI](/cli/rem) explica los controles de fuentes, el progreso y los límites nocturnos, y `co rem status`.

Terminal 1.9.8

```
python -m pip install --upgrade connectonion
co rem init
co rem open
```

Conecta primero un buzón con `co auth google` o `co auth microsoft`. En macOS, `co rem start` muestra las fuentes y pregunta antes de programar nada. En Linux y Windows, ejecuta `co rem sync` a mano cuando quieras una actualización; la programación en segundo plano es solo para macOS.

**Fuentes, almacenamiento y límites de la versión**

## Fuentes y almacenamiento

co rem puede usar el correo de Gmail y Outlook que hayas conectado y las sesiones locales de Codex y Claude Code. Los chats de WhatsApp son opcionales y se eligen uno por uno. El cuaderno vive en tu equipo, en `~/.co/rem`; sus páginas legibles son Markdown, y el material original de las fuentes se queda en el estado privado del cuaderno. Las páginas enlazan con los registros de origen para que puedas ver por qué co rem escribió una afirmación. La referencia de la CLI describe [los controles exactos de fuentes, revisión y presupuesto](/cli/rem).

## Canal estable

El canal predeterminado de `pip install connectonion` es la versión estable 1.9.2 e incluye `co rem`. Lee [los canales de versiones](/releases) y las [notas de la 1.9.1](/releases/1.9.1) para conocer el alcance probado y los límites que quedan.

[Instalar REM](https://rem.openonion.ai/) [Leer la referencia de la CLI](/cli/rem) [Comparar los canales de versiones](/releases)
