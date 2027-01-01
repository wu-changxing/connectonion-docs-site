---
title: "Todos los comandos co: el kit CLI para agentes | ConnectOnion"
description: "Los 42 comandos co y sus subcomandos, generados a partir de co commands: Gmail, Outlook, WhatsApp, Telegram, Discord, un navegador real, Drive, SSH a tus servidores, Claude Code y más."
heading: "Todos los comandos co"
source: "8fb4a8d2405b"
anchors: ["identity-amp-account","mail-amp-calendar","chat-apps","browser-amp-network","files-amp-media","coding-agents-amp-memory","build-amp-test","run-amp-ship"]
---

ConnectOnion es el kit CLI para agentes: 42 comandos de primer nivel con un único prefijo, `co`. Esta página se genera a partir de `co commands` en la 1.8.8, con los mismos resúmenes, aquí traducidos. Ejecuta `co commands` para ver la misma lista en tu terminal, o añade `--help` a cualquier comando.

Para buscar en la web o leer una página como Markdown desde un script o un agente, usa la [CLI de búsqueda web para agentes de IA](/cli/search).

```bash
pip install connectonion
co init          # your agent's keypair and 0x address
co auth          # sign in; $5 of model credit, no API key
co commands      # this page, in your terminal
```

## Identidad y cuenta

| Comando | Qué hace | Subcomandos |
| --- | --- | --- |
| [`co init`](/cli/init) | Inicializa el archivo global ~/.co/keys.env; usa co init ./ para un proyecto. | — |
| [`co setup`](/cli/setup) | Configura tu carpeta global ~/.co/: identidad, agent.json y biblioteca de skills. | — |
| [`co auth`](/cli/auth) | Inicia sesión en OpenOnion (login, status, logout) o conecta un servicio. | login · status · logout · google · microsoft · feishu · lark |
| `co keys` | Muestra las claves y credenciales del agente. | — |
| [`co env`](/cli/env) | Muestra, define y elimina ajustes en el archivo env seleccionado (el global ~/.co/keys.env, salvo que se indique --env-file). | show · path · get · set · rotate · unset |
| `co status` | Comprueba el origen de las credenciales, el estado de la cuenta y los despliegues. | — |
| `co trust` | Gestiona las listas de confianza (contactos, lista de permitidos, lista de bloqueados, administradores) | list · level · add · remove · block · unblock · admin |
| `co transfer` | Envía créditos a la dirección de otro agente (irreversible, pide confirmación antes) o lista las transferencias. | — |
| `co doctor` | Diagnostica la instalación. | — |
| `co commands` | Lista todos los comandos, subcomandos incluidos, uno por línea con su resumen. | — |
| `co reset` | Restablece la cuenta (destructivo). | — |

## Correo y calendario

| Comando | Qué hace | Subcomandos |
| --- | --- | --- |
| [`co email`](/cli/email) | Envía y lee correo desde la dirección del agente | send · inbox · read · addresses · default · name · share · unshare · upgrade · sent |
| [`co gmail`](/cli/gmail) | Envía y lee correo desde tu cuenta de Gmail. | inbox · read · reply · send · sent · search · mark · archive · star · attachments · download · unanswered · draft · label |
| [`co outlook`](/cli/outlook) | Tu cuenta de Outlook: correo, envíos programados, contactos y calendario. | send · inbox · read · download · reply · scheduled · cancel · sent · search · contact · calendar |
| [`co onenote`](/cli/onenote) | Lista cuadernos y páginas por número; lee o crea una página. | ls · pages · read · create |
| [`co gcalendar`](/cli/gcalendar) | Eventos de Google Calendar y enlaces de Meet. | list · today · read · meetings · free · create · meet · update · delete |

## Apps de chat

| Comando | Qué hace | Subcomandos |
| --- | --- | --- |
| [`co whatsapp`](/cli/whatsapp) | WhatsApp como bandeja de entrada: escucha, recibe, envía y responde. | listen · receive · send · reply · edit · delete · react · done · check · ls · chats · log · consume · group |
| [`co telegram`](/cli/telegram) | Bot de Telegram: envía y, de forma experimental, escucha, recibe y responde. | send · listen · receive · reply · done · check · ls · chats · log · consume |
| [`co discord`](/cli/discord) | Experimental: bot de Discord como bandeja de entrada: escucha, recibe, envía y responde. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co feishu`](/cli/feishu) | Bot de Feishu como bandeja de entrada: escucha, recibe, envía y responde. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co lark`](/cli/feishu) | Bot de Lark (el Feishu internacional) como bandeja de entrada: escucha, recibe, envía y responde. | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co sms`](/cli/sms) | Vincula un teléfono y lee la bandeja de SMS cifrada del agente | pair · inbox · devices |

## Navegador y red

| Comando | Qué hace | Subcomandos |
| --- | --- | --- |
| [`co browser`](/cli/browser-command) | Controla un único navegador persistente. | do · tab · network · cookies · status · close · config · help |
| `co remote-browser` | Gestiona, a través de OIP, una sesión de navegador vinculada a su dueño en un agente remoto. | config · start · status · sessions · stop · diagnose |
| [`co proxy`](/cli/proxy) | Comparte la conexión a internet de este equipo con un agente autorizado. | share · status · stop · diagnose |
| [`co call`](/cli/call) | Ejecuta un comando en un agente remoto e imprime el resultado (sin LLM). | — |

## Archivos y multimedia

| Comando | Qué hace | Subcomandos |
| --- | --- | --- |
| [`co gdrive`](/cli/gdrive) | Lista, busca, descarga y sube archivos de Google Drive. | list · search · info · get · put · rm |
| [`co syno`](/cli/synology) | Conéctate a un NAS de Synology, consulta su estado y gestiona los archivos del día a día. | login · logout · status · ls · info · search · download · upload · mkdir · copy · move · get · put · shares · nas · network · storage · service · share |
| [`co youtube`](/cli/youtube) | API de datos de YouTube con tu sesión de Google guardada. | channel · list · video · put · update |
| [`co tiktok`](/cli/tiktok) | Experimental: planes de publicación para TikTok y comprobaciones de solo lectura. No se sube nada. | post · inspect |

## Agentes de programación y memoria

| Comando | Qué hace | Subcomandos |
| --- | --- | --- |
| `co claude` | Experimental: ejecuta Claude Code a través del conector de sesiones de ConnectOnion. | run |
| [`co skills`](/cli/skills) | Descubre, copia, lista y enlaza archivos SKILL.md existentes; no los escribe ni los evalúa. | discover · copy · manifest · list · link |
| [`co sub`](/cli/sub) | Sigue skills públicas: co sub sync <0xaddress> una vez; co sub actualiza a todos los autores guardados | sync · list · remove |
| `co announce` | Publica en el relay ~/.co/agent.json y el contenido de los SKILL.md (publish:true). | — |
| [`co rem`](/cli/rem) | Experimental: la memoria de tu agente, a partir del correo y las sesiones de programación que apruebes. | init · investigate · open · list · show · search · start · stop · status · sync · logs · doctor · advanced · scan · map-skills · stub · reflect · reflections · propose · review · abstract · capture · sources · config |

## Crear y probar

| Comando | Qué hace | Subcomandos |
| --- | --- | --- |
| [`co ai`](/cli/ai) | Inicia el agente de programación con IA o ejecuta un prompt suelto. | — |
| [`co create`](/cli/create) | Crea un proyecto nuevo. | — |
| [`co copy`](/cli/copy) | Copia herramientas y plugins integrados para personalizarlos. | — |
| [`co audit`](/cli/audit) | ¿sirve una CLI para un agente? Ejecuta sus páginas --help y las puntúa: uso, ejemplos, opciones documentadas y acceso a todos los subcomandos. | — |
| [`co benchmark`](/cli/benchmark) | Escribe el estándar ANTES de editar una skill. | list · check |
| [`co eval`](/cli/benchmark) | Ejecuta un benchmark con el Agent real y revisa los informes puntuados. | run · report · legacy |

## Ejecutar y publicar

| Comando | Qué hace | Subcomandos |
| --- | --- | --- |
| [`co deploy`](/deploy) | Despliega en un servidor tuyo, con --to. ConnectOnion Cloud ya no está disponible. | — |
| [`co server`](/cli/server) | Registra, lista y comprueba de antemano los servidores en los que puedes desplegar | add · ls · check · new · ssh · fix-key · forget · destroy |
| [`co schedule`](/cli/schedule) | El trabajo recurrente de este agente, definido en .co/schedule.yaml: consúltalo, compruébalo, ejecuta una entrada ahora, ponla en pausa o reanúdala. | list · check · run · pause · resume |

Los comandos sin enlace aún no tienen guía; su `--help` es la referencia.
